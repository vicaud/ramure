'use strict';
// sur Mac, les touches s'écrivent ⌘ ⌥ ⇧ ; à l'intérieur, elles gardent le même nom partout
const mac=!!window.api&&/^Mac/.test(navigator.platform),pom=s=>mac?String(s).replace(/(Ctrl|Alt|Maj)( ?\+ ?)/g,(m,k,p)=>({Ctrl:'⌘',Alt:'⌥',Maj:'⇧'})[k]+(p===' + '?' ':'')).replace(/Ctrl/g,'⌘').replace(/\bAlt\b/g,'⌥'):s;
if(mac){document.body.classList.add('mac');for(const e of document.querySelectorAll('[title]'))e.title=pom(e.title)}
/* Curseurs de Ramure, dessinés pour l'app : 32 x 32, [dessin, point actif x, y].
   Chacun devient une variable CSS --c-nom ; style.css dit où il sert. */
const CURS=(()=>{
const N='#111',B='#fff';
// forme pleine aux pointes arrondies : r = arrondi
const plein=(d,k=2.6,r=2)=>`<path d="${d}" fill="${B}" stroke="${B}" stroke-width="${r+k}" stroke-linejoin="round"/><path d="${d}" fill="${N}" stroke="${N}" stroke-width="${r}" stroke-linejoin="round"/>`;
const trait=(d,w=1.8)=>`<path d="${d}" fill="none" stroke="${B}" stroke-width="${w+2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${N}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F=(k=1,x=0,y=0)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M7 5L7.200 20.800L11.700 16.800L18.900 16.400Z" fill="${B}" stroke="${B}" stroke-width="5" stroke-linejoin="round"/><path d="M7 5L7.200 20.800L11.700 16.800L18.900 16.400Z" fill="${N}" stroke="${N}" stroke-width="2.400" stroke-linejoin="round"/></g>`;
// main : doigts en traits épais, contour noir puis remplissage blanc
// main d'un seul tenant : contour blanc, trait noir, intérieur blanc, puis les plis
const mainN=(d,p)=>`<path d="${d}" fill="${B}" stroke="${B}" stroke-width="4" stroke-linejoin="round"/><path d="${d}" fill="${B}" stroke="${N}" stroke-width="1.500" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${N}" stroke-width="1.200" stroke-linecap="round"/>`;
const rond=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r+1.300}" fill="${B}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
// disque en parts égales ; t = tour en cours, de 0 à 1
const parts=(x,y,r,l,t=0)=>l.map((c,i)=>{if(!c)return'';const a=(i/l.length+t)*2*Math.PI,b=a+2*Math.PI/l.length,p=v=>`${(x+Math.cos(v)*r).toFixed(2)} ${(y+Math.sin(v)*r).toFixed(2)}`;return`<path d="M${x} ${y}L${p(a)}A${r} ${r} 0 0 1 ${p(b)}Z" fill="${c}"/>`}).join('');
const D={
fleche:[F(),6,4],
doigt:[mainN('M11 17.500V6.500A2 2 0 0 1 15 6.500V13.500A1.750 1.750 0 0 1 18.500 13.500V14.500A1.750 1.750 0 0 1 22 14.500V15.500A1.500 1.500 0 0 1 25 15.500V20.500C25 24.500 22.500 27 18.500 27H17C14 27 12.200 25.800 10.700 23.300L7.300 18.700C6.600 17.500 6.900 16.400 7.800 15.900C8.800 15.400 9.800 15.700 10.500 16.700Z','M15 13.500V17.500M18.500 14.500V17.500M22 15.500V18M11 17.500C11.300 18.800 12 19.800 13 20.500M16.200 22.300L16.500 24.300M18.800 22.300V24.500M21.400 22.300L21 24.200'),13,4],
texte:[trait('M12.500 5.500C14.800 5.500 16 6.800 16 9V23C16 25.200 14.800 26.500 12.500 26.500M19.500 5.500C17.200 5.500 16 6.800 16 9M16 23C16 25.200 17.200 26.500 19.500 26.500M13.500 17H18.500',1.500),16,16],
ouverte:[mainN('M10.500 17.500V10A1.500 1.500 0 0 1 13.500 10V7.500A1.500 1.500 0 0 1 16.500 7.500V8.500A1.500 1.500 0 0 1 19.500 8.500V11A1.500 1.500 0 0 1 22.500 11V20C22.500 24 20.200 26.500 16.500 26.500H15.500C12.700 26.500 11.200 25.300 9.800 22.900L6.300 18.400C5.700 17.300 6 16.300 6.900 15.800C7.800 15.300 8.800 15.600 9.500 16.400Z','M13.500 10V16M16.500 8.500V16M19.500 11V16M10.500 17.500C10.700 18.700 11.300 19.500 12.200 20.100M14.200 21.600L14.500 23.600M16.600 21.600V23.800M19 21.600L18.700 23.500'),16,16],
fermee:[mainN('M10.500 17.500V14.500A1.500 1.500 0 0 1 13.500 14.500V13.500A1.500 1.500 0 0 1 16.500 13.500A1.500 1.500 0 0 1 19.500 13.500V14.500A1.500 1.500 0 0 1 22.500 14.500V20C22.500 23.500 20.200 25.500 17 25.500H15.500C13 25.500 11.600 24.500 10.300 22.500L8.500 20C7.800 18.900 8 17.700 9 17.200C9.500 17 10 17.100 10.500 17.500Z','M13.500 14.500V17.200M16.500 14V17.200M19.500 14.500V17.200M10.500 17.500C10.700 18.600 11.200 19.300 12 19.800M14.500 21L14.800 22.800M16.800 21V23M19.100 21L18.800 22.700'),16,17],
croix:[trait('M16 5.500V26.500M5.500 16H26.500',1.5),16,16],
largeur:[trait('M16 8.500V23.500',2.800)+plein('M10 12.400V19.600L5 16Z',2.600,2.200)+plein('M22 12.400V19.600L27 16Z',2.600,2.200),16,16],
hauteur:[trait('M8.500 16H23.500',2.800)+plein('M12.400 10H19.600L16 5Z',2.600,2.200)+plein('M12.400 22H19.600L16 27Z',2.600,2.200),16,16],
bouger:[plein('M16 5.200L19.700 9.300H16.800V15.200H22.700V12.300L26.800 16L22.700 19.700V16.800H16.800V22.700H19.700L16 26.800L12.300 22.700H15.200V16.800H9.300V19.700L5.200 16L9.300 12.300V15.200H15.200V9.300H12.300Z',2.600,2.200),16,16],
ajout:[F(.86,0,0)+rond(21.5,22.5,6.6,'#2E9E4B')+`<path d="M21.500 19V26M18 22.500H25" stroke="${B}" stroke-width="2.200" stroke-linecap="round"/>`,5,3],
lien:[plein('M9 24.500C8.600 18 11.500 13.700 17.700 13.300V8.600L24.200 14L17.700 19.400V15.300C13.500 15.500 10.600 18.500 9 24.500Z',2.600,2.200),25,14],
question:[trait('M10.500 11.500C10.500 8 13 6.200 16 6.200C19.300 6.200 21.600 8.200 21.600 11.100C21.600 14.800 16.200 14.900 16.200 18.800',3.500)+`<circle cx="16.200" cy="24.800" r="3.700" fill="${B}"/><circle cx="16.200" cy="24.800" r="2.400" fill="${N}"/>`,16,16],
occupe:[t=>`<circle cx="16" cy="16" r="10.800" fill="${B}"/>`+parts(16,16,9.600,['#E4685D','#EFA052','#F0CF5B','#6DBB7B','#5B95DE','#9A7BD3'],t),16,16],
fond:[t=>F(.86)+`<circle cx="21.500" cy="22.500" r="7.300" fill="${B}"/><circle cx="21.500" cy="22.500" r="6" fill="#8DBBF3"/>`+parts(21.5,22.5,6,['#2467CF','','#2467CF','','#2467CF',''],t),5,3]};
return D})();
const SECOURS={fleche:'default',doigt:'pointer',texte:'text',ouverte:'default',fermee:'grabbing',croix:'default',largeur:'col-resize',hauteur:'row-resize',bouger:'move',ajout:'copy',lien:'alias',question:'pointer',occupe:'wait',fond:'progress'};
const racineCSS=document.documentElement,TOURS=24;let cursOn=true,imgs={},tourne=null,pas=0,nOcc=0,nFond=0;
const curseur=(k,t=0)=>{const[f,x,y]=CURS[k];return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${typeof f==='function'?f(t):f}</svg>`)}") ${x} ${y}, ${SECOURS[k]}`};
function curseurs(on){cursOn=on;for(const k in CURS)racineCSS.style.setProperty('--c-'+k,on?curseur(k):SECOURS[k]);if(on&&!imgs.occupe){for(const k of['occupe','fond'])imgs[k]=Array.from({length:TOURS},(_,i)=>curseur(k,i/TOURS));
    // les images de la rotation sont chargées d'avance, pour qu'elle ne saute pas
    const e=document.createElement('div');e.hidden=true;e.setAttribute('aria-hidden','true');for(const l of Object.values(imgs))for(const c of l){const q=new Image();q.src=c.slice(5,c.indexOf('")'));e.append(q)}document.body.append(e)}roues()}
// geste en cours : 'fermee', 'croix'... ; rien = le curseur dépend de ce qu'il survole
const gesteCur=k=>{if(k)racineCSS.dataset.cu=k;else if(racineCSS.dataset.cu!=='occupe')delete racineCSS.dataset.cu};
function roues(){const o=nOcc>0,f=nFond>0;if(o)racineCSS.dataset.cu='occupe';else if(racineCSS.dataset.cu==='occupe')delete racineCSS.dataset.cu;clearInterval(tourne);tourne=null;const st=racineCSS.style;st.setProperty('--c-fleche',f?cursOn?imgs.fond[pas]:'progress':cursOn?curseur('fleche'):'default');
  if(cursOn&&(o||f))tourne=setInterval(()=>{pas=(pas+1)%TOURS;if(nOcc)st.setProperty('--c-occupe',imgs.occupe[pas]);if(nFond)st.setProperty('--c-fleche',imgs.fond[pas])},50)}
// l'app est prise (occupe) ou travaille derrière (fond) tant que p n'est pas fini
const occupe=async p=>{nOcc++;roues();try{return await(typeof p==='function'?p():p)}finally{nOcc--;roues()}},fond=async p=>{nFond++;roues();try{return await(typeof p==='function'?p():p)}finally{nFond--;roues()}};
for(const t of['keydown','keyup'])addEventListener(t,e=>racineCSS.classList.toggle('ctrl',e.ctrlKey||e.metaKey),true);addEventListener('blur',()=>racineCSS.classList.remove('ctrl'));
