const {app,BrowserWindow,Menu,ipcMain,shell,nativeTheme,dialog,clipboard,ClipboardItem,net,safeStorage}=require('electron');
const fs=require('fs'),path=require('path'),os=require('os');
if(!app.requestSingleInstanceLock())app.quit();
const sync=require('./sync.js'),{okId}=sync;
const SRV=process.env.RAMURE_SERVEUR||'https://ramure.habitsvic.workers.dev';let serveur=false;
const sonde=async()=>{try{const x=await net.fetch(SRV+'/',{signal:AbortSignal.timeout(4000)});serveur=x.ok&&await x.text()==='Ramure'}catch{serveur=false}};
const compte=require('./compte.js')(SRV,(u,o)=>net.fetch(u,o));
let win;
// la langue de Windows, sauf choix contraire dans les paramètres
const langue=()=>cfg.langue||(/^fr/i.test(app.getPreferredSystemLanguages()[0]||app.getLocale())?'fr':'en'),MSG=require('./messages.js'),T=(m,...x)=>{m=String(m);if(langue()==='en')m=MSG[m]||m;return m.replace(/\$/g,()=>x.shift())},page=()=>win.loadFile(path.join(__dirname,langue()==='en'?'index-en.html':'index.html'));
const B=global.RAMURE,maj=B?require('./maj.js')(B,(u,o)=>net.fetch(u,o),()=>{if(win&&!win.isDestroyed())win.webContents.send('maj')},()=>langue()):null;
const rep=f=>async(_e,...a)=>{try{return{ok:true,v:await f(...a)}}catch(e){return{ok:false,error:T(e.message||e)}}};
ipcMain.handle('maj',rep(async o=>{if(!maj)return{version:require('./package.json').version,etat:'a-jour'};if(o==='chercher')await maj.chercher();else if(o==='installer')maj.installer();else if(o==='pret')B.confirme();return maj.info()}));
let iaCtl=null;ipcMain.on('ia-stop',()=>iaCtl?.abort());
ipcMain.handle('ia-flux',async(e,n,op,b)=>{const a=iaCtl=new AbortController();try{const c=code();if(!c)throw Error('il faut un compte Nuaji');await compte.flux(c,op,b,s=>{if(!e.sender.isDestroyed())e.sender.send('ia-bout',n,s)},a.signal);return{ok:true}}catch(x){return{ok:false,error:T(x.message||x)}}finally{if(iaCtl===a)iaCtl=null}});
ipcMain.handle('ia',rep((op,b)=>{const c=code();if(!c)throw Error('il faut un compte Nuaji');return compte.ia(c,op,b)}));
// après une mise à jour dans l'app, les raccourcis Windows prennent le nouveau nom
function raccourcis(dirs,cible){for(const d of dirs)for(const a of['Ramure','Mapi'])try{const v=path.join(d,a+'.lnk'),n=path.join(d,'Nuaji.lnk');if(!fs.existsSync(v)||fs.existsSync(n)||!/[\\/]Ramure\.exe$/i.test(cible(v)))continue;fs.renameSync(v,n)}catch{}}
if(process.platform==='win32')app.whenReady().then(()=>raccourcis([app.getPath('desktop'),path.join(app.getPath('appData'),'Microsoft','Windows','Start Menu','Programs')],f=>shell.readShortcutLink(f).target));
// sur Mac, le dossier Documents demande une autorisation : les cartes vont dans celui de l'app
const MAC=process.platform==='darwin',dir=()=>{const d=MAC?path.join(app.getPath('userData'),'Cartes'):path.join(app.getPath('documents'),'Ramure');fs.mkdirSync(d,{recursive:true});return d};
const file=i=>path.join(dir(),i+'.ramure');
const on=(ch,fn)=>ipcMain.on(ch,(e,...a)=>{try{e.returnValue={ok:true,v:fn(...a)}}catch(x){e.returnValue={ok:false,error:T(x.message||x)}}});
on('list',()=>fs.readdirSync(dir()).filter(f=>f.endsWith('.ramure')&&okId(f.slice(0,-7))).map(f=>{try{return JSON.parse(fs.readFileSync(path.join(dir(),f),'utf8'))}catch{return null}}).filter(Boolean));
// base = version dont part la modification : si le fichier a changé entre-temps, on garde les deux
on('save',(id,json,base)=>{if(!okId(id))throw Error('id');const cur=sync.read(dir(),id);let copied=false;if(cur&&!cur.bad&&base&&cur.u!==base){sync.put(dir(),sync.fork(cur));copied=true}
  garde(id,cur);sync.noTomb(dir(),id);sync.write(dir(),id+'.ramure',json);plan(1200);return copied});
// historique : une version au plus toutes les cinq minutes, les 60 dernières, sur ce PC
const vdir=id=>path.join(app.getPath('userData'),'versions',id),vlist=id=>{try{return fs.readdirSync(vdir(id)).map(f=>+f.replace('.json','')).filter(Boolean).sort((a,b)=>b-a)}catch{return[]}};
function garde(id,cur){try{if(!cur||cur.bad)return;const l=vlist(id);if(l[0]&&Date.now()-l[0]<3e5)return;fs.mkdirSync(vdir(id),{recursive:true});sync.write(vdir(id),(cur.u||Date.now())+'.json',cur.t);for(const t of l.slice(59))fs.rmSync(path.join(vdir(id),t+'.json'),{force:true})}catch{}}
const vread=(id,t)=>JSON.parse(fs.readFileSync(path.join(vdir(id),Math.trunc(t)+'.json'),'utf8'));
on('versions',id=>{if(!okId(id))throw Error('id');const cnt=n=>1+(n.children||[]).reduce((a,c)=>a+cnt(c),0);return vlist(id).map(t=>{try{return{t,n:vread(id,t).roots.reduce((a,r)=>a+cnt(r),0)}}catch{return null}}).filter(Boolean)});
on('version',(id,t)=>{if(!okId(id)||!Number.isFinite(t))throw Error('id');return vread(id,t)});
on('lien',u=>{if(!/^(https?:\/\/|mailto:)/i.test(String(u)))throw Error('lien');shell.openExternal(String(u))});
on('trash',id=>{if(!okId(id))throw Error('id');sync.setTomb(dir(),id,Date.now());trash(file(id));plan(300)});
const trash=f=>{if(!fs.existsSync(f))return;const t=path.join(app.getPath('temp'),'Ramure '+path.basename(f));try{fs.renameSync(f,t);shell.trashItem(t).catch(()=>{})}catch{shell.trashItem(f).catch(()=>{})}};

// ---------- synchronisation ----------
const cfgFile=()=>path.join(app.getPath('userData'),'reglages.json');
let cfg={sync:null,base:{},compte:null,langue:null},timer=null,watcher=null,state='',at=0,why='',busy=null,again=false,last=0;
function loadCfg(){try{cfg={sync:null,base:{},compte:null,...JSON.parse(fs.readFileSync(cfgFile(),'utf8'))}}catch{}}
const saveCfg=()=>{try{sync.write(app.getPath('userData'),'reglages.json',JSON.stringify(cfg))}catch{}};
const isDir=p=>{try{return fs.statSync(p).isDirectory()}catch{return false}};
// le code est rangé chiffré par Windows quand c'est possible
const lock=c=>{try{if(safeStorage.isEncryptionAvailable())return{e:safeStorage.encryptString(c).toString('base64')}}catch{}return{c}};
const code=()=>{const k=cfg.compte;if(!k)return null;if(k.c)return k.c;try{return safeStorage.decryptString(Buffer.from(k.e,'base64'))}catch{return null}};
const home=()=>path.join(app.getPath('userData'),'compte');
const tell=()=>{if(win&&!win.isDestroyed())win.webContents.send('etat')};
function runCompte(){if(busy){again=true;return busy}const c=code(),ref=cfg.base;last=Date.now();if(!c){state='code';return Promise.resolve()}
  busy=compte.sync({code:c,local:dir(),home:home(),ref,trash,save:()=>{if(cfg.base===ref)saveCfg()}}).then(ch=>{if(cfg.base!==ref)return;state='ok';why='';at=Date.now();if(ch&&win&&!win.isDestroyed())win.webContents.send('changed')},e=>{if(cfg.base!==ref)return;state=e.status===401?'code':'off';why=T(e.message)}).finally(()=>{busy=null;tell();if(again){again=false;plan(200)}});return busy}
async function stopAll(){watcher?.close();watcher=null;clearTimeout(timer);cfg.sync=null;cfg.compte=null;cfg.base={};state='';why='';at=0;if(busy)await busy;fs.rmSync(home(),{recursive:true,force:true});saveCfg()}
ipcMain.handle('compte',async(_e,op,arg)=>{try{let created=false;
  if(op==='create'){const c=compte.newCode();await compte.create(c);await stopAll();cfg.compte=lock(c);saveCfg();created=true;await runCompte()}
  else if(op==='login'){const c=compte.norm(arg);if(!c)throw Error('ce code n’est pas complet ou contient une erreur');await compte.check(c);await stopAll();cfg.compte=lock(c);saveCfg();await runCompte()}
  else if(op==='now')await runCompte();
  else if(op==='logout'){if(cfg.compte)await runCompte();await stopAll()}
  else if(op==='delete'){const c=code();if(c)await compte.remove(c);await stopAll()}
  return{ok:true,v:{...info(),created}}}catch(e){return{ok:false,error:T(e.message||e)}}});
function plan(ms){if(!cfg.sync&&!cfg.compte)return;clearTimeout(timer);timer=setTimeout(()=>run(),ms)}
function run(){clearTimeout(timer);if(cfg.compte){runCompte();return false}if(!cfg.sync){state='';return false}if(!isDir(cfg.sync.dir)){state='off';return false}
  try{const c=sync.merge(dir(),cfg.sync.dir,cfg.base,trash);saveCfg();state='ok';watch();if(c&&win&&!win.isDestroyed())win.webContents.send('changed');return c}catch(e){state='off';return false}}
function watch(){if(watcher)return;try{watcher=fs.watch(cfg.sync.dir,()=>plan(900));watcher.on('error',()=>{watcher?.close();watcher=null})}catch{watcher=null}}
function info(){const c=code();return{serveur,compte:cfg.compte&&{code:c?compte.show(c):'',at,why},sync:cfg.sync&&{id:cfg.sync.id,name:cfg.sync.name,dir:cfg.sync.dir},state,local:dir(),places:clouds().map(({id,name,dir})=>({id,name,ready:!!dir}))}}
ipcMain.handle('sync',async(_e,to)=>{try{
  if(!to&&!cfg.compte&&!serveur)await sonde();
  if(to==='now')run();
  else if(to==='pc')await stopAll();
  else if(to==='open')await shell.openPath(cfg.sync&&isDir(cfg.sync.dir)?cfg.sync.dir:dir());
  else if(to){let c;if(to==='other'){const r=await dialog.showOpenDialog(win,{title:T('Dossier partagé entre tes PC'),properties:['openDirectory','createDirectory']});if(r.canceled||!r.filePaths[0])return{ok:true,v:info()};const d=r.filePaths[0];if(path.resolve(d)===path.resolve(dir()))throw Error('ce dossier est déjà celui de ce PC');c={id:'other',name:path.basename(d)||d,dir:d}}
    else{const k=clouds().find(x=>x.id===to);if(!k)throw Error('service introuvable');if(!k.dir){await shell.openExternal('https://www.google.com/drive/download/');return{ok:true,v:info()}}c={id:k.id,name:k.name,dir:path.join(k.dir,'Ramure')};fs.mkdirSync(c.dir,{recursive:true})}
    await stopAll();cfg.sync=c;saveCfg();run()}
  return{ok:true,v:info()}}catch(e){return{ok:false,error:T(e.message||e)}}});
on('langue',v=>{if(v!==undefined){cfg.langue=['fr','en'].includes(v)?v:null;saveCfg();setImmediate(page)}return cfg.langue||''});
on('theme',(dark,src)=>{nativeTheme.themeSource=src;if(win&&process.platform!=='darwin')try{win.setTitleBarOverlay({color:'#00000000',symbolColor:dark?'#a5a7ab':'#6d6f73',height:44})}catch{}});
ipcMain.handle('copy',async(_e,b)=>{try{await clipboard.write([new ClipboardItem({'image/png':new Blob([b],{type:'image/png'})})]);return{ok:true}}catch(e){return{ok:false,error:T(e.message||e)}}});
// dossiers synchronisés présents sur ce PC
const first=l=>l.find(p=>{try{return p&&fs.statSync(p).isDirectory()}catch{return false}});
function clouds(){const h=os.homedir();if(MAC){const n=path.join(h,'Library','CloudStorage');let l=[];try{l=fs.readdirSync(n)}catch{}const un=r=>l.filter(x=>r.test(x)).map(x=>path.join(n,x)),o=[{id:'drive',name:'Google Drive',dir:first(un(/^GoogleDrive/).flatMap(d=>['Mon Drive','My Drive'].map(x=>path.join(d,x))))}];
    for(const[id,name,d]of[['onedrive','OneDrive',un(/^OneDrive/)],['dropbox','Dropbox',[...un(/^Dropbox/),path.join(h,'Dropbox')]],['icloud','iCloud Drive',[path.join(h,'Library','Mobile Documents','com~apple~CloudDocs')]]]){const x=first(d);if(x)o.push({id,name,dir:x})}return o}
  const o=[{id:'drive',name:'Google Drive',dir:first([...'GHI'].flatMap(l=>[l+':\\Mon Drive',l+':\\My Drive']).concat(['Mon Drive','My Drive','Google Drive'].map(n=>path.join(h,n))))}];
  for(const[id,name,d]of[['onedrive','OneDrive',process.env.OneDrive||path.join(h,'OneDrive')],['dropbox','Dropbox',path.join(h,'Dropbox')],['icloud','iCloud Drive',path.join(h,'iCloudDrive')]])if(first([d]))o.push({id,name,dir:d});return o}
on('places',()=>clouds().map(({id,name,dir})=>({id,name,ready:!!dir})));

// ---------- importer ----------
const LUS=/\.(docx|docm|pdf|pptx|odt|html?|csv|md|txt|opml|ramure|epub|xlsx|rtf|doc|ppt|srt|vtt|png|jpe?g|webp|mp3|m4a|wav|ogg|mp4|mov|webm)$/i,TROP=120e6;
const lit=f=>{if(fs.statSync(f).size>TROP)throw Error('ce fichier est trop lourd');return{name:path.basename(f),data:fs.readFileSync(f)}};
// depuis un dossier Drive, OneDrive… ; un .gdoc n'est qu'un raccourci vers Google
ipcMain.handle('choisir',rep(async id=>{const k=clouds().find(x=>x.id===id);if(!k?.dir)throw Error('emplacement introuvable');const r=await dialog.showOpenDialog(win,{title:T('Importer'),defaultPath:k.dir,properties:['openFile','multiSelections'],filters:[{name:T('Documents'),extensions:['docx','docm','pdf','pptx','odt','html','htm','csv','md','txt','opml','ramure','gdoc','gslides']}]});if(r.canceled)return[];
  return r.filePaths.map(f=>{const g=/\.(gdoc|gslides)$/i.exec(f);if(!g)return lit(f);const j=JSON.parse(fs.readFileSync(f,'utf8')),i=j.doc_id||/\/d\/([\w-]+)/.exec(j.url||'')?.[1];if(!i)throw Error('ce raccourci Google ne peut pas être lu');return{lien:`https://docs.google.com/${g[1].toLowerCase()==='gdoc'?'document':'presentation'}/d/${i}/edit`}})}));
// lien Google : direct si le document est partagé, sinon par le navigateur où la personne est déjà connectée
function exportGoogle(u){let x;try{x=new URL(String(u))}catch{throw Error('ce lien n’est pas un lien Google Drive')}const m=/^\/(?:a\/[^/]+\/)?(document|presentation|spreadsheets|file)\/(?:u\/\d+\/)?d\/([\w-]{10,})/.exec(x.pathname),i=m?m[2]:/^[\w-]{10,}$/.test(x.searchParams.get('id')||'')?x.searchParams.get('id'):null;
  if(x.protocol!=='https:'||!/^(docs|drive)\.google\.com$/.test(x.hostname)||!i)throw Error('ce lien n’est pas un lien Google Drive');
  if(m?.[1]==='document')return{url:`https://docs.google.com/document/d/${i}/export?format=docx`,ext:'docx'};if(m?.[1]==='presentation')return{url:`https://docs.google.com/presentation/d/${i}/export/pptx`,ext:'pptx'};
  if(m?.[1]==='spreadsheets'){const g=/gid=(\d+)/.exec(x.hash+x.search)?.[1];return{url:`https://docs.google.com/spreadsheets/d/${i}/export?format=csv${g?'&gid='+g:''}`,ext:'csv'}}return{url:`https://drive.google.com/uc?export=download&id=${i}`,ext:''}}
let guet=null;
ipcMain.handle('drive',rep(async u=>{const g=exportGoogle(u);
  try{const r=await net.fetch(g.url,{credentials:'omit',signal:AbortSignal.timeout(30000)}),d=r.headers.get('content-disposition')||'';if(r.ok&&d&&!/text\/html/.test(r.headers.get('content-type')||'')){const b=Buffer.from(await r.arrayBuffer()),n=/filename\*=UTF-8''([^;]+)/i.exec(d)?.[1],s=/filename="([^"]+)"/i.exec(d)?.[1];let nom=n?decodeURIComponent(n):s||'Document';if(!LUS.test(nom)&&g.ext)nom+='.'+g.ext;if(b.length<TROP)return{name:nom,data:b}}}catch{}
  const dl=app.getPath('downloads'),avant=new Map();try{for(const f of fs.readdirSync(dl))avant.set(f,fs.statSync(path.join(dl,f)).mtimeMs)}catch{}guet={dl,avant,ext:g.ext};await shell.openExternal(g.url);return{attente:true}}));
// le fichier arrive dans Téléchargements : on attend qu'il soit complet
ipcMain.handle('telecharge',rep(async()=>{const g=guet;guet=null;if(!g)return null;const taille=new Map();for(let k=0;k<240;k++){await new Promise(r=>setTimeout(r,750));if(guet)return null;let l=[];try{l=fs.readdirSync(g.dl)}catch{continue}
  for(const f of l){if(!LUS.test(f)||g.ext&&!f.toLowerCase().endsWith('.'+g.ext))continue;try{const s=fs.statSync(path.join(g.dl,f));if(g.avant.get(f)===s.mtimeMs||!s.size)continue;if(taille.get(f)===s.size){const v=lit(path.join(g.dl,f));if(win){if(win.isMinimized())win.restore();win.focus()}return v}taille.set(f,s.size)}catch{}}}return null}));
const freeName=(d,n)=>{let p=path.join(d,n+'.pdf');for(let i=2;fs.existsSync(p);i++)p=path.join(d,`${n} (${i}).pdf`);return p};
// une seule grande page : on agrandit la hauteur jusqu'à ce que tout tienne
async function tenant(v,html,tmp){let h=1100;for(let i=0;i<12;i++){const m={top:.7,bottom:.7,left:.95,right:.95},b=await v.webContents.printToPDF({printBackground:true,pageSize:{width:8.27,height:h/96},margins:m}),n=(b.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;if(n<=1||h>=19000)return b;h=Math.min(19000,Math.max(h+300,Math.ceil(h*(n-.4))))}}
async function docPdf(html,suite){const tmp=path.join(app.getPath('temp'),`ramure-${process.pid}-${Date.now()}.html`);fs.writeFileSync(tmp,html);const v=new BrowserWindow({show:false,webPreferences:{sandbox:true,javascript:false}});
  try{await v.loadFile(tmp);await new Promise(r=>setTimeout(r,250));if(suite)return await tenant(v,html,tmp);return await v.webContents.printToPDF({printBackground:true,pageSize:'A4',margins:{top:.9,bottom:.9,left:.95,right:.95}})}finally{v.destroy();fs.rmSync(tmp,{force:true})}}
async function makePdf(svg){const m=/^<svg [^>]*?width="(\d+)" height="(\d+)"/.exec(svg);if(!m)throw Error('svg');const k=Math.min(1,14000/Math.max(+m[1],+m[2])),w=Math.ceil(m[1]*k),h=Math.ceil(m[2]*k);
  const tmp=path.join(app.getPath('temp'),`ramure-${process.pid}-${Date.now()}.html`);fs.writeFileSync(tmp,`<!DOCTYPE html><meta charset="utf-8"><style>@page{size:${w}px ${h}px;margin:0}html,body{margin:0;overflow:hidden}svg{display:block}</style>`+svg.replace(/width="\d+" height="\d+"/,`width="${w}" height="${h}"`));
  const v=new BrowserWindow({show:false,webPreferences:{sandbox:true,javascript:false}});try{await v.loadFile(tmp);await new Promise(r=>setTimeout(r,250));return await v.webContents.printToPDF({printBackground:true,preferCSSPageSize:true,pageRanges:'1'})}finally{v.destroy();fs.rmSync(tmp,{force:true})}}
ipcMain.handle('pdf',async(_e,{svg,html,suite,name,to})=>{try{
  const n=String(name).replace(/[\\/:*?"<>|\x00-\x1f]/g,' ').trim().replace(/[. ]+$/,'').slice(0,80)||'Carte';
  if(to==='ask'){const r=await dialog.showSaveDialog(win,{title:T('Exporter en PDF'),defaultPath:path.join(app.getPath('documents'),n+'.pdf'),filters:[{name:'PDF',extensions:['pdf']}]});if(r.canceled||!r.filePath)return{ok:true,v:{}};fs.writeFileSync(r.filePath,html?await docPdf(String(html),!!suite):await makePdf(svg));return{ok:true,v:{message:T('PDF enregistré')}}}
  const c=clouds().find(x=>x.id===to);if(!c)throw Error('emplacement introuvable');const data=await makePdf(svg);
  if(c.dir){const d=path.join(c.dir,'Ramure');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(freeName(d,n),data);return{ok:true,v:{message:T('PDF ajouté dans $, dossier Ramure',c.name)}}}
  const d=path.join(dir(),'Exports');fs.mkdirSync(d,{recursive:true});const f=freeName(d,n);fs.writeFileSync(f,data);await shell.openExternal('https://drive.google.com/drive/my-drive');shell.showItemInFolder(f);return{ok:true,v:{message:T('Glisse le PDF dans la page Google Drive')}}
}catch(e){return{ok:false,error:T(e.message||e)}}});
app.whenReady().then(()=>{
  if(maj){setTimeout(maj.chercher,6000);setInterval(maj.chercher,216e5)}
  loadCfg();run();sonde();setInterval(()=>{if(!cfg.compte||win?.isFocused()||Date.now()-last>120000)run()},25000);
  win=new BrowserWindow({width:1280,height:820,minWidth:640,minHeight:440,show:false,title:'Nuaji',...(process.platform==='linux'?{icon:path.join(__dirname,'icon.png')}:{}),
    backgroundColor:nativeTheme.shouldUseDarkColors?'#18191b':'#fbfbfa',autoHideMenuBar:true,
    titleBarStyle:'hidden',...(MAC?{trafficLightPosition:{x:16,y:15}}:{titleBarOverlay:{color:'#00000000',symbolColor:'#6d6f73',height:44}}),
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,spellcheck:false}});
  // sans ce menu, copier, coller et quitter ne répondent pas au clavier sur Mac ; les raccourcis de l'app passent avant
  if(MAC){const f=langue()==='fr',m=(fr,en)=>f?fr:en;Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Nuaji',submenu:[{role:'hide',label:m('Masquer Nuaji','Hide Nuaji')},{role:'hideOthers',label:m('Masquer les autres','Hide Others')},{role:'unhide',label:m('Tout afficher','Show All')},{type:'separator'},{role:'quit',label:m('Quitter Nuaji','Quit Nuaji')}]},
    {label:m('Édition','Edit'),submenu:[{role:'undo',label:m('Annuler','Undo')},{role:'redo',label:m('Rétablir','Redo')},{type:'separator'},{role:'cut',label:m('Couper','Cut')},{role:'copy',label:m('Copier','Copy')},{role:'paste',label:m('Coller','Paste')},{role:'selectAll',label:m('Tout sélectionner','Select All')}]},
    {label:m('Fenêtre','Window'),role:'window',submenu:[{role:'minimize',label:m('Réduire','Minimize'),accelerator:'Alt+Cmd+M'},{role:'zoom',label:m('Agrandir','Zoom')},{role:'togglefullscreen',label:m('Plein écran','Full Screen')},{role:'close',label:m('Fermer','Close')}]}]))}else win.removeMenu();
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.once('ready-to-show',()=>win.show());
  win.on('focus',()=>plan(200));
  win.on('close',e=>{if(fini)return;e.preventDefault();fermer()});
  // Windows s'éteint : on n'a que le temps d'enregistrer sur le PC
  win.on('query-session-end',()=>{enregistre()});
  page();
});
app.on('second-instance',()=>{if(win&&!win.isDestroyed()){if(win.isMinimized())win.restore();win.focus()}});
// ---------- fermeture : tout s'enregistre, puis se synchronise, puis la fenêtre se ferme ----------
let fini=false,ferme=false,presse=null;const pause=ms=>new Promise(r=>setTimeout(r,ms)),dit=p=>{if(win&&!win.isDestroyed())win.webContents.send('ferme',p)};
const enregistre=()=>win.webContents.isCrashed()?null:Promise.race([win.webContents.executeJavaScript('window.toutEnregistrer?.()').catch(()=>{}),pause(2500)]);
async function fermer(){if(ferme)return;ferme=true;const attendre=new Promise(r=>presse=r);try{await enregistre();clearTimeout(timer);
    if(cfg.compte){dit('sync');const tout=(async()=>{while(busy)await busy;clearTimeout(timer);await runCompte();while(busy)await busy})();await Promise.race([tout.catch(()=>{}),attendre,pause(25000)]);if(state==='off'&&!presse.fait){dit('hors');await Promise.race([pause(1800),attendre])}}
    else run()}catch{}
  fini=true;if(win&&!win.isDestroyed())win.destroy()}
ipcMain.handle('quitter',rep(()=>{if(presse){presse.fait=true;presse()}}));
app.on('window-all-closed',()=>app.quit());
