'use strict';
/* ---------- mouvement ----------
   une seule matière partout : ce qui apparaît rebondit un peu, ce qui glisse s'arrête net, ce qui part s'efface vite.
   Chaque mouvement dit quelque chose : d'où vient une case, ce que l'IA lit, ce qui vient d'être compris. */
const calme=matchMedia('(prefers-reduced-motion:reduce)'),RESSORT=CSS.supports('transition-timing-function','linear(0,1)')?'linear(0,0.036,0.127,0.251,0.39,0.53,0.662,0.778,0.876,0.954,1.013,1.054,1.079,1.092,1.095,1.09,1.081,1.069,1.056,1.042,1.03,1.019,1.01,1.003,0.998,0.994,1)':'cubic-bezier(.3,1.4,.5,1)',NET='cubic-bezier(.22,1,.36,1)';
const anime=(e,k,o)=>{if(calme.matches||document.hidden||!e?.animate)return null;if(k.length===1)k=[{...k[0],offset:0}];return e.animate(k,{fill:'backwards',easing:NET,...o})};
const centreDe=(n,z)=>`translate(${n._x+n._w/2*(1-z)}px,${n._y+n._h/2*(1-z)}px) scale(${z})`;

// une case sort de sa case mère ; ses sœurs suivent, l'une après l'autre
function naitre(g,n,i){const p=n._p,x=p._x+p._w/2-n._w/2*.5,y=p._y+p._h/2-n._h/2*.5;anime(g,[{transform:`translate(${(x+n._x*2)/3}px,${(y+n._y*2)/3}px) scale(.5)`,opacity:0}],{duration:520,easing:RESSORT,delay:Math.min(i*34,300)})}
function pousser(e,i){e.setAttribute('pathLength','1');const a=anime(e,[{strokeDasharray:'1 1',strokeDashoffset:1,opacity:0},{strokeDasharray:'1 1',strokeDashoffset:.7,opacity:1,offset:.2},{strokeDasharray:'1 1',strokeDashoffset:0,opacity:1}],{duration:360,delay:Math.min(i*34,300)});const f=()=>e.removeAttribute('pathLength');a?a.onfinish=a.oncancel=f:f()}
// une case supprimée ou repliée rétrécit puis disparaît
function partir(g,trait){if(calme.matches||document.hidden)return g.remove();g.classList.add('parti');g.removeAttribute('data-id');const m=/translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(g.style.transform),b=!trait&&m?g.firstElementChild:null,w=+b?.getAttribute('width')||0,h=+b?.getAttribute('height')||0;
  const a=g.animate(trait?[{opacity:0}]:[{transform:`translate(${+m?.[1]+w*.12}px,${+m?.[2]+h*.12}px) scale(.76)`,opacity:0}],{duration:trait?110:170,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});a.onfinish=a.oncancel=()=>g.remove();setTimeout(()=>g.remove(),400)}
const toucheCase=id=>{const n=get(id),g=els.get(id);if(n&&g)anime(g,[{transform:centreDe(n,.95)}],{duration:420,easing:RESSORT})};

// le cours devient une carte : elle pousse depuis le centre, niveau par niveau
function deployer(){if(calme.matches)return 0;let fin=0;const rang={};for(const n of visible()){const g=els.get(n.id),d=n._d,i=rang[d]=(rang[d]??-1)+1,t=d*260+Math.min(i*70,560);fin=Math.max(fin,t);if(!n._p){anime(g,[{transform:centreDe(n,.3),opacity:0}],{duration:700,easing:RESSORT});continue}
    const p=n._p;anime(g,[{transform:`translate(${p._x+p._w/2-n._w*.2}px,${p._y+p._h-n._h*.2}px) scale(.4)`,opacity:0}],{duration:680,easing:RESSORT,delay:t});const e=eds.get(n.id);if(e)anime(e,[{opacity:0}],{duration:200,delay:t+190})}return fin+680}

// pendant que l'IA prépare, on voit où elle en est : les cases s'allument l'une après l'autre
let lect=0;function lire(p){cesser();const l=[];(function f(n){l.push(n.id);if(!n.collapsed)n.children.forEach(f)})(p);if(calme.matches||!l.length)return;let i=0;const pas=()=>{for(const e of document.querySelectorAll('.n.lu'))e.classList.remove('lu');const g=els.get(l[i++%l.length]);g?.classList.add('lu')};pas();lect=setInterval(pas,l.length>12?240:420)}
function cesser(){clearInterval(lect);lect=0;for(const e of document.querySelectorAll('.n.lu'))e.classList.remove('lu')}

// compris : les cases cachées se retournent et montrent leur texte
let vuC=null;function devoiler(){const id=cache;if(!id)return;const l=[...els].filter(([k])=>{const n=get(k);return n&&voile(n)===1});vuC=id;const suite=()=>{if(cache!==id)return;cache=null;render();l.forEach(([k,g],i)=>{const n=get(k);if(n)anime(g,[{transform:`translate(${n._x+n._w/2}px,${n._y}px) scale(0,1)`}],{duration:520,easing:RESSORT,delay:i*70})})};
  if(calme.matches||document.hidden||!l.length)return suite();l.forEach(([k,g],i)=>{const n=get(k);g.animate([{transform:`translate(${n._x+n._w/2}px,${n._y}px) scale(0,1)`}],{duration:150,delay:i*26,easing:'cubic-bezier(.5,0,1,1)',fill:'both'})});
  setTimeout(()=>{for(const[,g]of l)for(const a of g.getAnimations())a.cancel();suite()},150+(l.length-1)*26)}

// une bonne réponse : le bouton se resserre et devient une coche
const coche_=()=>new Promise(f=>{const b=$('rv').querySelector('.go');if(calme.matches||document.hidden||!b)return f(true);b.classList.add('fait');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.500 4 4 8.500-9" pathLength="1"/></svg>';setTimeout(()=>f(true),560)});

/* ---------- vibrations ----------
   trois gestes, toujours les mêmes : toucher, réussir, rater. Android a ses vraies vibrations de clavier ;
   sur iPhone, un interrupteur caché donne le petit coup du système quand il l'accepte. */
let inter=null;const coup=()=>{if(!inter){inter=document.createElement('label');inter.setAttribute('aria-hidden','true');inter.style.cssText='position:fixed;left:-99px;opacity:0;pointer-events:none';inter.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.append(inter)}inter.click()};
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1;
let vibT=0;function vib(q='toucher'){if(!tel||!vibre)return;const t=Date.now();if((q==='toucher'||q==='valider')&&t-vibT<70)return;vibT=t;try{if(window.RamureNatif?.vibrer)return RamureNatif.vibrer(q);if(IOS){coup();if(q==='reussi')setTimeout(coup,110);return}navigator.vibrate?.({toucher:6,valider:11,prendre:14,reussi:[10,70,22],rate:[18,60,18]}[q])}catch{}}

// léger sur ce que l'on touche souvent, plus net quand on valide
addEventListener('click',e=>{const b=e.target.closest?.('button,[role=switch]');if(b&&!b.disabled)vib(b.classList.contains('go')?'valider':'toucher')},true);

/* ---------- l'interface ---------- */
// la pastille glisse d'un onglet à l'autre
function pastVues(){const v=$('vues'),b=v.querySelector('.on');if(!b||!b.offsetWidth)return;v.style.setProperty('--px',b.offsetLeft+'px');v.style.setProperty('--pw',b.offsetWidth+'px');requestAnimationFrame(()=>v.classList.add('pret'))}
addEventListener('resize',pastVues);document.fonts?.ready.then(pastVues);setTimeout(pastVues,60);
setVue=(f=>v=>{const av=vue;f(v);pastVues();if(av!==v&&v!=='deux'&&av!=='deux')anime(v==='doc'?$('dpage'):$('world'),v==='doc'?[{transform:'translateX(26px)',opacity:0}]:[{opacity:0}],{duration:320})})(setVue);
// le jour et la nuit se fondent
theme=(f=>()=>{const av=racineCSS.dataset.t,nu=!!av&&!calme.matches;if(nu){racineCSS.classList.add('fondu');setTimeout(()=>racineCSS.classList.remove('fondu'),420)}f()})(theme);
// un ressort pour la caméra du PC, indépendant de la vitesse de l'écran
let camT=0,cvx=0,cvy=0;step=()=>{camRaf=0;if(!cam){camT=0;cvx=cvy=0;return}const t=performance.now(),dt=Math.min(.034,camT?(t-camT)/1000:.016);camT=t;const k=190,c=2*Math.sqrt(k);cvx+=((cam.x-view.x)*k-cvx*c)*dt;cvy+=((cam.y-view.y)*k-cvy*c)*dt;view.x+=cvx*dt;view.y+=cvy*dt;
  if(Math.hypot(cam.x-view.x,cam.y-view.y)<.5&&Math.hypot(cvx,cvy)<12){view.x=cam.x;view.y=cam.y;cam=null;camT=0;cvx=cvy=0}else camRaf=requestAnimationFrame(step);applyView()};

/* ---------- l'accueil ----------
   le principe en une image : des lignes deviennent une carte, une case pose sa question, la réponse la colore */
const DEMO=()=>`<svg class="demo" viewBox="0 -34 300 176" aria-hidden="true"><g class="d-t"><path d="M150 50v22M150 72H62q-10 0-10 10v14M150 72h88q10 0 10 10v14M150 72v24"/></g>
<g class="d-r"><svg x="84" y="-34" width="132" height="104" viewBox="440 200 760 600">${mapi('simple').replace(/^<svg[^>]*>|<\/svg>$/g,'').replace(/<ellipse class="nu-o"[^>]*>/,'')}</svg></g><g class="d-b d-1"><rect x="14" y="96" width="76" height="30" rx="9"/><path d="M28 111h48"/></g><g class="d-b d-2"><rect x="112" y="96" width="76" height="30" rx="9"/><path class="d-l" d="M126 111h48"/><path class="d-q" d="M145.500 106.500c.4-5.800 9.400-5.400 9 .4-.3 3.200-4.500 3.400-4.500 7M150 118.400v.1"/><path class="d-c" d="m142.500 111.500 5 5 10-10.500"/></g><g class="d-b d-3"><rect x="210" y="96" width="76" height="30" rx="9"/><path d="M224 111h48"/></g></svg>`;
