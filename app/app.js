'use strict';
const $=i=>document.getElementById(i),cv=$('cv'),ed=$('ed'),bar=$('bar'),pop=$('pop');
const FONT='"Anthropic Serif Text","Anthropic Serif","Source Serif 4",Georgia,serif',SANS='"Anthropic Sans Text","Anthropic Sans","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif';
// polices au choix, avec ce que chaque appareil a de plus proche
const PO={sans:'"Anthropic Sans Text","Anthropic Sans",-apple-system,"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif',rond:'ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold","Nunito","Trebuchet MS",system-ui,sans-serif',mono:'ui-monospace,Menlo,"Cascadia Mono",Consolas,monospace',main:'Noteworthy,"Segoe Print","Bradley Hand","Ink Free",cursive'};
const POL=[['serif','Serif'],['sans','Sans'],['rond','Arrondie'],['mono','Machine'],['main','Manuscrite']],fam=(n,d=FONT)=>PO[n.po]||(n.po==='serif'?FONT:d);
// une case est en gras, en italique ou soulignée quand tout son texte l'est
const enTout=(n,m)=>{if(!n.f||!n.text)return false;const l=rcut(okRuns(n.text,n.f),typed(n.text)?.len||0,n.text.length);return l.length>0&&l.every(r=>mp(r[1]).L.includes(m))};
function styleTout(m){const l=picked().filter(n=>n.text);if(!l.length)return;const on=l.every(n=>enTout(n,m));change(()=>l.forEach(n=>{const f=okRuns(n.text,n.f).map(([k,x])=>{const a=mp(x);a.L=a.L.replace(m,'')+(on?'':m);return[k,ms(a)]});plain(f)?delete n.f:n.f=rjoin(f)}))}
const PAL=['#C2542D','#16796F','#3A62C4','#A33A72','#5B7A1E','#7650C0','#A8701A','#56697A'];
const I={maps:'<path d="M4 6h16M4 12h10M4 18h13"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',more:'<circle cx="5" cy="12" r=".9"/><circle cx="12" cy="12" r=".9"/><circle cx="19" cy="12" r=".9"/>',
plus:'<path d="M12 5v14M5 12h14"/>',child:'<path d="M3 12h7M17 9v6M14 12h6"/><circle cx="17" cy="12" r="5"/>',sib:'<rect x="4" y="4" width="16" height="6" rx="3"/><path d="M12 14v6M9 17h6"/>',
task:'<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.6-5"/>',note:'<path d="M5 6h14M5 11h14M5 16h8"/>',focus:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle cx="12" cy="12" r="2.2"/>',
del:'<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7"/>'};
I.rev='<path d="M5 4.500h14a1.500 1.500 0 0 1 1.500 1.500v9.500a1.500 1.500 0 0 1-1.500 1.500h-6.500L8 20.500V17H5a1.500 1.500 0 0 1-1.500-1.500V6A1.500 1.500 0 0 1 5 4.500z"/><path d="M10 8.900a2.100 2.100 0 1 1 2.900 2c-.6.3-.9.7-.9 1.300M12 14.300v.1"/>';I.colo='<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.200 0 1.900-.8 1.900-1.800 0-1.200-.9-1.500-.9-2.600 0-1 .8-1.700 1.900-1.700H17a3.500 3.500 0 0 0 3.500-3.500c0-4.300-3.800-7.400-8.500-7.400z"/><circle class="k1" cx="7.600" cy="12" r="1.100"/><circle class="k2" cx="9.700" cy="7.900" r="1.100"/><circle class="k3" cx="14.300" cy="7.900" r="1.100"/><circle class="k4" cx="17" cy="10.900" r="1.100"/>';I.share='<path d="M12 14.500V3.500M8 7l4-3.800L16 7M7.500 10.500H6A1.500 1.500 0 0 0 4.500 12v7A1.500 1.500 0 0 0 6 20.500h12a1.500 1.500 0 0 0 1.500-1.500v-7a1.500 1.500 0 0 0-1.500-1.500h-1.500"/>';I.gear='<circle cx="12" cy="12" r="3"/><path d="M10.300 3.200h3.400l.5 2.500 1.700 1 2.400-.8 1.700 2.900-1.900 1.700v2l1.900 1.700-1.700 2.900-2.400-.8-1.700 1-.5 2.500h-3.400l-.5-2.500-1.700-1-2.400.8L4 15.200l1.900-1.700v-2L4 9.800l1.700-2.900 2.400.8 1.700-1z" transform="translate(0 -.500)"/>';I.centrer='<circle cx="12" cy="12" r="6.500"/><path d="M12 2.500v5M12 16.500v5M2.500 12h5M16.500 12h5"/>';I.clock='<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>';I.edit='<path d="M4.5 19.5l1-4.200L16 4.800a1.900 1.900 0 0 1 2.700 0l.5.5a1.900 1.900 0 0 1 0 2.700L8.700 18.500z"/>';I.size='<path d="M3 18.500 8.200 5.500l5.200 13M4.800 14h6.800M15.500 18.500l2.900-7 2.900 7M16.500 16.200h3.800"/>';I.police='<path d="M4 18.500 9.500 5.500 15 18.500M6 14h7M17 18.500c-1.300 0-2.200-.8-2.200-1.900 0-1.600 1.900-2 5.200-2v-1c0-1.200-.8-1.900-2-1.900-1.100 0-1.900.5-2.200 1.400M20 14v4.500"/>';I.v='<rect x="8.5" y="3.5" width="7" height="5" rx="2"/><rect x="3" y="15.5" width="6" height="5" rx="2"/><rect x="15" y="15.5" width="6" height="5" rx="2"/><path d="M12 8.5V12M6 15.5V12h12v3.5"/>';I.c='<rect x="8" y="3" width="8" height="4.500" rx="2"/><path d="M12 7.500v3M12 14.500v2.500"/><rect x="6" y="10.500" width="12" height="4" rx="2"/><rect x="6" y="17" width="12" height="4" rx="2"/>';I.f='<path d="M2.500 7h19"/><rect x="3.500" y="4.500" width="4.500" height="5" rx="1.600"/><rect x="10" y="4.500" width="4.500" height="5" rx="1.600"/><rect x="16.500" y="4.500" width="4.500" height="5" rx="1.600"/><path d="M5.700 9.500v4.500M12.200 9.500v9M18.700 9.500v6.500"/>';I.l='<rect x="3" y="3" width="9" height="4.500" rx="1.800"/><path d="M5.500 7.500v11.500h4M5.500 12.500h4M12.500 12.500h7M12.500 19h7"/>';I.etoile='<path d="M11 3.500c.7 4.600 2.900 6.800 7.500 7.500-4.600.7-6.800 2.900-7.500 7.500-.7-4.600-2.900-6.800-7.500-7.500 4.600-.7 6.800-2.900 7.500-7.500z"/><path d="M18.800 15.500c.3 1.900 1.100 2.700 3 3-1.900.3-2.700 1.100-3 3-.3-1.900-1.100-2.700-3-3 1.900-.3 2.700-1.100 3-3z"/>';I.h='<rect x="8.5" y="9.5" width="7" height="5" rx="2"/><path d="M8.5 12C5 12 6.500 6 3 6M8.500 12C5 12 6.500 18 3 18M15.500 12C19 12 17.500 6 21 6M15.500 12C19 12 17.500 18 21 18"/>';I.r='<rect x="3" y="9.5" width="7" height="5" rx="2"/><path d="M10 12c5 0 4-6 10-6M10 12h10M10 12c5 0 4 6 10 6"/>';
const V=()=>doc.mode==='v'||doc.mode==='c',LI=()=>doc.mode==='f'||doc.mode==='l',etape=n=>doc.mode==='f'&&n._d===1; // frise et arbre : des listes en retrait
const ic=n=>`<svg class="i" viewBox="0 0 24 24">${I[n]}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const N=(text='',children=[],x={})=>({id:uid(),text,children,...x});

/* ---------- stockage ---------- */
const web=!window.api;if(web)document.body.classList.add('web');
const store=window.api||{list:()=>{try{return JSON.parse(localStorage.ramure||'[]')}catch{return[]}},
 save:(i,j)=>{const l=store.list().filter(d=>d.id!==i);l.push(JSON.parse(j));localStorage.ramure=JSON.stringify(l)},
 trash:i=>{localStorage.ramure=JSON.stringify(store.list().filter(d=>d.id!==i))},theme(){}};
const pref=(k,v)=>{try{if(v===undefined)return localStorage['r_'+k];localStorage['r_'+k]=v}catch{}};
let docs=[],doc,sel=null,undo=[],redo=[],view={x:0,y:0,z:1},dark=false,focus=false,saveT,editing=null;
function saveNow(){clearTimeout(saveT);saveT=0;if(!doc)return;try{const old=doc._b;const cp=store.save(doc.id,JSON.stringify(doc),old);doc._b=doc.updated;delete doc._w;if(cp===true){toast('Carte modifiée sur un autre appareil : les deux versions sont gardées');reload()}}catch(e){toast('Enregistrement impossible : '+e.message)}}
const touch=()=>{doc.updated=Date.now();clearTimeout(saveT);saveT=setTimeout(saveNow,300)};
// tout ce qui est en cours d'écriture : case, note, texte du document
function toutEnregistrer(){closePop();commit();if(saveT)saveNow()}window.toutEnregistrer=toutEnregistrer;
addEventListener('beforeunload',toutEnregistrer);
// à la fermeture, la fenêtre reste le temps que les cartes partent vers le compte
let fermeT;store.onFerme?.(p=>{if(p==='sync')occupe(new Promise(()=>{}));const f=$('fin');for(const e of document.body.children)if(e!==f)e.inert=true;f.dataset.p=p;f.querySelector('b').textContent=p==='hors'?'Pas de connexion':'Synchronisation de tes cartes…';f.querySelector('span').textContent=p==='hors'?'Tout est enregistré sur cet ordinateur et partira à la prochaine ouverture.':'Nuaji se ferme juste après.';clearTimeout(fermeT);if(p==='hors')f.classList.add('show');else fermeT=setTimeout(()=>f.classList.add('show'),180);setTimeout(()=>f.classList.add('long'),3500)});
$('fin').querySelector('button').onclick=()=>store.quitter();
// une autre machine a modifié le dossier partagé
function reload(){if(editing||window.enChantier){setTimeout(reload,800);return}if(saveT)saveNow();let l;try{l=store.list().filter(valid)}catch{return}l.forEach(d=>d._b=d.updated);
  const cur=l.find(d=>d.id===doc?.id);if(cur&&cur.updated===doc.updated)l[l.indexOf(cur)]=doc;else if(!cur&&doc?._w&&!l.length)l.push(doc);docs=l;
  if(docs.includes(doc))return renderMaps();const s=sel,v={...view};if(cur){doc=null;open(cur);cam=null;Object.assign(view,v);applyView();if(get(s))select(s,false)}else{doc=null;docs[0]?open(docs[0]):newDoc()}}
const nameOf=d=>(d.roots[0]?.text||'').split('\n')[0]||'Sans titre';

/* ---------- sélection ---------- */
const multi=new Set(),many=()=>multi.size>1&&multi.has(sel),isSel=n=>many()?multi.has(n.id):sel===n.id;
const picked=()=>many()?visible().filter(n=>multi.has(n.id)):get(sel)?[get(sel)]:[];
const tops=()=>{const l=picked();return l.filter(n=>!l.some(m=>m!==n&&inside(n,m)))};

/* ---------- arbre ---------- */
let map=new Map();
function index(){map=new Map();const w=(n,p,r,d)=>{n._p=p;n._r=r;n._d=d;map.set(n.id,n);n.children.forEach(c=>w(c,n,r,d+1))};doc.roots.forEach(r=>w(r,null,r,0));corpser();teintes(doc.roots)}
// les paragraphes et les listes du document ne font pas de cases : sur la carte, ils sont la description de leur titre.
// une carte sans presque aucun titre garde ses paragraphes en cases, sinon il ne resterait rien à voir
function corpser(){for(const r of doc.roots){let t=0;const w=n=>{let e=true;for(const c of n.children)e=w(c)&&e;n._corps=!!n.co&&!n.task&&e;if(!n._corps)t++;return n._corps},z=n=>{n._corps=false;n.children.forEach(z)};w(r);if(t<4)z(r)}}
const ens=n=>n.children.filter(c=>!c._corps),caseDe=n=>{while(n?._corps)n=n._p;return n};
// la description d'une case : sa note, puis ses paragraphes et ses listes
function unites(n){const o=n.note?[{p:'',t:n.note}]:[],w=(l,d)=>{let q=0;for(const c of l)if(c._corps){q=c.co==='o'?q+1:0;o.push({n:c,p:'  '.repeat(d)+(c.co==='u'?'• ':q?q+'. ':''),t:c.text});w(c.children,d+1)}};w(n.children,0);return o}
const aDesc=n=>!!n.note||n.children.some(c=>c._corps),descr=n=>unites(n).map(u=>u.p+u.t).join('\n');
// ce qui a changé dans la description retourne à sa place ; les autres paragraphes gardent leur mise en forme
function poserDescr(n,v){const U=unites(n);if(!U.some(u=>u.n)){v?n.note=v:delete n.note;delete n.nf;return}
  const L=v.split('\n'),T=U.map(u=>(u.p+u.t).split('\n')),eg=(l,k)=>l.every((x,i)=>L[k+i]===x);let i=0,a=0,j=U.length,b=L.length;while(i<j&&a+T[i].length<=b&&eg(T[i],a))a+=T[i++].length;while(j>i&&b-T[j-1].length>=a&&eg(T[j-1],b-T[j-1].length))b-=T[--j].length;
  const M=U.slice(i,j),R=L.slice(a,b).filter(x=>x.trim());if(M.length===1&&R.length&&(!M[0].n||R.length===1)){const u=M[0];if(!u.n){n.note=R.join('\n');delete n.nf}else{const x=R[0].startsWith(u.p)?R[0].slice(u.p.length):R[0].trim();if(u.n.f){u.n.f=rebase(u.n.text,x,u.n.f);if(plain(u.n.f))delete u.n.f}u.n.text=x}return}
  let av=U.slice(0,i).findLast(u=>u.n)?.n,h=av?av._p:n,k=av?h.children.indexOf(av)+1:Math.max(0,n.children.findIndex(c=>c._corps));
  for(const x of R){const m=/^\s*(?:([•-])|\d+[.)])\s+/.exec(x);insert(N(m?x.slice(m[0].length):x.trim(),[],{co:m?m[1]?'u':'o':'p'}),h,k++)}
  for(const u of M){if(!u.n){delete n.note;delete n.nf;continue}const q=u.n._p,x=q.children.indexOf(u.n);if(x>=0)q.children.splice(x,1,...u.n.children);for(const c of u.n.children)c._p=q}}
const get=i=>map.get(i);
const clean=(k,v)=>k[0]==='_'?undefined:v;
const snap=()=>JSON.stringify([doc.roots,doc.txt||null],clean);
const JS=JSON.stringify;JSON.stringify=(o,f,s)=>JS(o,f||clean,s);
let avT=0;function push(s=snap()){avT=libre()?1e9:total();undo.push({s,sel});if(undo.length>200)undo.shift();redo=[]}
function change(fn){push();fn();done()}
function done(){if(avT<1e9&&!enSwap&&total()>Math.max(MAX_,avT)&&undo.length){const u=undo.pop(),[a0,t0]=JSON.parse(u.s),n=total()-avT;doc.roots=a0;if(t0)doc.txt=t0;else delete doc.txt;sel=u.sel;setTimeout(()=>mur({n}))}index();for(const i of multi)if(!get(i))multi.delete(i);if(sel&&!get(sel))sel=null;touch();render()}
let enSwap=false;function swap(a,b){commit();if(!a.length)return;b.push({s:snap(),sel});const u=a.pop();{const[a0,t0]=JSON.parse(u.s);doc.roots=a0;if(t0)doc.txt=t0;else delete doc.txt}sel=u.sel;multi.clear();enSwap=true;try{done()}finally{enSwap=false}renderMaps();reveal()}
const inside=(n,a)=>{for(;n;n=n._p)if(n===a)return true;return false};
function tidy(n,p){delete n.x;delete n.y;if(p._p){delete n.c;delete n.side}else{if(!n.c)n.c=nextColor(p);if(!n.side)n.side=nextSide(p)}}
function nextColor(p){const u=PAL.map(c=>p.children.filter(k=>k.c===c).length);return PAL[u.indexOf(Math.min(...u))]}
function nextSide(p){if(doc.mode==='r'||LI())return'R';const c=p.children.filter(k=>k.side),r=c.filter(k=>k.side==='R').length;return r<=c.length-r?'R':'L'}
function insert(n,p,i=p.children.length){tidy(n,p);p.children.splice(i,0,n)}
function detach(n){const l=n._p?n._p.children:doc.roots;l.splice(l.indexOf(n),1)}
const NOIR='#000000',GRIS='#85878C';let baseCol=pref('base')||NOIR;
function tone(c,k=.32){if(c===NOIR)return dark?T().ink:c;if(!dark)return c;const h=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return'#'+h.map(v=>Math.round(v+(255-v)*k).toString(16).padStart(2,'0')).join('')}
const T=()=>dark?{bg:'#18191b',ink:'#ececea',mute:'#a0a2a6',root:'#ececea',on:'#18191b'}:{bg:'#fbfbfa',ink:'#232426',mute:'#6d6f73',root:'#232426',on:'#fbfbfa'};
// propre = seulement les couleurs choisies, sans la couleur de base des réglages
function raw(n,propre){for(;n;n=n._p){if(n.color)return n.color;if(n._ac&&auto()&&(doc.couleurs||!racine(n).color))return n._ac;if(n._d===1)return n._p.color||(propre||baseCol==='multi'||auto()?null:baseCol)}return null}
// coloration intelligente : une couleur par grande partie, au premier niveau où la carte se divise vraiment,
// sans reprendre une couleur déjà choisie à la main. Le reste de la branche en hérite.
const racine=n=>{while(n._p)n=n._p;return n},auto=()=>doc.couleurs??baseCol==='multi';
function teintes(R){const eff=n=>{delete n._ac;n.children.forEach(eff)};for(const r of R){eff(r);let l=r.children;while(l.length===1&&l[0].children.length)l=l[0].children;const pris=new Set(l.map(n=>n.color).filter(Boolean));
    l.forEach((n,i)=>{if(n.color)return;const c=n.c&&!pris.has(n.c)?n.c:PAL.find(c=>!pris.has(c))||PAL[i%PAL.length];pris.add(c);n._ac=c})}}
function colorer(){commit();doc.couleurs=!auto();if(doc.couleurs)delete doc.dcol;touch();render(true);toast(doc.couleurs?'Une couleur par grande partie':'Couleurs retirées')}
// fond choisi : 'none', '#couleur' (vif) ou 's#couleur' (clair)
const okFill=f=>f==='none'||/^s?#[0-9a-f]{6}$/i.test(f||'');
const lum=c=>{const[r,g,b]=[1,3,5].map(i=>{const v=parseInt(c.slice(i,i+2),16)/255;return v<=.04?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const blend=(c,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*k+parseInt(b.slice(i,i+2),16)*(1-k)).toString(16).padStart(2,'0')).join('');
const fillHex=f=>f[0]==='s'?blend(tone(f.slice(1)),T().bg,dark?.3:.2):tone(f);
// une seule teinte par partie : pastel pour le fond, soutenue pour le texte, toujours lisible l'une sur l'autre
const teinte=c=>!!c&&c!==NOIR&&c!==GRIS,pastel=(c,d)=>blend(tone(c),T().bg,(dark?[.34,.32,.24,.19]:[.26,.24,.17,.13])[Math.min(d,3)]);
const contraste=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const encres=new Map();function encre(c,fond){const k=c+fond+dark;if(encres.has(k))return encres.get(k);let v=dark?tone(c,.45):c;for(let i=0;i<24&&contraste(v,fond)<5.2;i++)v=blend(v,dark?'#ffffff':'#000000',.93);encres.set(k,v);return v}
function look(n){const t=T(),c=colOf(n),w=raw(n),tint=dark?tone(w||'#888888',.62):mix(w||'#555555'),f=okFill(n.fill)?n.fill:null;
  if(f&&f!=='none'){const h=fillHex(f),q=n.color||f.slice(-7);if(f[0]==='s'&&teinte(q))return{fill:h,ink:encre(q,h)};return{fill:h,ink:lum(h)>.36?(n._d===1&&f[0]==='s'&&!dark?tint:'#232426'):(n._d===1&&f[0]==='s'?tint:'#fbfbfa')}}
  if(bare||f==='none')return{fill:null,ink:teinte(w)?encre(w,t.bg):w&&n._d<2?tint:t.ink};
  if(n._d===0)return{fill:n.color?c:t.root,ink:t.on};
  if(teinte(w)){const h=n._d===1||V()?pastel(w,n._d):null;return{fill:h,ink:encre(w,h||t.bg)}}
  if(n._d===1)return{fill:blend(c,t.bg,dark?.2:.13),ink:tint};
  return{fill:V()?blend(c,t.bg,dark?.09:.06):null,ink:t.ink}}
const colOf=n=>{const c=raw(n);return c?tone(c):T().root};

/* ---------- mesure + disposition ---------- */
const mc=document.createElement('canvas').getContext('2d');
// échelle des tailles : chaque niveau descend d'un cran sous son parent, sauf réglage propre
const SZ=[30,24,20,17,15,13.5,12],PMIN=8,PMAX=400,own=n=>Number.isInteger(n.size)&&n.size>=0&&n.size<SZ.length||n.size>=PMIN&&n.size<=PMAX;
// n.size : 0 à 6 = cran de l'échelle (anciennes cartes), 8 à 400 = taille libre
const below=f=>f<=12?f:f>30?Math.max(30,Math.round(f*.8)):SZ.find(s=>s<f*.95)||12;
const si=n=>own(n)?n.size<SZ.length?SZ[n.size]:n.size:n._p?below(si(n._p)):SZ[1];
const STEPS=[8,9,10,11,12,13.5,15,17,20,24,30,36,42,48,56,64,72,84,96,120,144,180,220,280,340,400];
const stepSz=(f,k)=>k>0?STEPS.find(s=>s>f)||PMAX:STEPS.findLast(s=>s<f)||PMIN;
const stc={};
const capOf=s=>{if(!s.cap){mc.font=s.q;const m=mc.measureText('H');s.cap=m.actualBoundingBoxAscent;s.up=(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent-s.cap)/2}return s.cap};
const st=n=>{const i=si(n),d=Math.min(n._d,2),v=V(),w=d<2||own(n)&&i>=30?600:400,g=enTout(n,'b'),it=enTout(n,'i'),so=enTout(n,'u'),po=n.po in PO?n.po:'',k=[i,d,v,w,g,it,so,po].join();if(!stc[k]){const f=i,[px,py,m]=[[1.15,.68,v?13.7:16],[.92,.52,v?12:17],v?[.72,.42,13]:[.29,.36,20]][d];const w2=g?700:w;stc[k]={f,w:w2,it,so,fa:po?PO[po]:'',q:`${it?'italic ':''}${w2} ${f}px ${PO[po]||FONT}`,px:Math.round(f*px),py:Math.round(f*py),m:Math.round(f*m),l:Math.round(f*1.38)}}return stc[k]};
function wrap(t,s,live){const cutEnd=x=>live?x:x.trimEnd();mc.font=s.q;const out=[];for(const para of t.split('\n')){let l='';for(let w of para.split(live?/(?<=\s)/:/(?<=\s)(?![?!:;»])/)){ // « ? » ne reste pas seul à la ligne
  
  if(l&&mc.measureText(cutEnd(l+w)).width>s.m){out.push(l);l=''}
  while(w.length>1&&mc.measureText(cutEnd(w)).width>s.m){let i=w.length;while(i>1&&mc.measureText(w.slice(0,i)).width>s.m)i--;out.push(w.slice(0,i));w=w.slice(i)}
  l+=w}out.push(l)}return out.map(cutEnd)}
// un texte long est montré par son début ; « Descriptions » le montre en entier, dans une case plus large que haute
const LONG_=140,debut=t=>{const s=t.replace(/\s+/g,' ').trim(),p=/^.{12,100}?[.!?:](?=\s)/u.exec(s)?.[0].replace(/\s*[.:]$/,'');return(p||s.slice(0,90).replace(/[\s,;:]+\S*$/,''))+'…'};
const large=(t,f,m)=>Math.round(Math.max(m,Math.min(760,Math.sqrt(t.length*f*f*1.9)))),sds={};
const sdOf=(n,s,t)=>{const f=Math.max(10.5,Math.min(15,s.f*.84)),m=large(t,f,s.m),k=[f,m,s.fa].join();return sds[k]||={f,m,q:`400 ${f}px ${s.fa||FONT}`,l:Math.round(f*1.42)}};
const tableaux=n=>{const o=[],w=x=>{for(const t of x.tb||[])o.push(t.map(l=>l.join(' | ')).join('\n'));x.children.forEach(c=>c._corps&&w(c))};w(n);return o};
function size(n){let s=st(n);const ecr=editing?.id===n.id,t0=disp(n)||(ecr?'Idée':'Sans titre');const qt=quant();n._cut=!ecr&&t0.length>Math.max(LONG_,qt);const t=n._cut?qt?t0.slice(0,Math.max(LONG_,qt)).replace(/\s+\S*$/,'')+'…':debut(t0):t0;if(t.length>LONG_&&!ecr)s={...s,m:large(t,s.f,s.m)};n._l=wrap(t,s,ecr);n._lw=n._l.map(l=>mc.measureText(l).width);n._tw=Math.max(8,...n._lw);n._dl=null;n._ic=n._cut||aDesc(n);
  if(qt){let d=[descr(n),...tableaux(n)].filter(Boolean).join('\n');if(d){if(d.length>qt)d=qt<200?debut(d):d.slice(0,qt).replace(/\s+\S*$/,'')+'…';const q=n._sd=sdOf(n,s,d);n._dl=wrap(d,q);n._tw=Math.max(n._tw,...n._dl.map(l=>mc.measureText(l).width))}}
  n._ox=s.px+(n.task?s.f+7:0);n._w=n._ox+n._tw+s.px+(n._ic?14:0);n._h=n._l.length*s.l+s.py*2+(n._dl?n._dl.length*n._sd.l+5:0)}
const kids=n=>n.collapsed?[]:ens(n);
const gap=n=>n._d===0?22:n._d===1?12:9;
// Range des frères : chaque sous-arbre a un contour par niveau. Les écarts sont rendus symétriques,
// donc le parent tombe exactement au milieu et l'enfant central exactement dessous.
function pack(ks,g,serre){const m=ks.length;if(!m)return{o:[],L:[],R:[]};const pos=[0],R=[...ks[0].R];
  for(let i=1;i<m;i++){let c=-1e9;const k=ks[i];for(let d=0;d<k.L.length&&d<R.length;d++)c=Math.max(c,R[d]-k.L[d]+g);pos.push(c);k.R.forEach((v,d)=>R[d]=Math.max(R[d]??-1e9,v+c))}
  let p=pos.slice(1).map((v,i)=>v-pos[i]);if(!serre)p=p.map((v,i)=>Math.max(v,p[p.length-1-i]));const hi=Math.max(...p);if(!serre&&p.length>1&&hi*p.length<=p.reduce((a,v)=>a+v,0)*1.7)p=p.map(()=>hi); // écarts égaux dès que la carte ne s'élargit pas trop
  const tot=p.reduce((a,v)=>a+v,0),o=[-tot/2];p.forEach(v=>o.push(o.at(-1)+v));const L=[],Q=[];ks.forEach((k,i)=>{k.L.forEach((v,d)=>L[d]=Math.min(L[d]??1e9,v+o[i]));k.R.forEach((v,d)=>Q[d]=Math.max(Q[d]??-1e9,v+o[i]))});return{o,L,R:Q}}
const flat=c=>({L:[Math.min(...c.L)],R:[Math.max(...c.R)]});
// une grande carte ne s'étale plus sans fin : à partir d'un niveau, les cases descendent en listes sous leur titre.
// on garde la profondeur qui laisse la carte la plus grosse une fois entière à l'écran
function layoutV(r){const l=[];(function f(n){size(n);n._b=[n._ox,n._w];l.push(n);kids(n).forEach(f)})(r);if(l.length<=40)return dispoV(r,99);
  const note_=k=>{dispoV(r,k);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const n of l){a=Math.min(a,n._x);b=Math.max(b,n._x+n._w);c=Math.min(c,n._y);d=Math.max(d,n._y+n._h)}return tel?Math.min(390/(b-a),700/(d-c)):Math.min(1300/(b-a),760/(d-c))};
  let m=99,z=note_(99);if(z<.4)for(const k of[4,3,2,1]){const v=note_(k);if(v>z*1.08){z=v;m=k}}dispoV(r,m)}
function dispoV(r,prof){const row=[],cp=doc.mode==='c';
  const droite=n=>n._w+Math.max(0,...kids(n).map(c=>24+droite(c)-n._w));
  const h=n=>{[n._ox,n._w]=n._b;row[n._d]=Math.max(row[n._d]||0,n._h);const k=kids(n);n._stk=n._lst=false;if(k.length&&n._d>=prof){(function f(x){[x._ox,x._w]=x._b;x._stk=false;x._lst=kids(x).length>0;kids(x).forEach(f)})(n);return{L:[-n._w/2],R:[droite(n)-n._w/2]}}
    const cs=k.map(h);n._stk=cp&&n._d>0&&k.length>1&&k.every(c=>!kids(c).length);let w=n._w/2;
    if(n._stk){const m=Math.max(...k.map(c=>c._w));k.forEach(c=>{c._ox+=(m-c._w)/2;c._w=m});w=Math.max(w,m/2);return{L:[-w],R:[w]}}
    const q=pack(cs,n._d?32:38,prof<99);k.forEach((c,i)=>c._o=q.o[i]);const c={L:[-w,...q.L],R:[w,...q.R]};return cp?flat(c):c};h(r);
  const li=(n,x,y)=>{n._s=1;n._x=x;n._y=y;let b=y+n._h;for(const c of kids(n))b=li(c,x+24,b+(kids(c).length?13:9));return b};
  const p=(n,cx,y)=>{if(n._lst)return void li(n,cx-n._w/2,y);n._s=1;n._x=cx-n._w/2;n._y=y;if(n._stk){let yy=y+n._h+24;for(const c of kids(n)){p(c,cx,yy);yy+=c._h+10}return}for(const c of kids(n))p(c,cx+c._o,y+row[n._d]+(n._d?40:52))};p(r,r.x,r.y-r._h/2)}
// rangée dans une pile ou une liste : ses voisines sont au-dessus et en dessous
const pile_=n=>V()&&!!(n?._p?._stk||n?._p?._lst);
// à l'horizontale, l'axe est le point d'attache du trait : milieu de la case, ou soulignement
function layoutH(r){const h=n=>{size(n);const q=pack(kids(n).map(h),gap(n));kids(n).forEach((c,i)=>c._o=q.o[i]);const u=n._d>=2;return flat({L:[u?-n._h:-n._h/2,...q.L],R:[u?3:n._h/2,...q.R]})};
  const p=(n,x,a,sd)=>{n._s=sd;n._x=sd>0?x:x-n._w;n._y=n._d>=2?a-n._h:a-n._h/2;for(const c of kids(n))p(c,sd>0?n._x+n._w+44:n._x-44,a+c._o,sd)};
  size(r);r._x=r.x-r._w/2;r._y=r.y-r._h/2;for(const sd of[1,-1]){const l=kids(r).filter(c=>(c.side==='L')===(sd<0)),q=pack(l.map(h),gap(r));l.forEach((c,i)=>p(c,r.x+sd*(r._w/2+66),r.y+q.o[i],sd))}}
// frise : les grandes parties se suivent sur un axe, leurs détails pendent dessous ; arbre : tout descend en retrait
function layoutL(r){const pose=(n,x,y)=>{size(n);n._s=1;n._x=x;n._y=y;let b=y+n._h,w=x+n._w;for(const c of kids(n)){const q=pose(c,x+(n._d?24:30),b+(c._d===1?20:c._d===2?11:7));b=q.b;w=Math.max(w,q.w)}return{b,w}};
  if(doc.mode==='l')return size(r),void pose(r,r.x-r._w/2,r.y-r._h/2);
  size(r);r._s=1;r._x=r.x-r._w/2;r._y=r.y-r._h/2;let x=r._x+r._w+56;for(const c of kids(r)){size(c);x=Math.max(x,pose(c,x,r.y-c._h/2).w+46)}}
function layout(){mapLabels();doc.roots.forEach(V()?layoutV:LI()?layoutL:layoutH)}
function visible(){const o=[],w=n=>{o.push(n);kids(n).forEach(w)};doc.roots.forEach(w);return o}
const ay=n=>n._d>=2?n._y+n._h:n._y+n._h/2;
function edge(n){const p=n._p,S=Math.sign;
  if(V()&&p._stk){const x=p._x+p._w/2,y=p._y+p._h-1,e=n._y+1;return`M${x} ${y}L${x} ${y}Q${x} ${y} ${x} ${y}L${x} ${y}Q${x} ${y} ${x} ${y}L${x} ${y}Q${x} ${y} ${x} ${y}L${x} ${e}`}
  if(V()&&p._lst){const x=p._x+11,y=p._y+p._h-1,e=n._y+Math.min(n._h/2,18),q=Math.min(8,(e-y)/2),z=`L${x+q} ${e}Q${x+q} ${e} ${x+q} ${e}`;return`M${x} ${y}L${x} ${e-q}Q${x} ${e} ${x+q} ${e}${z}${z}L${n._x+2} ${e}`}
  if(V()){const x2=n._x+n._w/2,c1=p._x+p._w/2,x1=Math.abs(c1-x2)<1?x2:c1,y1=p._y+p._h-1,y2=n._y,m=y2-(p._d?20:26),r=Math.min(12,Math.abs(x2-x1)/2),d=S(x2-x1)*r;
    return`M${x1} ${y1}L${x1} ${m-r}Q${x1} ${m} ${x1+d} ${m}L${x2-d} ${m}Q${x2} ${m} ${x2} ${m+r}L${x2} ${y2}Q${x2} ${y2} ${x2} ${y2}L${x2} ${y2}`}
  if(LI()){const fin=n._d>=2?n._x+n._w:n._x,y2=ay(n);if(etape(n)){const l=kids(p),a=l[l.indexOf(n)-1]||p,x=a._x+a._w,y=n._y+n._h/2,z=`L${x} ${y}Q${x} ${y} ${x} ${y}`;return`M${x} ${y}${z}${z}${z}L${n._x} ${y}`}
    const x1=p._x+(p._d?11:16),y1=p._y+p._h+(p._d>=2?1:-1),r=Math.min(9,Math.abs(y2-y1)/2);return`M${x1} ${y1}L${x1} ${y2-r}Q${x1} ${y2} ${x1+r} ${y2}L${x1+r} ${y2}Q${x1+r} ${y2} ${x1+r} ${y2}L${x1+r} ${y2}Q${x1+r} ${y2} ${x1+r} ${y2}L${fin} ${y2}`}
  const s=n._s,x1=s>0?p._x+p._w-(p._d?0:2):p._x+(p._d?0:2),y1=ay(p),x2=s>0?n._x:n._x+n._w,y2=ay(n),m=x2-s*(p._d?22:32),r=Math.min(12,Math.abs(y2-y1)/2),d=S(y2-y1)*r;
  return`M${x1} ${y1}L${m-s*r} ${y1}Q${m} ${y1} ${m} ${y1+d}L${m} ${y2-d}Q${m} ${y2} ${m+s*r} ${y2}L${x2} ${y2}Q${x2} ${y2} ${x2} ${y2}L${n._d>=2?(s>0?n._x+n._w:n._x):x2} ${y2}`}
// les branches les plus éloignées passent dessous : chaque couleur reste lisible sur le tronc commun
const far=n=>V()?Math.abs(n._x+n._w/2-n._p._x-n._p._w/2):Math.abs(ay(n)-ay(n._p));
const under=v=>v.filter(n=>n._p).sort((a,b)=>far(b)-far(a));
const ew=n=>n._d===1?3:n._d===2?2:1.6;

/* ---------- rendu ---------- */
function inner(n,exp){if(cache&&!exp&&voile(n))return interro(n);const s=st(n),t=T(),c=colOf(n);let o='',ink=t.ink;
  const k=look(n),rx=n._d===0?Math.min(24,n._h/2):n._d===1?Math.min(12,n._h/2):9;ink=k.ink;
  o+=`<rect width="${n._w}" height="${n._h}" rx="${rx}" fill="${k.fill||(!V()&&n._d>1?'transparent':t.bg)}"/>`;
  if(bare&&!exp&&isSel(n))o+=k.fill?`<rect x="-4" y="-4" width="${n._w+8}" height="${n._h+8}" rx="${rx+4}" fill="none" stroke="${t.mute}" stroke-width="1.6"/>`:`<rect width="${n._w}" height="${n._h}" rx="${rx}" fill="${t.ink}" fill-opacity=".08"/>`;
  if(!bare&&!exp&&isSel(n))o+=`<rect x="-4" y="-4" width="${n._w+8}" height="${n._h+(n._d>1&&!V()?9:8)}" rx="${n._d===0?Math.min(28,n._h/2+4):n._d===1?16:V()?13:9}" fill="none" stroke="${c}" stroke-width="1.8" ${n._d===0?'stroke-opacity=".45"':''}/>`;
  if(n.task){const r=s.f/2,y=s.py+s.l/2,x=n._ox-r-7;o+=`<g ${exp?'':`data-task="${n.id}"`}><circle cx="${x}" cy="${y}" r="${r}" fill="${n.task==='done'?ink:'transparent'}" stroke="${ink}" stroke-width="1.4"/>${n.task==='done'?`<path d="M${x-r*.45} ${y}l${r*.35} ${r*.38} ${r*.6}-${r*.75}" fill="none" stroke="${k.fill||t.bg}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`:''}</g>`}
  if(exp||editing?.id!==n.id)n._l.forEach((l,i)=>{o+=`<text x="${n._ox+(n._tw-n._lw[i])/2}" y="${s.py+s.l*(i+.5)+capOf(s)/2}" font-size="${s.f}" font-weight="${s.w}"${s.fa?` font-family="${s.fa.replace(/"/g,"'")}"`:''}${s.it?' font-style="italic"':''} fill="${ink}" ${n.task==='done'||!n.text?'opacity=".55"':''} ${n.task==='done'||s.so?`text-decoration="${n.task==='done'?'line-through':'underline'}"`:''} xml:space="preserve">${esc(l)}</text>`});
  if(n._dl){const q=n._sd,y=s.py+n._l.length*s.l+5;n._dl.forEach((l,i)=>{o+=`<text x="${n._ox}" y="${y+q.l*(i+.5)+capOf(q)/2}" font-size="${q.f}" font-weight="400"${s.fa?` font-family="${s.fa.replace(/"/g,"'")}"`:''} fill="${ink}" opacity=".82" xml:space="preserve">${esc(l)}</text>`})}
  if(n._ic)o+=`<g ${exp?'':`data-note="${n.id}"`}><rect x="${n._ox+n._tw+5}" y="${s.py}" width="16" height="${s.l}" fill="transparent"/><path d="M${n._ox+n._tw+8} ${s.py+s.l/2-3}h8m-8 3.5h8m-8 3.5h5" fill="none" stroke="${ink}" stroke-width="1.2" stroke-linecap="round" opacity=".7"/></g>`;
  const btn=(sd,k)=>{const sk=pile_(n)||n._lst,x=sk?n._w+13:V()?n._w/2:sd>0?n._w+13:-13,y=sk?n._h/2:V()?n._h+13:n._d>=2?n._h:n._h/2,shut=k==='fold'&&n.collapsed,cnt=shut?countV(n):0;
    return`<g ${exp?'':`data-${k}="${n.id}" data-s="${V()?'':sd}"`} class="${k}${shut?' shut':''}"><circle cx="${x}" cy="${y}" r="15" fill="transparent"/><circle cx="${x}" cy="${y}" r="8" fill="${shut?c:t.bg}" stroke="${c}" stroke-width="1.3"/>`+(shut?`<text x="${x}" y="${y+3.3}" font-size="9.5" font-weight="600" text-anchor="middle" fill="${n._d===0||dark?'#18191b':'#fff'}">${cnt}</text>`:`<path d="M${x-3.4} ${y}h6.8${k==='add'?`M${x} ${y-3.4}v6.8`:''}" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`)+'</g>'};
  if(!exp){if(rvo&&ss?.q&&n.id===(cache||vuC))o+=`<rect x="-5" y="-5" width="${n._w+10}" height="${n._h+10}" rx="${rx+5}" fill="none" stroke="${cache?ACC:VERT}" stroke-width="2.4"/>`;const p=pastille(n);if(p)o+=`<circle cx="${n._w-1}" cy="1" r="5.500" fill="${COUL[p]}" stroke="${t.bg}" stroke-width="2"/>`}
  if(n.collapsed&&ens(n).length)o+=btn(n._d?n._s:1,'fold');
  return o}
function mix(c){return'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.68).toString(16).padStart(2,'0')).join('')}
const count=n=>n.children.reduce((a,c)=>a+1+count(c),0);
// le curseur « Texte » : des titres seuls jusqu'à toutes les descriptions écrites en entier dans la carte
const TEXTE=[0,110,280,650,1e9],NTEXTE=['Titres seuls','Première phrase','Un extrait','Presque tout','Tout le texte'],quant=()=>TEXTE[doc.desc|0]||0;
const curseur_=()=>`<label class="curt"><span>Texte</span><input type="range" min="0" max="4" step="1" value="${doc.desc|0}" aria-label="Quantité de texte dans la carte" aria-valuetext="${NTEXTE[doc.desc|0]}"><b>${NTEXTE[doc.desc|0]}</b></label>`;
function lierCurseur(e){const i=e.querySelector('input');i.oninput=()=>{const v=+i.value;if(v===(doc.desc|0))return;commit();v?doc.desc=v:delete doc.desc;e.querySelector('b').textContent=NTEXTE[v];i.setAttribute('aria-valuetext',NTEXTE[v]);i.style.setProperty('--p',v*25+'%');touch();render();fit();vib?.('toucher')};i.style.setProperty('--p',i.value*25+'%');i.onkeydown=x=>x.stopPropagation()}
const countV=n=>ens(n).reduce((a,c)=>a+1+countV(c),0);
const els=new Map(),eds=new Map();
function el(t){return document.createElementNS('http://www.w3.org/2000/svg',t)}
function render(still){if(!doc)return;etatsRev();layout();cv.classList.toggle('still',!!still);let ne=0,nt=0;
  const vis=visible(),keep=new Set(vis.map(n=>n.id)),s=sel&&get(sel);
  for(const[m]of[[els],[eds]])for(const[k,e]of m)if(!keep.has(k)){still||m.size>160?e.remove():partir(e,m===eds);m.delete(k)}
  for(const n of vis){let g=els.get(n.id);const dim=focus&&s&&!many()&&!inside(n,s)&&!inside(s,n);
    if(!g){g=el('g');g.dataset.id=n.id;els.set(n.id,g);$('nodes').append(g);if(n._p&&n._p._ex!==undefined&&!still&&vis.length<400)g._ne=ne++}
    g.setAttribute('class','n'+(isSel(n)?' sel':'')+(dim?' dim':'')+(voile(n)>1?' cache':''));g.style.opacity='';g.style.transform=`translate(${n._x}px,${n._y}px)`;const h=inner(n);if(g._h!==h){g.innerHTML=h;g._h=h}n._ex=1;if(g._ne!==undefined){naitre(g,n,g._ne);delete g._ne}
    if(n._p){let e=eds.get(n.id);let nv=false;if(!e){e=el('path');eds.set(n.id,e);$('edges').append(e);nv=n._p._ex!==undefined&&!still&&vis.length<400}e.setAttribute('stroke',colOf(n));e.setAttribute('stroke-width',ew(n));e.setAttribute('class',(dim?'dim':'')+(voile(n)>1?' cache':''));const d=edge(n);if(e._d!==d){e._d=d;e.setAttribute('d',d);e.style.d=`path("${d}")`}if(nv)pousser(e,nt++)}
    else{const e=eds.get(n.id);if(e){e.remove();eds.delete(n.id)}}}
  const ord=under(vis).map(n=>n.id),key=ord.join();if($('edges').k!==key){$('edges').k=key;$('edges').append(...ord.map(i=>eds.get(i)))}
  $('title').textContent=nameOf(doc);$('bCol').classList.toggle('on',auto());if($('bdesc').v!==doc.id+(doc.desc|0)){const i=$('bdesc').querySelector('input');if(!i||+i.value!==(doc.desc|0)){$('bdesc').innerHTML=curseur_();lierCurseur($('bdesc'))}$('bdesc').v=doc.id+(doc.desc|0)}renderBar();placeEd();renderPlus();if($('bMode').m!==doc.mode){$('bMode').m=doc.mode;$('bMode').innerHTML=ic(doc.mode)}drawMini();drawDoc()}
function applyView(){$('world').setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.z})`);$('zv').textContent=Math.round(view.z*100)+' %';placeEd();drawMini()}
// la caméra glisse vers sa cible ; tout geste de l'utilisateur l'arrête
let cam=null,camRaf=0;const still_=matchMedia('(prefers-reduced-motion:reduce)');
function glide(x,y){if(still_.matches){cam=null;view.x=x;view.y=y;return applyView()}cam={x,y};if(!camRaf)camRaf=requestAnimationFrame(step)}
function step(){camRaf=0;if(!cam)return;const dx=cam.x-view.x,dy=cam.y-view.y;if(Math.hypot(dx,dy)<.6){view.x=cam.x;view.y=cam.y;cam=null}else{view.x+=dx*.2;view.y+=dy*.2;camRaf=requestAnimationFrame(step)}applyView()}
function zoomAt(z,x=W()/2,y=HE()/2){cam=null;z=Math.min(3,Math.max(.04,z));view.x=x-(x-view.x)*z/view.z;view.y=y-(y-view.y)*z/view.z;view.z=z;applyView()}
function bounds(){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const n of visible()){a=Math.min(a,n._x);b=Math.min(b,n._y);c=Math.max(c,n._x+n._w);d=Math.max(d,n._y+n._h)}return{x:a,y:b,w:c-a,h:d-b}}
function fit(){cam=null;const b=bounds(),z0=Math.min(1.1,(W()-120)/b.w,(HE()-170)/b.h);
  if(doc.roots.length===1){const r=doc.roots[0],e=Math.max(r.x-b.x,b.x+b.w-r.x),z1=Math.min(z0,(W()-120)/2/e);if(doc.mode!=='r'&&!LI()&&z1>=z0*.7){b.x=r.x-e;b.w=2*e}} // l'idée centrale au milieu de l'écran
  const z=Math.min(1.1,(W()-120)/b.w,(HE()-170)/b.h);view.z=Math.max(.04,z);view.x=W()/2-(b.x+b.w/2)*view.z;view.y=HE()/2-(b.y+b.h/2)*view.z;applyView()}
function reveal(){const n=get(sel);if(!n)return;const v=cam||view,m=editing?90:50,L=W(),H=HE(),x=n._x*view.z+v.x,y=n._y*view.z+v.y,w=n._w*view.z,h=n._h*view.z;let dx=0,dy=0;
  if(w>L-2*m||x+w>L-m)dx=L-m-x-w;else if(x<m)dx=m-x;if(h>H-160||y+h>H-95)dy=H-95-y-h;else if(y<m+14)dy=m+14-y;if(dx||dy)glide(v.x+dx,v.y+dy)}
function select(i,rev=true){sel=caseDe(get(i))?.id||i;multi.clear();render();if(rev)reveal();suivreDoc(sel)}

/* ---------- édition ---------- */
function edit(id,o={}){commit();const n=get(id);if(!n)return;sel=id;multi.clear();editing={t:performance.now(),id,old:snap(),isNew:o.isNew,was:n.text};ed.hidden=false;ed.value=n.text;render();reveal();ed.focus({preventScroll:true});o.end?ed.setSelectionRange(1e6,1e6):ed.select()}
// rappel sous la case pendant la saisie, jusqu'à ce que « Maj + Entrée » ait servi trois fois
let ligneVue=+pref('ligne')||0;
function aideLigne(){const b=$('lig'),n=editing&&ligneVue<3&&get(editing.id);b.classList.toggle('on',!!n);if(!n)return;const k=dark+'';if(b._k!==k){b._k=k;const q=touches('Shift+Enter');b.innerHTML=`<svg width="${q.w}" height="${q.h}" viewBox="0 0 ${q.w} ${q.h}">${q.svg}</svg><span>à la ligne</span>`}
  b.style.left=(n._x+n._w/2)*view.z+view.x+'px';b.style.top=(n._y+n._h)*view.z+view.y+12+'px'}
function placeEd(){aideLigne();if(!editing)return;const n=get(editing.id);if(!n)return;const s=st(n),t=T();capOf(s);
  const lg=Math.min(n._tw+3,s.m+3);Object.assign(ed.style,{left:n._x*view.z+view.x+(n._ox-1.5+(n._tw+3-lg)/2)*view.z+'px',top:n._y*view.z+view.y+(s.py-s.up)*view.z+'px',width:lg+'px',height:n._l.length*s.l+4+'px',font:s.q.replace('px ',`px/${s.l}px `),transform:`scale(${view.z})`,color:look(n).ink,textAlign:'center'})}
function commit(){if(!editing)return;const e=editing,n=get(e.id);editing=null;ed.hidden=true;if(!n)return render();n.text=n.text.trim();if(n.f){n.f=rebase(e.was,n.text,n.f);if(plain(n.f))delete n.f}
  if(!n.text&&e.isNew){const d=undo.pop()?.sel;sel=d&&d!==n.id&&get(d)?d:n._p?n._p.id:doc.roots.find(r=>r!==n)?.id||null;if(n._p||doc.roots.length>1)detach(n);done();return reveal()}
  if(!e.isNew&&n.text!==e.was)push(e.old);done();if(!n._p)renderMaps()}
ed.oninput=()=>{const n=get(editing.id);n.text=ed.value;render(true);reveal()};
ed.onblur=()=>commit();
ed.onmousedown=e=>{if(editing&&performance.now()-editing.t<600)e.preventDefault()};
ed.onkeydown=e=>{e.stopPropagation();if(e.isComposing)return;
  if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();commit();cv.focus();return}
  if(e.key==='Enter'&&e.shiftKey&&ligneVue<3){pref('ligne',++ligneVue);aideLigne()}
  const a=e.key==='Enter'&&e.shiftKey?null:actOf(e);
  if(a?.id==='undo'&&editing.isNew&&!ed.value){e.preventDefault();commit();cv.focus();return}
  if(a&&['child','sib','sibBefore'].includes(a.id)){e.preventDefault();commit();a.f()}
  else if(e.key==='Escape'){e.preventDefault();const n=get(editing.id);n.text=editing.was;commit();cv.focus()}};
function addChild(id=sel,side){commit();if(!permis())return;const p=get(id);if(!p)return addRoot();clicSon();push();p.collapsed=false;const n=N();if(side&&!p._p)n.side=side;insert(n,p);index();edit(n.id,{isNew:true})}
function addSib(before){commit();if(!permis())return;const s=get(sel);if(!s)return addRoot();if(!s._p)return addChild();clicSon();push();const n=N();if(own(s))n.size=s.size;if(s.side)n.side=s.side;insert(n,s._p,s._p.children.indexOf(s)+(before?0:1));index();edit(n.id,{isNew:true})}
function addRoot(x=(W()/2-view.x)/view.z,y=(HE()/2-view.y)/view.z,from){commit();if(!permis())return;clicSon();push();const n=N('',[],{x,y});if(from&&own(from))n.size=from.size;doc.roots.push(n);index();edit(n.id,{isNew:true})}
function remove(){let l=picked();if(!l.length)return;const keep=doc.roots.every(r=>l.includes(r))?doc.roots[0]:null;l=l.filter(n=>n!==keep);
  if(!l.length){toast('La dernière idée centrale ne peut pas être supprimée');return}
  const t=l.filter(n=>!l.some(m=>m!==n&&inside(n,m))),f=t[0],b=f._p?f._p.children:doc.roots,i=b.indexOf(f),up=f._p;
  change(()=>{t.forEach(detach);sel=(keep||(t.length===1&&(b[i]||b[i-1]))||up)?.id||null;multi.clear()});const nb=t.flatMap(sous).length,n_=undo.length,d_=doc;if(!tel&&nb>1)toast(nb+' cases supprimées',()=>{if(doc===d_&&undo.length===n_)swap(undo,redo)})}
const cyc={undefined:'todo',todo:'done',done:undefined};
function task(id){const l=id?[get(id)]:picked();if(l[0])change(()=>{const v=cyc[l[0].task];l.forEach(n=>n.task=v)})}
function fold(id=sel){const n=get(id);if(n&&ens(n).length)change(()=>{n.collapsed=!n.collapsed;if(n.collapsed&&sel&&inside(get(sel),n))sel=n.id})}

/* ---------- barre contextuelle, menus ---------- */
const B=[['child','child',()=>addChild()],['sib','sib',()=>addSib()],['edit','edit',()=>edit(sel,{end:true})],['size','Taille du texte',()=>sizes()],['police','Police et style',()=>polices()],['color','Couleur du trait et du texte',()=>colors()],['fill','Couleur du fond',()=>fills()],['task','task',()=>task()],['note','note',()=>note()],['focus','focus',()=>toggleFocus()],['rev','M’interroger sur cette case',()=>reviser(sel)],['del','del',()=>remove()]];
B.forEach(([k,t,f])=>{const b=document.createElement('button');b.title=t;b.dataset.t=t;b.setAttribute('aria-label',t);b.dataset.k=k;b.innerHTML=k==='color'?'<i class="dot"></i>':k==='fill'?'<i class="dot sq"></i>':ic(k);b.onclick=e=>{commit();f(e)};bar.append(b)});
function renderBar(){const n=get(sel);racineCSS.classList.toggle('verrou',verrou());bar.classList.toggle('show',!!n&&!editing&&!verrou());if(!n)return;bar.querySelector('[data-k=color] .dot').style.background=colOf(n);{const f=look(n).fill,q=bar.querySelector('.sq');q.style.background=f||'none';q.classList.toggle('vide',!f)}for(const b of bar.children){const k=b.dataset.k;b.hidden=many()&&['child','sib','edit','note','focus','rev'].includes(k);b.classList.toggle('on',k==='task'&&!!n.task||k==='note'&&aDesc(n)||k==='focus'&&focus||k==='police'&&!!n.po)}}
function openPop(html,near){pop.innerHTML=html;pop.hidden=false;const r=near.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';pop.style.top=Math.max(8,Math.min(HE()-h-8,r.top>HE()/2?r.top-h-10:r.bottom+8))+'px'}
let popEnd=null;function closePop(){if(pop.hidden)return;const f=popEnd;popEnd=null;pop.hidden=true;f&&f()}
const NOMS=[[NOIR,'Noir'],[GRIS,'Gris'],['#BE2F3B','Rouge'],['#C2542D','Orange'],['#A8701A','Ocre'],['#5B7A1E','Vert'],['#16796F','Bleu sarcelle'],['#3A62C4','Bleu'],['#7650C0','Violet'],['#A33A72','Rose'],['#56697A','Ardoise']];
const nomCol=c=>NOMS.find(x=>x[0]===c)?.[1]||'';
// liste de couleurs, une par ligne : g = [{t:onglet,l:[[valeur,nom,teinte]]}], v = valeur en place
function nuancier(g,v,go,ouvre,libre){const pareil=c=>(c||'').toLowerCase()===(v||'').toLowerCase();let k=Math.max(0,g.findIndex(x=>x.l.some(m=>m[0]&&pareil(m[0]))));const perso=!!v&&!g.some(x=>x.l.some(m=>pareil(m[0])));
  const html=()=>`<div class="cth">${g.map((x,i)=>`<button data-g="${i}" class="${i===k&&!perso?'on':''}">${x.t}</button>`).join('')}<label class="${perso?'on':''}">Personnalisée<input type="color" value="${/#/.test(v||'')?v.slice(-7):libre}" aria-label="Autre couleur"></label></div>${g[k].l.map(([c,t,h])=>`<button class="mi cl" data-c="${c}" title="${t}"><i class="ech${h?'':' vide'}" style="${h?'background:'+h:''}"></i><span>${t}</span>${pareil(c)?'<svg class="i" viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>':''}</button>`).join('')}`;
  const lie=()=>{pop.querySelectorAll('.cl').forEach(b=>b.onclick=()=>{closePop();go(b.dataset.c)});pop.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{k=+b.dataset.g;pop.innerHTML=html();lie()});pop.querySelector('input').onchange=e=>{closePop();go(e.target.value)}};
  if(ouvre(html())!==false)lie()}
const setAll=(k,v)=>{const l=picked();if(l.length)change(()=>l.forEach(n=>{v?n[k]=v:delete n[k]}))};
function colors(){closePop();const n=get(sel);nuancier([{t:'Couleurs',l:[['','Automatique',null],...NOMS.map(([c,t])=>[c,t,tone(c)])]}],n?.color||'',v=>setAll('color',v),h=>openPop(h,bar.querySelector('[data-k=color]')),'#3a62c4')}
function fills(){closePop();const n=get(sel),de=p=>[['','Automatique',null],['none','Sans fond',null],...NOMS.map(([c,t])=>[p+c,t,fillHex(p+c)])];nuancier([{t:'Claires',l:de('s')},{t:'Vives',l:de('')}],n?.fill||'',v=>setAll('fill',v),h=>openPop(h,bar.querySelector('[data-k=fill]')),'#f3d38a')}
// police et style : la même liste pour une case de la carte et un bloc du document
function polices(near=bar.querySelector('[data-k=police]'),d){closePop();const n=d?d.n:get(sel);if(!n)return;const def=d?d.def:'serif',ici=()=>n.po in PO||n.po==='serif'?n.po:def;
  openPop(POL.map(([k,t])=>`<button class="mi po" data-p="${k}"><span style="font-family:${fam({po:k}).replace(/"/g,"'")}">${t}</span><small>${ici()===k?'✓':''}</small></button>`).join('')+(d?'':`<hr><div class="row gis">${[['b','<b>G</b>','Gras'],['i','<em>I</em>','Italique'],['u','<u>S</u>','Souligné']].map(([m,h,t])=>`<button data-m="${m}" title="${t}" aria-label="${t}" class="${enTout(n,m)?'on':''}">${h}</button>`).join('')}</div>`),near);
  pop.querySelectorAll('.po').forEach(b=>b.onclick=()=>{const v=b.dataset.p===def?'':b.dataset.p;closePop();d?d.go(v):setAll('po',v)});pop.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{styleTout(b.dataset.m);polices(near)})}
const SN=[['Titre',0],['Grand',1],['Moyen',3],['Petit',5]];
function sizes(){closePop();const near=bar.querySelector('[data-k=size]'),num=v=>String(v).replace('.',','),set=f=>{const l=picked();if(l.length)change(()=>l.forEach(n=>{const v=f(n);if(v==null)delete n.size;else n.size=v}));draw();reveal()},draw=()=>{const n=get(sel);if(!n)return closePop();const i=si(n),o=own(n);
  openPop('<div class="row sz">'+SN.map(([t,k],q)=>`<button data-v="${k}" class="${o&&i===SZ[k]?'on':''}" style="font-size:${[19,17,14.5,12.5][q]}px">${t}</button>`).join('')+`<i></i><button data-z="-1" title="Réduire" aria-label="Réduire" ${i<=PMIN?'disabled':''}>−</button><input id="szIn" inputmode="decimal" value="${num(i)}" title="De ${PMIN} à ${PMAX}" aria-label="Taille du texte, de ${PMIN} à ${PMAX}"><button data-z="1" title="Agrandir" aria-label="Agrandir" ${i>=PMAX?'disabled':''}>+</button><i></i><button data-v="auto" class="${o?'':'on'}" title="Un peu plus petit que la case du dessus">Auto</button></div>`,near);
  pop.querySelectorAll('button').forEach(b=>b.onclick=()=>set(n=>b.dataset.v==='auto'?null:b.dataset.z?stepSz(si(n),+b.dataset.z):SZ[b.dataset.v]));
  const e=$('szIn');e.onfocus=()=>e.select();const ok=()=>{const v=parseFloat(e.value.replace(',','.'));if(!isFinite(v)){e.value=num(si(get(sel)));return}const f=Math.round(Math.max(PMIN,Math.min(PMAX,v))*2)/2;if(f!==si(get(sel)))set(()=>f);else e.value=num(f)};
  e.onkeydown=k=>{k.stopPropagation();if(k.key==='Enter'){k.preventDefault();ok();$('szIn')?.focus()}else if(k.key==='ArrowUp'||k.key==='ArrowDown'){k.preventDefault();set(n=>stepSz(si(n),k.key==='ArrowUp'?1:-1));$('szIn')?.focus()}else if(k.key==='Escape'){closePop();cv.focus()}};e.onchange=ok};draw()}
function note(id=sel){closePop();const n=caseDe(get(id));if(!n)return;id=sel=n.id;render();const plus=tableaux(n).length||n.children.some(c=>c._corps);openPop(`${n._cut?`<p class="entier">${esc(n.text)}</p>`:''}<textarea placeholder="Écrire une description…" aria-label="Description"></textarea>${plus?`<button class="mi vdoc">${ic('note')}<span>${tableaux(n).length?'Voir dans le document, avec le tableau':'Voir dans le document'}</span></button>`:''}`,els.get(id));const t=pop.querySelector('textarea'),av=descr(n);t.value=av;
  if(t.scrollHeight>t.clientHeight){t.style.height=Math.min(t.scrollHeight,HE()*.45)+'px';const r=els.get(id).getBoundingClientRect(),h=pop.offsetHeight;pop.style.top=Math.max(8,Math.min(HE()-h-8,r.top>HE()/2?r.top-h-10:r.bottom+8))+'px'}if(!tel||!av&&!n._cut)t.focus();t.setSelectionRange(0,0);t.scrollTop=0;
  const vd=pop.querySelector('.vdoc');if(vd)vd.onclick=()=>{closePop();setVue('doc');if(dq.get(id)){const b=blk(id);b?.scrollIntoView({block:'start'});b?.classList.add('vu');setTimeout(()=>b?.classList.remove('vu'),1400)}};
  popEnd=()=>{const v=t.value.replace(/\s+$/,''),m=get(id);if(m&&v!==av.replace(/\s+$/,''))change(()=>poserDescr(m,v));cv.focus()};t.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')closePop()}}
function menu(items,near){openPop(items.map((m,i)=>m?`<button class="mi" data-i="${i}"><span>${m[0]}</span><small>${m[1]||''}</small></button>`:'<hr>').join(''),near);pop.querySelectorAll('.mi').forEach(b=>b.onclick=()=>{closePop();items[b.dataset.i][2]()})}
const main=()=>[...(vue==='doc'?docMenu():exports_()),null,...(web||tel?[]:[['Envoyer vers…','',()=>menu(sends(),$('bMore'))]]),['Importer…',kb('imp'),()=>impMenu()]];
const exports_=()=>[...(web?[]:[['PDF',kb('pdf'),()=>pdf('ask')]]),['Image PNG','',()=>png()],...(web||tel?[]:[['Copier l’image','',()=>png(true)]]),['Image SVG','',()=>down(svgOut(),'image/svg+xml','svg')],null,['Word (document)','',()=>down(docx(),'','docx')],['Markdown','',()=>down(md(),'text/markdown','md')],['Texte simple','',()=>down(doc.roots.map(r=>txt(r)).join('\n'),'text/plain','txt')],['OPML','',()=>down(opml(),'text/xml','opml')],['Fichier Nuaji',kb('save'),backup]];
const sends=()=>store.places().map(p=>[p.name,'PDF',()=>pdf(p.id)]);
async function pdf(to){commit();const d=dark;let s;dark=false;try{s=svgOut()}finally{dark=d;render()}toast('Création du PDF…');try{const r=await occupe(store.pdf({svg:s,name:nameOf(doc),to}));if(r.message)toast(r.message);else $('toast').classList.remove('show')}catch(e){toast('Export impossible : '+e.message)}}
$('bMore').onclick=()=>{if(!pop.hidden)return closePop();menu(main(),$('bMore'))};
const MODES={v:'Vertical',c:'Vertical compact',h:'Horizontal',r:'Vers la droite',f:'Frise',l:'Arbre'};
function setMode(m){commit();const o=doc.mode;doc.mode=m;pref('mode',m);if('rfl'.includes(m)||'rfl'.includes(o))doc.roots.forEach(r=>{r.children.forEach(c=>delete c.side);const k=r.children;k.forEach((c,i)=>c.side='rfl'.includes(m)||i<Math.ceil(k.length/2)?'R':'L')});spread();done();fit()}
// écarte les cartes flottantes qui se chevaucheraient dans la nouvelle disposition
function spread(){index();layout();const box=r=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;const w=n=>{a=Math.min(a,n._x);b=Math.min(b,n._y);c=Math.max(c,n._x+n._w);d=Math.max(d,n._y+n._h);kids(n).forEach(w)};w(r);return{a,b,c,d}},ok=[];
  for(const r of[...doc.roots].sort((p,q)=>p.x-q.x)){const k=box(r);let dx=0,hit;while(hit=ok.find(o=>k.a+dx<o.c+50&&k.c+dx>o.a-50&&k.b<o.d+30&&k.d>o.b-30))dx=hit.c+51-k.a;r.x+=dx;k.a+=dx;k.c+=dx;ok.push(k)}}
$('bMode').onclick=()=>{if(!pop.hidden)return closePop();openPop('<div class="row">'+Object.keys(MODES).map(m=>`<button data-m="${m}" class="${doc.mode===m?'on':''}" title="${MODES[m]}" aria-label="${MODES[m]}" style="width:44px;height:38px">${ic(m)}</button>`).join('')+'</div>',$('bMode'));pop.querySelectorAll('button').forEach(b=>b.onclick=()=>{closePop();setMode(b.dataset.m)})};
/* ---------- mises à jour ---------- */
let M=null,cherche=false;
async function majInfo(o){if(web)return;try{M=await store.maj(o)}catch{return}const b=$('bMaj'),p=M.etat==='prete'||M.etat==='installateur';b.hidden=!p;b.innerHTML=p?'<span>Version </span>'+esc(M.nouvelle):'';b.title='Mettre à jour Nuaji';if(!$('set').hidden&&!typing)drawSet()}
const majMot=()=>cherche?'Recherche…':M.etat==='prete'?`La version ${M.nouvelle} est prête.`:M.etat==='installateur'?`La version ${M.nouvelle} demande un nouvel installateur.`:M.etat==='erreur'?'Impossible de vérifier pour l’instant.':'Nuaji est à jour.';
function carteMaj(){const c=$('help').firstElementChild;rec=null;$('set').hidden=true;$('help').hidden=false;c.innerHTML=`<h2>Nuaji ${esc(M.nouvelle)}</h2><ul class="nv">${M.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul><div class="seg"><button class="oui">${M.etat==='prete'?'Redémarrer et mettre à jour':'Télécharger l’installateur'}</button><button class="non">Plus tard</button></div>`;
  c.querySelector('.oui').onclick=()=>{commit();if(saveT)saveNow();if(M.etat==='prete')store.maj('installer');else store.lien(M.lien)};c.querySelector('.non').onclick=()=>{$('help').hidden=true;cv.focus()};c.querySelector('.oui').focus({focusVisible:false})}
function nouveautes(){const c=$('help').firstElementChild;rec=null;$('set').hidden=true;$('help').hidden=false;c.innerHTML='<h2>Nouveautés</h2>'+NOUV.map(([v,d,l])=>`<h3>${v} <small>${d}</small></h3><ul class="nv">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('');c.scrollTop=0}
/* ---------- raccourcis ---------- */
const toggleFocus=()=>{focus=!focus;render()};
// g = utilisable même depuis un champ de texte
const ACT=[['child','Ajouter une branche','Enter',()=>addChild()],['sib','Ajouter à côté','Tab',()=>addSib()],['sibBefore','Ajouter à côté, avant','Shift+Tab',()=>addSib(true)],['edit','Modifier le texte','F2',()=>{if(sel)edit(sel,{end:true})}],['del','Supprimer','Delete',()=>remove()],
['fold','Replier ou déplier','Space',()=>fold()],['task','Tâche','Ctrl+Space',()=>task()],['note','Description','Ctrl+Shift+N',()=>note()],['focus','Concentration','Ctrl+E',toggleFocus,1],['all','Tout sélectionner','Ctrl+A',()=>{visible().forEach(n=>multi.add(n.id));sel=doc.roots[0].id;render()}],
['undo','Annuler','Ctrl+Z',()=>swap(undo,redo)],['redo','Rétablir','Ctrl+Y',()=>swap(redo,undo)],['mode','Vertical ou horizontal','Ctrl+L',()=>setMode(V()?'h':'v'),1],['colo','Coloration intelligente','Ctrl+D',()=>colorer(),1],['num','Numéros dans la carte','Ctrl+J',()=>setNum(doc.mnum==='auto'?'none':'auto'),1],['frames','Avec ou sans cadres','Ctrl+B',()=>frames(),1],
['fit','Recentrer la carte','Ctrl+0',()=>recentrer(),1],['zin','Zoom avant','Ctrl++',()=>zoomAt(view.z*1.2),1],['zout','Zoom arrière','Ctrl+-',()=>zoomAt(view.z/1.2),1],
['rev','Réviser','Ctrl+R',()=>reviser(),1],['new','Nouvelle carte','Ctrl+N',()=>newDoc(),1],['vue','Carte, document ou les deux','Ctrl+T',()=>setVue({carte:'doc',doc:'deux',deux:'carte'}[vue]),1],['maps','Mes cartes','Ctrl+M',()=>side(),1],['find','Rechercher','Ctrl+F',()=>search(true),1],['pdf','Exporter en PDF','Ctrl+P',()=>{if(!web)pdf('ask')},1],['save','Enregistrer une copie','Ctrl+S',()=>backup(),1],['imp','Importer','Ctrl+O',()=>imp(),1],['settings','Paramètres','Ctrl+,',()=>settings(),1],['help','Raccourcis','F1',()=>help(),1]].map(([id,label,def,f,g])=>({id,label,def,f,g}));
let keys={};try{keys=JSON.parse(pref('keys')||'{}')||{}}catch{}
const keyOf=a=>typeof keys[a.id]==='string'?keys[a.id]:a.def;
const FR={Enter:'Entrée',Space:'Espace',Shift:'Maj',Delete:'Suppr',Backspace:'Retour arrière',Insert:'Inser',PageUp:'Page préc.',PageDown:'Page suiv.',Home:'Début',End:'Fin'};
if(mac){Object.assign(FR,{Ctrl:'⌘',Alt:'⌥',Shift:'⇧',Backspace:'⌫',Delete:'⌦'});for(const[k,v]of[['redo','Ctrl+Shift+Z'],['task','Ctrl+Shift+T'],['del','Backspace']])ACT.find(a=>a.id===k).def=v}
const nice=k=>k?k.replace(/\+\+$/,'+plus').split('+').map(p=>p==='plus'?'+':FR[p]||p).join(' + '):'Aucun';
const kb=id=>nice(keyOf(ACT.find(a=>a.id===id)));
function combo(e){let k=e.key;if(['Control','Shift','Alt','Meta','AltGraph','Dead','Process'].includes(k)||e.getModifierState?.('AltGraph'))return null;let sh=e.shiftKey;const c=e.ctrlKey||e.metaKey;
  if(k===' ')k='Space';else if(k==='=')k='+';if(k.length===1){if(/^Digit\d$/.test(e.code)&&(c||e.altKey)&&!'+-,'.includes(k))k=e.code[5],sh=false;else if(/\p{L}/u.test(k))k=k.toUpperCase();else sh=false}
  return(c?'Ctrl+':'')+(e.altKey?'Alt+':'')+(sh?'Shift+':'')+k}
const actOf=e=>{const c=combo(e);return c&&ACT.find(a=>keyOf(a)===c)};
function tips(){for(const b of bar.children){const a=ACT.find(a=>a.id===b.dataset.t);if(a){b.title=`${a.label} (${nice(keyOf(a))})`;b.setAttribute('aria-label',b.title)}}
  for(const[i,t,k]of[['bMaps','Mes cartes','maps'],['bFind','Rechercher','find'],['bNew','Nouvelle carte','new'],['bRev','Réviser','rev'],['bMode','Disposition','mode'],['bSet','Paramètres','settings'],['bCol','Coloration intelligente','colo'],['zv','Recentrer la carte','fit'],['zc','Recentrer la carte','fit']]){$(i).title=`${t} (${kb(k)})`;$(i).setAttribute('aria-label',$(i).title)}}
const GEST=[['Niveaux, à côté du zoom','plier la carte à une profondeur donnée'],['Curseur, à côté du zoom','écrire plus ou moins de description dans la carte'],['Numéros, à côté du zoom','afficher, garder ou masquer I. A. 1.'],['Aperçu en bas à gauche','cliquer pour se déplacer'],['Survol d’une case','les + ajoutent autour'],['Glisser un + vers un autre +','déplacer la case à cet endroit'],['Clic sur la case choisie','modifier le texte'],['Taper directement','remplacer le texte'],['Maj + Entrée','nouvelle ligne pendant la saisie'],['Glisser dans le vide','sélectionner plusieurs cases'],['Ctrl + clic','ajouter à la sélection'],['Clic droit ou molette maintenus','se déplacer dans la carte'],['Glisser une case','la déplacer, dans le vide : la détacher'],['Double-clic dans le vide','nouvelle idée centrale'],['Flèches, Alt + flèches','naviguer, changer l’ordre'],['Ctrl + C, X, V','copier, couper, coller'],['Ctrl + molette','zoom']].map(([a,b])=>[pom(a),b]);
// touches dessinées comme sur un clavier : on suit le raccourci choisi, même s'il a été changé
function touches(c){const t=T(),fond=dark?'#303236':'#e6e6e3',bord=dark?'#1d1f21':'#cfcfcb',h=22;let x=0,o='';for(const k of c.replace(/\+\+$/,'+plus').split('+')){if(!k)continue;
    if(k==='Enter'){const p=(dy,f)=>`<path d="M${x+4} ${dy}h20a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-13a4 4 0 0 1-4-4v-7h-3a4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4z" fill="${f}"/>`;o+=p(1.6,bord)+p(0,fond)+`<path d="M${x+21.5} 6.500v5.500a1.500 1.500 0 0 1-1.500 1.500h-8m2.800-2.900-2.900 2.900 2.900 2.900" fill="none" stroke="${t.mute}" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>`;x+=32;continue}
    const s=k==='Shift'?'':k==='plus'?'+':FR[k]||k;mc.font=`600 11.5px ${FONT}`;const w=Math.max(22,s?Math.ceil(mc.measureText(s).width)+13:24);
    o+=`<rect x="${x}" y="1.600" width="${w}" height="${h}" rx="5" fill="${bord}"/><rect x="${x}" width="${w}" height="${h}" rx="5" fill="${fond}"/>`+(s?`<text x="${x+w/2}" y="15" text-anchor="middle" font-size="11.500" font-weight="600" fill="${t.mute}">${esc(s)}</text>`:`<path d="M${x+w/2} 5.500l5.200 5.500h-2.700v4.500h-5v-4.500h-2.700z" fill="none" stroke="${t.mute}" stroke-width="1.700" stroke-linejoin="round"/>`);x+=w+4}
  return{w:x-4,h:h+2,svg:o}}
let rec=null;
function help(){rec=null;$('help').hidden=false;drawHelp()}
function drawHelp(msg){const c=$('help').firstElementChild,y=c.scrollTop;c.innerHTML=`<h2>Raccourcis</h2><p>${msg?esc(msg):'Clique sur une touche pour la changer.'}</p><div class="keys">${ACT.map(a=>`<span>${a.label}</span><button data-a="${a.id}" class="key${rec===a.id?' on':''}">${rec===a.id?'Appuie…':esc(nice(keyOf(a)))}</button>`).join('')}</div><button class="reset">Rétablir les raccourcis d’origine</button><h3>Dans le document</h3><div class="gest">${[['Entrée','nouvelle partie du même niveau'],['Tab, Maj + Tab','descendre ou remonter d’un niveau'],['Ctrl + Entrée','ajouter un paragraphe sous le titre'],['Alt + ↑ ↓','déplacer une partie'],['Ctrl + B, I, U','gras, italique, souligné'],['Ctrl + Maj + X, H','barré, surligné'],['Ctrl + K','lien'],['Ctrl + Alt + 1 à 4, 0','partie, sous-partie, point, détail, paragraphe']].map(h=>`<b>${pom(h[0])}</b><span>${h[1]}</span>`).join('')}</div><h3>Souris et gestes</h3><div class="gest">${GEST.map(h=>`<b>${h[0]}</b><span>${h[1]}</span>`).join('')}</div>`;c.scrollTop=y;
  c.querySelectorAll('.key').forEach(b=>b.onclick=()=>{rec=rec===b.dataset.a?null:b.dataset.a;drawHelp();document.activeElement?.blur()});c.querySelector('.reset').onclick=()=>{keys={};rec=null;pref('keys','{}');tips();drawHelp('Raccourcis d’origine rétablis.')}}
function record(e){e.preventDefault();e.stopPropagation();if(e.key==='Escape'){rec=null;return drawHelp()}const c=combo(e);if(!c)return;const k=c.replace(/^(Ctrl\+|Alt\+|Shift\+)*/,'');
  if(/^Arrow/.test(k)||['Ctrl+C','Ctrl+X','Ctrl+V','Shift+Enter'].includes(c))return drawHelp(nice(c)+' est réservé à l’appli. Essaie une autre touche.');
  if(k.length===1&&!/^(Ctrl|Alt)/.test(c))return drawHelp(pom('Cette touche sert à écrire. Ajoute Ctrl ou Alt.'));
  const a=ACT.find(x=>x.id===rec),o=ACT.find(x=>x!==a&&keyOf(x)===c),old=keyOf(a);keys[a.id]=c;if(o)keys[o.id]=old;rec=null;pref('keys',JSON.stringify(keys));tips();drawHelp(o?`« ${o.label} » passe sur ${nice(old)}.`:`« ${a.label} » : ${nice(c)}.`)}
$('help').onclick=e=>{if(e.target===$('help')){rec=null;$('help').hidden=true;cv.focus()}};
/* ---------- paramètres ---------- */
let S=null,typing=false,folder=false,ask=false,wait=false,oubli='';
const etat=()=>S.state==='ok'?'Synchronisé à '+new Date(S.compte.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+'.':S.state==='code'?'Ce compte n’existe plus. Tes cartes restent sur cet appareil.':S.state==='off'?'En attente : '+S.compte.why+'. Tes cartes sont sur cet appareil.':'Synchronisation…';
async function compte(op,arg){if(wait)return;wait=true;let msg;try{commit();if(saveT)saveNow();S=await store.compte(op,arg);typing=folder=false;if(op==='create')msg='Compte créé, tes cartes sont synchronisées.'}catch(e){msg='Impossible : '+e.message+'.'}wait=false;ask=false;drawSet(msg)}
function copyCode(){const i=document.createElement('input');i.value=S.compte.code;document.body.append(i);i.select();document.execCommand('copy');i.remove()}
async function settings(){closePop();if(!web)try{S=await store.sync()}catch{S=null}typing=folder=ask=false;oubli='';$('set').hidden=false;drawSet();$('set').querySelector('button').focus({focusVisible:false})}
function drawSet(msg){const seg=(k,l,v)=>`<div class="seg">${l.map(([t,x])=>`<button data-k="${k}" data-v="${x}" class="${v===x?'on':''}">${t}</button>`).join('')}</div>`;
  const sw=[[NOIR,'Noir'],[GRIS,'Gris'],...PAL.map(c=>[c,nomCol(c)])].map(([c,t])=>`<button data-k="base" data-v="${c}" class="${baseCol===c?'on':''}" title="${t}" aria-label="${t}"><i class="dot" style="background:${tone(c)}"></i></button>`).join('')+`<button data-k="base" data-v="multi" class="${baseCol==='multi'?'on':''}" title="Une couleur par branche">Multicolore</button>`;
  let h=`<h2>Paramètres</h2>${formule()}<h3>Couleur de base des branches</h3><div class="sws">${sw}</div>${tel?'':`<h3>Apparence</h3>${seg('theme',[['Comme le système',''],['Clair','light'],['Sombre','dark']],pref('theme')||'')}`}${web||!store.langue?'':`<h3>Langue</h3>${seg('langue',[[tel?'Automatique':'Comme le système',''],['Fran\u00e7ais','fr'],['English','en']],store.langue())}`}<h3>Cadres autour des textes</h3>${seg('bare',[['Avec','0'],['Sans','1']],bare?'1':'0')}<h3>Numéros tapés à la main</h3>${seg('uni',[['Uniformiser','1'],['Garder les miens','0']],uni?'1':'0')}<p class="st">${uni?'Chaque niveau garde le même signe partout : I. puis A. puis 1.':'Les numéros restent comme tu les as tapés, même s’ils changent d’une partie à l’autre.'}</p><h3>Effets sonores</h3>${seg('sons',[['Avec','1'],['Sans','0']],sons?'1':'0')}${tel?`<h3>Vibrations</h3>${seg('vibre',[['Avec','1'],['Sans','0']],vibre?'1':'0')}`:`<h3>Curseurs</h3>${seg('curs',[['Nuaji','1'],['Système','0']],cursOn?'1':'0')}`}<h3>Pastilles de révision sur les cases</h3>${seg('dots',[['Avec','1'],['Sans','0']],pastilles?'1':'0')}<h3>Révisions passées</h3>${docs.some(aRevise)?`<div class="seg">${aRevise(doc)?`<button data-k="oubli" data-v="une">${oubli==='une'?'Confirmer ?':'Oublier celles de cette carte'}</button>`:''}<button data-k="oubli" data-v="tout">${oubli==='tout'?'Confirmer ?':'Oublier toutes les cartes'}</button></div><p class="st">Efface les questions déjà vues, les résultats et les pastilles. Tes cartes et tes cours restent. C’est définitif.</p>`:'<p class="st">Aucune révision enregistrée.</p>'}<h3>Sauvegarde</h3><div class="seg"><button data-k="sauve">Enregistrer toutes mes cartes</button><button data-k="rendre">Reprendre une sauvegarde</button></div><p class="st">Un seul fichier, à garder où tu veux : il passe d’un appareil à l’autre sans compte ni internet.</p>${tel?'':'<h3>Raccourcis clavier</h3><div class="seg"><button data-k="keys">Voir et modifier</button></div>'}`;
  if(M)h+=`<h3>Version ${esc(M.version)}</h3><div class="seg">${M.etat==='prete'||M.etat==='installateur'?'<button data-k="majgo">Mettre à jour</button>':tel?'':'<button data-k="majcherche">Chercher une mise à jour</button>'}<button data-k="nouv">Nouveautés</button></div><p class="st">${tel?'Les mises à jour s’installent toutes seules.':esc(majMot())}</p>`;
  if(S&&(S.compte||S.serveur))h+=S.compte?`<h3>Compte</h3><div class="code"><b>${esc(S.compte.code||'Code illisible')}</b><button data-k="copy">Copier</button></div><p>Sur l’autre appareil : Paramètres, « J’ai déjà un code ». Garde ce code : lui seul ouvre tes cartes.</p><p class="st">${esc(msg||etat())} <button data-k="compte" data-v="now" class="lnk">Synchroniser</button> <button data-k="compte" data-v="logout" class="lnk">Se déconnecter</button> <button data-k="suppr" class="lnk">${ask?'Confirmer la suppression du compte':'Supprimer le compte'}</button></p>`
    :`<h3>Compte</h3><p>Tes cartes sur tous tes appareils, sans e-mail ni mot de passe.</p>${typing?`<form class="log"><input id="codeIn" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24" autocomplete="off" aria-label="Code du compte"><button>Connexion</button></form>`:`<div class="seg"><button data-k="compte" data-v="create">Créer mon compte</button><button data-k="typing">J’ai déjà un code</button></div>`}${msg?`<p class="st">${esc(msg)}</p>`:''}`;
  if(S&&!S.compte&&(S.sync||folder||!S.serveur)){const a=S.sync?.id||'pc';h+=`<h3>Dossier partagé</h3><div class="seg wrap">${[['pc','Aucun'],...S.places.map(p=>[p.id,p.name+(p.ready?'':' (à installer)')]),['other','Autre dossier…']].map(([v,t])=>`<button data-k="sync" data-v="${v}" class="${a===v?'on':''}">${esc(t)}</button>`).join('')}</div><p class="st">${S.sync?(S.state==='ok'?'Synchronisé : ':'Dossier indisponible, reprise automatique : ')+esc(S.sync.dir):''} <button data-k="sync" data-v="open" class="lnk">Ouvrir le dossier</button></p>`}
  else if(S&&!S.compte&&!tel)h+=`<p class="st"><button data-k="folder" class="lnk">Utiliser plutôt OneDrive ou un dossier</button></p>`;
  $('set').firstElementChild.innerHTML=h;$('set').querySelectorAll('button').forEach(b=>b.onclick=async()=>{const{k,v}=b.dataset;let msg;if(!k)return;if(k==='compte')return compte(v);if(k==='copy'){copyCode();return drawSet('Code copié.')}if(k==='suppr'){if(ask)return compte('delete');ask=true;return drawSet('Les cartes seront effacées du serveur, mais resteront sur tes appareils.')}if(k==='sauve')return toutGarder();if(k==='rendre')return imp();if(k==='keys'){$('set').hidden=true;return help()}if(k==='oubli'){if(oubli!==v){oubli=v;return drawSet()}oubli='';oublierRev(v==='tout');drawSet();return toast('Révisions oubliées')}oubli='';if(k==='nouv')return nouveautes();if(k==='majgo')return carteMaj();if(k==='majcherche'){cherche=true;drawSet();try{await majInfo('chercher')}finally{cherche=false}return $('set').hidden||drawSet()}
    if(k==='mur'){$('set').hidden=true;return mur()}if(k==='base'){baseCol=v;pref('base',v);if('couleurs'in doc){delete doc.couleurs;touch()}render()}else if(k==='theme'){pref('theme',v);theme()}else if(k==='bare'){if(bare!==(v==='1'))frames()}else if(k==='langue'){commit();if(saveT)saveNow();store.langue(v);return}else if(k==='uni'){uni=v==='1';pref('uni',v);render()}else if(k==='curs'){pref('curs',v);curseurs(v==='1')}else if(k==='vibre'){vibre=v==='1';pref('vibre',v);vib()}else if(k==='sons'){sons=v==='1';pref('sons',v);clicSon()}else if(k==='dots'){pastilles=v==='1';pref('dots',v);render()}else if(k==='typing'){typing=true;drawSet();return $('codeIn').focus()}else if(k==='folder')folder=true;else try{commit();if(saveT)saveNow();S=await store.sync(v)}catch(e){msg='Impossible : '+e.message}drawSet(msg)});const f=$('set').querySelector('form');if(f)f.onsubmit=e=>{e.preventDefault();const v=$('codeIn').value;compte('login',v).then(()=>{if($('codeIn')){$('codeIn').value=v;$('codeIn').focus()}})}}
const closeSet=()=>{$('set').hidden=true;cv.focus()};
$('set').onclick=e=>{if(e.target===$('set'))closeSet()};
let tt;function toast(m,f){const t_=$('toast');t_.textContent=m;t_.classList.toggle('agir',!!f);t_.classList.remove('haut');if(f){const b=document.createElement('button');b.textContent='Annuler';b.onclick=()=>{t_.classList.remove('show');f()};t_.append(b)}$('toast').classList.add('show');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('show'),f?6000:2600)}

/* ---------- souris ---------- */
let D=null,hov=null;const world=e=>({x:(e.clientX-view.x)/view.z,y:(e.clientY-view.y)/view.z});
// les emplacements « + » autour d'une case : in = dessous dans l'arbre, up/dn = à côté, rl/rr = nouvelle idée centrale
function slots(n){const cx=n._x+n._w/2,cy=n._y+n._h/2,L=n._x-15,R=n._x+n._w+15,U=n._y-15,B=n._y+n._h+15,o=[],shut=n.collapsed&&ens(n).length;
  if(V()){const sk=pile_(n);if(!shut)o.push(sk?{k:'in',x:R,y:cy}:{k:'in',x:cx,y:B});if(!n._p)o.push({k:'rl',x:L,y:cy},{k:'rr',x:R,y:cy});else if(sk)o.push({k:'up',x:cx,y:U},{k:'dn',x:cx,y:B});else o.push({k:'up',x:L,y:cy},{k:'dn',x:R,y:cy})}
  else if(etape(n)){if(!shut)o.push({k:'in',x:cx,y:B});o.push({k:'up',x:L,y:cy},{k:'dn',x:R,y:cy})}
  else{if(!n._p){if(!shut)o.push({k:'in',x:R,y:cy,s:'R'});if(doc.mode==='h')o.push({k:'in',x:L,y:cy,s:'L'})}else{if(!shut)o.push({k:'in',x:n._s>0?R:L,y:cy});o.push({k:'up',x:cx,y:U},{k:'dn',x:cx,y:B})}}return o}
const foldAt=n=>{if(!ens(n).length||n.collapsed||!n._p&&!V())return null;if(V()&&(pile_(n)||n._lst))return{x:n._x+n._w+36,y:n._y+n._h/2};return V()?{x:n._x+n._w/2+22,y:n._y+n._h+15}:{x:n._s>0?n._x+n._w+36:n._x-36,y:n._y+n._h/2}};
const TIP={in:'Ajouter une branche',up:'Ajouter avant',dn:'Ajouter après',rl:'Nouvelle idée centrale à gauche',rr:'Nouvelle idée centrale à droite'};
const DE={in:'child',up:'sibBefore',dn:'sib',fold:'fold'};
// au survol du bouton, la touche équivalente apparaît du côté libre
function aideTouche(p,n){const a=ACT.find(a=>a.id===DE[p.k]),c=a&&keyOf(a);if(!c)return'';const q=touches(c),dx=p.x-(n._x+n._w/2),cote=Math.abs(dx)>n._w/2;
  let x,y;if(cote){x=dx>0?p.x+17:p.x-17-q.w;y=p.y-12}else if(p.k==='in'){x=p.x-q.w/2;y=p.y+15}else{x=p.x+17;y=p.y-12}
  return`<g class="tc" transform="translate(${x} ${y})"><rect x="-3" y="-3" width="${q.w+6}" height="${q.h+6}" rx="8" fill="${T().bg}"/>${q.svg}</g>`}
function knob(p,c,attr,plus,tip,on,aide=''){return`<g ${attr} class="knob" aria-label="${tip}">${aide||(tip?`<title>${tip}</title>`:'')}<circle cx="${p.x}" cy="${p.y}" r="13" fill="transparent"/><circle cx="${p.x}" cy="${p.y}" r="8.500" fill="${on?c:T().bg}" stroke="${c}" stroke-width="1.300"/><path d="M${p.x-3.6} ${p.y}h7.200${plus?`M${p.x} ${p.y-3.6}v7.200`:''}" stroke="${on?T().bg:c}" stroke-width="1.500" stroke-linecap="round"/></g>`}
function renderPlus(){const g=$('plus');if(editing||D?.go||verrou()){g.innerHTML='';return}const n=get(hov)||(!many()&&get(sel));if(!n||n._x===undefined||!els.has(n.id)){g.innerHTML='';return}
  const c=colOf(n),f=foldAt(n);g.innerHTML=slots(n).map((p,i)=>knob(p,c,`data-slot="${i}" data-n="${n.id}"`,true,TIP[p.k],false,aideTouche(p,n))).join('')+(f?knob(f,c,`data-fold="${n.id}"`,false,'Replier',false,aideTouche({...f,k:'fold'},n)):'')}
function hover(w){const cur=get(hov);if(cur&&els.has(cur.id)){const f=foldAt(cur);if([...slots(cur),...(f?[f]:[])].some(p=>Math.hypot(p.x-w.x,p.y-w.y)<13))return hov}
  const box=(n,m)=>w.x>=n._x-m&&w.x<=n._x+n._w+m&&w.y>=n._y-m&&w.y<=n._y+n._h+m;const l=visible(),t=l.find(n=>box(n,0));if(t)return t.id;if(cur&&els.has(cur.id)&&box(cur,30))return hov;return null}
function addAt(n,p){if(p.k==='in')return addChild(n.id,p.s);if(p.k==='up'||p.k==='dn'){sel=n.id;multi.clear();return addSib(p.k==='up')}
  let a=1e9,b=-1e9;for(const m of visible())if(m._r===n){a=Math.min(a,m._x);b=Math.max(b,m._x+m._w)}addRoot(p.k==='rr'?b+130:a-130,n.y,n)}
function attach(l,t,k,sd){l.forEach(detach);if(k==='in'){t.collapsed=false;l.forEach(n=>{delete n.side;if(!t._p&&sd)n.side=doc.mode==='r'?'R':sd;insert(n,t)})}
  else{let i=t._p.children.indexOf(t)+(k==='dn'?1:0);l.forEach(n=>{n.side=t.side;insert(n,t._p,i++)})}}
cv.onpointerdown=e=>{if(verrou()){cam=null;cv.setPointerCapture(e.pointerId);D={sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,btn:e.button,id:null,pan:true};return}const t=e.target,a=t.closest('[data-task],[data-note],[data-fold],[data-slot]'),id=t.closest('[data-id]')?.dataset.id,ed0=!!editing;closePop();commit();cv.focus();const base={sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,btn:e.button};
  cam=null;base.vx=view.x;base.vy=view.y;if(e.button===1)e.preventDefault();
  if(e.button===0&&a){const d=a.dataset;if(d.task&&get(d.task))return task(d.task);if(d.note&&get(d.note)){e.preventDefault();return note(d.note)}if(d.fold&&get(d.fold))return fold(d.fold);
    if(d.slot&&get(d.n)){e.preventDefault();cv.setPointerCapture(e.pointerId);const n=get(d.n);D={...base,plus:slots(n)[d.slot],id:n.id};return}}
  if(e.button>2)return;cv.setPointerCapture(e.pointerId);
  const n=e.button===0&&get(id);
  if(n&&(e.ctrlKey||e.metaKey||e.shiftKey)){if(!many()){multi.clear();if(sel)multi.add(sel)}if(multi.has(id)&&multi.size>1){multi.delete(id);sel=[...multi].at(-1)}else{multi.add(id);sel=id}return render()}
  D={...base,id:n?id:null,was:ed0?null:sel,pan:e.button!==0};if(n){if(many()&&multi.has(id)){D.many=true;sel=id;render()}else select(id,false)}};
cv.onpointermove=e=>{const w=world(e);if(!D){const h=e.pointerType==='touch'?null:hover(w);if(h!==hov){hov=h;renderPlus()}return}
  const dx=e.clientX-D.sx,dy=e.clientY-D.sy;if(!D.go){if(Math.hypot(dx,dy)<5)return;D.go=true;D.w0={x:(D.sx-view.x)/view.z,y:(D.sy-view.y)/view.z};const n=get(D.id);
    if(n&&!D.plus&&!n._p){D.old=snap();D.rs=(D.many?picked().filter(m=>!m._p):[n]).map(m=>({m,x:m.x,y:m.y}));D.root=n}
    D.list=n?(D.many&&!D.root?tops().filter(m=>m._p):[n]):[];cv.classList.toggle('pan',!!D.pan);gesteCur(D.pan?'fermee':D.plus?'ajout':!D.id?'croix':D.root?'bouger':'fermee');renderPlus()}
  if(D.pan){view.x=D.vx+dx;view.y=D.vy+dy;return applyView()}
  if(!D.id){const a={x:Math.min(D.w0.x,w.x),y:Math.min(D.w0.y,w.y)},b={x:Math.max(D.w0.x,w.x),y:Math.max(D.w0.y,w.y)};multi.clear();for(const n of visible())if(n._x<b.x&&n._x+n._w>a.x&&n._y<b.y&&n._y+n._h>a.y)multi.add(n.id);sel=[...multi][0]||null;render();
    $('over').innerHTML=`<rect x="${a.x}" y="${a.y}" width="${b.x-a.x}" height="${b.y-a.y}" rx="${4/view.z}" fill="${T().ink}" fill-opacity=".06" stroke="${T().mute}" stroke-width="${1/view.z}"/>`;return}
  const n=get(D.id);if(D.plus){D.drop=nearSlot(w);return overPlus(w,n)}
  if(D.root){for(const o of D.rs){o.m.x=o.x+dx/view.z;o.m.y=o.y+dy/view.z}render(true)}
  D.drop=D.rs?.length>1?null:target(w);gesteCur(D.drop&&D.drop.k!=='in'?V()&&!pile_(D.drop.t)?'largeur':'hauteur':D.root?'bouger':'fermee');over(w,n)};
const moved=t=>D.list.some(n=>inside(t,n));
function target(w){for(const t of visible()){if(moved(t))continue;const m=t._d>1?3:6;if(w.x<t._x-16||w.x>t._x+t._w+16||w.y<t._y-m||w.y>t._y+t._h+m)continue;const hz=V()&&!pile_(t)||etape(t),f=hz?(w.x-t._x)/t._w:(w.y-t._y)/t._h;
  if(D.root)return{t,k:'in'};return{t,k:t._p&&f<.27?'up':t._p&&f>.73?'dn':'in',side:V()?null:w.x<t._x+t._w/2?'L':'R'}}return null}
const free=()=>visible().filter(t=>!moved(t)).flatMap(t=>slots(t).filter(p=>p.k[0]!=='r').map(p=>({t,k:p.k,side:p.s,x:p.x,y:p.y})));
function nearSlot(w){let b=null,m=34;for(const p of free()){const d=Math.hypot(p.x-w.x,p.y-w.y);if(d<m){m=d;b=p}}if(b&&m<18)return b;const t=visible().find(t=>!moved(t)&&w.x>=t._x&&w.x<=t._x+t._w&&w.y>=t._y&&w.y<=t._y+t._h);return t?slots(t).filter(p=>p.k==='in').map(p=>({t,k:'in',side:p.s,x:p.x,y:p.y}))[0]||b:b}
function overPlus(w,n){const c=colOf(n),d=D.drop,p=D.plus,e=d||w;$('over').innerHTML=free().map(q=>`<circle cx="${q.x}" cy="${q.y}" r="4" fill="${T().bg}" stroke="${T().mute}" stroke-width="1.200"/>`).join('')+`<path d="M${p.x} ${p.y}L${e.x} ${e.y}" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 6"/>`+knob(p,c,'',true,'',true)+(d?knob(d,c,'',true,'',true):`<circle cx="${w.x}" cy="${w.y}" r="5" fill="${c}"/>`)}
function over(w,n){let o='';const c=colOf(n);if(!D.root)o+=`<g transform="translate(${w.x+10} ${w.y-n._h/2})" opacity=".55">${inner(n,true)}</g>`+(D.list.length>1?`<circle cx="${w.x+10}" cy="${w.y-n._h/2}" r="10" fill="${T().ink}"/><text x="${w.x+10}" y="${w.y-n._h/2+4}" font-size="11" text-anchor="middle" fill="${T().bg}">${D.list.length}</text>`:'');
  const d=D.drop;if(d){const t=d.t;o+=d.k==='in'?`<rect x="${t._x-5}" y="${t._y-5}" width="${t._w+10}" height="${t._h+10}" rx="12" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="2"/>`:(V()&&!pile_(t)||etape(t))?`<path d="M${d.k==='up'?t._x-10:t._x+t._w+10} ${t._y}v${t._h}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`:`<path d="M${t._x} ${d.k==='up'?t._y-3:t._y+t._h+4}h${t._w}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`}$('over').innerHTML=o}
cv.onpointerup=cv.onpointercancel=e=>{const d=D,stop=e.type==='pointercancel';if(!d)return;const list=d.list||[];D=null;gesteCur();cv.classList.remove('pan');$('over').innerHTML='';const n=get(d.id);
  if(d.plus){if(stop||!n)return renderPlus();if(!d.go)return addAt(n,d.plus);if(d.drop){push();attach([n],d.drop.t,d.drop.k,d.drop.side);sel=n.id;multi.clear();hov=null;done();reveal()}else renderPlus();return}
  if(!d.go){if(stop||d.pan)return;if(!d.id)select(null);else if(d.many)select(d.id,false);else if(d.was===d.id)edit(d.id,{end:true});else setTimeout(()=>{if(!D&&!editing&&sel===d.id)reveal()},380);return}
  if(!d.id||!n)return renderPlus();
  if(stop){if(d.root)d.rs.forEach(o=>{o.m.x=o.x;o.m.y=o.y});return render()}
  const p=d.drop;d.root?push(d.old):push();
  if(p)attach(list,p.t,p.k,p.side);
  else if(!d.root){const w=world(e);let dy=0;list.forEach(n=>{const col=raw(n,true);detach(n);if(!n.color&&col)n.color=col;delete n.side;n.x=w.x;n.y=w.y+dy;dy+=110;doc.roots.push(n)});index();list.forEach(n=>{n.children.forEach(c=>{delete c.side;delete c.c});n.children.forEach(c=>{c.side=nextSide(n);c.c=nextColor(n)})})}
  hov=null;done();reveal()};
cv.onpointerleave=()=>{if(!D&&hov){hov=null;renderPlus()}};
cv.ondblclick=e=>{if(verrou())return;const t=document.elementFromPoint(e.clientX,e.clientY);if(!t||t===ed)return;const id=t.closest('[data-id]')?.dataset.id;if(editing&&(!id||id===editing.id))return;if(t.closest('[data-task],[data-note],[data-fold],[data-slot]'))return;if(id)edit(id,{end:true});else{const w=world(e);addRoot(w.x,w.y)}};
addEventListener('wheel',e=>{if(e.target.closest('aside,#help,#set,#pop'))return;
  // le document défile tout seul ; au-dessus de ses barres ou de l'en-tête, c'est lui qui défile aussi
  const dv=e.target.closest('#dv');if(dv||vue==='doc'){if(e.ctrlKey||e.metaKey)return e.preventDefault();closePop();if(e.target.closest('#toc,#dpage'))return;e.preventDefault();$('dpage').scrollBy(0,e.deltaY);return}
  if(e.target.closest('.float'))return;e.preventDefault();closePop();if(e.ctrlKey||e.metaKey)zoomAt(view.z*Math.exp(-e.deltaY*(Math.abs(e.deltaY)<40?.01:.0018)),e.clientX,e.clientY);else{cam=null;view.x-=e.shiftKey?e.deltaY:e.deltaX;view.y-=e.shiftKey?0:e.deltaY;applyView()}},{passive:false});
addEventListener('pointerdown',e=>{if(!pop.hidden&&!e.target.closest('#pop,#bMore,#bMode,#cv,#dbub,#dbot'))closePop();if(!e.target.closest('#side,#bMaps'))side(false)});
addEventListener('click',e=>{if(e.detail&&$('set').hidden&&$('help').hidden&&document.activeElement?.tagName==='BUTTON'&&!document.activeElement.closest('#rv'))cv.focus()});
addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- clavier ---------- */
function nav(k){const n=get(sel);if(!n)return select(doc.roots[0].id);if(V()){const cx=m=>m._x+m._w/2;let t;if(n._lst||n._p?._lst){const l=visible(),e=k.slice(5);t=e==='Left'&&n._p?._lst?n._p:e==='Right'&&n._lst?kids(n)[0]:e==='Down'?l[l.indexOf(n)+1]:e==='Up'?(n._p?._lst?l[l.indexOf(n)-1]:n._p):null;if(t)return select(t.id)}const q=n._p?._stk&&kids(n._p),i=q&&q.indexOf(n);
  if(q&&k==='ArrowDown')t=q[i+1];else if(q&&k==='ArrowUp')t=q[i-1]||n._p;else if(k==='ArrowUp')t=n._p;else if(k==='ArrowDown')t=[...kids(n)].sort((a,b)=>Math.abs(cx(a)-cx(n))-Math.abs(cx(b)-cx(n)))[0];
  else{const s=k==='ArrowRight'?1:-1;t=visible().filter(m=>m!==n&&!(q&&m._p===n._p)&&(n._p?m._r===n._r&&m._d===n._d:!m._p)&&(cx(m)-cx(n))*s>0).sort((a,b)=>Math.hypot(cx(a)-cx(n),a._y-n._y)-Math.hypot(cx(b)-cx(n),b._y-n._y))[0]}
  if(t)select(t.id);return}
const v=visible();if(LI()){const e=k.slice(5),l=n._p?kids(n._p):[],i=l.indexOf(n),col=v.filter(m=>m._r===n._r&&m._d>1&&(x=>{while(x._d>1)x=x._p;return x})(m)===(x=>{while(x._d>1)x=x._p;return x})(n)),j=col.indexOf(n);let t;
  if(doc.mode==='f'&&n._d<2)t=e==='Right'?(n._d?l[i+1]:kids(n)[0]):e==='Left'?(n._d?l[i-1]||n._p:null):e==='Down'?kids(n)[0]:null;
  else if(e==='Left')t=n._p;else if(e==='Right')t=kids(n)[0];else if(doc.mode==='f')t=e==='Down'?col[j+1]:col[j-1]||n._p;else t=v[v.indexOf(n)+(e==='Down'?1:-1)];
  if(t)select(t.id);return}
if(k==='ArrowLeft'||k==='ArrowRight'){const s=k==='ArrowRight'?1:-1;let t;if(n._p&&s!==n._s)t=n._p;else{const l=kids(n).filter(c=>c._s===s);t=l.sort((a,b)=>Math.abs(a._y+a._h/2-n._y-n._h/2)-Math.abs(b._y+b._h/2-n._y-n._h/2))[0]}if(t)select(t.id);return}
  const s=k==='ArrowDown'?1:-1,l=v.filter(m=>m!==n&&(n._p?m._r===n._r&&m._d===n._d&&m._s===n._s:!m._p)&&(m._y+m._h/2-n._y-n._h/2)*s>0).sort((a,b)=>(a._y-b._y)*s);if(l[0])select(l[0].id)}
function move(s){const n=get(sel);if(!n?._p)return;const l=n._p.children;let i=l.indexOf(n),j=i+s;while(l[j]&&(l[j]._corps||!V()&&l[j].side!==n.side))j+=s;if(l[j])change(()=>{l.splice(i,1);l.splice(j,0,n)})}
addEventListener('keydown',e=>{
  if(!$('help').hidden){if(rec)return record(e);if(e.key==='Escape'){e.preventDefault();$('help').hidden=true;cv.focus()}return}
  if(!$('set').hidden){if(e.key==='Escape'){e.preventDefault();closeSet()}return}
  const run=f=>{e.preventDefault();closePop();commit();f()},a=actOf(e),field=e.target.matches('input,textarea')||e.target.isContentEditable,c=e.ctrlKey||e.metaKey;
  if(field){if(a?.g)run(a.f);return}
  if(e.target.matches('button')&&['Enter',' ','Tab'].includes(e.key)&&!c)return;
  if(e.key==='Escape'){if(!pop.hidden)closePop();else if(rvo&&!ss?.q)fermerRev();else if(verrou())return;else if(focus)toggleFocus();else if($('side').classList.contains('open'))side(false);else select(null);return}
  if(vue==='doc'){if(a?.g)run(a.f);else if(c&&'zy'.includes(e.key.toLowerCase()))run(a?.f||(()=>{}));return}
  if(verrou()){if(a?.g)run(a.f);return}
  if(a)return run(a.f);
  if(e.key.startsWith('Arrow')){const k=e.key.slice(5);if(e.altKey){if(k==='Up'||(V()||etape(get(sel)||{}))&&k==='Left')run(()=>move(-1));else if(k==='Down'||(V()||etape(get(sel)||{}))&&k==='Right')run(()=>move(1))}else if(!c)run(()=>nav(e.key));return}
  if(c&&e.shiftKey&&e.key.toLowerCase()==='z')return run(()=>swap(redo,undo));
  if(e.key==='Backspace'&&!c&&!e.altKey)return run(remove);
  if(e.key==='Tab'||e.key==='Enter')return e.preventDefault();
  if((c||e.altKey)&&!e.getModifierState('AltGraph'))return;
  if(sel&&e.key!==' '&&(e.key.length===1||e.key==='Dead'))edit(sel)});
let clip=null;
const txt=(n,d=0)=>'\t'.repeat(d)+n.text.replace(/\n/g,' ')+'\n'+n.children.map(c=>txt(c,d+1)).join('');
const inField=e=>e.target.matches&&(e.target.matches('input,textarea')||e.target.isContentEditable);
function grab(e){const l=tops();if(inField(e)||!l.length)return false;const t=l.map(n=>txt(n)).join('').trimEnd();clip={t,j:JSON.stringify(l)};e.clipboardData.setData('text/plain',t);e.preventDefault();return true}
addEventListener('copy',grab);addEventListener('cut',e=>{if(!verrou()&&grab(e))remove()});
addEventListener('paste',e=>{if(inField(e)||verrou())return;const t=e.clipboardData.getData('text/plain');if(!t.trim())return;e.preventDefault();if(!(clip&&clip.t===t.replace(/\r/g,'').trimEnd())){const p=structure(e.clipboardData.getData('text/html'),t);if(p)return semer(p)}const same=clip&&clip.t===t.replace(/\r/g,'').trimEnd(),l=same?JSON.parse(clip.j):parse(t);const re=n=>{n.id=uid();n.children.forEach(re)};l.forEach(re);const p=get(sel)||doc.roots[0];change(()=>{p.collapsed=false;l.forEach(n=>{delete n.side;insert(n,p)});sel=l.at(-1).id});reveal()});
function semer(p){if(!permis(Math.max(1,count(p))))return;const c=get(sel)||doc.roots[0];if(!c.text.trim()&&!c._p)titrer(c,p);replier(p);change(()=>{c.collapsed=false;if(p.tb)c.tb=[...c.tb||[],...p.tb];p.children.forEach(n=>insert(n,c));sel=c.id});c._p?reveal():fit()}
// coller un cours dans la toute première case d'une carte vide
ed.addEventListener('paste',e=>{const n=editing&&get(editing.id);if(!n||n._p||n.children.length||ed.value.trim())return;const p=structure(e.clipboardData.getData('text/html'),e.clipboardData.getData('text/plain'));if(!p)return;e.preventDefault();e.stopPropagation();commit();sel=n.id;semer(p);cv.focus()});
function parse(t){const out=[],stk=[];let head=0;for(let line of t.replace(/\r/g,'').split('\n')){if(!line.trim())continue;line=line.replace(/\t/g,'    ');const nt=line.match(/^\s*> ?(.*)/);if(nt&&stk.length){const m=stk.at(-1).n;m.note=(m.note?m.note+'\n':'')+nt[1];continue}const h=line.match(/^(#{1,6})\s+(.*)/);let d,s;if(h){head=h[1].length;d=head-1;s=h[2]}else{d=head*1000+line.match(/^ */)[0].length;s=line.trim()}
  if(h)d=(head-1)*1000;const n=N();s=s.replace(/^[-*+•]\s+/,'');const c=s.match(/^\[( |x)\]\s+/i);if(c){n.task=c[1]===' '?'todo':'done';s=s.slice(c[0].length)}n.text=s.replace(/\*\*(.+?)\*\*/g,'$1');while(stk.length&&stk.at(-1).d>=d)stk.pop();(stk.length?stk.at(-1).n.children:out).push(n);stk.push({n,d})}return out}

/* ---------- recherche ---------- */
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// le sélecteur reste au centre tant qu'il a la place ; sinon il glisse, puis les libellés se replient
function serrer(){if(tel)return;const h=document.querySelector('header'),v=$('vues'),t=$('title'),cs=getComputedStyle(h),bord=h.clientWidth-parseFloat(cs.paddingRight),l=[...h.children].filter(e=>e.tagName==='BUTTON'&&e!==$('bMaps'));let x=0,place=0;
  for(let n=0;n<8;n++){h.dataset.n=n;const w=v.offsetWidth,d=l.reduce((a,e)=>{if(!e.offsetWidth)return a;const c=getComputedStyle(e);return a+e.offsetWidth+2+parseFloat(c.marginLeft)+parseFloat(c.marginRight)},0),g=$('bMaps').offsetLeft+$('bMaps').offsetWidth+10;x=Math.min((h.clientWidth-w)/2,bord-d-w-12);place=x-g-18;if(n<3?place>=90:x>=g)break}
  h.style.setProperty('--vx',Math.max(0,Math.round(x))+'px');h.style.setProperty('--vt','0px');h.style.setProperty('--tm',Math.max(0,place)+'px');window.pastVues?.()}
function search(o){$('q').hidden=!o;if(o){$('q').focus();$('q').select()}else vue==='doc'?dh.focus():cv.focus()}
$('bFind').onclick=()=>search($('q').hidden);
function find(next){const q=norm($('q').value.trim());if(!q)return;if(vue==='doc'){const l=dl.filter(o=>norm(o.n.text+' '+(o.n.note||'')).includes(q)),i=l.findIndex(o=>o.n.id===find.at);if(!l.length)return toast('Introuvable dans cette carte :'+' '+$('q').value.trim());const o=l[next?(i+1)%l.length:0];find.at=o.n.id;const b=blk(o.n.id);b.scrollIntoView({block:'center'});b.classList.add('vu');setTimeout(()=>b.classList.remove('vu'),1400);return}
  const l=[...new Set([...map.values()].filter(n=>norm(n.text+' '+(n.note||'')).includes(q)).map(caseDe))];if(!l.length){toast('Introuvable dans cette carte :'+' '+$('q').value.trim());return}const i=l.findIndex(n=>n.id===sel),n=l[next?(i+1)%l.length:Math.max(0,i)];for(let p=n._p;p;p=p._p)p.collapsed=false;select(n.id)}
$('q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();find(true)}else if(e.key==='Escape')search(false);if(!e.ctrlKey&&!e.metaKey)e.stopPropagation()};

/* ---------- cartes ---------- */
function side(o=!$('side').classList.contains('open')){$('side').classList.toggle('open',o);$('side').inert=!o;$('bMaps').classList.toggle('on',o);if(o)renderMaps()}
function renderMaps(){$('side').querySelector('.shead span').innerHTML='Mes cartes'+(!libre()&&total()>=70?` <small>${total()} cases sur ${MAX_}</small>`:'');docs.sort((a,b)=>b.created-a.created);$('maps').innerHTML=docs.map(d=>`<div class="map${d===doc?' on':''}" data-id="${d.id}"><button>${esc(nameOf(d))}</button>${!web&&d===doc?`<button class="hi" title="Historique de la carte">${ic('clock')}</button>`:''}<button class="del" title="Mettre à la corbeille">${ic('del')}</button></div>`).join('');
  $('maps').querySelectorAll('.map').forEach(m=>{const d=docs.find(x=>x.id===m.dataset.id);m.children[0].onclick=()=>open(d);const h=m.querySelector('.hi');if(h)h.onclick=()=>{side(false);histo()};m.lastElementChild.onclick=()=>{const b=m.lastElementChild;if(!b._ok){b._ok=1;b.textContent='Jeter ?';b.style.opacity=1;setTimeout(()=>{if(b.isConnected){b._ok=0;b.innerHTML=ic('del');b.style.opacity=''}},2500);return}
    if(d===doc){clearTimeout(saveT);saveT=0}try{store.trash(d.id)}catch(e){return toast(e.message)}docs.splice(docs.indexOf(d),1);if(d===doc){doc=null;docs[0]?open(docs[0]):newDoc()}else renderMaps()}})}
let docId_=null;function open(d){commit();sain(d);if(!MODES[d.mode])d.mode='h';if(doc&&saveT)saveNow();if(rvo&&docId_!==d.id)fermerRev();docId_=d.id;doc=d;sel=null;undo=[];redo=[];focus=false;for(const m of[els,eds]){m.forEach(e=>e.remove());m.clear()}index();render(true);fit();renderMaps();pref('last',d.id)}
const sain=d=>{if(d.txt&&!valid({roots:d.txt}))delete d.txt;return d};
function mk(roots,mode=MODES[pref('mode')]?pref('mode'):'v'){return{mode,...(['auto','none'].includes(pref('mnum'))?{mnum:pref('mnum')}:{}),id:uid(),v:1,created:Date.now(),updated:Date.now(),roots}}
function newDoc(){if(!permis())return;side(false);if(vue==='doc')setVue('carte');const d=mk([N('',[],{x:0,y:0})]);docs.push(d);open(d);touch();edit(d.roots[0].id)}
const valid=d=>{const n=x=>x&&typeof x.text==='string'&&Array.isArray(x.children)&&x.children.every(n);return d&&Array.isArray(d.roots)&&d.roots.length>0&&d.roots.every(r=>n(r)&&isFinite(r.x)&&isFinite(r.y))};
function adopt(l,title){let r;if(l.length===1)r=l[0];else r=N(title,l);r.x=0;r.y=0;const w=n=>n.children.forEach(c=>{const k=n.children;w(c)});w(r);const d=mk([r]);r.children.forEach(c=>{c.c=nextColor(r);c._t=1});r.children.forEach((c,i)=>c.side=i<Math.ceil(r.children.length/2)?'R':'L');return d}
function lireCarte(nom,buf){const t=enTexte(buf),name=nom.replace(/\.\w+$/,'');
  if(/\.ramure$/i.test(nom)){let d=JSON.parse(t);if(!valid(d))throw 0;const{couleurs:c0,dcol:c1,desc:c2}=d;d=mk(d.roots,MODES[d.mode]?d.mode:'h');if(typeof c0==='boolean')d.couleurs=c0;if(c1===false)d.dcol=false;if(c2>0&&c2<5)d.desc=c2|0;const safe=n=>{n.id=uid();for(const k of['c','color'])if(n[k]&&!/^#[0-9a-f]{6}$/i.test(n[k]))delete n[k];if(!okFill(n.fill))delete n.fill;n.children.forEach(safe)};d.roots.forEach(safe);return d}
  if(/\.opml$/i.test(nom)){const x=new DOMParser().parseFromString(t,'text/xml'),w=o=>N(o.getAttribute('text')||'',[...o.children].filter(c=>c.tagName==='outline').map(w),o.getAttribute('_note')?{note:o.getAttribute('_note')}:{});const l=[...x.querySelectorAll('body>outline')].map(w);if(!l.length)throw 0;return adopt(l,name)}
  const p=structure('',t);if(p){const r=N();titrer(r,p);replier(p);r.text=r.text||name;r.children=p.children;if(p.tb)r.tb=[...r.tb||[],...p.tb];return adopt([r],name)}const l=parse(t);if(!l.length)throw 0;return adopt(l,name)}
// chaque fichier devient une carte ; un document s'ouvre dans l'onglet Document
let importer=l=>occupe(()=>importer_(l));async function importer_(l){let der=null,doc_=false,n=0,mal='';for(const f of l){toast('Lecture de '+f.name+'…');await new Promise(r=>setTimeout(r,30));try{let s=null;if(/\.ramure$/i.test(f.name))try{s=JSON.parse(enTexte(f.buf))}catch{}if(Array.isArray(s?.cartes)){const k=reprendre(s.cartes);if(!k&&l.length===1)return toast('Tes cartes sont déjà toutes là');n+=k;continue}const d=await lireFichier(f.name,f.buf),lu_=d||lireCarte(f.name,f.buf);if(!await laisser(nbDe(lu_)))break;der=lu_;doc_=!!d;docs.push(der);open(der);touch();n++}catch(e){console.warn(e);mal=e&&/^[A-ZÀ-Ý].* .* /.test(e.message)&&!/[{}()<>]|undefined|null|Error/.test(e.message)?e.message:'Ce fichier ne peut pas être lu'}}
  if(n)side(false);if(n&&doc_&&vue==='carte')setVue('doc');if(n&&vue==='doc'){$('dpage').scrollTop=0}if(mal)souci('Ce fichier ne passe pas',mal+(/[.!?]$/.test(mal)?'':'.'));else if(n)toast(n>1?n+' cartes importées':'Carte importée')}
// une sauvegarde rend les cartes sans jamais écraser : une carte plus récente ici est gardée, une différente est ajoutée à côté
const jolie=/^[A-Za-z0-9_-]{4,40}$/;function reprendre(l){const vus=new Set();let n=0,der=null;for(const x of l){if(!valid(x))continue;const la=docs.find(d=>d.id===x.id);if(la&&JSON.stringify([la.roots,la.txt])===JSON.stringify([x.roots,x.txt]))continue;if(la&&!((x.updated||0)>(la.updated||0)))continue;
    const net=m=>{if(!jolie.test(m.id)||vus.has(m.id))m.id=uid();vus.add(m.id);for(const k of['c','color'])if(m[k]&&!/^#[0-9a-f]{6}$/i.test(m[k]))delete m[k];if(!okFill(m.fill))delete m.fill;m.children.forEach(net)};vus.clear();x.roots.forEach(net);if(x.txt){if(valid({roots:x.txt})){vus.clear();x.txt.forEach(net)}else delete x.txt}
    const d={...mk(x.roots,MODES[x.mode]?x.mode:'h')};for(const k of['txt','num','mnum','desc','couleurs','dcol','inter','created'])if(x[k]!==undefined&&(k==='txt'||typeof x[k]!=='object'))d[k]=x[k];if(!la&&jolie.test(x.id))d.id=x.id;delete d._w;docs.push(d);open(d);touch();saveNow();der=d;n++}return n}
function toutGarder(){commit();if(saveT)saveNow();const j=new Date();down(JSON.stringify({ramure:'sauvegarde',v:1,cartes:docs.filter(d=>!d._w)}),'application/json','ramure','Nuaji '+[j.getFullYear(),j.getMonth()+1,j.getDate()].map(n=>String(n).padStart(2,'0')).join('-'))}
const lus=async fs=>Promise.all([...fs].map(async f=>({name:f.name,buf:await f.arrayBuffer()})));
function imp(){const i=document.createElement('input');i.type='file';i.multiple=true;if(!tel)i.accept=FORMATS.map(x=>'.'+x).join(',');i.onchange=async()=>{if(i.files.length)importer(await lus(i.files))};i.click()}
// Google Docs, Slides et Drive : par lien
async function impLien(u){toast('Ouverture du document…');try{let r=await fond(store.drive(u));if(r.attente){toast('Google télécharge le document : Nuaji l’ouvre dès qu’il arrive');clearTimeout(tt);r=await fond(store.telecharge(r.attente))}if(r?.data)importer([{name:r.name,buf:new Uint8Array(r.data).buffer}]);else toast('Rien n’est arrivé. Ouvre le fichier téléchargé avec Importer')}catch(e){toast(e.message)}}
function lienBox(near){openPop('<form class="lkg"><p>Colle le lien d’un Google Docs, d’un Google Slides ou d’un fichier de ton Drive.</p><div class="row lk"><input id="lkG" placeholder="https://docs.google.com/…" aria-label="Lien du document"><button>Importer</button></div><button type="button" class="lnk" data-x>Ouvrir mon Drive</button></form>',near);const f=pop.querySelector('form');f.onsubmit=e=>{e.preventDefault();const v=$('lkG').value.trim();if(!/^https:\/\/(docs|drive)\.google\.com\//.test(v))return toast('Ce lien n’est pas un lien Google Drive');closePop();impLien(v)};f.querySelector('[data-x]').onclick=()=>store.lien('https://drive.google.com/drive/my-drive');$('lkG').focus()}
async function impDe(id){try{const l=await store.choisir(id);for(const f of l.filter(f=>f.lien))await impLien(f.lien);const v=l.filter(f=>f.data);if(v.length)importer(v.map(f=>({name:f.name,buf:new Uint8Array(f.data).buffer})))}catch(e){toast(e.message)}}
const impMenu=(near=$('bMore'))=>web||tel?imp():menu([['Fichier de cet ordinateur…','PDF, Word, PowerPoint',imp],['Google Docs ou Drive…','par lien',()=>lienBox(near)],...store.places().filter(p=>p.ready).map(p=>[p.name,'dossier',()=>impDe(p.id)])],near);
$('bImp').innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M12 4v11M7.500 10.800 12 15.300l4.500-4.500M5 19.500h14"/></svg>';$('bImp').onclick=()=>pop.hidden?impMenu($('bImp')):closePop();
// déposer un fichier dans la fenêtre, ou un lien Google glissé depuis le navigateur
let finDepot;const voile_=o=>{clearTimeout(finDepot);$('depot').classList.toggle('show',o)};
for(const t of['dragenter','dragover','drop'])addEventListener(t,async e=>{const y=[...e.dataTransfer?.types||[]],f=y.includes('Files');if(!f&&!y.includes('text/uri-list'))return;e.preventDefault();e.stopPropagation();if(t!=='drop'){e.dataTransfer.dropEffect='copy';voile_(true);finDepot=setTimeout(()=>voile_(false),350);return}
  voile_(false);const u=(e.dataTransfer.getData('text/uri-list')||'').split('\n')[0].trim(),fs=[...e.dataTransfer.files];if(fs.length){let l;try{l=await lus(fs)}catch{return toast('Un dossier ne peut pas être importé, dépose ses fichiers')}if(l.length)importer(l)}else if(!web&&/^https:\/\/(docs|drive)\.google\.com\//.test(u))impLien(u);else toast('Ce lien n’est pas un lien Google Drive')},true);

/* ---------- export ---------- */
function down(data,type,ext,nom){const a=document.createElement('a'),u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.href=u;a.download=(nom||nameOf(doc).replace(/[\\/:*?"<>|]/g,' ').trim().slice(0,80)||'Carte')+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
const backup=()=>down(JSON.stringify({id:doc.id,v:1,mode:doc.mode,num:doc.num,mnum:doc.mnum,desc:doc.desc,couleurs:doc.couleurs,dcol:doc.dcol,roots:doc.roots,txt:doc.txt},null,1),'application/json','ramure');
function svgOut(){layout();const b=bounds(),p=50,v=visible();return`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(b.w+2*p)}" height="${Math.ceil(b.h+2*p)}" viewBox="${b.x-p} ${b.y-p} ${Math.ceil(b.w+2*p)} ${Math.ceil(b.h+2*p)}" font-family="${FONT.replace(/"/g,"'")}"><style>${FONTCSS}</style><rect x="${b.x-p}" y="${b.y-p}" width="100%" height="100%" fill="${T().bg}"/>${under(v).map(n=>`<path d="${edge(n)}" fill="none" stroke="${colOf(n)}" stroke-width="${ew(n)}" stroke-linecap="round"/>`).join('')}${v.map(n=>`<g transform="translate(${n._x} ${n._y})">${inner(n,true)}</g>`).join('')}</svg>`}
function png(copy){const s=svgOut(),i=new Image();i.onload=()=>{const k=Math.min(3,12000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);if(copy)return c.toBlob(async b=>{try{await store.copy(await b.arrayBuffer());toast('Image copiée')}catch{toast('Copie impossible')}});c.toBlob(b=>b?down(b,'','png'):toast('Carte trop grande pour une image PNG'))};i.onerror=()=>toast('Export impossible');i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)}
function md(R=doc.roots){const w=(n,d)=>'  '.repeat(d)+'- '+(n.task?`[${n.task==='done'?'x':' '}] `:'')+n.text.replace(/\n/g,' ')+'\n'+(n.note?n.note.split('\n').map(l=>'  '.repeat(d+1)+'> '+l+'\n').join(''):'')+(n.tb||[]).map(t=>'\n'+t.map((l,y)=>'| '+l.map(c=>c.replace(/\|/g,'\\|').replace(/\n/g,' ')).join(' | ')+' |\n'+(y?'':'|'+l.map(()=>' --- |').join('')+'\n')).join('')+'\n').join('')+n.children.map(c=>w(c,d+1)).join('');return R.map(r=>'# '+r.text.replace(/\n/g,' ')+'\n\n'+(r.note?'> '+r.note.replace(/\n/g,'\n> ')+'\n\n':'')+r.children.map(c=>w(c,0)).join('')).join('\n')}
function opml(){const w=n=>`<outline text="${esc(n.text).replace(/\n/g,'&#10;')}"${n.note?` _note="${esc(n.note).replace(/\n/g,'&#10;')}"`:''}>${n.children.map(w).join('')}</outline>`;return`<?xml version="1.0" encoding="UTF-8"?><opml version="2.0"><head><title>${esc(nameOf(doc))}</title></head><body>${doc.roots.map(w).join('')}</body></opml>`}

/* ---------- thème + démarrage ---------- */
let bare=pref('bare')==='1';function frames(){bare=!bare;pref('bare',bare?'1':'0');render()}
const mq=matchMedia('(prefers-color-scheme:dark)');
function theme(){const p=pref('theme');dark=!tel&&(p?p==='dark':mq.matches);document.documentElement.dataset.t=dark?'dark':'light';$('bTheme').innerHTML=ic(dark?'sun':'moon');$('bTheme').title=dark?'Mode clair':'Mode sombre';try{store.theme(dark,p||'system')}catch{}render()}
mq.onchange=()=>{if(!pref('theme'))theme()};$('bTheme').onclick=()=>{pref('theme',dark?'light':'dark');theme()};
tel?cursOn=false:curseurs(pref('curs')!=='0');$('bMaps').innerHTML=ic('maps');$('bFind').innerHTML=ic('find');$('bMore').innerHTML=ic('share');$('bSet').innerHTML=ic('gear');$('bCol').innerHTML=ic('colo');$('bCol').onclick=()=>colorer();$('bSet').onclick=()=>settings();$('bNew').innerHTML=ic('plus');$('bMaps').onclick=()=>side();$('bNew').onclick=newDoc;$('bRev').innerHTML=ic('rev')+'<span>Réviser</span>';$('bRev').onclick=()=>reviser();$('bMaj').onclick=()=>carteMaj();
$('zi').onclick=()=>zoomAt(view.z*1.2);$('zo').onclick=()=>zoomAt(view.z/1.2);$('zv').onclick=$('zc').onclick=()=>recentrer();$('zc').innerHTML=ic('centrer');
document.querySelectorAll('button[title]').forEach(b=>b.setAttribute('aria-label',b.title));
try{docs=store.list().filter(valid);docs.forEach(d=>d._b=d.updated)}catch(e){toast('Lecture des cartes impossible : '+e.message)}
(async()=>{try{await Promise.all([400,600].map(w=>document.fonts.load(w+' 14px "Source Serif 4"','Aéœ')))}catch{}
initDoc();initMini();theme();tips();
if(!docs.length){ // exemple, enregistré seulement s'il est modifié
const b=(t,s,c,k)=>N(t,k,{side:s,c:PAL[c]});docs=[mk([N('Bienvenue dans Nuaji',[b('Créer','R',0,[N(tel?'Touche une case':'Entrée : dessous'),N(tel?'Puis une grosse touche':'Tab : à côté')]),b('Organiser','R',1,[N(tel?'Garde le doigt sur une case, puis glisse':'Glisser un + vers un autre')]),b('Enrichir','L',2,[N('Tâches',[],{task:'done'}),N('Descriptions',[],{note:'Une description se lit et se modifie ici.'})]),b('Partager','L',3,[N('PDF, images'),N('Google Drive')])],{x:0,y:0})])];docs[0]._w=1}
const vieux=docs.length&&!docs[0]._w,neuf_=!vieux&&!web&&!pref('accueil');open(docs.find(d=>d.id===pref('last'))||docs[0]);if(!web){store.onMaj(()=>majInfo());majInfo('pret').then(()=>{if(M&&vieux&&pref('vu')!==M.version)toast(`Nuaji ${M.version} est installé. Les nouveautés sont dans les Paramètres.`);if(M)pref('vu',M.version)})}setTimeout(rappelEssai,1500);if(neuf_&&!tel){pref('accueil','1');Promise.all([store.sync(),document.readyState==='loading'&&new Promise(r=>document.addEventListener('DOMContentLoaded',r))]).then(([s])=>{if(!s?.compte)bienvenue()},()=>bienvenue())}if(store.onChange){store.onChange(reload);store.onState(async()=>{if($('set').hidden||!S?.compte||wait||ask)return;S=await store.sync();drawSet()})}
rs={w:W(),h:HE()};if(!tel){const o=new ResizeObserver(()=>serrer());for(const e of[document.querySelector('header'),$('vues'),...document.querySelectorAll('header>button')])o.observe(e);document.fonts.ready.then(serrer)}addEventListener('resize',()=>{if(tel)return;serrer();partage(true);cam=null;view.x+=(W()-rs.w)/2;view.y+=(HE()-rs.h)/2;rs={w:W(),h:HE()};closePop();applyView()});
})();
