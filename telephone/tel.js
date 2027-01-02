'use strict';
/* Nuaji au doigt. Après la saisie, quatre touches prennent la place du clavier ;
   tout le reste se déplie depuis le bouton rond. Le moteur (carte, document, révision) est celui du PC. */
Object.assign(I,{retour:'<path d="m14 6-6 6 6 6"/>',ranger:'<path d="m6 9 6 6 6-6"/>',replier:'<path d="M12 4v5M8.500 6 12 9.500 15.500 6M12 20v-5M8.500 18l3.500-3.500 3.500 3.500M4 12h16"/>',num:'<path d="M10 6.500h10M10 12h10M10 17.500h10M4 5.500l1.300-1v4M4 11.200c0-1.300 2.200-1.300 2.200 0C6.200 12.200 4 12.800 4 13.700h2.300M4 16h2.200l-1.300 1.400c2 0 1.800 2.200 0 2.200-.5 0-.9-.2-1.100-.5"/>',niv:'<rect x="8" y="3.500" width="8" height="4.500" rx="1.800"/><path d="M12 8v3.500M5 11.500h14M5 11.500v3M19 11.500v3M12 11.500v3"/><path d="M3 18h4M10 18h4M17 18h4"/>',imp:'<path d="M12 4v11M7.500 10.800 12 15.300l4.500-4.500M5 19.500h14"/>',lier:'<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',interl:'<path d="M11 6h9M11 12h9M11 18h9M6 5v14M3.800 7.200 6 5l2.200 2.200M3.800 16.800 6 19l2.200-2.200"/>',monter:'<path d="M12 19V5M6.500 10.500 12 5l5.500 5.500"/>',baisser:'<path d="M12 5v14M6.500 13.500 12 19l5.500-5.500"/>'});
const pousse=(id,h,o={})=>{const e=document.createElement(o.t||'div');e.id=id;e.innerHTML=h;for(const k in o)if(k!=='t')e.setAttribute(k,o[k]);document.body.append(e);return e};
const pav=pousse('pave','<div id="outils"></div><div id="touches"></div>',{role:'toolbar','aria-label':'Que faire ensuite'}),btout=pousse('tout','',{t:'button'});
const rond=pousse('rond','<div><button id="rbt" aria-label="Fonctions" aria-expanded="false"><svg class="i" viewBox="0 0 24 24"><path class="m" stroke-width="2.600" d="M6 12h.01M12 12h.01M18 12h.01"/><path class="x" d="M6.500 6.500l11 11M17.500 6.500l-11 11"/></svg></button><div id="rin"></div></div>');
pousse('cherche','<input placeholder="Rechercher" aria-label="Rechercher" enterkeyhint="search" autocapitalize="off" autocorrect="off"><button data-x="suite">Suivant</button><button data-x="non" aria-label="Fermer">×</button>',{role:'search'});pousse('part','<div><b></b><button class="go">Partager le fichier</button><button data-x>Annuler</button></div>');

/* ---------- hauteurs ----------
   Le vrai clavier est mesuré une fois, pour que les touches prennent exactement sa place. */
const vv=window.visualViewport,HT=()=>document.documentElement.clientHeight;let K=+pref('clav')||0,clv=0,bl=null,ecrit=false,neuf=null,tire=false,sousM='';
if(K<200||K>HT()*.65)K=Math.round(Math.min(340,HT()*.4));
const saisie=()=>{const a=document.activeElement;return!!a&&(a===ed||a===dh&&ecrit||a.matches?.('td,textarea,input:not([type=color])'))};
const surPave=()=>!tire&&!editing&&!ecrit&&!rvo&&!clv&&!saisie()&&(vue==='carte'?!!get(sel)&&!verrou():!!bl&&!!dq.get(bl.id));
const rvH=()=>Math.round(HT()*.6);
const bas=()=>rvo?Math.max(rvH()+clv):editing||ecrit||surPave()?Math.max(K,clv):clv;
window.TEL.h=()=>HT()-bas();window.TEL.occupe=()=>!!editing||ecrit||rvo||saisie();
function poser_(){const s=racineCSS.style,on=surPave(),b=document.body.classList;s.setProperty('--ht',HT()+'px');s.setProperty('--h',K+'px');s.setProperty('--b',(vue==='doc'&&saisie()&&!ecrit?clv:bas())+'px');s.setProperty('--k2',clv+'px');s.setProperty('--rv',Math.min(rvH(),HT()-clv-70)+'px');pav.classList.toggle('on',on);pav.inert=!on;b.toggle('pose',on||!!editing||ecrit);b.toggle('clavier',clv>0||!!editing||ecrit);const d=vue==='doc',t=d?'Sommaire':'Recentrer';$('magie')?.classList.toggle('non',d||on||!doc||count(doc.roots[0])<3);const bv=$('bvue');if(bv){bv.classList.toggle('non',d||on);bv.style.left=(magie.offsetWidth?magie.offsetWidth+22:14)+'px'}if(btout._t!==t){btout._t=t;btout.innerHTML=d?t:ic('centrer')+`<span>${t}</span>`}btout.classList.toggle('non',d&&(on||saisie()||dl.filter(auSom).length<4))}
let natifK=0;window.TEL.clavier=n=>{natifK=n;mesure()};
// retour d'Android : ferme ce qui est ouvert, une chose à la fois
window.TEL.retour=()=>{if($('part').classList.contains('on'))$('part').classList.remove('on');else if(!pop.hidden)closePop();else if(!$('help').hidden){$('help').hidden=true;poser_()}else if(!$('set').hidden){$('set').hidden=true;poser_()}else if(rond.classList.contains('on'))deplie(false);else if(bib.classList.contains('on'))biblio(false);else if($('cherche').classList.contains('on'))search(false);else if(rvo)fermerRev();else if(editing)commit();else if(ecrit)finDoc();else if(surPave())style?(style='',pave()):OUT.ranger();else return false;return true};
function mesure(){if(!vv)return;const k=window.RamureNatif?natifK:Math.max(0,Math.round(HT()-vv.height*vv.scale)),av=clv;clv=k>120?k:0;if(clv>180&&clv<HT()*.65&&(editing||ecrit)&&clv!==K){K=clv;pref('clav',K)}if(av!==clv){// Android peut ranger son clavier sans quitter la case : on termine alors l'écriture
    if(av&&!clv&&/Android/.test(navigator.userAgent)&&saisie())return document.activeElement.blur();poser_();if(editing)reveal();else if(ecrit)voirBloc();else if(!clv)pave()}if(scrollY||document.body.scrollTop)scrollTo(0,0)}
vv?.addEventListener('resize',mesure);vv?.addEventListener('scroll',()=>{if(saisie())scrollTo(0,0)});cv.addEventListener('scroll',()=>{cv.scrollTop=cv.scrollLeft=0});
let ht0=HT(),larg0=innerWidth;addEventListener('resize',()=>{if(HT()===ht0&&innerWidth===larg0)return;const tourne=innerWidth!==larg0;ht0=HT();larg0=innerWidth;if(tourne)K=Math.round(Math.min(340,HT()*.45));poser_();if(vue==='carte'&&!editing)get(sel)?reveal():fit()});

/* ---------- caméra ---------- */
drawMini=()=>{};renderPlus=()=>{$('plus').innerHTML=''};aideLigne=()=>{};
let vol=0,vers=null;
function aller(x,y,z){cancelAnimationFrame(vol);volN++;cam=null;vers=null;const a={...view},t0=performance.now();if(still_.matches||document.hidden){Object.assign(view,{x,y,z});return applyView()}vers={x,y,z};const pas=t=>{const p=Math.min(1,Math.max(0,t-t0)/440),k=p<1?1-(1+9*p)*Math.exp(-9*p):1;view.x=a.x+(x-a.x)*k;view.y=a.y+(y-a.y)*k;view.z=a.z+(z-a.z)*k;applyView();if(p<1)vol=requestAnimationFrame(pas);else vers=null};vol=requestAnimationFrame(pas)}
const HAUT=()=>66+(+getComputedStyle(racineCSS).getPropertyValue('--sat').replace('px','')||0);
fit=()=>{if(!doc)return;const b=bounds(),t=HAUT(),L=innerWidth-28,H=HE()-t-24,z=Math.max(.04,Math.min(1.1,L/b.w,H/b.h));if(innerWidth)aller(innerWidth/2-(b.x+b.w/2)*z,t+H/2-(b.y+b.h/2)*z,z)};
// la case choisie se place au milieu de ce qui reste visible au-dessus des touches
// on garde la case mère et les voisines à l'écran tant que le texte reste lisible
reveal=()=>{const n=get(sel);if(!n||n._x===undefined||tire)return;const vw=vers||view,t=HAUT(),H=HE()-14,L=innerWidth,p=n._p,z0=Math.max(.85,Math.min(1.5,vw.z));let b,z;
  for(const l of p?[[n,p,...p.children],[n,p],[n]]:[[n]]){const v=l.filter(m=>m._x!==undefined),x=Math.min(...v.map(m=>m._x)),y=Math.min(...v.map(m=>m._y));b={x,y,w:Math.max(...v.map(m=>m._x+m._w))-x,h:Math.max(...v.map(m=>m._y+m._h))-y};z=Math.min(z0,(L-28)/b.w,(H-t-12)/b.h);if(z>=.72)break}
  z=Math.max(.3,z);const x=b.x*vw.z+vw.x,y=b.y*vw.z+vw.y;if(vw.z>=z&&vw.z<=Math.max(z,z0)&&vw.z>=.72&&x>=10&&x+b.w*vw.z<=L-10&&y>=t&&y+b.h*vw.z<=H)return;aller(L/2-(b.x+b.w/2)*z,t+(H-t)*.5-(b.y+b.h/2)*z,z)};
applyView=(f=>()=>{f();if(D?.go&&!D.root&&dernier)cv_.move(dernier)})(applyView);
placeEd=(f=>()=>{f();if(!editing)return;// Safari garde 3 px de marge dans un champ de texte
  if(/AppleWebKit(?!.*Chrome)/.test(navigator.userAgent)){ed.style.left=parseFloat(ed.style.left)-3*view.z+'px';ed.style.width=parseFloat(ed.style.width)+6+'px'}})(placeEd);

/* ---------- les gestes ----------
   un doigt déplace, deux doigts zooment, un toucher choisit, un second écrit, un appui long prend la case */
const cv_={down:cv.onpointerdown,move:cv.onpointermove,up:cv.onpointerup},P=new Map();let g=null,dernier=null,bord=0,elan=0;
const lache=()=>{clearTimeout(g?.t);clearInterval(bord);bord=0};
function prendre(e){if(!g||g.bouge||P.size!==1||verrou())return;const n=get(g.id);if(!n)return;tire=true;g.tire=true;cancelAnimationFrame(vol);vib('prendre');cv_.down({button:0,pointerId:e.pointerId,target:g.cible,clientX:g.x,clientY:g.y,preventDefault(){}});poser_();
  // près d'un bord, la carte avance toute seule
  bord=setInterval(()=>{if(!D?.go||D.root||!dernier)return;const m=54,x=dernier.clientX,y=dernier.clientY,dx=x<m?8:x>innerWidth-m?-8:0,dy=y<m+50?8:y>HT()-m?-8:0;if(dx||dy){view.x+=dx;view.y+=dy;applyView()}},16)}
cv.onpointerdown=e=>{cancelAnimationFrame(vol);vers=null;cancelAnimationFrame(elan);cam=null;closePop();deplie(false);P.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId)}catch{}
  if(P.size===1){const a=e.target.closest('[data-task],[data-note],[data-fold]');g={x:e.clientX,y:e.clientY,cible:e.target,a,id:e.target.closest('[data-id]')?.dataset.id,bouge:false,vx:0,vy:0};if(g.id)g.t=setTimeout(()=>prendre(e),380)}else{clearTimeout(g?.t);if(g&&!g.tire)g.bouge=true}};
cv.onpointermove=e=>{const a=P.get(e.pointerId);if(!a||!g)return;const b={x:e.clientX,y:e.clientY};if(g.tire){P.set(e.pointerId,b);if(P.keys().next().value===e.pointerId){dernier=e;cv_.move(e)}return}
  if(!g.bouge&&P.size===1&&Math.hypot(b.x-g.x,b.y-g.y)<9)return;if(!g.bouge){g.bouge=true;clearTimeout(g.t);a.x=b.x;a.y=b.y}
  if(P.size===1){view.x+=b.x-a.x;view.y+=b.y-a.y;const t=performance.now(),d=Math.max(1,t-(g.tt||t-16));g.tt=t;g.vx=.7*(b.x-a.x)/d+.3*g.vx;g.vy=.7*(b.y-a.y)/d+.3*g.vy}
  else{const o=[...P].find(([k])=>k!==e.pointerId)[1],z=Math.max(.06,Math.min(3,view.z*Math.hypot(b.x-o.x,b.y-o.y)/Math.max(1,Math.hypot(a.x-o.x,a.y-o.y)))),mx=(a.x+o.x)/2,my=(a.y+o.y)/2;view.x=(b.x+o.x)/2-(mx-view.x)*z/view.z;view.y=(b.y+o.y)/2-(my-view.y)*z/view.z;view.z=z;g.vx=g.vy=0}
  P.set(e.pointerId,b);applyView()};
cv.onpointerup=cv.onpointercancel=e=>{P.delete(e.pointerId);if(!g)return;lache();if(g.tire){if(P.size)return;tire=false;const pris=D;if(D?.go)cv_.up(e);else{D=null;gesteCur()}dernier=null;if(pris)render();pave();reveal();g.bouge=true;return}
  if(g.bouge&&!P.size&&performance.now()-(g.tt||0)<60&&Math.hypot(g.vx,g.vy)>.25&&!still_.matches){let{vx,vy}=g,t0=performance.now();const pas=t=>{const d=Math.min(34,t-t0);t0=t;view.x+=vx*d;view.y+=vy*d;const f=.995**d;vx*=f;vy*=f;applyView();if(Math.hypot(vx,vy)>.02)elan=requestAnimationFrame(pas)};elan=requestAnimationFrame(pas)}};
cv.onpointerleave=null;cv.ondblclick=null;
// le toucher est lu au clic : c'est le seul moment où Safari accepte d'ouvrir le clavier
let vide=0;
cv.onclick=()=>{const q=g;if(!q||q.bouge||P.size)return;g=null;if(verrou())return;const was=sel,enc=!!editing;if(enc)commit();if(q.a&&!enc){const d=q.a.dataset;if(d.task&&get(d.task))return task(d.task);if(d.note&&get(d.note))return note(d.note);if(d.fold&&get(d.fold)){fold(d.fold);sel=d.fold;render();return}}
  const n=get(q.id);if(!n){if(enc)return;const t=Date.now(),deux=t-vide<330;vide=t;if(deux)return voir();select(null);return}if(!enc&&was===n.id&&!rvo)return edit(n.id,{end:true});vib();select(n.id);toucheCase(n.id)};
for(const t of['gesturestart','gesturechange'])addEventListener(t,e=>e.preventDefault(),{passive:false});
// certains claviers Android n'envoient pas la touche Entrée, seulement le saut de ligne
ed.addEventListener('beforeinput',e=>{if(e.inputType==='insertLineBreak'||e.inputType==='insertParagraph'){e.preventDefault();commit()}});ed.setAttribute('enterkeyhint','done');ed.setAttribute('autocapitalize','sentences');
edit=(f=>(id,o={})=>{const n=get(id);f(id,o);if(n)poser_()})(edit);commit=(f=>()=>{const e=!!editing;f();if(e)pave()})(commit);

/* ---------- ajouter une case ---------- */
function ajoute(p,i,x={}){commit();if(!permis())return;clicSon();push();p.collapsed=false;const n=N('',[],x);insert(n,p,i);index();edit(n.id,{isNew:true})}
const empile=n=>!V()&&!etape(n)||pile_(n);
const CARTE={
  gauche(){const n=get(sel);if(n._p)return addSib(true);doc.mode==='h'?ajoute(n,n.children.length,{side:'L'}):ajoute(n,0)},
  droite(){const n=get(sel);if(n._p)return addSib();ajoute(n,n.children.length,doc.mode==='h'?{side:'R'}:{})},
  bas(){addChild()},ecrire(){edit(sel,{end:true})}};
const boite=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4.500" fill="none" stroke="currentColor" ${f?'stroke-width="2.200"':'stroke-width="1.600" opacity=".35"'}/>`,trt=(x,y,w,f)=>`<path d="M${x} ${y}h${w}" stroke="currentColor" stroke-width="${f?4:2.2}" stroke-linecap="round" opacity="${f?1:.4}"/>`;
const DES={gauche:boite(2,9,22,16,1)+boite(33,9,21,16),droite:boite(2,9,21,16)+boite(32,9,22,16,1),bas:boite(17,1,22,12)+'<path d="M28 13v7" stroke="currentColor" stroke-width="1.600" opacity=".5"/>'+boite(17,20,22,13,1),
  avant:boite(17,2,22,13,1)+boite(17,20,22,12),apres:boite(17,2,22,12)+boite(17,19,22,13,1),cote:boite(2,9,20,16)+'<path d="M22 17h10" stroke="currentColor" stroke-width="1.600" opacity=".5"/>'+boite(32,9,22,16,1),
  meme:trt(12,7,32)+trt(12,15,32)+trt(12,26,32,1),sous:trt(10,9,32)+trt(21,20,26,1),partie:trt(12,8,20)+trt(12,14,28)+trt(12,26,32,1),para:trt(12,7,20,1)+trt(12,16,32)+trt(12,22,32)+trt(12,28,22),ecrire:'<path d="M19 27l1.500-6L34 7.500l4.500 4.500L25 25.500zM31 10.500l4.500 4.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'};
const touche=(k,n,d=k,c='')=>`<button class="${c}" data-a="${k}"><svg viewBox="0 0 56 34" aria-hidden="true">${DES[d]}</svg>${n}</button>`;

/* ---------- la barre, à la place des propositions de mots ---------- */
const bt=(k,n,h,c='',x='')=>`<button data-f="${k}" aria-label="${n}" class="${c}" ${x}>${h||ic(k)}</button>`;
const blocs=()=>{const s=dsel();return s?parts(s):[]},toutM=m=>{const p=blocs().filter(q=>q.z>q.a);return p.length>0&&p.every(q=>rcut(q.c.f,q.a,q.z).every(r=>mp(r[1]).L.includes(m)))},attrB=()=>{const q=blocs()[0];return q?mp((rcut(q.c.f,q.a,Math.max(q.a+1,q.z))[0]||[0,''])[1]):{L:''}};
function pave(){poser_();if(!surPave())return;const d=vue==='doc',n=d?dq.get(bl.id).n:get(sel),o=$('outils'),av=o.querySelector('.dfl'),cle=(d?'d':'c')+style,x=av?.dataset.k===cle?av.scrollLeft:0,num=v=>String(v).replace('.',',');let h;
  const rondC=(k,l,v)=>l.map(([c,t,f])=>`<button data-c="${k}" data-v="${c}" class="nu ${f?'':'z '}${k==='fond'?'fo ':''}${(v||'').toLowerCase()===c.toLowerCase()?'on':''}" aria-label="${t}"><i style="background:${f||''}"></i></button>`).join('');
  if(style==='po'){const def=d?defPo(dq.get(bl.id),bl.k):'serif',v=n.po||def;h=POL.map(([k,t])=>`<button data-po="${k}" class="${v===k?'on':''}" style="font-family:${fam({po:k}).replace(/"/g,"'")};padding:0 13px">${t}</button>`).join('')}
  else if(style==='texte')h=rondC('texte',[['','Automatique',null],...NOMS.map(([c,t])=>[c,t,tone(c)])],d?attrB().c:n.color);
  else if(style==='fond')h=d?rondC('fond',[['','Aucune',null],...FLUO.map(([c,t])=>[c,t,fluo(c)])],attrB().g):rondC('fond',[['','Automatique',null],...NOMS.map(([c,t])=>['s'+c,t,fillHex('s'+c)]),...NOMS.map(([c,t])=>[c,t,fillHex(c)])],n.fill);
  else{const a=d?attrB():null,co=d?(a.c?tone(a.c):'var(--ink)'):colOf(n),fo=d?(a.g?fluo(a.g):'var(--k)'):look(n).fill||'var(--k)',z=d?curZ(dsel()):si(n),M=m=>d?toutM(m):enTout(n,m);
    h=bt('po','Police','Police','','style="font-size:17px;padding:0 9px"')+bt('texte','Couleur du texte',`<span class="rc" style="background:${co}"></span>`)+bt('fond','Couleur du fond',`<span class="rc ca2" style="background:${fo}"></span>`)+'<hr>'+bt('moins','Réduire','A−')+bt('auto','Taille du texte',num(z),'','style="font-size:16px"')+bt('plus','Agrandir','A+')+'<hr>'+bt('b','Gras','<b>G</b>',M('b')?'on':'')+bt('i','Italique','<i>I</i>',M('i')?'on':'')+bt('u','Souligné','<u>S</u>',M('u')?'on':'')+'<hr>';
    h+=d?bt('gauche','Remonter d’un niveau')+bt('droite','Descendre d’un niveau')+bt('monter','Déplacer vers le haut')+bt('baisser','Déplacer vers le bas')+bt('liste','Liste')+bt('align','Alignement')+bt('tab','Tableau')+bt('task','Case à cocher','',n.task?'on':''):bt('task','Tâche','',n.task?'on':'')+bt('note','Description','',aDesc(n)?'on':'')+(ens(n).length?bt('replier','Replier ou déplier','',n.collapsed?'on':''):'')+bt('rev','M’interroger sur cette case')+(n.children.length>1?bt('etoile','Réorganiser cette branche'):'');}
  o.innerHTML=(style?bt('retour','Retour'):bt('undo','Annuler','','',undo.length?'':'disabled')+bt('del','Supprimer'))+`<div class="dfl" data-k="${cle}">${h}</div>`+bt('ranger','Fermer');o.querySelector('.dfl').scrollLeft=x;
  let t;if(d){const q=dq.get(bl.id),corps=bl.k==='n'||q.n.co;t=touche('para',corps?'Partie':'Paragraphe',corps?'partie':'para')+touche('ecrire','Modifier')+touche('sous','Sous-partie')+touche('meme',!corps?'Même niveau':q.n.co&&q.n.co!=='p'?'Même liste':'Autre paragraphe','meme','l')}
  else if(empile(n)&&(n._p||doc.mode==='r'||LI()))t=touche('gauche','Au-dessus','avant')+touche('ecrire','Modifier')+touche('droite','En dessous','apres')+touche('bas','À côté','cote','l');
  else t=touche('gauche','À gauche')+touche('ecrire','Modifier')+touche('droite','À droite')+touche('bas','En dessous','bas','l');
  if(pav._t!==t){pav._t=t;$('touches').innerHTML=t}}
let style='';renderBar=()=>{racineCSS.classList.toggle('verrou',verrou());if(vue==='carte'&&!editing)pave();else poser_()};
const taille=k=>vue==='doc'?attr('z',stepSz(curZ(dsel()),k)):(setAll('size',stepSz(si(get(sel)),k)),reveal());
const OUT={undo(){swap(undo,redo)},ranger(){style='';if(vue==='doc'){bl=null;marque();pave()}else select(null)},retour(){style=''},po(){style='po'},texte(){style='texte'},fond(){style='fond'},moins(){taille(-1)},plus(){taille(1)},auto(){vue==='doc'?attr('z',''):(setAll('size',''),reveal())},
  b(){vue==='doc'?mark('b'):styleTout('b')},i(){vue==='doc'?mark('i'):styleTout('i')},u(){vue==='doc'?mark('u'):styleTout('u')},gauche(){shift(-1)},droite(){shift(1)},monter(){dmove(-1)},baisser(){dmove(1)},liste(){mList(pav)},align(){mAlign(pav)},tab(){table_()},task(){vue==='doc'?dtask():task()},note(){note()},replier(){fold();reveal()},rev(){reviser(sel)},etoile(){reorganiser()},del(){const n=undo.length;vue==='doc'?effacer():(remove(),reveal());if(undo.length>n){const id=doc.id;defaire('Supprimé',()=>{if(doc?.id===id)swap(undo,redo)})}}};
$('outils').onclick=e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset,d=vue==='doc';if(q.f)OUT[q.f]();else if(q.po){const v=q.po;if(d){const s=dsel(),def=defPo(s.a.o,s.a.k);eachBlk(x=>{v===def?delete x.o.n.po:x.o.n.po=v})}else setAll('po',v==='serif'?'':v)}else if(q.c==='texte')d?attr('c',q.v):setAll('color',q.v);else if(q.c==='fond')d?attr('g',q.v):setAll('fill',q.v);pave()};
$('touches').onclick=e=>{const k=e.target.closest('button')?.dataset.a;if(k)(vue==='doc'?DOCT:CARTE)[k]()};
const magie=pousse('magie',ETOILE+'<span>Réorganiser</span>',{t:'button'});magie.onclick=()=>reorganiser();
const bvue=pousse('bvue','',{t:'button','aria-label':'Changer la disposition'});bvue.onclick=()=>{openPop('<div class="vus">'+Object.entries(MODES).map(([k,t])=>`<button data-v="${k}" class="${doc.mode===k?'on':''}">${ic(k)}<span>${t}</span></button>`).join('')+'</div>');pop.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{closePop();danse(()=>setMode(b.dataset.v))})};render=(f=>s=>{f(s);if(doc&&bvue._m!==doc.mode){bvue._m=doc.mode;bvue.innerHTML=ic(doc.mode)}})(render);
const voir=()=>{if(enChantier)return recentrer();if(editing)commit();select(null);fit();setTimeout(()=>{if(!sel&&!editing)fit()},380)};btout.onpointerdown=e=>{if(vue==='doc')return;e.preventDefault();voir()};btout.onclick=e=>{if(vue==='doc')sommaire();else if(!e.detail)voir()};

/* ---------- le document : on choisit un bloc, puis on agit ou on écrit ---------- */
const lisSel=dsel;dsel=()=>{if(ecrit)return lisSel();if(!bl)return null;const o=dq.get(bl.id),b=blk(bl.id,bl.k)||blk(bl.id);if(!o||!b)return null;const k=b.dataset.k,len=cget(o,k).t.length,pt_=off=>({b,id:bl.id,k,o,off});return{a:pt_(0),z:pt_(len),cross:false,empty:!len}};
const poseCar=caret;caret=(...a)=>{if(ecrit)return poseCar(...a);bl={id:a[0],k:a[1]||'t'};marque();pave();voirBloc()};
const marque=()=>{if(!dh)return;for(const b of dh.querySelectorAll('.choisi'))b.classList.remove('choisi');if(bl&&!ecrit&&vue==='doc'){if(!blk(bl.id,bl.k))bl.k='t';const b=blk(bl.id,bl.k);if(b)b.classList.add('choisi');else bl=null}};
drawDoc=(f=>()=>{f();marque()})(drawDoc);
function voirBloc(){const id=ecrit?lisSel()?.a.b:bl&&blk(bl.id,bl.k);if(!id)return;requestAnimationFrame(()=>{let q=id.getBoundingClientRect();if(ecrit&&q.height>90){const s=getSelection(),r=s.rangeCount&&s.getRangeAt(0).getClientRects()[0];if(r)q=r}const h=HE(),p=$('dpage'),t=HAUT()+8;if(q.top<t)p.scrollBy({top:q.top-t-10,behavior:'smooth'});else if(q.bottom>h-20)p.scrollBy({top:Math.min(q.bottom-h+40,q.top-t),behavior:'smooth'})})}
function ouvre(){ecrit=true;for(const b of dh.querySelectorAll('.choisi'))b.classList.remove('choisi');dh.contentEditable='true';poser_()}
function ecrire(id,k,off=1e9){bl={id,k};neuf=null;ouvre();poseCar(id,k,off);voirBloc()}
function finDoc(){if(!ecrit)return;const s=lisSel(),av=neuf;ecrit=false;neuf=null;if(s)bl={id:s.a.id,k:s.a.k};dh.contentEditable='false';dh.blur();$('dbub').hidden=true;const o=bl&&dq.get(bl.id);dnew=null;
  if(o&&av===bl.id&&bl.k==='t'&&!cget(o,'t').t.trim()&&!o.n.children.length&&!o.n.note&&o.n._p){const u=undo.at(-1)?.sel;const p=o.n._p,i=p.children.indexOf(o.n);undo.pop();drop(o.n);bl={id:(p.children[i-1]||p).id,k:'t'};done()}
  else if(o&&bl.k==='n'&&!o.n.note?.trim()){delete o.n.note;delete o.n.nf;bl.k='t';drawDoc()}marque();pave()}
function nouvelle(fn){if(!permis())return;clicSon();ouvre();let id;dedit(()=>{const x=fn();neuf=id=x.id;return[x.id,'t',0]});// créer et écrire s'annulent d'un seul coup
  dt={id:id+'t',t:Date.now()+3e4};voirBloc()}
const titreDe=n=>{while(n.co&&n._p)n=n._p;return n},apres=(x,n)=>insert(x,n._p,n._p.children.indexOf(n)+1);
const DOCT={ecrire(){ecrire(bl.id,bl.k)},
  meme(){const n=dq.get(bl.id).n;nouvelle(()=>{const x=N();if(bl.k==='n'){x.co='p';insert(x,n,0)}else if(n.co){x.co=n.co;if(n.task)x.task='todo';apres(x,n)}else if(n._p)apres(x,n);else insert(x,n);return x})},
  sous(){const h=titreDe(dq.get(bl.id).n);nouvelle(()=>{const x=N();h.collapsed=false;insert(x,h);return x})},
  para(){const n=dq.get(bl.id).n,h=titreDe(n);if(bl.k==='n'||n.co)return nouvelle(()=>{const x=N();h._p?apres(x,h):insert(x,h);return x});clicSon();ouvre();dnew=n.id;if(!n.note)push();drawDoc();poseCar(n.id,'n',(n.note||'').length);voirBloc()}};
function effacer(){const o=dq.get(bl.id),n=o?.n;if(!n)return;const v=near_(blk(bl.id,bl.k),-1);if(bl.k==='n')return dedit(()=>{delete n.note;delete n.nf;return[n.id,'t',0]});if(!n._p)return toast('Le titre ne peut pas être supprimé');dedit(()=>{const l=n._p.children;l.splice(l.indexOf(n),1);return[v?.dataset.id||dl[0].n.id,v?.dataset.k||'t',0]})}
initDoc=(f=>()=>{f();dh.contentEditable='false';dh.setAttribute('enterkeyhint','done');dh.setAttribute('autocapitalize','sentences');const p=$('dpage');p.onclick=null;
  const fin=e=>{if(!ecrit||e.target!==dh)return;if(e.type==='keydown'?e.key==='Enter'&&!e.isComposing&&!e.shiftKey:e.inputType==='insertParagraph'){e.preventDefault();e.stopImmediatePropagation();finDoc()}};p.addEventListener('keydown',fin,true);p.addEventListener('beforeinput',fin,true);
  dh.addEventListener('focusout',()=>setTimeout(()=>{if(ecrit&&pop.hidden&&document.activeElement!==dh)finDoc();else poser_()},70));dh.addEventListener('focusin',e=>{if(e.target.closest?.('td')){bl=null;marque()}poser_()});
  let y0=null;p.addEventListener('pointerdown',e=>{y0=[e.clientX,e.clientY]},true);
  p.addEventListener('click',e=>{if(e.target.closest('td,.tb'))return;if(ecrit){if(e.target===p){e.stopPropagation();finDoc()}return}e.preventDefault();e.stopPropagation();closePop();const b=e.target.closest('.blk');if(!b){if(document.activeElement?.closest?.('td'))document.activeElement.blur();
      if(e.target===p&&e.clientY>dh.getBoundingClientRect().bottom&&!bl){const l=bls().at(-1);bl=l?{id:l.dataset.id,k:l.dataset.k}:null;marque();pave();voirBloc();return}bl=null;marque();return pave()}
    const id=b.dataset.id,k=b.dataset.k,o=dq.get(id);if(b.classList.contains('tache')){const r=document.createRange();r.selectNodeContents(b);const q=r.getClientRects()[0];if(q&&e.clientX<q.left+4){bl={id,k};return dedit(()=>{o.n.task=o.n.task==='done'?'todo':'done';return[id,k,0]})}}
    const a=e.target.closest('a[data-l]');if(bl?.id===id&&bl.k===k){if(a)return store.lien(a.dataset.l);const c=document.caretRangeFromPoint?.(e.clientX,e.clientY),w=c&&where(c.startContainer,c.startOffset);return ecrire(id,k,w?.b===b?w.off:1e9)}bl={id,k};style='';marque();pave();voirBloc()},true)})(initDoc);
closePop=(f=>()=>{f();setTimeout(()=>{if(ecrit&&pop.hidden&&document.activeElement!==dh)finDoc()},120)})(closePop);
bub=(f=>()=>{f();const b=$('dbub');b.style.top=b.style.left=''})(bub);
// une petite fenêtre du PC devient une feuille en bas de l'écran
openPop=(f=>(h,near)=>{deplie(false);f(h,near||document.body)})(openPop);
setVue=(f=>v=>{if(v==='deux')v='doc';finDoc();const av=vue,id=vue==='doc'?bl?.id:sel;style='';f(v);if(!doc||av===v)return poser_();if(v==='doc'){sel=null;bl=id&&dq.get(id)?{id,k:'t'}:null;marque();pave();bl?voirBloc():$('dpage').scrollTo(0,0)}else{bl=null;if(id&&get(id)){for(let p=get(id)._p;p;p=p._p)p.collapsed=false;select(casePres(id)?.id)}else{select(null);fit()}}pave()})(setVue);
open=(f=>d=>{finDoc();bl=null;f(d)})(open);swap=(f=>(a,b)=>{const id=bl;f(a,b);if(vue==='doc'){bl=id&&dq.get(id.id)?id:null;marque()}pave()})(swap);
goDoc=id=>{bl={id,k:'t'};marque();pave();const b=blk(id);b?.scrollIntoView({block:'start',behavior:'smooth'})};
largeur=(f=>o=>{f(o);poser_();if(o)setTimeout(()=>{if(rvo&&!ss)fit()},60)})(largeur);

/* ---------- le bouton rond ---------- */
function deplie(o,s=''){const on=rond.classList.contains('on');if(!o&&!on)return;sousM=s;if(o){finDoc();if(editing)commit();dessineRond()}rond.classList.toggle('on',o);$('rbt').setAttribute('aria-expanded',o);$('rin').inert=!o}
$('rin').inert=true;$('rbt').onclick=()=>{closePop();deplie(!rond.classList.contains('on'))};
addEventListener('pointerdown',e=>{if(!e.target.closest('#rond'))deplie(false)},true);
const lie=()=>!doc.txt,ok_=b=>b?'✓':'';
function dessineRond(){const r=$('rin'),d=vue==='doc',tuile=(k,i,t,on)=>`<button data-m="${k}" class="${on?'on':''}">${ic(i)}${t}</button>`,tete=t=>`<div class="rt"><button data-m="retour" aria-label="Retour">${ic('retour')}</button><b>${t}</b></div>`,ligne=(k,t,s='')=>`<button data-l="${k}"><span>${t}</span><small>${s}</small></button>`;let h,L=null;
  const liste=(t,l)=>{L=l;h=tete(t)+'<div class="rlg">'+l.map((m,i)=>m?ligne(i,m[0],m[1]):'<hr>').join('')+'</div>'};
  if(sousM==='dispo')liste('Disposition',Object.entries(MODES).map(([k,t])=>[t,ok_(doc.mode===k),()=>{setMode(k);deplie(false)}]));
  else if(sousM==='num')liste('Numéros',d?[['auto','Numéros I. A. 1.'],['dec','Numéros 1. 1.1.'],['none','Sans numéros']].map(([k,t])=>[t,ok_((doc.num||'auto')===k),()=>{change(()=>{k==='auto'?delete doc.num:doc.num=k});dessineRond()}]):[['auto','Automatiques : I. A. 1.'],['','Comme je les ai tapés'],['none','Masqués']].map(([k,t])=>[t,ok_((doc.mnum||'')===k),()=>{setNum(k);dessineRond()}]));
  else if(sousM==='niv'){let m=0;map.forEach(n=>{if(ens(n).length)m=Math.max(m,n._d+1)});liste('Niveaux affichés',[...Array.from({length:Math.min(m,6)},(_,i)=>[i?`Jusqu’au niveau ${i+1}`:'Seulement les grandes parties','',()=>{sel=null;deplie(false);showLevel(i+1)}]),['Tout','',()=>{sel=null;deplie(false);showLevel(99)}]])}
  else if(sousM==='inter')liste('Interligne',[['Serré',1.35],['Normal',1.6],['Aéré',1.9],['Double',2.3]].map(([t,v])=>[t,ok_((doc.inter||1.6)===v),()=>{change(()=>{v===1.6?delete doc.inter:doc.inter=v});dessineRond()}]));
  else if(sousM==='part')liste('Partager et exporter',(d?docMenu():exports_()).map(m=>m&&[m[0],'',()=>{deplie(false);m[2]()}]));
  else h=`<div class="rt"><button data-m="undo" aria-label="Annuler" ${undo.length?'':'disabled'}>${ic('undo')}</button><button data-m="redo" aria-label="Rétablir" ${redo.length?'':'disabled'}>${ic('redo')}</button>${d?`<button data-m="histo" aria-label="Historique">${ic('clock')}</button>`:''}</div><div class="rg">`+tuile('cartes','maps','Mes cartes')+tuile('neuve','plus','Nouvelle')+tuile('find','find','Rechercher')+tuile('rev','rev','Réviser'+(aRevoir(doc)?` (${aRevoir(doc)})`:''))+(d?'':tuile('ranger','etoile','Réorganiser'))+(d?tuile('som','note','Sommaire')+tuile('dcol','colo','Couleurs',doc.dcol!==false&&dl.some(teinteDoc)):tuile('dispo',doc.mode,'Disposition')+tuile('colo','colo','Couleurs',auto()))+tuile('num','num','Numéros')+(d?tuile('inter','interl','Interligne')+tuile('lier','lier',lie()?'Lié à la carte':'Séparé',lie()):tuile('desc','note','Texte',!!doc.desc)+tuile('niv','niv','Niveaux'))+tuile('imp','imp','Importer')+tuile('part','share','Partager')+(d?'':tuile('histo','clock','Historique'))+tuile('set','gear','Paramètres')+'</div>';
  const k=r._s===sousM?r.scrollTop:0;r.innerHTML=h;r._s=sousM;r.scrollTop=k;
  r.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>L[b.dataset.l][2]());r.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>RONDF[b.dataset.m]?RONDF[b.dataset.m]():deplie(true,b.dataset.m));}
const RONDF={desc(){deplie(false);openPop(`<div class="curp">${curseur_()}</div>`,bvue);lierCurseur(pop)},cartes(){deplie(false);biblio(true)},som(){deplie(false);sommaire()},retour(){deplie(true)},undo(){swap(undo,redo);dessineRond()},redo(){swap(redo,undo);dessineRond()},neuve(){deplie(false);creer()},ranger(){deplie(false);reorganiser()},find(){deplie(false);search(true)},rev(){deplie(false);reviser()},colo(){colorer();dessineRond()},dcol(){docCouleurs();dessineRond()},lier(){deplie(false);link()},imp(){deplie(false);imp()},histo(){deplie(false);histo();croix('help')},set(){deplie(false);settings()}};
newDoc=(f=>()=>{f();poser_()})(newDoc);

/* ---------- mes cartes ----------
   toujours à portée, en haut à gauche ; la liste monte du bas et le bouton « Nouvelle carte » reste sous le pouce */
const bcar=pousse('cartes',ic('maps'),{t:'button','aria-label':'Mes cartes'}),bib=pousse('biblio','<div class="prise"></div><div class="bt_"><b>Mes cartes</b><button aria-label="Fermer">×</button></div><div class="bc_"><input type="search" placeholder="Chercher dans toutes mes cartes" aria-label="Chercher dans toutes mes cartes" autocapitalize="off" autocorrect="off" enterkeyhint="search"></div><div class="bl_"></div><button class="bn_">'+ic('plus')+'Nouvelle carte</button>',{role:'dialog','aria-label':'Mes cartes'}),bibIn=bib.querySelector('input');bib.inert=true;
const parcours=(l,f)=>{for(const n of l){f(n);parcours(n.children,f)}},quand=t=>{if(!t)return'';const d=new Date(t),l=document.documentElement.lang,j=new Date();return d.toDateString()===j.toDateString()?d.toLocaleTimeString(l,{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString(l,{day:'numeric',month:'short',...(d.getFullYear()===j.getFullYear()?{}:{year:'numeric'})})};
function dessineBib(){const q=norm(bibIn.value.trim()),l=[...docs].sort((a,b)=>(b.updated||0)-(a.updated||0)),o=[];
  for(const x of l){let n=0,vu=null;parcours(x.roots,c=>{n++;if(q&&!vu&&norm(c.text+' '+(c.note||'')).includes(q))vu=c});if(q&&!vu)continue;const nom=nameOf(x),ex=vu&&!norm(nom).includes(q)?vu.text||vu.note:x.roots.flatMap(r=>r.children).slice(0,6).map(c=>c.text.replace(/\s+/g,' ')).filter(Boolean).join(' · ');
    o.push(`<div class="bx${x===doc?' on':''}" data-id="${x.id}"${vu?` data-n="${vu.id}"`:''}><button class="bo"><b>${esc(nom)}</b>${ex?`<span>${esc(ex.slice(0,150))}</span>`:''}<small>${quand(x.updated)} · ${n} ${n>1?'cases':'case'}</small></button><button class="bd" aria-label="Supprimer">${ic('del')}</button></div>`)}
  bib.querySelector('.bt_ b').innerHTML='Mes cartes'+(!libre()&&total()>=70?` <small>${total()} cases sur ${MAX_}</small>`:'');bib.querySelector('.bl_').innerHTML=o.join('')||mapi('cherche',200)+'<p>Aucune carte ne parle de ça</p>'}
function biblio(o){if(o){closePop();deplie(false);finDoc();if(editing)commit();if(saveT)saveNow();bibIn.value='';dessineBib();bib.querySelector('.bl_').scrollTop=0}else bibIn.blur();bib.style.transform='';bib.classList.toggle('on',o);bib.inert=!o;poser_()}
bcar.onclick=()=>biblio(true);bib.querySelector('.bt_ button').onclick=()=>biblio(false);bibIn.oninput=dessineBib;bibIn.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')bibIn.blur()};bib.querySelector('.bn_').onclick=()=>{biblio(false);creer()};
bib.querySelector('.bl_').onclick=e=>{const m=e.target.closest('.bx'),x=m&&docs.find(d=>d.id===m.dataset.id);if(!x)return;if(!e.target.closest('.bd')){const id=m.dataset.n;biblio(false);if(x!==doc)open(x);if(id&&get(id)){if(vue==='doc')return goDoc(id);for(let p=get(id)._p;p;p=p._p)p.collapsed=false;select(id)}return}
  // supprimer sans demander, mais avec de quoi revenir en arrière
  const actif=x===doc;if(actif&&saveT)saveNow();try{store.trash(x.id)}catch(err){return toast(err.message)}docs.splice(docs.indexOf(x),1);let vierge=null;if(actif){doc=null;if(docs[0])open(docs[0]);else{const d=mk([N('',[],{x:0,y:0})]);d._w=1;docs.push(d);open(d);vierge=d}}dessineBib();
  defaire('Carte supprimée',()=>{if(docs.some(d=>d.id===x.id))return;x.updated=Date.now();delete x._b;try{store.save(x.id,JSON.stringify(x),undefined);x._b=x.updated}catch(err){return toast(err.message)}if(vierge&&!vierge.roots[0].text&&!vierge.roots[0].children.length){const i=docs.indexOf(vierge);if(i>=0)docs.splice(i,1);clearTimeout(saveT);saveT=0;doc=null}docs.push(x);if(actif)open(x);dessineBib()})};
renderMaps=(f=>()=>{f();if(bib.classList.contains('on'))dessineBib()})(renderMaps);
function sommaire(){openPop('<div class="rlg">'+dl.filter(auSom).map(o=>`<button data-id="${o.n.id}"><span style="padding-left:${o.d*14}px">${o.d<2?'<b>':''}${esc((o.label?o.label+' ':'')+(o.n.text.slice(o.pre).replace(/\s+/g,' ')||'Sans titre'))}${o.d<2?'</b>':''}</span></button>`).join('')+'</div>');pop.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{closePop();goDoc(b.dataset.id)})}

/* ---------- revenir en arrière après une suppression ---------- */
const def_=pousse('defaire','<span></span><button>Annuler</button>',{role:'status'});let defT;
function defaire(t,f){clearTimeout(defT);$('toast').classList.remove('show');def_.querySelector('span').textContent=t;def_.classList.add('on');def_.querySelector('button').onclick=()=>{def_.classList.remove('on');f()};defT=setTimeout(()=>def_.classList.remove('on'),5000)}

/* ---------- tirer vers le bas pour ranger ---------- */
let tiree=false;addEventListener('click',e=>{if(tiree){tiree=false;e.stopPropagation();e.preventDefault()}},true);
function tirer(zone,qui,ferme,sauf){zone.addEventListener('pointerdown',e=>{if(sauf&&e.target.closest(sauf))return;const y0=e.clientY,x0=e.clientX,t0=performance.now(),id=e.pointerId,el=qui();let d=0,on=false;tiree=false;
    const bouge=m=>{if(m.pointerId!==id)return;d=m.clientY-y0;if(!on){if(d<12||Math.abs(m.clientX-x0)>d)return;on=true;el.style.transition='none'}el.style.transform=`translateY(${Math.max(0,d)}px)`},fin=m=>{if(m.pointerId!==id)return;removeEventListener('pointermove',bouge);removeEventListener('pointerup',fin);removeEventListener('pointercancel',fin);if(!on)return;tiree=true;setTimeout(()=>tiree=false,60);el.style.transition='';el.style.transform='';if(m.type==='pointerup'&&(d>90||d>30&&d/(performance.now()-t0)>.45))ferme()};
    addEventListener('pointermove',bouge);addEventListener('pointerup',fin);addEventListener('pointercancel',fin)})}
tirer(pav,()=>pav,()=>OUT.ranger(),'.dfl');tirer(bib.querySelector('.prise'),()=>bib,()=>biblio(false));tirer(bib.querySelector('.bt_'),()=>bib,()=>biblio(false),'button');

/* ---------- recherche ---------- */
const chIn=$('cherche').querySelector('input');search=o=>{if(o&&editing)commit();$('cherche').classList.toggle('on',!!o);if(o){chIn.focus();chIn.select()}else chIn.blur()};
const trouver=()=>{const q=chIn.value.trim();if(!q)return;$('q').value=q;if(vue==='doc'){const l=dl.filter(o=>norm(o.n.text+' '+(o.n.note||'')).includes(norm(q))),i=l.findIndex(o=>o.n.id===bl?.id);if(!l.length)return toast('Aucun résultat');goDoc(l[(i+1)%l.length].n.id)}else find(true)};
chIn.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();chIn.blur();setTimeout(trouver,60)}};$('cherche').onclick=e=>{const x=e.target.dataset.x;if(x==='non')search(false);if(x==='suite'){chIn.blur();setTimeout(trouver,60)}};

/* ---------- feuilles ---------- */
const croix=id=>{const c=$(id).firstElementChild;if(c.querySelector('.fx'))return;const b=document.createElement('button');b.className='fx';b.textContent='×';b.setAttribute('aria-label','Fermer');b.style.fontSize='24px';b.onclick=()=>{$(id).hidden=true;poser_()};const p=document.createElement('div');p.className='prise';tirer(p,()=>c,b.onclick);c.prepend(p,b)};
drawSet=(f=>m=>{const c=$('set').firstElementChild,y=c.scrollTop;f(m);croix('set');c.scrollTop=y;const i=$('codeIn');if(i){i.setAttribute('autocapitalize','characters');i.setAttribute('autocorrect','off')}})(drawSet);nouveautes=(f=>()=>{f();croix('help')})(nouveautes);
addEventListener('focusin',()=>poser_());addEventListener('focusout',()=>setTimeout(()=>{mesure();pave()},80));

/* ---------- partager : la feuille de partage de l'iPhone ---------- */
const nomF=()=>nameOf(doc).replace(/[\\/:*?"<>|]/g,' ').trim().slice(0,80)||'Carte';
async function partager(b,nom){const f=new File([b],nom,{type:b.type||'application/octet-stream'}),boite_=$('part'),envoi=()=>navigator.share({files:[f]});
  $('toast').classList.remove('show');const simple=()=>{const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=nom;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
  if(window.RamureNatif){const r=new FileReader();r.onload=()=>{if(!RamureNatif.partager(r.result.slice(r.result.indexOf(',')+1),nom,f.type))toast('Export impossible')};return r.readAsDataURL(b)}
  if(!navigator.canShare?.({files:[f]}))return simple();
  // le fichier est prêt : un dernier toucher ouvre la feuille, Safari l'exige quand la préparation a duré
  boite_.querySelector('b').textContent=nom;boite_.classList.add('on');const fermer=()=>boite_.classList.remove('on');boite_.onclick=e=>{if(e.target===boite_||e.target.closest('[data-x]'))fermer()};boite_.querySelector('.go').onclick=async()=>{try{await envoi();fermer()}catch(e){if(e.name!=='AbortError'){fermer();simple()}}}}
down=(data,type,ext,nom)=>partager(data instanceof Blob?data:new Blob([data],{type}),(nom||nomF())+'.'+ext);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
// les polices d'un SVG n'arrivent qu'au second dessin dans Safari
async function imageDe(svg,max){const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await i.decode().catch(()=>new Promise((r,x)=>{i.onload=r;i.onerror=x}));const k=Math.min(3,max/Math.max(i.width,i.height),Math.sqrt(15e6/(i.width*i.height))),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);await pause(350);x.clearRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return{c,w:i.width,h:i.height}}
const blobDe=(c,t,q)=>new Promise((r,x)=>c.toBlob(b=>b?r(b):x(Error('image')),t,q));
png=async()=>{commit();toast('Création de l’image…');try{const{c}=await imageDe(svgOut(),8000);partager(await blobDe(c,'image/png'),nomF()+'.png')}catch{toast('Export impossible')}};
// un PDF tout simple : une image par page
async function pdfDe(pages){const te=new TextEncoder(),out=[],pos=[];let n=0;const put=x=>{const u=typeof x==='string'?te.encode(x):x;out.push(u);n+=u.length},obj=(i,...x)=>{pos[i]=n;put(i+' 0 obj\n');x.forEach(put);put('\nendobj\n')};put('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
  for(const[i,p]of pages.entries()){const a=3+i*3,j=new Uint8Array(await(await blobDe(p.c,'image/jpeg',.92)).arrayBuffer()),s=`q ${p.w} 0 0 ${p.h} 0 0 cm /I Do Q`;obj(a,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.w} ${p.h}]/Contents ${a+1} 0 R/Resources<</XObject<</I ${a+2} 0 R>>>>>>`);obj(a+1,`<</Length ${s.length}>>stream\n${s}\nendstream`);obj(a+2,`<</Type/XObject/Subtype/Image/Width ${p.c.width}/Height ${p.c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`,j,'\nendstream');p.c.width=p.c.height=1}
  const x=n,m=pos.length;put(`xref\n0 ${m}\n0000000000 65535 f \n${pos.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')}trailer<</Size ${m}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
pdf=async()=>{commit();const d=dark;let s;dark=false;try{s=svgOut()}finally{dark=d;render()}toast('Création du PDF…');try{const{c,w,h}=await imageDe(s,6000),k=Math.min(1,14000/Math.max(w,h));partager(await pdfDe([{c,w:Math.round(w*k*.75),h:Math.round(h*k*.75)}]),nomF()+'.pdf')}catch(e){console.warn(e);toast('Export impossible')}};
/* le document en pages A4, dessiné mot à mot */
function pagesDoc(suite){const d0=dark;dark=false;try{chap();const L=794,H0=1123,mg=76,E=2,pages=[],mots_=[];let y=mg;const c=document.createElement('canvas').getContext('2d');
  // d'abord la mise en lignes, ensuite le dessin
  const police_=(z,b,i,f)=>`${i?'italic ':''}${b?600:400} ${z}px ${f}`,lignes_=[];
  const bloc=(suites,{z,b,f,x,l,av=0,ap=0,al='',fond=null,garde=false,lh=1.5})=>{const mots=[];for(const s of suites)for(const m of s.t.split(/(\n|\s+)/))if(m)mots.push({...s,t:m});let cur=[],w=0,pr=true;const pousse_=()=>{while(cur.length&&/^\s+$/.test(cur.at(-1).t)){w-=cur.at(-1).w;cur.pop()}const h=Math.max(z,...cur.map(m=>m.z))*lh;lignes_.push({m:cur,x:x+(al==='c'?(l-w)/2:al==='r'?l-w:0),w,h,av:pr?av:0,ap:0,fond,garde});cur=[];w=0;pr=false};
    for(const m of mots){if(m.t==='\n'){pousse_();continue}m.z=m.z||z;m.q=police_(m.z,b||m.b,m.i,f);c.font=m.q;m.w=c.measureText(m.t).width;if(w+m.w>l&&cur.length&&!/^\s/.test(m.t))pousse_();if(!cur.length&&/^\s/.test(m.t))continue;
      while(m.w>l&&m.t.length>1){let k=m.t.length;while(k>1&&c.measureText(m.t.slice(0,k)).width>l)k--;const p={...m,t:m.t.slice(0,k)};p.w=c.measureText(p.t).width;cur.push(p);w+=p.w;pousse_();m.t=m.t.slice(k);m.w=c.measureText(m.t).width}cur.push(m);w+=m.w}pousse_();lignes_.at(-1).ap=ap};
  const suites=(k,ink)=>{let p=0;return k.f.map(([n,q])=>{const a=mp(q),t=k.t.slice(p,p+=n);return{t,b:a.L.includes('b'),i:a.L.includes('i'),u:a.L.includes('u')||!!a.l,s:a.L.includes('s'),c:a.c||(a.l?'#2b55a8':ink),z:a.z,g:a.g?fluo(a.g):a.L.includes('h')?'#fbe7a1':null}})};
  for(const o of dl){const n=o.n,t=!n.co&&o.d<4&&!o.li,z=t?[30,22,18.5,16.5][o.d]:15.5,x=mg+Math.min(6,ind(o))*18,f=fam(n,t?FONT:SANS),fo=surligne(o),ink=(fo&&encreDoc(o))||'#111111',k=cget(o,'t'),lab=(o.label?o.label+' ':'')+(n.task==='done'?'☑ ':n.task?'☐ ':'');
    bloc([...(lab?[{t:lab,c:ink}]:[]),...suites(k,ink)],{z,b:t,f,x,l:L-mg-x,al:n.al,av:t?[0,24,16,11][o.d]:4,ap:t?[14,5,3,2][o.d]:2,fond:fo,garde:t,lh:t?1.32:1.5});
    if(n.note)bloc(suites(cget(o,'n'),'#111111'),{z:15.5,f:fam(n,SANS),x,l:L-mg-x,al:n.nal,av:2,ap:8});
    for(const tb of n.tb||[]){const l=L-mg-x,C=(largeurs(tb)||tb[0].map(()=>100/tb[0].length)).map(v=>v/100*l);tb.forEach((r,ry)=>{const deb=lignes_.length,cel=r.map((t,i)=>{const s=lignes_.length;bloc([{t:t||' ',c:'#111111'}],{z:14,b:!ry,f:SANS,x:0,l:Math.max(20,C[i]-16),lh:1.4});return lignes_.splice(s)}),h=Math.max(...cel.map(q=>q.reduce((a,b)=>a+b.h,0)))+12;lignes_.length=deb;lignes_.push({tab:cel,C,x,h:Math.min(h,H0-2*mg),av:ry?0:10,ap:ry===tb.length-1?12:0,tete:!ry})})}}
  const hs=lignes_.map(l=>l.h+l.av+l.ap),tot=hs.reduce((a,b)=>a+b,0)+2*mg,H=suite&&tot<7000?Math.ceil(tot):H0;
  let x=null;const page=()=>{const v=document.createElement('canvas');v.width=L*E;v.height=H*E;x=v.getContext('2d');x.scale(E,E);x.fillStyle='#fff';x.fillRect(0,0,L,H);x.textBaseline='alphabetic';pages.push({c:v,w:Math.round(L*.75),h:Math.round(H*.75)});y=mg};page();
  const ecrit_=(l,X,Y)=>{if(l.fond&&l.w){x.fillStyle=l.fond;x.fillRect(X-4,Y,l.w+8,l.h)}let q=X;const bl_=Y+l.h*.5+Math.max(12,...l.m.map(m=>m.z))*.34;for(const m of l.m){if(m.g){x.fillStyle=m.g;x.fillRect(q-1,Y+1,m.w+2,l.h-2)}x.font=m.q;x.fillStyle=m.c;x.fillText(m.t,q,bl_);if(m.u)x.fillRect(q,bl_+2,m.w,1);if(m.s)x.fillRect(q,bl_-m.z*.3,m.w,1);q+=m.w}};
  lignes_.forEach((l,i)=>{let need=l.h+l.av;for(let j=i;lignes_[j]?.garde&&j<i+6;j++)need+=(lignes_[j+1]?.h||0)+(lignes_[j+1]?.av||0);if(y+need>H-mg+2&&y>mg)page();if(y>mg)y+=l.av;
    if(l.tab){let q=l.x;l.tab.forEach((cel,k)=>{if(l.tete){x.fillStyle='#f1f0ec';x.fillRect(q,y,l.C[k],l.h)}x.strokeStyle='#bbb';x.lineWidth=1;x.strokeRect(q+.5,y+.5,l.C[k],l.h);let v=y+6;for(const t of cel){ecrit_(t,q+8,v);v+=t.h}q+=l.C[k]})}else ecrit_(l,l.x,y);y+=l.h+l.ap});
  return pages}finally{dark=d0;chap()}}
docPdf=async suite=>{toast('Création du PDF…');await pause(60);try{partager(await pdfDe(pagesDoc(suite===true)),nomF()+'.pdf')}catch(e){console.warn(e);toast('Export impossible')}};
store.panne=()=>toast('Enregistrement impossible : l’espace de Safari est plein ou bloqué');

/* ---------- premier lancement ---------- */
{const s=document.createElement('div');s.style.cssText='position:fixed;height:env(safe-area-inset-top);visibility:hidden';document.body.append(s);racineCSS.style.setProperty('--sat',s.offsetHeight+'px');s.remove()}
const installee=window.RamureNatif||matchMedia('(display-mode:standalone)').matches||navigator.standalone;
// premier lancement : seulement le code, le reste attend
function connexion(){const c=$('help').firstElementChild;rec=null;$('help').hidden=false;c.innerHTML='<h2>Retrouve tes cartes</h2><p>Sur ton PC : Nuaji, Paramètres, Compte. Tape le même code ici, tes cartes arrivent toutes seules.</p><form class="cnx"><input placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="Code du compte"><p class="st" role="status"></p><button class="go">Connexion</button><button type="button" class="go2">Commencer sans compte</button></form>';
  const f=c.querySelector('form'),i=f.querySelector('input'),st_=f.querySelector('.st'),go=f.querySelector('.go'),fin=()=>{i.blur();$('help').hidden=true;poser_()};f.querySelector('.go2').onclick=fin;
  // le code se met en forme tout seul
  i.oninput=()=>{const v=i.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16);i.value=v.match(/.{1,4}/g)?.join('-')||'';st_.textContent=''};
  f.onsubmit=async e=>{e.preventDefault();if(go.disabled)return;go.disabled=true;st_.textContent='Connexion…';await pause(60);try{S=await store.compte('login',i.value);fin();toast('Tes cartes sont là')}catch(x){st_.textContent=phrase(x.message)}go.disabled=false}}
async function accueil(){poser_();if(!pref('accueil')){pref('accueil','1');const s=await store.sync();if(!s.compte)docs.every(d=>d._w)?bienvenue():connexion()}}
if(!installee&&!pref('ici')){const e=pousse('installe',`<img src="icone-180.png" alt=""><h1>Nuaji sur ton iPhone</h1><p>Deux gestes suffisent. Ensuite, Nuaji s’ouvre comme une vraie app, même sans connexion.</p><ol><li><svg viewBox="0 0 24 24">${I.share}</svg><span>Touche le bouton Partager de Safari. Il est parfois rangé derrière les trois points.</span></li><li><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/></svg><span>Choisis « Sur l’écran d’accueil », puis Ajouter.</span></li><li><svg viewBox="0 0 24 24"><rect x="6" y="2.500" width="12" height="19" rx="3"/><path d="M10.500 5h3"/></svg><span>Ouvre Nuaji depuis ton écran d’accueil et tape ton code là-bas.</span></li></ol><button>Continuer dans le navigateur</button>`);e.querySelector('button').onclick=()=>{pref('ici','1');e.remove();accueil()}}else setTimeout(accueil,700);
window.TEL.pret=true;if(window.RamureNatif)window.TEL.clavier(RamureNatif.hauteur());
