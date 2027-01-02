'use strict';
/* Nuaji sur téléphone : le rôle que main.js tient sur PC, avec les moyens de Safari.
   Les cartes vivent dans IndexedDB, chiffrées seulement quand elles partent vers le compte. */
(()=>{
/* ---------- petit système de fichiers ----------
   sync.js et compte.js travaillent sur des fichiers : on leur en donne, gardés en mémoire et recopiés dans IndexedDB */
// l'application Android prête quelques fonctions du téléphone : partager, copier, la couleur des barres
const natif=window.RamureNatif,fenetre=window.open.bind(window),F=new Map(),sale=new Set();let base=null,prevu=false;
const ouvrir=()=>new Promise((ok,non)=>{const r=indexedDB.open('ramure',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>non(r.error)});
const charger=()=>new Promise((ok,non)=>{const t=base.transaction('f').objectStore('f'),k=t.getAllKeys(),v=t.getAll();v.onsuccess=()=>{k.result.forEach((x,i)=>F.set(x,v.result[i]));ok()};v.onerror=()=>non(v.error)});
// tout ce qui change dans un même geste est écrit d'un bloc
function vider(){prevu=false;if(!sale.size)return;const l=[...sale];sale.clear();const rate=e=>{l.forEach(k=>sale.add(k));api.panne?.(e)};if(!base)return api.panne?.();try{const t=base.transaction('f','readwrite'),s=t.objectStore('f');for(const k of l)F.has(k)?s.put(F.get(k),k):s.delete(k);t.onabort=()=>rate(t.error)}catch(e){
    // iOS ferme parfois la base quand l'app dort : on la rouvre et on recommence
    l.forEach(k=>sale.add(k));base=null;ouvrir().then(b=>{base=b;vider()},rate)}}
const marque=k=>{sale.add(k);if(!prevu){prevu=true;queueMicrotask(vider)}};
const fs={readFileSync(p){if(!F.has(p))throw Object.assign(Error('absent'),{code:'ENOENT'});return F.get(p)},writeFileSync(p,t){F.set(p,String(t));marque(p)},renameSync(a,b){F.set(b,fs.readFileSync(a));F.delete(a);marque(a);marque(b)},
  rmSync(p,o){for(const k of[...F.keys()])if(k===p||o?.recursive&&k.startsWith(p+'/')){F.delete(k);marque(k)}},mkdirSync(){},readdirSync(d){const o=[];for(const k of F.keys())if(k.startsWith(d+'/')&&!k.slice(d.length+1).includes('/'))o.push(k.slice(d.length+1));return o}};
const path={join:(...a)=>a.join('/')};

/* ---------- chiffrement : même format que chiffre.js ---------- */
const enc=new TextEncoder(),dec=new TextDecoder(),hex=u=>[...u].map(b=>b.toString(16).padStart(2,'0')).join('');
async function derive(mdp,sel,n){const k=await crypto.subtle.importKey('raw',mdp,'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:sel,iterations:1},k,n*8))}
// scrypt, absent de Safari (RFC 7914)
async function scrypt(mdp,sel,N,r,p,n){const B=await derive(mdp,sel,p*128*r),L=32*r,V=new Uint32Array(N*L),X=new Uint32Array(L),Y=new Uint32Array(L),t=new Uint32Array(16),z=new Uint32Array(16),dv=new DataView(B.buffer);
  const salsa=()=>{z.set(t);let[a,b,c,d,e,f,g,h,i,j,k,l,m,o,q,s]=t;for(let w=0;w<4;w++){let u;
      u=a+m|0;e^=u<<7|u>>>25;u=e+a|0;i^=u<<9|u>>>23;u=i+e|0;m^=u<<13|u>>>19;u=m+i|0;a^=u<<18|u>>>14;
      u=f+b|0;j^=u<<7|u>>>25;u=j+f|0;o^=u<<9|u>>>23;u=o+j|0;b^=u<<13|u>>>19;u=b+o|0;f^=u<<18|u>>>14;
      u=k+g|0;q^=u<<7|u>>>25;u=q+k|0;c^=u<<9|u>>>23;u=c+q|0;g^=u<<13|u>>>19;u=g+c|0;k^=u<<18|u>>>14;
      u=s+l|0;d^=u<<7|u>>>25;u=d+s|0;h^=u<<9|u>>>23;u=h+d|0;l^=u<<13|u>>>19;u=l+h|0;s^=u<<18|u>>>14;
      u=a+d|0;b^=u<<7|u>>>25;u=b+a|0;c^=u<<9|u>>>23;u=c+b|0;d^=u<<13|u>>>19;u=d+c|0;a^=u<<18|u>>>14;
      u=f+e|0;g^=u<<7|u>>>25;u=g+f|0;h^=u<<9|u>>>23;u=h+g|0;e^=u<<13|u>>>19;u=e+h|0;f^=u<<18|u>>>14;
      u=k+j|0;l^=u<<7|u>>>25;u=l+k|0;i^=u<<9|u>>>23;u=i+l|0;j^=u<<13|u>>>19;u=j+i|0;k^=u<<18|u>>>14;
      u=s+q|0;m^=u<<7|u>>>25;u=m+s|0;o^=u<<9|u>>>23;u=o+m|0;q^=u<<13|u>>>19;u=q+o|0;s^=u<<18|u>>>14}
    t[0]=a;t[1]=b;t[2]=c;t[3]=d;t[4]=e;t[5]=f;t[6]=g;t[7]=h;t[8]=i;t[9]=j;t[10]=k;t[11]=l;t[12]=m;t[13]=o;t[14]=q;t[15]=s;for(let w=0;w<16;w++)t[w]+=z[w]};
  const melange=()=>{for(let w=0;w<16;w++)t[w]=X[L-16+w];for(let i=0;i<2*r;i++){for(let w=0;w<16;w++)t[w]^=X[i*16+w];salsa();Y.set(t,(i>>1)*16+(i&1?r*16:0))}X.set(Y)};
  for(let q=0;q<p;q++){const o=q*128*r;for(let i=0;i<L;i++)X[i]=dv.getUint32(o+i*4,true);for(let i=0;i<N;i++){V.set(X,i*L);melange()}for(let i=0;i<N;i++){const j=(X[L-16]&N-1)*L;for(let w=0;w<L;w++)X[w]^=V[j+w];melange()}for(let i=0;i<L;i++)dv.setUint32(o+i*4,X[i],true)}
  return derive(mdp,B,n)}
const memo={};const creds=c=>memo[c]||=(async()=>{const k=await scrypt(enc.encode(c),enc.encode('ramure-compte-v1'),32768,8,1,80);return{id:hex(k.subarray(0,16)),token:hex(k.subarray(16,48)),key:await crypto.subtle.importKey('raw',k.slice(48),'AES-GCM',false,['encrypt','decrypt'])}})();
const passe=async(u,f)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(f)).arrayBuffer());
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},de64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function seal(k,id,o){const iv=crypto.getRandomValues(new Uint8Array(12)),z=await passe(enc.encode(JSON.stringify(o)),new CompressionStream('gzip')),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(id)},k.key,z)),n=c.length-16,u=new Uint8Array(12+c.length);u.set(iv);u.set(c.subarray(n),12);u.set(c.subarray(0,n),28);return b64(u)}
async function unseal(k,id,t){const u=de64(t),c=new Uint8Array(u.length-12);c.set(u.subarray(28));c.set(u.subarray(12,28),u.length-28);return JSON.parse(dec.decode(await passe(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:enc.encode(id)},k.key,c)),new DecompressionStream('gzip'))))}
// l'empreinte ne sert qu'à voir, sur ce téléphone, si une carte a changé : elle ne part jamais
const melange53=(s,g)=>{let a=0xdeadbeef^g,b=0x41c6ce57^g;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)};
const empreinte=o=>{const s=JSON.stringify([o.r,o.s]);return s.length+'.'+melange53(s,1)+melange53(s,2)};
const hasard=n=>{const m=Math.floor(256/n)*n;for(;;){const v=crypto.getRandomValues(new Uint8Array(1))[0];if(v<m)return v%n}};

/* ---------- les modules du PC ---------- */
const MODS={},require=n=>({fs,path,'./chiffre.js':{creds,seal,unseal,empreinte,hasard}})[n]||MODS[n];
/*MODULES*/
const sync=MODS['./sync.js'],{okId}=sync,compte=MODS['./compte.js']('',(u,o)=>fetch(u,{...o,cache:'no-store',credentials:'omit'}));

/* ---------- réglages, cartes, historique ---------- */
const D='cartes',H='compte';let cfg={base:{},compte:null},timer=null,state='',at=0,why='',busy=null,again=false;const suivi={etat:[],change:[]};
const saveCfg=()=>fs.writeFileSync('reglages.json',JSON.stringify(cfg)),tell=()=>suivi.etat.forEach(f=>f()),change=()=>suivi.change.forEach(f=>f());
const vlist=id=>fs.readdirSync('versions/'+id).map(Number).filter(Boolean).sort((a,b)=>b-a);
function garde(id,cur){if(!cur||cur.bad)return;const l=vlist(id);if(l[0]&&Date.now()-l[0]<3e5)return;fs.writeFileSync(`versions/${id}/${cur.u||Date.now()}`,cur.t);for(const t of l.slice(29))fs.rmSync(`versions/${id}/${t}`)}
const jeter=f=>fs.rmSync(f),code=()=>cfg.compte;
const info=()=>({serveur:true,compte:cfg.compte&&{code:compte.show(cfg.compte),at,why},sync:null,state,local:'',places:[]});
function lancer(){if(busy){again=true;return busy}const c=code(),ref=cfg.base;if(!c)return Promise.resolve();
  busy=compte.sync({code:c,local:D,home:H,ref,trash:jeter,save:()=>{if(cfg.base===ref)saveCfg()}}).then(ch=>{if(cfg.base!==ref)return;state='ok';why='';at=Date.now();if(ch)change()},e=>{if(cfg.base!==ref)return;state=e.status===401?'code':'off';why=e.message}).finally(()=>{busy=null;tell();if(again){again=false;plan(200)}});return busy}
const plan=ms=>{if(!cfg.compte)return;clearTimeout(timer);timer=setTimeout(lancer,ms)};
async function sortir(){clearTimeout(timer);cfg.compte=null;cfg.base={};state='';why='';at=0;if(busy)await busy;fs.rmSync(H,{recursive:true});saveCfg()}
const api={VERSION:'/*VERSION*/',
  list:()=>fs.readdirSync(D).filter(f=>f.endsWith('.ramure')&&okId(f.slice(0,-7))).map(f=>{try{return JSON.parse(F.get(D+'/'+f))}catch{return null}}).filter(Boolean),
  save(id,json,b){if(!okId(id))throw Error('id');const cur=sync.read(D,id);let copie=false;if(cur&&!cur.bad&&b&&cur.u!==b){sync.put(D,sync.fork(cur));copie=true}garde(id,cur);sync.noTomb(D,id);sync.write(D,id+'.ramure',json);plan(1200);return copie},
  trash(id){if(!okId(id))throw Error('id');sync.setTomb(D,id,Date.now());jeter(`${D}/${id}.ramure`);plan(300)},
  versions(id){const n=x=>1+(x.children||[]).reduce((a,c)=>a+n(c),0);return vlist(id).map(t=>{try{return{t,n:api.version(id,t).roots.reduce((a,r)=>a+n(r),0)}}catch{return null}}).filter(Boolean)},version:(id,t)=>JSON.parse(F.get(`versions/${id}/${t}`)),
  sync:async()=>info(),ia:async(op,b)=>{if(!code())throw Error('il faut un compte Nuaji');return compte.ia(code(),op,b)},async iaFlux(op,b,dit){if(!code())throw Error('il faut un compte Nuaji');const a=api.coupe=new AbortController();await compte.flux(code(),op,b,dit,a.signal)},iaStop(){api.coupe?.abort()},
  async compte(op,arg){let created=false;if(op==='create'){const c=compte.newCode();await compte.create(c);await sortir();cfg.compte=c;saveCfg();created=true;await lancer()}
    else if(op==='login'){const c=compte.norm(arg);if(!c)throw Error('ce code n’est pas complet ou contient une erreur');await compte.check(c);await sortir();cfg.compte=c;saveCfg();await lancer()}
    else if(op==='now')await lancer();else if(op==='logout'){await lancer();await sortir()}else if(op==='delete'){if(code())await compte.remove(code());await sortir()}return{...info(),created}},
  lien(u){if(/^(https?:\/\/|mailto:)/i.test(u))fenetre(u,'_blank','noopener')},places:()=>[],theme(d){natif?.theme(!!d)},copy:async b=>navigator.clipboard.write([new ClipboardItem({'image/png':new Blob([b],{type:'image/png'})})]),
  maj:async()=>({version:api.VERSION,etat:'a-jour',notes:[]}),onMaj(){},onFerme(){},quitter(){},onState:f=>suivi.etat.push(f),onChange:f=>suivi.change.push(f),maintenant:()=>plan(150),vider,
  langue(v){if(v===undefined)return localStorage.r_langue||'';v?localStorage.r_langue=v:delete localStorage.r_langue;location.replace(voulue()==='en'?'en.html':'index.html')}};
const voulue=()=>{let l;try{l=localStorage.r_langue}catch{}return l||(/^fr/i.test(navigator.language)?'fr':'en')};

/* ---------- démarrage ---------- */
async function demarrer(){try{if(voulue()!==document.documentElement.lang&&!/[?&]reste/.test(location.search))return location.replace(voulue()==='en'?'en.html?reste':'index.html?reste')}catch{}
  // une seule fenêtre à la fois, sinon l'une écraserait les cartes de l'autre
  if(navigator.locks){const libre=await new Promise(ok=>navigator.locks.request('ramure',{ifAvailable:true},l=>{ok(!!l);if(l)return new Promise(()=>{})}));if(!libre){document.getElementById('attente').textContent=document.documentElement.lang==='en'?'Nuaji is already open in another tab. Close it, then reload this page.':'Nuaji est déjà ouvert dans un autre onglet. Ferme-le, puis recharge cette page.';return}}
  try{base=await ouvrir();await charger();navigator.storage?.persist?.()}catch(e){console.warn(e);base=null}
  try{cfg={...cfg,...JSON.parse(F.get('reglages.json')||'{}')}}catch{}
  window.api=api;const s=document.createElement('script');s.textContent=document.getElementById('code').textContent;document.body.append(s);document.getElementById('attente').remove();if(window.TEL?.pret)natif?.pret();
  plan(300);setInterval(()=>{if(!document.hidden)plan(0)},25000);addEventListener('online',()=>plan(300));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)return plan(150);window.toutEnregistrer?.();vider();clearTimeout(timer);lancer()});addEventListener('pagehide',()=>{window.toutEnregistrer?.();vider()});
  if(!natif&&'serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{let cache_=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){cache_=Date.now();return}r.update().catch(()=>{});
      // une nouvelle version est là : elle s'ouvre au retour d'une vraie absence, jamais pendant qu'on écrit
      if(api.neuve&&Date.now()-cache_>6e5&&!window.TEL?.occupe())location.reload()})}).catch(()=>{});
  navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(api.controle)api.neuve=true;api.controle=true});api.controle=!!navigator.serviceWorker?.controller}
if(window.__test)Object.assign(window.__test,{scrypt,creds,seal,unseal,F,hex});
demarrer()})();
