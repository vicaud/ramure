'use strict';
/* Vue Document : la carte lue comme un texte à chapitres.
   doc.txt absent = document lié (il affiche et modifie la carte) ; présent = copie séparée. */
let vue='carte',dl=[],dq=new Map(),dsrc=false,dnew=null,dt={id:null,t:0},dh=null;
// vue « Les deux » : sp = largeur de la carte, dz = taille du document (Ctrl + molette)
let dz=1,part=.5,pile=false,sp=0,rs={w:0,h:0};// tel : la version iPhone ; HE est la hauteur vraiment visible, sans le clavier
const tel=!!window.TEL,HE=()=>tel?window.TEL.h():innerHeight;const W=()=>vue==='deux'?sp||Math.round(innerWidth/2):innerWidth-(rvo?RVL:0);
const dTree=()=>doc.txt||doc.roots;

/* ---------- chapitrage ---------- */
const ROM=n=>{let o='';for(const[v,s]of[[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){o+=s;n-=v}return o};
const unrom=s=>{for(let i=1;i<90;i++)if(ROM(i)===s)return i;return 0};
// numéro déjà tapé par l'utilisateur : « I - », « A) », « 1. »
const PRE=/^\s*(?:([IVXL]{1,6})|([A-Z])|(\d{1,2})|([a-z]))(?:\s*[).](?!\d)\s*(?:[-–—]\s*)?|\s+[-–—]\s*|[-–—]\s+)(?=\S|$)/;
function typed(t){const m=PRE.exec(t);if(!m)return null;const s=m[1]||m[2]||m[3]||m[4],o=[];let ln;if(m[1]){ln=0;o.push(unrom(s));if(s.length===1)o.push(s.charCodeAt(0)-64)}else if(m[2]){ln=1;o.push(s.charCodeAt(0)-64)}else if(m[3]){ln=2;o.push(+s)}else{ln=3;o.push(s.charCodeAt(0)-96)}return{s,o,ln,len:m[0].length}}
function sym(ln,i,n){const k=Math.min(ln,4);if(k===2||k===0&&n>15||(k===1||k===3)&&n>26)return''+(i+1);return k===0?ROM(i+1):k===1?String.fromCharCode(65+i):k===3?String.fromCharCode(97+i):ROM(i+1).toLowerCase()}
// uni : mêmes signes partout (choix par défaut), sinon les numéros tapés sont gardés tels quels
let uni=(()=>{try{return localStorage.r_uni!=='0'}catch{return true}})();
function chap(R=dTree(),mode=doc.num||'auto'){dl=[];dq=new Map();
  // les cases de corps (paragraphes, puces) n'entrent pas dans la numérotation des parties
  const sub=n=>n.children.filter(c=>!c.co),nested=n=>sub(n).some(c=>sub(c).length>1||nested(c));
  const add=(n,p,d,label,pre,li)=>{n._p=p;n._d=d;const o={n,p,d,label,pre,li};dl.push(o);dq.set(n.id,o)};
  // un même niveau porte toujours le même signe, même si les numéros tapés à la main disent autre chose
  // (sauf si l'utilisateur a choisi de garder les siens) ;
  // un niveau où il n'y a jamais qu'une seule branche ne compte pas
  let rang=[];const niveaux=r=>{const max=[];const w=(n,d)=>{max[d]=Math.max(max[d]||0,sub(n).length);sub(n).forEach(c=>w(c,d+1))};w(r,1);let k=nested(r)?0:2;rang=max.map(m=>{const v=k;if(m>1)k++;return v})};
  const go=(p,d,path,ln)=>{let q=0;const l=sub(p),pos=new Map(l.map((c,i)=>[c,i])),m=l.length,ty=l.map(c=>typed(c.text)),cnt=ty.filter(Boolean).length,li=d>2&&l.every(c=>!c.children.length);
    p.children.forEach(c=>{if(c.co){q=c.co==='o'?q+1:0;add(c,p,d,c.task?'':c.co==='u'?'•':c.co==='o'?q+'.':'',0,true);return go(c,d+1,path,ln)}q=0;const i=pos.get(c),ls=p.ls;const t=ty[i]&&(cnt>1&&cnt>=m/2||ty[i].o.includes(i+1))?ty[i]:null;let lab='',pre=0,pa=path,nx=m>1?ln+1:ln;
      if(ls){lab=ls==='puce'?'•':'';pre=t?t.len:0}else if(mode==='dec'){pa=path+(i+1)+'.';lab=pa;pre=t?t.len:0}else if(mode==='auto'){if(t)pre=t.len;if(t&&!uni){lab=t.s+'.';nx=t.ln+1}else if(t||m>1)lab=sym(uni?rang[d]:ln,i,m)+'.'}
      add(c,p,d,lab,pre,li);go(c,d+1,pa,nx)})};
  for(const r of R){add(r,null,0,'',0,false);niveaux(r);go(r,1,'',nested(r)?0:2)}}
// au sommaire : jusqu'aux sous-sous-parties, sauf les cases rédigées
const auSom=o=>!o.n.co&&o.d<=3&&(!o.li||o.n.text.length<=120);

// retrait : le corps s'aligne sur sa partie, les listes d'un cran
function ind(o){const n=o.n;if(!n.co)return Math.max(0,Math.min(o.d,7)-2);let k=n.co==='p'?0:.35,p=n._p,d=o.d-1;while(p?.co){k++;p=p._p;d--}return Math.max(0,Math.min(d,7)-2)+k}
// après un ajout, un retrait ou un déplacement, les numéros tapés à la main sont remis dans l'ordre
const SY=(ln,v)=>ln===0?ROM(v):ln===1&&v<27?String.fromCharCode(64+v):ln===3&&v<27?String.fromCharCode(96+v):''+v;
const groups=()=>{const g=new Map(),w=n=>{g.set(n.id,n.children.map(c=>c.id));n.children.forEach(w)};dTree().forEach(w);return g};
function renum(g0){if((doc.num||'auto')!=='auto')return;const put=(n,a,p)=>{const f=okRuns(n.text,n.f);n.text=p+n.text.slice(a);const q=rjoin(p?[[p.length,'']]:[],rcut(f,a,1e9));plain(q)?delete n.f:n.f=q};
  const w=n=>{const was=g0.get(n.id)||[],l=n.children;if(l.map(c=>c.id).join()!==was.join()){const ty=l.map(c=>typed(c.text)),old=l.filter((c,i)=>ty[i]&&was.includes(c.id)).length,j=l.findIndex((c,i)=>ty[i]&&was.includes(c.id));
      if(old>1&&old>=was.filter(id=>l.some(c=>c.id===id)).length/2){const t=ty[j],txt=l[j].text,sep=txt.slice(txt.indexOf(t.s)+t.s.length,t.len),start=Math.min(...l.map((c,i)=>ty[i]&&was.includes(c.id)?ty[i].o[0]:1e9));l.forEach((c,i)=>{const v=start+i;if(!(ty[i]&&ty[i].o.includes(v)&&ty[i].ln===t.ln))put(c,ty[i]?ty[i].len:0,SY(t.ln,v)+sep)})}
      else l.forEach((c,i)=>{if(ty[i]&&!was.includes(c.id))put(c,ty[i].len,'')})}l.forEach(w)};dTree().forEach(w)}

/* ---------- numéros dans la carte ----------
   doc.mnum : absent = texte tel quel, 'auto' = I. A. 1., 'none' = numéros masqués */
let mlab=null;
function mapLabels(){if(!doc.mnum){mlab=null;return}const a=dl,b=dq;chap(doc.roots,doc.num==='dec'?'dec':'auto');mlab=dq;dl=a;dq=b}
function disp(n){const o=mlab&&editing?.id!==n.id&&mlab.get(n.id);if(!o)return n.text;const t=n.text.slice(o.pre);return doc.mnum==='auto'&&!n.co&&o.label&&o.label!=='•'?o.label+' '+t:t}
function setNum(v){v?doc.mnum=v:delete doc.mnum;pref('mnum',v);commit();done();toast(v==='auto'?'Numéros automatiques':v?'Numéros masqués':'Numéros comme tu les as tapés')}
const numMenu=()=>{if(!pop.hidden)return closePop();menu([['auto','Automatiques : I. A. 1.'],['','Comme je les ai tapés'],['none','Masqués']].map(([k,t])=>[t,(doc.mnum||'')===k?'✓':'',()=>setNum(k)]),$('bnum'))};

/* ---------- mise en forme : suites [longueur, marques] ---------- */
const TAG={b:'b',i:'i',u:'u',s:'s',h:'mark'},UNT={B:'b',STRONG:'b',I:'i',EM:'i',U:'u',S:'s',STRIKE:'s',DEL:'s'};
const okUrl=u=>/^(https?:\/\/|mailto:)[^\s"<>|]+$/i.test(u||'');
const mp=s=>{const[l,...a]=(s||'').split('|'),o={L:l};for(const x of a){const k=x[0],v=x.slice(1);if((k==='c'||k==='g')&&/^#[0-9a-f]{6}$/i.test(v)||k==='z'&&+v>=6&&+v<=400||k==='l'&&okUrl(v))o[k]=v}return o};
const ms=o=>[...new Set(o.L)].sort().join('')+['c','g','l','z'].map(k=>o[k]?'|'+k+o[k]:'').join('');
const okRuns=(t,f)=>Array.isArray(f)&&f.every(r=>Array.isArray(r)&&r[0]>0&&typeof r[1]==='string')&&f.reduce((a,r)=>a+r[0],0)===t.length?f:t.length?[[t.length,'']]:[];
const rcut=(f,a,b)=>{const o=[];let p=0;for(const[l,m]of f){const x=Math.max(a,p),y=Math.min(b,p+l);if(y>x)o.push([y-x,m]);p+=l}return o};
const rjoin=(...l)=>{const o=[];for(const[n,m]of l.flat())if(n)o.length&&o.at(-1)[1]===m?o.at(-1)[0]+=n:o.push([n,m]);return o};
const rebase=(old,now,f)=>{const r=okRuns(old,f);let a=0;while(a<old.length&&a<now.length&&old[a]===now[a])a++;let z=0;while(z<old.length-a&&z<now.length-a&&old[old.length-1-z]===now[now.length-1-z])z++;const mid=now.length-a-z,m=(rcut(r,Math.max(0,a-1),Math.max(1,a))[0]||[0,''])[1];return rjoin(rcut(r,0,a),mid?[[mid,m]]:[],rcut(r,old.length-z,old.length))};
const plain=f=>!f.some(r=>r[1]);
const rhtml=(t,f)=>{let p=0,o='';for(const[l,m]of f){let s=esc(t.slice(p,p+l));p+=l;const a=mp(m);for(const k of a.L)if(TAG[k])s=`<${TAG[k]}>${s}</${TAG[k]}>`;if(a.g)s=`<mark data-g="${a.g}" style="background:${fluo(a.g)};color:inherit">${s}</mark>`;if(a.c||a.z)s=`<span ${a.c?`data-c="${a.c}"`:''} ${a.z?`data-z="${a.z}"`:''} style="${a.c?`color:${tone(a.c)};`:''}${a.z?`font-size:${a.z}px;line-height:1.35`:''}">${s}</span>`;if(a.l)s=`<a data-l="${esc(a.l)}" href="${esc(a.l)}" title="${pom('Ctrl + clic pour ouvrir')}">${s}</a>`;o+=s}return o};
// contenu visible d'un bloc : k = 't' (titre) ou 'n' (paragraphe)
const cget=(o,k)=>k==='n'?{t:o.n.note||'',f:okRuns(o.n.note||'',o.n.nf)}:{t:o.n.text.slice(o.pre),f:rcut(okRuns(o.n.text,o.n.f),o.pre,o.n.text.length)};
function cset(o,k,t,f){const n=o.n;if(k==='n'){n.note=t;plain(f)?delete n.nf:n.nf=f;return}const h=n.text.slice(0,o.pre),r=rjoin(h?[[h.length,'']]:[],f);n.text=h+t;plain(r)?delete n.f:n.f=r}

/* ---------- couleurs de la carte, en surlignage ----------
   Les titres reprennent la couleur de leur branche ; une case colorée à la main la garde à tous les niveaux.
   Le surlignage est peint sur un calque, derrière le texte, sans toucher au contenu. doc.dcol === false : coupé. */
// un gris, un noir ou un blanc ne surligne pas
const vive=c=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return Math.max(...v)-Math.min(...v)>=24};
function teinteDoc(o){const n=o.n,f=n.fill&&okFill(n.fill)&&n.fill!=='none'?n.fill.slice(-7):null;if(f)return vive(f)?f:null;if(n.color)return vive(n.color)?n.color:null;if(!o.d||o.d>3||o.li)return null;const c=raw(n,true)||(!auto()&&baseCol!=='multi'?baseCol:null);return c&&vive(c)?c:null}
const fondDoc=(o,c)=>pastel(c,o.d);
// couleur du texte d'un titre surligné : la même teinte, plus soutenue
const encreDoc=o=>{const f=surligne(o);if(!f)return null;const c=teinteDoc(o);return teinte(c)?encre(c,f):null};
const surligne=o=>{if(doc.dcol===false)return null;const c=teinteDoc(o);return c?fondDoc(o,c):null};
const fluo=g=>g==='h'?(dark?'#6d5a1e':'#fbe7a1'):blend(tone(g),T().bg,dark?.38:.34);
// lignes visibles d'une suite de rectangles ; deux lignes qui se suivent se touchent, sans blanc entre elles
function lignes(rs){const l=[];for(const r of rs){if(r.width<1)continue;const p=l.at(-1),m=(r.top+r.bottom)/2;if(p&&m>p.t&&m<p.b){p.l=Math.min(p.l,r.left);p.r=Math.max(p.r,r.right);p.t=Math.min(p.t,r.top);p.b=Math.max(p.b,r.bottom)}else l.push({l:r.left,r:r.right,t:r.top,b:r.bottom})}
  l.forEach((p,i)=>{const n=l[i+1];if(n&&n.t-p.b<(p.b-p.t)*1.2){p.b=n.t=Math.round((p.b+n.t)/2);p.suit=n.apres=true}});return l}
function peindre(){const f=$('dfond');if(!f||vue==='carte')return;const z=f.getBoundingClientRect(),out=[],put=(l,c)=>l.forEach(p=>out.push(`<i style="left:${(p.l-z.left-3).toFixed(1)}px;top:${Math.round(p.t-z.top)}px;width:${(p.r-p.l+6).toFixed(1)}px;height:${Math.round(p.b-z.top)-Math.round(p.t-z.top)}px;background:${c};border-radius:${p.apres?0:4}px ${p.apres?0:4}px ${p.suit?0:4}px ${p.suit?0:4}px"></i>`));
  const rg=document.createRange();
  for(const b of dh.querySelectorAll('.blk')){const o=dq.get(b.dataset.id),c=o&&b.dataset.k==='t'?surligne(o):null,mk=b.querySelector('mark');if(!c&&!mk)continue;
    if(c&&b.textContent){rg.selectNodeContents(b);const l=lignes(rg.getClientRects());
      // le numéro fait partie du surlignage
      if(l.length&&b.dataset.l){const s=getComputedStyle(b);mc.font=`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;l[0].l=/center|right/.test(s.textAlign)?l[0].l-(mc.measureText(b.dataset.l).width+parseFloat(s.fontSize)*.15)*dz:b.getBoundingClientRect().left}
      put(l,c)}
    if(mk){const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let cur=null,rs=[];const fin=()=>{if(cur)put(lignes(rs),fluo(cur));rs=[]};for(let t;t=w.nextNode();){const m=t.parentElement.closest('mark'),k=m?m.dataset.g||'h':null;if(k!==cur){fin();cur=k}if(k){rg.selectNodeContents(t);rs.push(...rg.getClientRects())}}fin()}}
  const h=out.join('');if(f._h!==h){f.innerHTML=h;f._h=h}
  const on=doc.dcol!==false&&dl.some(teinteDoc),d=$('dcol');d.setAttribute('aria-checked',on);d.title=on?'Les titres reprennent les couleurs de la carte. Clique pour les enlever.':'Surligner les titres avec les couleurs de la carte'}
function docCouleurs(){if(doc.dcol!==false&&dl.some(teinteDoc))doc.dcol=false;else{delete doc.dcol;if(!dl.some(teinteDoc))doc.couleurs=true}touch();render(true)}

/* ---------- affichage ---------- */
const AL={c:'center',r:'right',j:'justify'};
// colonnes : la place suit la longueur des textes
function largeurs(t){const w=t[0].map((_,x)=>{const l=t.map(r=>r[x]||''),m=Math.max(...l.map(c=>c.length)),mot=Math.max(...l.map(c=>Math.max(...c.split(/\s+/).map(v=>v.length))));return Math.max(9,mot*1.3+4,Math.min(46,m))}),s=w.reduce((a,b)=>a+b,0);return t.flat().some(Boolean)?w.map(v=>(v/s*100).toFixed(1)):null}
const tblHTML=(n,o)=>(n.tb||[]).map((t,q)=>`<div class="tbl" contenteditable="false" style="--d:${ind(o)}" data-id="${n.id}" data-q="${q}"><table>${(z=>z?`<colgroup>${z.map(v=>`<col style="width:${v}%">`).join('')}</colgroup>`:'')(largeurs(t))}${t.map((l,y)=>`<tr>${l.map((c,x)=>`<td contenteditable="plaintext-only" data-y="${y}" data-x="${x}">${esc(c)}</td>`).join('')}</tr>`).join('')}</table><div class="tb"><button data-o="l+">+ Ligne</button><button data-o="c+">+ Colonne</button><button data-o="l-">− Ligne</button><button data-o="c-">− Colonne</button><button data-o="x">Supprimer</button></div></div>`).join('');
const fst=n=>n.po in PO||n.po==='serif'?`;font-family:${fam(n).replace(/"/g,"'")}`:'';
// police d'un bloc : les titres sont en serif, le corps en sans
const defPo=(o,k)=>k==='t'&&!o.n.co&&o.d<4&&!o.li?'serif':'sans';
function dpolice(near){const s=dsel();if(!s)return toast('Place d’abord le curseur dans le texte');polices(near,{n:s.a.o.n,def:defPo(s.a.o,s.a.k),go:v=>eachBlk(q=>{v?q.o.n.po=v:delete q.o.n.po})})}
const DLV=['Titre','Partie','Sous-partie','Point','Détail'];
function docHTML(){return dl.map(o=>{const n=o.n,c=cget(o,'t'),br=t=>!t||t.endsWith('\n')?'<br>':'',lab=(o.label?o.label+' ':'')+(n.task==='done'?'☑ ':n.task?'☐ ':'');
  const enc=n.task==='done'?null:encreDoc(o);let h=`<div class="blk l${n.co?4:Math.min(o.d,4)}${o.li?' li':''}${n.co?' co '+n.co:''}${n.task==='done'?' fait':''}${n.task?' tache':''}${c.t?'':' vide'}" style="--d:${ind(o)}${AL[n.al]?';text-align:'+AL[n.al]:''}${enc?';color:'+enc:''}${fst(n)}" data-id="${n.id}" data-k="t" data-l="${esc(lab)}">${rhtml(c.t,c.f)}${br(c.t)}</div>`;
  if(n.note||dnew===n.id){const p=cget(o,'n');h+=`<div class="blk note${p.t?'':' vide'}" style="--d:${ind(o)}${AL[n.nal]?';text-align:'+AL[n.nal]:''}${fst(n)}" data-id="${n.id}" data-k="n">${rhtml(p.t,p.f)}${br(p.t)}</div>`}return h+tblHTML(n,o)}).join('')}
const bls=()=>[...dh.querySelectorAll('.blk')],near_=(b,k)=>{const l=bls();return l[l.indexOf(b)+k]||null};
function drawDoc(){if(!dh||vue==='carte'||dsrc||!doc)return;if(doc.txt)teintes(doc.txt);chap();dh.style.setProperty('--lh',doc.inter||1.6);const h=docHTML();if(dh._h!==h){dh.innerHTML=h;dh._h=h}drawToc();peindre()}
function drawToc(){const t=$('toc'),h=dl.filter(auSom).map(o=>`<button data-id="${o.n.id}" style="--d:${o.d}" class="t${Math.min(o.d,3)}"><span>${o.label?`<b>${esc(o.label)}</b> `:''}${esc(o.n.text.slice(o.pre).replace(/\n/g,' ')||'Sans titre')}</span></button>`).join('');if(t._h!==h){t.innerHTML=h;t._h=h}spy();
  const w=dl.reduce((a,o)=>a+((o.n.text.slice(o.pre)+' '+(o.n.note||'')).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length,0),p=dl.filter(o=>o.d===1&&!o.n.co).length;$('dcount').textContent=`${p} partie${p>1?'s':''}, ${w} mot${w>1?'s':''}`;
  const on=!doc.txt,s=$('dlink');s.setAttribute('aria-checked',on);s.querySelector('span').textContent=on?'Lié à la carte':'Séparé de la carte';s.title=on?'Chaque changement se fait des deux côtés. Clique pour séparer.':'Le document et la carte vivent chacun de leur côté. Clique pour les lier.'}
function spy(){let c=null;const y=$('dpage').getBoundingClientRect().top+130;for(const b of bls()){if(b.getBoundingClientRect().top>y)break;const o=dq.get(b.dataset.id);if(o&&auSom(o))c=o.n.id}const t=$('toc');for(const b of t.children){const o=b.dataset.id===c;b.classList.toggle('on',o);if(o&&t.k!==c){t.k=c;const y=b.offsetTop-t.offsetTop;if(y<t.scrollTop+20||y+b.offsetHeight>t.scrollTop+t.clientHeight-20)t.scrollTop=y-t.clientHeight/2}}rail(c)}
/* traits entre le sommaire et le texte : un par partie, plus long quand elle est importante.
   Au survol, les traits voisins s'allongent et un aperçu de la partie s'affiche ; un clic y mène. */
let ri=-1;
function rail(c){const r=$('drail'),l0=dl.filter(auSom),l=l0.length>70?l0.filter(o=>o.d<3):l0,pas=Math.max(3,Math.min(11,(r.parentElement.clientHeight-170)/Math.max(1,l.length)));r.hidden=l.length<3;r._l=l;
  const noirs=new Set();for(let n=dq.get(c)?.n;n;n=n._p)noirs.add(n.id);
  const h=l.map(o=>`<i data-d="${Math.min(o.d,3)}" class="${noirs.has(o.n.id)?'on':''}" style="height:${pas.toFixed(2)}px"></i>`).join('');if(r._h!==h){r.innerHTML=h;r._h=h;vague()}}
function vague(){const r=$('drail');[...r.children].forEach((x,i)=>{const k=ri<0?9:Math.abs(i-ri);x.style.setProperty('--v',[12,7,3][k]||0);x.classList.toggle('vise',!k)})}
const sansNum=t=>t.replace(/^\s*(?:[IVXLC]+|[A-Za-z]|\d+)[.)]\s+/,''),mots=n=>[sansNum(n.text),n.note||'',...(n.tb||[]).flat(2)].join(' ').split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length+n.children.reduce((a,c)=>a+mots(c),0);
function apercu(i){const r=$('drail'),a=$('dap'),o=r._l?.[i];if(i===ri&&!a.hidden)return;ri=o?i:-1;vague();if(!o)return a.hidden=true;
  const n=o.n,c=teinteDoc(o),suite=n.children.filter(x=>!x.co).length,m=mots(n),corps=(n.note||(n.children[0]?.co?n.children.filter(x=>x.co).map(x=>x.text).join(' '):n.children.map(x=>sansNum(x.text)).join(', '))).replace(/\s+/g,' ').trim();
  a.innerHTML=`<b>${c&&doc.dcol!==false?`<i style="background:${tone(c)}"></i>`:''}${o.label?esc(o.label)+' ':''}${esc(n.text.slice(o.pre).replace(/\s+/g,' ')||'Sans titre')}</b>${corps?`<p>${esc(corps.slice(0,260))}</p>`:''}<small>${suite?suite+(suite>1?' sous-parties, ':' sous-partie, '):''}${m}${m>1?' mots':' mot'}</small>`;a.hidden=false;
  const q=r.children[i].getBoundingClientRect(),z=$('dv').getBoundingClientRect();a.style.left=r.getBoundingClientRect().left-z.left+42+'px';a.style.top=Math.max(10,Math.min(z.height-a.offsetHeight-10,q.top+q.height/2-z.top-a.offsetHeight/2))+'px'}
const blk=(id,k='t')=>dh.querySelector(`[data-id="${id}"][data-k="${k}"]`);
function goDoc(id){const b=blk(id);if(!b)return;b.scrollIntoView({block:'start',behavior:still_.matches?'auto':'smooth'});caret(id,'t',0)}

/* ---------- sélection ---------- */
function where(node,off){if(node===dh){let i=off;const l=dh.children;if(!l.length)return null;const fin=i>=l.length;if(fin)i=l.length-1;while(i>0&&!l[i].classList.contains('blk'))i--;const b=l[i];return{b,off:fin||i<off?b.textContent.length:0}}
  const b=(node.nodeType===1?node:node.parentElement)?.closest('.blk');if(!b||!dh.contains(b))return null;const r=document.createRange();r.setStart(b,0);r.setEnd(node,off);return{b,off:r.toString().length}}
function dsel(){const s=getSelection();if(!s.rangeCount)return null;const r=s.getRangeAt(0),a=where(r.startContainer,r.startOffset),z=where(r.endContainer,r.endOffset);if(!a||!z)return null;for(const x of[a,z]){x.id=x.b.dataset.id;x.k=x.b.dataset.k;x.o=dq.get(x.id)}return a.o&&z.o?{a,z,cross:a.b!==z.b,empty:r.collapsed}:null}
function spot(b,off){const w=document.createTreeWalker(b,4);let n,last,p=0;while(n=w.nextNode()){if(p+n.length>=off)return[n,off-p];p+=n.length;last=n}return last?[last,last.length]:[b,0]}
function caret(id,k,a,id2,k2,z){const b=blk(id,k);if(!b)return;const c=id2?blk(id2,k2):b;dh.focus({preventScroll:true});const r=document.createRange();r.setStart(...spot(b,a));r.setEnd(...spot(c||b,z??a));const s=getSelection();s.removeAllRanges();s.addRange(r);
  const q=(c||b).getBoundingClientRect(),v=$('dpage').getBoundingClientRect();if(q.top<v.top+20)$('dpage').scrollTop-=v.top+60-q.top;else if(q.bottom>v.bottom-20)$('dpage').scrollTop+=Math.min(q.bottom-v.bottom+60,q.top-v.top-20)}
function readBlk(b){const w=document.createTreeWalker(b,4),f=[];let n,t='';while(n=w.nextNode()){const a={L:''};for(let e=n.parentElement;e!==b;e=e.parentElement){const k=UNT[e.tagName],d=e.dataset;if(k)a.L+=k;else if(e.tagName==='MARK'&&!d.g)a.L+='h';for(const q of['c','z','g','l'])if(d[q]&&!a[q])a[q]=d[q]}t+=n.data;f.push([n.length,ms(a)])}return{t,f:rjoin(f)}}

/* ---------- opérations ---------- */
function dedit(fn){push();dt.id=null;const g=groups(),c=fn();renum(g);done();if(c&&dq.get(c[0]))caret(...c);dbar()}
const drop=(n,to)=>{const l=n._p.children;l.splice(l.indexOf(n),1);if(n.tb&&to)to.tb=[...to.tb||[],...n.tb];if(n.note&&to)to.note=to.note?to.note+'\n'+n.note:n.note};
function ins(s,t,f){const c=cget(s.a.o,s.a.k);cset(s.a.o,s.a.k,c.t.slice(0,s.a.off)+t+c.t.slice(s.z.off),rjoin(rcut(c.f,0,s.a.off),f||(t?[[t.length,(rcut(c.f,Math.max(0,s.a.off-1),Math.max(1,s.a.off))[0]||[0,''])[1]]]:[]),rcut(c.f,s.z.off,c.t.length)));return[s.a.id,s.a.k,s.a.off+t.length]}
// efface d'un bloc à l'autre ; les sous-parties non sélectionnées remontent à la place de leur titre
function wipe(s){const all=bls(),i=all.indexOf(s.a.b),j=all.indexOf(s.z.b),A=cget(s.a.o,s.a.k),Z=cget(s.z.o,s.z.k);const rm=all.slice(i+1,j+1).map(b=>[dq.get(b.dataset.id),b.dataset.k]);
  cset(s.a.o,s.a.k,A.t.slice(0,s.a.off)+Z.t.slice(s.z.off),rjoin(rcut(A.f,0,s.a.off),rcut(Z.f,s.z.off,Z.t.length)));
  for(const[o,k]of rm.reverse()){const n=o.n;if(k==='n'){delete n.note;delete n.nf}else if(!n._p){n.text='';delete n.f}else{const l=n._p.children,x=l.indexOf(n),up=n._p,ch=n.children;l.splice(x,1);if(n.note)s.a.o.n.note=[s.a.o.n.note,n.note].filter(Boolean).join('\n');ch.forEach((c,q)=>{c._p=up;insert(c,up,x+q)})}}
  return[s.a.id,s.a.k,s.a.off]}
function up1(n){const p=n._p,g=p?._p;if(!g)return false;drop(n);insert(n,g,g.children.indexOf(p)+1);n._p=g;return true}
function down1(n){const l=n._p?.children,i=l?l.indexOf(n):0;if(i<1)return false;const q=l[i-1];drop(n);q.collapsed=false;insert(n,q);n._p=q;return true}
function enter(s){if(!permis())return;const o=s.a.o,n=o.n,c=cget(o,s.a.k),off=s.a.off,fresh=(t='',f=[])=>{const x=N(t);if(t&&!plain(f))x.f=f;return x};
  if(s.a.k==='n'){if(s.empty&&off===c.t.length&&(!c.t||c.t.endsWith('\n'))){const t=c.t.replace(/\n+$/,'');if(t)cset(o,'n',t,rcut(c.f,0,t.length));else{delete n.note;delete n.nf}dnew=null;const x=fresh();n.children.length||!n._p?insert(x,n,0):insert(x,n._p,n._p.children.indexOf(n)+1);return[x.id,'t',0]}return ins(s,'\n')}
  const rest=c.t.slice(s.z.off),rf=rcut(c.f,s.z.off,c.t.length);if(!c.t&&n.co&&!n.children.length){if(n._p?.co)up1(n);else if(n.co!=='p'){n.co='p';delete n.task}else delete n.co;return[n.id,'t',0]}
  if(!c.t&&o.d>1&&!n.children.length&&!n.note){up1(n);return[n.id,'t',0]}
  if(off===0&&s.empty&&c.t&&o.d){const x=fresh();if(n.co)x.co=n.co;insert(x,n._p,n._p.children.indexOf(n));return[n.id,'t',0]}
  cset(o,'t',c.t.slice(0,off),rcut(c.f,0,off));const x=fresh(rest,rf);if(n.co){x.co=n.co;if(n.task)x.task='todo'}
  if(!o.d||n.children.length&&!rest){n.collapsed=false;insert(x,n,0)}else{if(rest){x.children=n.children;n.children=[];if(n.note){x.note=n.note;if(n.nf)x.nf=n.nf;delete n.note;delete n.nf}if(n.tb){x.tb=n.tb;delete n.tb}}else if(n.task)x.task='todo';insert(x,n._p,n._p.children.indexOf(n)+1)}return[x.id,'t',0]}
function back(s){const o=s.a.o,n=o.n,b=s.a.b,pv=near_(b,-1),c=cget(o,s.a.k);if(s.a.k==='n'){if(!c.t){delete n.note;delete n.nf;dnew=null}const h=cget(o,'t');return[n.id,'t',h.t.length]}
  if(!pv)return null;if(n.co&&n.co!=='p'&&o.d){n.co='p';delete n.task;return[n.id,'t',0]}const po=dq.get(pv.dataset.id),pk=pv.dataset.k,pc=cget(po,pk),end=[po.n.id,pk,pc.t.length];if(!o.d||n.children.length)return end;cset(po,pk,pc.t+c.t,rjoin(pc.f,c.f));drop(n,po.n);return end}
function para(){if(!permis())return;const s=dsel();if(!s)return;const o=s.a.o,n=o.n;if(n.co&&s.a.k==='t')return dedit(()=>{const x=N('',[],{co:'p'});insert(x,n._p,n._p.children.indexOf(n)+1);return[x.id,'t',0]});if(s.a.k==='n')return dedit(()=>{const c=cget(o,'n'),x=N(c.t);if(!plain(c.f))x.f=c.f;delete n.note;delete n.nf;dnew=null;insert(x,n,0);return[x.id,'t',s.a.off]});
  dnew=n.id;drawDoc();caret(n.id,'n',(n.note||'').length);dbar()}
function toPara(){const s=dsel();if(!s||s.a.k==='n')return;const o=s.a.o,n=o.n,i=dl.indexOf(o);if(n.co)return dedit(()=>{n.co='p';delete n.task;return[n.id,'t',s.a.off]});if(!o.d)return toast('Le titre ne peut pas devenir un paragraphe');if(n.children.length)return toast('Cette partie contient des sous-parties');
  dedit(()=>{const q=dl[i-1],c=cget(o,'t'),p=cget(q,'n'),t=p.t?p.t+'\n':'';cset(q,'n',t+c.t,rjoin(p.f,p.t?[[1,'']]:[],c.f));drop(n,q.n);return[q.n.id,'n',t.length+s.a.off]})}
function level(d){const s=dsel();if(!s)return;if(s.a.k==='n')return para();const n=s.a.o.n;if(!s.a.o.d)return;let ok=true;dedit(()=>{let k=s.a.o.d;delete n.co;while(k>d&&up1(n))k--;while(k<d&&down1(n))k++;ok=k===d;return[n.id,'t',s.a.off]});if(!ok)toast('Il faut d’abord une partie au-dessus pour descendre à ce niveau')}
function shift(k){const s=dsel();if(!s||s.a.k==='n'||!s.a.o.d)return;const n=s.a.o.n;dedit(()=>{k>0?down1(n):up1(n);return[n.id,'t',s.a.off]})}
function dmove(k){const s=dsel();if(!s||!s.a.o.d)return;const n=s.a.o.n,l=n._p.children,i=l.indexOf(n);if(!l[i+k])return;dedit(()=>{l.splice(i,1);l.splice(i+k,0,n);return[n.id,s.a.k,s.a.off]})}
function parts(s){const all=bls(),i=all.indexOf(s.a.b),j=all.indexOf(s.z.b);return all.slice(i,j+1).map((b,q)=>{const o=dq.get(b.dataset.id),k=b.dataset.k,c=cget(o,k);return{o,k,c,a:q?0:s.a.off,z:q===j-i?s.z.off:c.t.length}})}
function mark(m){const s=dsel();if(!s)return;let p=parts(s);if(s.empty){const q=p[0],t=q.c.t,w=/[\p{L}\p{N}'’-]/u;while(q.a>0&&w.test(t[q.a-1]))q.a--;while(q.z<t.length&&w.test(t[q.z]))q.z++}p=p.filter(q=>q.z>q.a);if(!p.length)return;
  const on=p.every(q=>rcut(q.c.f,q.a,q.z).every(r=>mp(r[1]).L.includes(m)));dedit(()=>{for(const q of p)cset(q.o,q.k,q.c.t,rjoin(rcut(q.c.f,0,q.a),rcut(q.c.f,q.a,q.z).map(([l,x])=>{const a=mp(x);a.L=on?a.L.replace(m,''):a.L+m;return[l,ms(a)]}),rcut(q.c.f,q.z,q.c.t.length)));return[s.a.id,s.a.k,s.a.off,s.z.id,s.z.k,s.z.off]})}

// couleur, surlignage, taille, lien : v vide = retirer. Sans sélection, tout le bloc.
function attr(k,v,s=dsel()){if(!s)return;let p=parts(s);if(s.empty)p[0]={...p[0],a:0,z:p[0].c.t.length};p=p.filter(q=>q.z>q.a);if(!p.length)return;
  dedit(()=>{for(const q of p)cset(q.o,q.k,q.c.t,rjoin(rcut(q.c.f,0,q.a),rcut(q.c.f,q.a,q.z).map(([l,x])=>{const a=mp(x);if(k==='g')a.L=a.L.replace('h','');if(v)a[k]=''+v;else delete a[k];return[l,ms(a)]}),rcut(q.c.f,q.z,q.c.t.length)));return[s.a.id,s.a.k,s.a.off,s.z.id,s.z.k,s.z.off]})}
const eachBlk=fn=>{const s=dsel();if(s)dedit(()=>{parts(s).forEach(fn);return[s.a.id,s.a.k,s.a.off,s.z.id,s.z.k,s.z.off]})};
const align=v=>eachBlk(q=>{const k=q.k==='n'?'nal':'al';v?q.o.n[k]=v:delete q.o.n[k]});
const dtask=()=>eachBlk(q=>{if(q.k==='t'&&q.o.d)q.o.n.task?delete q.o.n.task:q.o.n.task='todo'});
function liste(v){const s=dsel();if(!s||!s.a.o.d)return toast('Place d’abord le curseur dans une partie');dedit(()=>{const n=s.a.o.n,p=n._p;if(n.co){const l=p.children,z={puce:'u',none:'p'}[v]||'o';let i=l.indexOf(n),j=i;const w=n.co;while(l[i-1]?.co===w&&w!=='p')i--;while(l[j+1]?.co===w&&w!=='p')j++;for(;i<=j;i++)l[i].co=z;return[s.a.id,s.a.k,s.a.off]}v?p.ls=v:delete p.ls;return[s.a.id,s.a.k,s.a.off]})}
function newPart(sub){if(!permis())return;const s=dsel();const o=s?s.a.o:dl.at(-1),n=o.n;dedit(()=>{const x=N();if(sub||!o.d){n.collapsed=false;insert(x,n)}else insert(x,n._p,n._p.children.indexOf(n)+1);return[x.id,'t',0]})}
const cell=(id,q,y,x)=>{const c=dh.querySelector(`.tbl[data-id="${id}"][data-q="${q}"] [data-y="${y}"][data-x="${x}"]`);if(c){c.focus();const s=getSelection();s.selectAllChildren(c);s.collapseToEnd();c.scrollIntoView({block:'nearest'})}};
function table_(){const s=dsel(),o=s?s.a.o:dl.at(-1),n=o.n;dedit(()=>{(n.tb||=[]).push([['','',''],['','',''],['','','']])});cell(n.id,n.tb.length-1,0,0)}
function tblOp(b,op){const n=dq.get(b.dataset.id)?.n,q=+b.dataset.q;if(!n)return;const a=b._c||{y:0,x:0},t=n.tb[q];let{y,x}=a;dedit(()=>{if(op==='l+')t.splice(++y,0,t[0].map(()=>''));else if(op==='c+'){x++;t.forEach(l=>l.splice(x,0,''))}else if(op==='l-'&&t.length>1)t.splice(y,1);else if(op==='c-'&&t[0].length>1)t.forEach(l=>l.splice(x,1));else if(op==='x'){n.tb.splice(q,1);if(!n.tb.length)delete n.tb}});if(op!=='x')cell(n.id,q,Math.min(y,t.length-1),Math.min(x,t[0].length-1))}
function linkBox(near){const s=dsel();if(!s||s.empty)return toast('Sélectionne d’abord les mots du lien');const q=parts(s)[0],u=mp((rcut(q.c.f,q.a,q.a+1)[0]||[0,''])[1]).l||'';
  dpop(near,`<form class="row lk"><input id="lkIn" placeholder="https://…" value="${esc(u)}" aria-label="Adresse du lien"><button>OK</button>${u?'<button type="button" data-x>Retirer</button>':''}</form>`);const f=pop.querySelector('form'),go=v=>{closePop();attr('l',v,s)};f.onsubmit=e=>{e.preventDefault();let v=$('lkIn').value.trim();if(v&&!/^[a-z]+:/i.test(v))v='https://'+v;if(!okUrl(v))return toast('Cette adresse n’est pas valable');go(v)};const x=f.querySelector('[data-x]');if(x)x.onclick=()=>go('');$('lkIn').focus()}

// place une structure collée à l'endroit du curseur
function poser(s,p){if(!permis(Math.max(1,count(p))))return;const o=s.a.o,n=o.n,neuf=!n._p&&!n.text.trim()&&!n.children.length;if(!n._p)titrer(n,p);replier(p);let hd=n;while(hd.co)hd=hd._p;const tete=[],titres=[];for(const c of p.children)(titres.length||!c.co?titres:tete).push(c);
  if(p.tb)n.tb=[...n.tb||[],...p.tb];hd.collapsed=false;
  if(tete.length){const h=n===hd?hd:(()=>{let x=n;while(x._p!==hd)x=x._p;return x})();let i=n===hd?0:hd.children.indexOf(h)+1;tete.forEach(c=>insert(c,hd,i++))}
  if(titres.length){const q=hd._p||hd;let i=hd._p?q.children.indexOf(hd)+1:q.children.length;titres.forEach(c=>insert(c,q,i++))}
  if(neuf)return[n.id,'t',1e9];let z=[...tete,...titres].at(-1)||n;while(z.children.length)z=z.children.at(-1);
  if(n._p&&!n.text.trim()&&!n.children.length&&!n.note&&!n.tb)drop(n);return[z.id,'t',1e9]}

/* ---------- lien carte / document ---------- */
// la case à montrer pour un bloc du document : la sienne, ou la plus proche au-dessus quand elle n'est pas sur la carte
function casePres(id){const v=new Set(visible());let n=get(id);while(n&&!v.has(n))n=n._p;return n}
// le passage d'une case : il vient à l'écran s'il n'y est pas déjà, et s'allume un instant. Le clavier reste où il est.
function montrerDoc(id){const b=blk(id);if(!b)return;const p=$('dpage').getBoundingClientRect(),r=b.getBoundingClientRect();if(r.top<p.top+56||r.bottom>p.bottom-50)$('dpage').scrollBy({top:r.top-p.top-Math.max(60,Math.min(p.height*.3,(p.height-r.height)/2)),behavior:still_.matches?'auto':'smooth'});
  dh.querySelectorAll('.vu').forEach(x=>x.classList.remove('vu'));const l=[b,blk(id,'n')].filter(Boolean);l.forEach(x=>x.classList.add('vu'));clearTimeout(montrerDoc.t);montrerDoc.t=setTimeout(()=>dh.querySelectorAll('.vu').forEach(x=>x.classList.remove('vu')),1600)}
function suivreDoc(id){if(id&&vue==='deux'&&!dsrc&&!doc.txt)montrerDoc(id)}
function link(){commit();if(!doc.txt){push();doc.txt=JSON.parse(JSON.stringify(doc.roots));done();return toast('Le document est séparé : la carte ne bougera plus avec lui')}
  const join=keep=>{push();if(keep==='doc')doc.roots=doc.txt;delete doc.txt;done();if(vue!=='doc')fit();toast('Carte et document sont liés')};
  if(JSON.stringify(doc.txt)===JSON.stringify(doc.roots))return join('carte');
  openPop('<p class="ask">La carte et le document sont différents.<br>Quelle version garder ?</p><div class="row"><button data-w="carte">Celle de la carte</button><button data-w="doc">Celle du document</button></div>',$('dlink'));pop.querySelectorAll('button').forEach(b=>b.onclick=()=>{closePop();join(b.dataset.w)})}
function setVue(v){commit();closePop();if(v!=='carte')fermerRev();const was=vue;vue=v;pref('vue',v);document.body.dataset.vue=v;document.documentElement.style.setProperty('--mw',v==='deux'?'var(--sp)':'0px');partage(true);for(const b of $('vues').children){b.classList.toggle('on',b.dataset.v===v);b.setAttribute('aria-pressed',b.dataset.v===v)}
  if(!doc)return;render(true);if(v!=='doc'&&was!==v){fit();if(v==='deux'&&view.z<.6){const n=get(sel)||doc.roots[0];view.z=.75;view.x=W()/2-(n._x+n._w/2)*.75;view.y=innerHeight*.3-n._y*.75;applyView()}}const ici=was==='carte'&&v!=='carte'&&!tel&&!doc.txt&&sel;if(v==='doc'){ici&&blk(ici)?caret(ici,'t',0):dh.focus({preventScroll:true})}else if(v==='carte')cv.focus();if(ici)montrerDoc(ici)}

/* ---------- partage de la fenêtre entre carte et document ---------- */
// place qu'il faut au document pour tenir pile, à sa taille actuelle
const docPile=()=>Math.ceil(740*dz+72+($('dpage').offsetWidth-$('dpage').clientWidth||10));
// la carte ne dépasse pas l'endroit où le document tient pile ; elle garde toujours de quoi être utilisée
const spMin=()=>Math.min(340,Math.round(innerWidth*.4)),spMax=()=>Math.max(spMin(),innerWidth-docPile());
function partage(net){const av=sp;sp=vue==='deux'?Math.round(Math.max(spMin(),Math.min(spMax(),pile?1e9:part*innerWidth))):0;document.documentElement.style.setProperty('--sp',(sp||innerWidth/2)+'px');const s=$('sep');if(s)s.classList.toggle('pile',vue==='deux'&&sp>=spMax());
  if(!net&&av&&sp&&av!==sp&&doc){cam=null;view.x+=(sp-av)/2;rs.w=sp;applyView();spy();bub()}}
// taille du document ; le point sous la souris ne bouge pas
function docZoom(z,y){z=Math.round(Math.max(.5,Math.min(2,z))*100)/100;if(Math.abs(z-1)<.03)z=1;if(z===dz)return;const p=$('dpage'),r=p.getBoundingClientRect(),h=(y??r.top+r.height/2)-r.top,k=z/dz,t=dh.offsetTop,s=p.scrollTop;dz=z;dh.style.zoom=z;partage();p.scrollTop=s<4?0:(s+h-t)*k+t-h;peindre();spy();bub();pref('dz',z);toast('Document : '+Math.round(z*100)+' %')}
function initPartage(){const s=$('sep');dz=+pref('dz')||1;dh.style.zoom=dz;part=+pref('part')||.5;pile=pref('pile')==='1';let g=null;
  s.onpointerdown=e=>{if(e.button)return;e.preventDefault();g=e.clientX-sp;s.setPointerCapture(e.pointerId);document.body.classList.add('glisse');closePop()};
  s.onpointermove=e=>{if(g===null)return;const x=e.clientX-g;pile=x>=spMax()-6;part=Math.max(.05,Math.min(.95,x/innerWidth));partage()};
  s.onpointerup=s.onpointercancel=()=>{if(g===null)return;g=null;document.body.classList.remove('glisse');part=sp/innerWidth;pref('part',part.toFixed(4));pref('pile',pile?'1':'0')};
  s.ondblclick=()=>{part=.5;pile=false;pref('part','');pref('pile','0');partage()};
  s.onkeydown=e=>{const d={ArrowLeft:-24,ArrowRight:24}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();part=(sp+d)/innerWidth;pile=sp+d>=spMax();partage();part=sp/innerWidth;pref('part',part.toFixed(4));pref('pile',pile?'1':'0')};
  $('dv').addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();e.stopPropagation();docZoom(dz*Math.exp(-Math.max(-60,Math.min(60,e.deltaY*(e.deltaMode?33:1)))*.0016),e.clientY)},{passive:false,capture:true});
  dh.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.key!=='0'&&e.code!=='Digit0'&&e.code!=='Numpad0')return;e.preventDefault();e.stopPropagation();docZoom(1)},true)}

/* ---------- exports du document ---------- */
const docHead=o=>o.d===0?'h1':o.li||o.d>4?'p':'h'+Math.min(o.d+1,5);
function docExport(){const dk=dark;dark=false;let b;try{b=dl.map(o=>{const c=cget(o,'t'),t=docHead(o),ind_=ind(o)*16;let h=`<${t} style="margin-left:${ind_}px;text-align:${AL[o.n.al]||'left'}${fst(o.n)}">${(x=>{const f=surligne(o);return f?`<span class="f" style="background:${f};color:${encreDoc(o)||'inherit'}">${x}</span>`:x})((o.label?esc(o.label)+' ':'')+rhtml(c.t,c.f).replace(/\n/g,'<br>'))}</${t}>`;if(o.n.note){const p=cget(o,'n');h+=`<p class="n" style="margin-left:${ind_}px;text-align:${AL[o.n.nal]||'left'}${fst(o.n)}">${rhtml(p.t,p.f).replace(/\n/g,'<br>')}</p>`}for(const t of o.n.tb||[])h+=`<table style="margin-left:${ind_}px;width:calc(100% - ${ind_}px)">${t.map(l=>`<tr>${l.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;return h}).join('')}finally{dark=dk}
  // hauteur de ligne des titres = hauteur du surlignage : pas de blanc entre deux lignes
  const ht=(w,f)=>{mc.font=`${w} 100px ${f}`;const m=mc.measureText('H');return(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent)/100},hs=(ht(600,FONT)-.03).toFixed(3),pm=Math.max(0,(1.55-ht(400,SANS))/2+.01).toFixed(3);
  return`<!DOCTYPE html><meta charset="utf-8"><style>${FONTCSS}table{border-collapse:collapse;margin:8pt 0 12pt;width:100%}td{border:1px solid #bbb;padding:4pt 6pt;vertical-align:top;white-space:pre-wrap}tr:first-child td{font-weight:600;background:#f1f0ec}a{color:#2b55a8}body{font:11.5pt/1.55 ${SANS};color:#111;margin:0}h1,h2,h3,h4{font-family:${FONT};font-weight:600;line-height:${hs}}.f{-webkit-box-decoration-break:clone;padding:.4px .18em;margin-left:-.18em}h1{font-size:22pt;margin:0 0 16pt}h2{font-size:16pt;margin:20pt 0 6pt}h3{font-size:13.5pt;margin:14pt 0 4pt}h4,h5{font-size:12pt;margin:10pt 0 3pt}h1,h2,h3,h4,h5{break-after:avoid}p{margin:3pt 0}.n{margin:2pt 0 8pt}mark{background:#fbe7a1;-webkit-box-decoration-break:clone;padding:.4px 0}p mark,h5 mark{padding:${pm}em 0}</style>${b}`}
async function docPdf(suite){chap();toast('Création du PDF…');try{const r=await occupe(store.pdf({html:docExport(),suite:suite===true,name:nameOf(doc),to:'ask'}));if(r.message)toast(r.message);else $('toast').classList.remove('show')}catch(e){toast('Export impossible : '+e.message)}}
function zip(files){const te=new TextEncoder(),crc=b=>{let c=~0;for(const x of b){c^=x;for(let k=0;k<8;k++)c=c>>>1^(c&1?0xEDB88320:0)}return~c>>>0},out=[],cd=[];let off=0;const h=(sig,a)=>{const v=new DataView(new ArrayBuffer(a.reduce((s,x)=>s+x[0],4)));v.setUint32(0,sig,true);let p=4;for(const[n,x]of a){n===2?v.setUint16(p,x,true):v.setUint32(p,x,true);p+=n}return new Uint8Array(v.buffer)};
  for(const[name,txt]of files){const n=te.encode(name),b=te.encode(txt),c=crc(b),q=[[2,20],[2,2048],[2,0],[2,0],[2,33],[4,c],[4,b.length],[4,b.length],[2,n.length],[2,0]],l=h(0x04034b50,q);out.push(l,n,b);cd.push(h(0x02014b50,[[2,20],...q,[2,0],[2,0],[2,0],[4,0],[4,off]]),n);off+=l.length+n.length+b.length}
  const s=cd.reduce((a,x)=>a+x.length,0);return new Blob([...out,...cd,h(0x06054b50,[[2,0],[2,0],[2,files.length],[2,files.length],[4,s],[4,off],[2,0]])],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
// police présente sur ce PC, sinon une police que tout le monde a
const police=(l,def)=>{const t='Hamburg 0123 Wgjp',w=f=>['serif','monospace'].map(b=>{mc.font=`40px ${f}${b}`;return mc.measureText(t).width}),z=w('');return l.find(f=>{const x=w(`"${f}",`);return x[0]===x[1]&&x[0]!==z[0]})||def};
function docx(){chap();const fC=police(['Anthropic Sans Text','Anthropic Sans'],'Segoe UI'),fT=police(['Anthropic Serif Text','Anthropic Serif'],'Georgia'),ns='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',X=s=>esc(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,''),run=(t,mk,fond,ink,po)=>{const a=mp(mk),m=a.L,F={serif:fT,sans:fC,rond:'Arial Rounded MT Bold',mono:'Consolas',main:'Segoe Print'}[po];const x=`<w:r><w:rPr>${F?`<w:rFonts w:ascii="${F}" w:hAnsi="${F}" w:cs="${F}"/>`:''}${m.includes('b')?'<w:b/>':''}${m.includes('i')?'<w:i/>':''}${m.includes('s')?'<w:strike/>':''}${a.c||a.l||ink?`<w:color w:val="${(a.c||(a.l?'#2B55A8':ink)).slice(1)}"/>`:''}${a.z?`<w:sz w:val="${Math.round(a.z*1.5)}"/>`:''}${m.includes('h')?'<w:highlight w:val="yellow"/>':''}${m.includes('u')||a.l?'<w:u w:val="single"/>':''}${a.g?`<w:shd w:val="clear" w:color="auto" w:fill="${blend(a.g,'#ffffff',.34).slice(1)}"/>`:fond&&!m.includes('h')?`<w:shd w:val="clear" w:color="auto" w:fill="${fond.slice(1)}"/>`:''}</w:rPr>${t.split('\n').map(x=>`<w:t xml:space="preserve">${X(x)}</w:t>`).join('<w:br/>')}</w:r>`;return a.l?`<w:fldSimple w:instr="${X(` HYPERLINK "${a.l}" `)}">${x}</w:fldSimple>`:x},runs=(c,fond,ink,po)=>{let p=0;return c.f.map(([l,m])=>run(c.t.slice(p,p+=l),m,fond,ink,po)).join('')},clair=(o,f=surligne)=>{const d=dark;dark=false;try{return f(o)}finally{dark=d}};
  const JC={c:'center',r:'right',j:'both'},par=(st,ind,x,al)=>`<w:p><w:pPr><w:pStyle w:val="${st}"/>${ind?`<w:ind w:left="${Math.round(ind*280)}"/>`:''}${JC[al]?`<w:jc w:val="${JC[al]}"/>`:''}</w:pPr>${x}</w:p>`;
  const body=dl.map(o=>{const st=o.d===0?'Title':o.li||o.d>4?'Normal':'Heading'+o.d,ind_=ind(o);return par(st,ind_,(o.label?run(o.label+' ','',clair(o),clair(o,encreDoc),o.n.po):'')+runs(cget(o,'t'),clair(o),clair(o,encreDoc),o.n.po),o.n.al)+(o.n.note?par('Normal',ind_,runs(cget(o,'n'),null,null,o.n.po),o.n.nal):'')+(o.n.tb||[]).map(t=>`<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${['top','left','bottom','right','insideH','insideV'].map(b=>`<w:${b} w:val="single" w:sz="4" w:space="0" w:color="BBBBBB"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid>${t[0].map(()=>`<w:gridCol w:w="${Math.floor(9000/t[0].length)}"/>`).join('')}</w:tblGrid>${t.map((l,y)=>`<w:tr>${l.map(c=>`<w:tc><w:tcPr><w:tcW w:w="${Math.floor(5000/l.length)}" w:type="pct"/></w:tcPr>${par('Normal',0,run(c,y?'':'b'))}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>${par('Normal',0,'')}`).join('')}).join('');
  const sty=(id,name,sz,b,sp,lv)=>`<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="${sp}" w:after="80" w:line="240" w:lineRule="auto"/>${lv>=0?`<w:outlineLvl w:val="${lv}"/>`:''}</w:pPr><w:rPr>${lv<3?`<w:rFonts w:ascii="${fT}" w:hAnsi="${fT}" w:cs="${fT}"/>`:''}${b?'<w:b/>':''}<w:sz w:val="${sz}"/></w:rPr></w:style>`;
  return zip([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
  ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
  ['word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/></Relationships>'],
  // si la police manque chez le lecteur, Word prend la remplaçante
  ['word/fontTable.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:fonts ${ns}>${[[fC,'Segoe UI','swiss'],[fT,'Georgia','roman']].map(([f,a,k])=>`<w:font w:name="${f}">${f===a?'':`<w:altName w:val="${a}"/>`}<w:family w:val="${k}"/></w:font>`).join('')}</w:fonts>`],
  ['word/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${fC}" w:hAnsi="${fC}" w:cs="${fC}"/><w:sz w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:after="80" w:line="288" w:lineRule="auto"/></w:pPr></w:style>${sty('Title','Title',44,1,0,-1)}${sty('Heading1','heading 1',32,1,360,0)}${sty('Heading2','heading 2',27,1,240,1)}${sty('Heading3','heading 3',24,1,180,2)}${sty('Heading4','heading 4',22,1,120,3)}</w:styles>`],
  ['word/document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${ns}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`]])}
const docMenu=()=>[['Word','',()=>down(docx(),'','docx')],...(web?[]:[['PDF en pages','',docPdf],['PDF d’un seul tenant','',()=>docPdf(true)]]),['Markdown','',()=>down(md(dTree()),'text/markdown','md')],['Copier tout le texte','',()=>{const s=getSelection();dh.focus();s.selectAllChildren(dh);document.execCommand('copy');s.collapseToStart();toast('Texte copié')}]];

/* ---------- barres flottantes ---------- */
const curZ=s=>{const q=parts(s)[0],a=mp((rcut(q.c.f,q.a,Math.max(q.a+1,q.z))[0]||[0,''])[1]);return a.z||Math.round(parseFloat(getComputedStyle(q.o&&blk(q.o.n.id,q.k)||dh).fontSize)*2)/2};
function dbar(){if(vue==='carte'||!dh)return;const s=dsel();if(s){const t=s.a.k==='n'||s.a.o.n.co==='p'?'Paragraphe':s.a.o.n.co?'Liste':DLV[Math.min(s.a.o.d,4)];document.querySelectorAll('.dstyle span').forEach(x=>x.textContent=t);let p=parts(s).filter(q=>q.z>q.a);if(!p.length){const q=parts(s)[0];p=[{...q,a:Math.max(0,q.a-1),z:Math.max(1,q.a)}]}
    const rs=p.flatMap(q=>rcut(q.c.f,q.a,q.z)).map(x=>mp(x[1]));for(const b of document.querySelectorAll('#dbub [data-m]'))b.classList.toggle('on',!!rs.length&&rs.every(a=>a.L.includes(b.dataset.m)));$('bsize').firstElementChild.textContent=String(curZ(s)).replace('.',',');$('bcol').querySelector('i').style.background=rs[0]?.c?tone(rs[0].c):'var(--ink)';$('blink').classList.toggle('on',!!rs[0]?.l);$('btask').classList.toggle('on',!!s.a.o.n.task)}bub()}
let down_=false;
function bub(){const b=$('dbub'),s=document.activeElement===dh&&!down_?dsel():null;if(!s||s.empty||vue==='carte'){if(pop.hidden||pop._by!=='bub')b.hidden=true;return}b.hidden=false;const r=getSelection().getRangeAt(0).getClientRects(),p=$('dv').getBoundingClientRect();if(!r.length){b.hidden=true;return}const a=r[0],z=r[r.length-1],w=b.offsetWidth,h=b.offsetHeight;
  if(z.bottom<p.top||a.top>p.bottom){b.hidden=true;return}let y=a.top-h-10;if(y<p.top+6)y=z.bottom+10;y=Math.max(p.top+6,Math.min(p.bottom-h-70,y));b.style.top=y+'px';b.style.left=Math.max(p.left+8,Math.min(p.right-w-8,(a.left+(a.top===z.top?z.right:a.right))/2-w/2))+'px'}
function dpop(near,html){const same=!pop.hidden&&pop._n===near;closePop();pop._n=null;if(same)return false;openPop(html,near);pop._n=near;pop._by=near.closest('#dbub')?'bub':'';popEnd=()=>{pop._n=null;pop._by='';setTimeout(bub)};return true}
const dmenu=(near,l)=>{if(!dpop(near,l.map((m,i)=>m?`<button class="mi" data-i="${i}"><span>${m[0]}</span><small>${pom(m[1]||'')}</small></button>`:'<hr>').join('')))return;pop.querySelectorAll('.mi').forEach(b=>b.onclick=()=>{closePop();l[b.dataset.i][2]()})};
const mStyle=n=>dmenu(n,[['Partie','Ctrl+Alt+1',()=>level(1)],['Sous-partie','Ctrl+Alt+2',()=>level(2)],['Point','Ctrl+Alt+3',()=>level(3)],['Détail','Ctrl+Alt+4',()=>level(4)],['Paragraphe','Ctrl+Alt+0',toPara]]);
const mList=n=>{const e=dsel()?.a.o.n,v=e?.co?{u:'puce',p:'none',o:''}[e.co]:e?._p?.ls||'';dmenu(n,[['Numérotée','',''],['À puces','','puce'],['Sans numéros','','none']].map(([t,,k])=>[t,v===k?'✓':'',()=>liste(k)]))};
const mInter=n=>dmenu(n,[['Serré',1.35],['Normal',1.6],['Aéré',1.9],['Double',2.3]].map(([t,v])=>[t,(doc.inter||1.6)===v?'✓':'',()=>change(()=>{v===1.6?delete doc.inter:doc.inter=v})]));
const mAlign=n=>dmenu(n,[['À gauche',''],['Centré','c'],['À droite','r'],['Justifié','j']].map(([t,v])=>[t,'',()=>align(v)]));
function mSize(n){const s=dsel();if(!s)return;const z=curZ(s);if(!dpop(n,`<div class="row"><input id="dzIn" inputmode="decimal" value="${String(z).replace('.',',')}" aria-label="Taille du texte"><button data-z="">Auto</button></div><div class="tailles">${[11,12,14,16,18,20,24,28,32,40,48,64,80,96].map(v=>`<button data-z="${v}" class="${v===z?'on':''}">${v}</button>`).join('')}</div>`))return;const go=v=>{closePop();attr('z',v,s)};
  pop.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.z));$('dzIn').onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){closePop();dh.focus()}if(e.key!=='Enter')return;e.preventDefault();const v=parseFloat(e.target.value.replace(',','.'));if(isFinite(v))go(Math.max(6,Math.min(400,Math.round(v*2)/2)))}}
// surlignage : des teintes plus franches que celles des branches, éclaircies ensuite
const FLUO=[['#85878C','Gris'],['#E5484D','Rouge'],['#F0783C','Orange'],['#F5B700','Jaune'],['#3FAE4A','Vert'],['#14B8A0','Bleu sarcelle'],['#3B82F6','Bleu'],['#8B6CF0','Violet'],['#E8559A','Rose']];
function mCol(n,k){const s=dsel();if(!s)return;const hl=k==='g',q=parts(s)[0],a=mp((rcut(q.c.f,q.a,Math.max(q.a+1,q.z))[0]||[0,''])[1]),v=hl?a.g||(a.L.includes('h')?'#F5B700':''):a.c||'';
  nuancier([{t:'Couleurs',l:[['',hl?'Aucune':'Automatique',null],...(hl?FLUO:NOMS).map(([c,t])=>[c,t,hl?fluo(c):tone(c)])]}],v,x=>attr(k,x,s),h=>dpop(n,h),hl?'#f5b700':'#3a62c4')}
const mAdd=n=>dmenu(n,[['Partie du même niveau','Entrée',()=>newPart()],['Sous-partie','',()=>newPart(true)],['Paragraphe','Ctrl+Entrée',para],['Tableau','',table_],['Case à cocher','',dtask]]);
const mMore=n=>dmenu(n,[['Police…','',()=>setTimeout(()=>dpolice(n))],null,...[['auto','Numéros I. A. 1.'],['dec','Numéros 1. 1.1.'],['none','Sans numéros']].map(([k,t])=>[t,(doc.num||'auto')===k?'✓':'',()=>change(()=>{k==='auto'?delete doc.num:doc.num=k})]),null,['Sommaire',document.body.classList.contains('sanssom')?'':'✓',()=>{const x=document.body.classList.toggle('sanssom');pref('som',x?'0':'1')}],...(web?[]:[['Historique…','',histo]]),['Exporter…','',()=>setTimeout(()=>dmenu(n,docMenu()))]]);
/* ---------- historique ---------- */
function histo(){commit();if(saveT)saveNow();const l=store.versions(doc.id),fmt=t=>new Date(t).toLocaleString('fr-FR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),c=$('help').firstElementChild;rec=null;$('help').hidden=false;
  c.innerHTML=`<h2>Historique</h2><p>${l.length?'Clique sur une version pour la reprendre. Tu pourras annuler.':'Les versions apparaîtront ici au fil de tes modifications.'}</p>${l.map(v=>`<button class="ver" data-t="${v.t}"><span>${fmt(v.t)}</span><small>${v.n} ${v.n>1?'cases':'case'}</small></button>`).join('')}`;c.scrollTop=0;
  c.querySelectorAll('.ver').forEach(b=>b.onclick=()=>{const d=store.version(doc.id,+b.dataset.t);if(!valid(d))return toast('Cette version ne peut pas être lue');$('help').hidden=true;push();doc.roots=d.roots;sain(d);if(d.txt)doc.txt=d.txt;else delete doc.txt;done();renderMaps();if(vue!=='doc')fit();toast('Version du '+fmt(+b.dataset.t)+' reprise')})}
function initDoc(){dh=$('dtext');
  Object.assign(I,{gauche:'<path d="M4 5h16M11 10h9M11 14h9M4 19h16M7 9.500 4.500 12 7 14.500"/>',droite:'<path d="M4 5h16M11 10h9M11 14h9M4 19h16M4.500 9.500 7 12l-2.500 2.500"/>',undo:'<path d="M8.500 5 4.500 9l4 4M5 9h9a5 5 0 0 1 0 10h-4"/>',redo:'<path d="m15.500 5 4 4-4 4M19 9h-9a5 5 0 0 0 0 10h4"/>',tab:'<rect x="4" y="5" width="16" height="14" rx="2.500"/><path d="M4 10h16M10 10v9"/>',liste:'<path d="M9.500 6.500H20M9.500 12H20M9.500 17.500H20"/><circle cx="5" cy="6.500" r=".8"/><circle cx="5" cy="12" r=".8"/><circle cx="5" cy="17.500" r=".8"/>',inter:'<path d="M11 6h9M11 12h9M11 18h9M6 5v14M3.800 7.200 6 5l2.200 2.200M3.800 16.800 6 19l2.200-2.200"/>',align:'<path d="M4 6h16M4 10.500h10M4 15h16M4 19.500h10"/>',lien:'<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',feutre:'<path d="m5 15.500 9-9 3.500 3.500-9 9H5zM12 8.500l3.500 3.500M4 21h16"/>'});
  document.querySelectorAll('#dv [data-i]').forEach(b=>{b.innerHTML=ic(b.dataset.i)+(b.dataset.f?'<svg class="i f" viewBox="0 0 24 24"><path d="m8 10 4 4 4-4"/></svg>':'')});document.querySelectorAll('#dbub button,#dbot button').forEach(b=>b.setAttribute('aria-label',b.title));
  for(const b of[$('dbub'),$('dbot'),$('dtop')])b.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
  pop.addEventListener('mousedown',e=>{if(vue!=='carte'&&!e.target.closest('input,textarea,label'))e.preventDefault()});
  const on=(i,f)=>$(i).onclick=()=>f($(i));on('dundo',()=>swap(undo,redo));on('dredo',()=>swap(redo,undo));on('dless',()=>shift(-1));on('dmore',()=>shift(1));on('dlink',link);on('dcol',docCouleurs);on('btab',table_);on('btask',dtask);on('badd',mAdd);on('bplus',mMore);on('blist',mList);on('bliste',mList);on('binter',mInter);on('balign',mAlign);on('blink',linkBox);on('bsize',mSize);on('bcol',n=>mCol(n,'c'));on('bhl',n=>mCol(n,'g'));
  document.querySelectorAll('.dstyle').forEach(b=>b.onclick=()=>dsel()?mStyle(b):toast('Place d’abord le curseur dans le texte'));
  document.querySelectorAll('#dbub [data-m]').forEach(b=>b.onclick=()=>mark(b.dataset.m));
  for(const b of $('vues').children)b.onclick=()=>setVue(b.dataset.v);
  $('toc').onclick=e=>{const b=e.target.closest('button');if(b)goDoc(b.dataset.id)};$('dpage').onscroll=()=>{spy();bub()};
  if(pref('som')==='0')document.body.classList.add('sanssom');
  {const r=$('drail'),ou=e=>{const z=r.getBoundingClientRect(),n=r.children.length;return Math.max(0,Math.min(n-1,Math.floor((e.clientY-z.top-8)/((z.height-16)/n))))};r.onpointermove=e=>apercu(ou(e));r.onpointerleave=()=>apercu(-1);r.onmousedown=e=>e.preventDefault();r.onclick=e=>{const o=r._l[ou(e)];apercu(-1);if(o)goDoc(o.n.id)}}
  new ResizeObserver(()=>{if(doc&&!dsrc)peindre()}).observe(dh);new ResizeObserver(()=>{if(doc&&!dsrc)peindre()}).observe($('dpage'));document.fonts.ready.then(()=>{if(doc)peindre()});
  dh.addEventListener('mousedown',()=>{down_=true});addEventListener('mouseup',()=>{if(down_){down_=false;setTimeout(bub)}});
  // la page n'a pas de fin : cliquer dessous continue le texte
  $('dpage').addEventListener('click',e=>{const last=dl.at(-1);if(!last||e.target!==$('dpage')&&e.target!==dh)return;if(e.clientY<dh.lastElementChild.getBoundingClientRect().bottom)return;if(last.d&&cget(last,'t').t)dedit(()=>{const x=N();insert(x,last.n._p);return[x.id,'t',0]});else caret(last.n.id,'t',1e9)});
  dh.addEventListener('click',e=>{const a=e.target.closest('a[data-l]');if(a){e.preventDefault();if((e.ctrlKey||e.metaKey)&&store.lien)store.lien(a.dataset.l);return}
    const b=e.target.closest('.blk.tache');if(b){const f=document.createRange();f.selectNodeContents(b);const q=f.getClientRects()[0];if(q&&e.clientX<q.left&&e.clientY<q.bottom+4){const n=dq.get(b.dataset.id).n;dedit(()=>{n.task=n.task==='done'?'todo':'done'})}return}
    const t=e.target.closest('.tb button');if(t)tblOp(t.closest('.tbl'),t.dataset.o)});
  dh.addEventListener('focusin',e=>{const c=e.target.closest?.('td');if(c){c.closest('.tbl')._c={y:+c.dataset.y,x:+c.dataset.x};$('dbub').hidden=true}});
  dh.addEventListener('beforeinput',e=>{if(e.target!==dh){if(e.inputType.startsWith('history'))e.preventDefault();const id=e.target.closest?.('.tbl')?.dataset.id+'tb';if(dt.id!==id||Date.now()-dt.t>1200)push();dt={id,t:Date.now()};return}const t=e.inputType,s=dsel(),no=()=>e.preventDefault();if(t==='historyUndo'||t==='historyRedo'){no();return t==='historyUndo'?swap(undo,redo):swap(redo,undo)}if(!s||t.startsWith('format')||t.startsWith('insertFrom')||t==='deleteByDrag')return no();
    if(t==='insertParagraph'){no();return dedit(()=>s.cross?wipe(s):enter(s))}if(t==='insertLineBreak'){no();return dedit(()=>s.cross?wipe(s):ins(s,'\n'))}
    if(t.startsWith('delete')){if(s.cross){no();return dedit(()=>wipe(s))}if(s.empty){const len=cget(s.a.o,s.a.k).t.length;if(/Backward/.test(t)&&!s.a.off){no();if(near_(s.a.b,-1))dedit(()=>back(s));return}
        if(/Forward/.test(t)&&s.a.off>=len){no();const nx=near_(s.a.b,1);if(!nx)return;const o=dq.get(nx.dataset.id);if(nx.dataset.k==='n'||!o.d||o.n.children.length)return;return dedit(()=>back({a:{o,b:nx,k:'t',off:0}}))}}}
    else if(s.cross){no();if(e.data)dedit(()=>{const c=wipe(s),o=dq.get(c[0]);return ins({a:{o,k:c[1],id:c[0],off:c[2]},z:{off:c[2]}},e.data)});return}
    const id=s.a.id+s.a.k;if(dt.id!==id||Date.now()-dt.t>1200)push();dt={id,t:Date.now()}});
  dh.addEventListener('input',e=>{if(e.target!==dh){const c=e.target,b=c.closest('.tbl'),n=dq.get(b.dataset.id).n;n.tb[b.dataset.q][c.dataset.y][c.dataset.x]=c.textContent;touch();dh._h=docHTML();return}const s=dsel();if(!s)return;const o=s.a.o,k=s.a.k,b=s.a.b,c=readBlk(b),was=[o.label,o.pre].join();cset(o,k,c.t,c.f);touch();b.classList.toggle('vide',!c.t);
    dsrc=true;try{if(!doc.txt){index();render(true)}}finally{dsrc=false}chap();const n=dq.get(o.n.id);if([n.label,n.pre].join()!==was){const off=s.a.off-(n.pre-o.pre);drawDoc();caret(n.n.id,k,Math.max(0,off))}else{dh._h=docHTML();drawToc();peindre()}dbar()});
  dh.addEventListener('keydown',e=>{const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),go=f=>{e.preventDefault();e.stopPropagation();f()};if(e.isComposing||e.getModifierState('AltGraph')&&!/^Digit/.test(e.code))return;
    if(e.target!==dh){const b=e.target.closest('.tbl');if(!b)return;const n=dq.get(b.dataset.id).n,q=+b.dataset.q,t=n.tb[q],y=+e.target.dataset.y,x=+e.target.dataset.x,at=(v,w)=>cell(n.id,q,v,w);if(e.key==='Tab')return go(()=>{let i=y*t[0].length+x+(e.shiftKey?-1:1);if(i<0)return;if(i>=t.length*t[0].length)tblOp(b,'l+');at(Math.floor(i/t[0].length),i%t[0].length)});if(e.key==='Enter'&&!e.shiftKey)return go(()=>{if(y===t.length-1)tblOp(b,'l+');at(y+1,x)});if(c&&(k==='z'||k==='y'))return go(()=>k==='z'&&!e.shiftKey?swap(undo,redo):swap(redo,undo));return}
    if(e.key==='Tab'&&!c)return go(()=>shift(e.shiftKey?-1:1));
    if(c&&e.altKey&&/^(Digit|Numpad)[0-4]$/.test(e.code))return go(()=>{const n=+e.code.at(-1);n?level(n):toPara()});
    if(e.altKey&&!c&&(k==='arrowup'||k==='arrowdown'))return go(()=>dmove(k==='arrowup'?-1:1));
    if(c&&!e.altKey){const m={b:'b',i:'i',u:'u'}[k]||(e.shiftKey&&{x:'s',h:'h'}[k]);if(m)return go(()=>mark(m));if(k==='z')return go(()=>e.shiftKey?swap(redo,undo):swap(undo,redo));if(k==='y')return go(()=>swap(redo,undo));if(k==='enter')return go(para);if(k==='k')return go(()=>linkBox($('blink')));if(k==='a'){e.stopPropagation();return}}});
  let copie=null;const take=e=>{if(e.target.closest?.('.tbl'))return null;const s=dsel();if(!s||s.empty)return null;e.preventDefault();const p=parts(s).filter((q,i,l)=>q.z>q.a||i&&i<l.length-1),d0=Math.min(...p.map(q=>q.o.d)),full=q=>s.cross&&q.k==='t'&&!q.a;
    e.clipboardData.setData('text/plain',p.map(q=>s.cross?'\t'.repeat(q.o.d-d0+(q.k==='n'?1:0))+(q.k==='n'?'> ':full(q)&&q.o.label?q.o.label+' ':'')+q.c.t.slice(q.a,q.z).replace(/\n/g,' '):q.c.t.slice(q.a,q.z)).join('\n'));
    e.clipboardData.setData('text/html',p.map(q=>{const x=(full(q)&&q.o.label?esc(q.o.label)+' ':'')+rhtml(q.c.t.slice(q.a,q.z),rcut(q.c.f,q.a,q.z)).replace(/\n/g,'<br>'),t=s.cross?q.k==='n'?'p':docHead(q.o):'span',w=s.cross&&{u:'ul',o:'ol'}[q.o.n.co];return w?`<${w}><li${q.o.n.task?` data-checked="${q.o.n.task==='done'}"`:''}>${rhtml(q.c.t.slice(q.a,q.z),rcut(q.c.f,q.a,q.z)).replace(/\n/g,'<br>')}</li></${w}>`:`<${t}>${x}</${t}>`}).join(''));copie=p.some(q=>q.o.n.co)?null:e.clipboardData.getData('text/plain');return s};
  dh.addEventListener('copy',take);dh.addEventListener('cut',e=>{const s=take(e);if(s)dedit(()=>s.cross?wipe(s):ins(s,''))});
  dh.addEventListener('paste',e=>{if(e.target.closest?.('.tbl')){e.stopPropagation();return}e.preventDefault();e.stopPropagation();const s=dsel(),t=e.clipboardData.getData('text/plain').replace(/\r/g,'').replace(/\n+$/,'');if(!s||!t.trim()&&!e.clipboardData.getData('text/html'))return;
    const st=!s.cross&&s.a.k==='t'&&t!==copie?structure(e.clipboardData.getData('text/html'),t):null;if(st){dedit(()=>poser(s,st));return}if(!t)return;
    dedit(()=>{let q=s;if(s.cross){const c=wipe(s);q={a:{o:dq.get(c[0]),id:c[0],k:c[1],off:c[2]},z:{off:c[2]}}}if(!t.includes('\n')||q.a.k==='n')return ins(q,t);const l=parse(t),o=q.a.o,n=o.n;let p=n._p,i;if(!p){p=n;i=0}else i=p.children.indexOf(n)+1;l.forEach((x,j)=>insert(x,p,i+j));if(o.d&&!cget(o,'t').t&&!n.children.length&&!n.note)drop(n);const z=l.at(-1);return[z.id,'t',1e9]})});
  dh.addEventListener('drop',e=>e.preventDefault());dh.addEventListener('dragstart',e=>e.preventDefault());
  dh.addEventListener('blur',()=>{if(dnew&&pop.hidden){const o=dq.get(dnew);dnew=null;if(o&&!o.n.note)drawDoc()}});
  document.addEventListener('selectionchange',()=>{if(vue==='carte')return;if(document.activeElement!==dh)return bub();const s=dsel();if(!s)return;dbar();if(vue==='deux'&&!doc.txt){const n=casePres(s.a.id);if(!n||n.id===sel)return;dsrc=true;try{select(n.id)}finally{dsrc=false}}});
  addEventListener('resize',()=>{if(vue!=='carte'){spy();bub()}});initPartage();setVue(['doc','deux'].includes(pref('vue'))?pref('vue'):'carte')}

/* ---------- vue d'ensemble de la carte ---------- */
function levels(){if(!pop.hidden)return closePop();let m=0;map.forEach(n=>{if(n.children.length)m=Math.max(m,n._d+1)});openPop(`<div class="row"><p class="ask">Niveaux affichés</p>${Array.from({length:Math.min(m,6)},(_,i)=>`<button data-n="${i+1}">${i+1}</button>`).join('')}<button data-n="99">Tout</button></div>`,$('blev'));
  pop.querySelectorAll('button').forEach(b=>b.onclick=()=>{closePop();showLevel(+b.dataset.n)})}
function showLevel(k){change(()=>map.forEach(n=>{if(n.children.length&&n._d>=k)n.collapsed=true;else delete n.collapsed}));fit()}
let mb=null;
function drawMini(){const g=$('mini');if(!doc||vue==='doc'||vue==='deux'&&sp<540){g.setAttribute('hidden','');return}const b=bounds(),z=view.z,big=b.w*z>W()*1.08||b.h*z>innerHeight*1.02;if(!big){g.setAttribute('hidden','');return}g.removeAttribute('hidden');
  const mw=190,mh=Math.max(46,Math.min(130,mw*b.h/b.w)),k=Math.min((mw-16)/b.w,(mh-16)/b.h),ox=(mw-b.w*k)/2-b.x*k,oy=(mh-b.h*k)/2-b.y*k;mb={k,ox,oy};g.setAttribute('width',mw);g.setAttribute('height',mh);
  const h=visible().map(n=>`<rect x="${(n._x*k+ox).toFixed(1)}" y="${(n._y*k+oy).toFixed(1)}" width="${Math.max(2,n._w*k).toFixed(1)}" height="${Math.max(1.6,n._h*k).toFixed(1)}" rx="1" fill="${isSel(n)?'#1C8FD1':colOf(n)}" opacity="${n._d<2||isSel(n)?.9:.4}"/>`).join('');if(g.firstElementChild._h!==h){g.firstElementChild.innerHTML=h;g.firstElementChild._h=h}
  const r=g.lastElementChild,x0=Math.max(1,-view.x/z*k+ox),y0=Math.max(1,-view.y/z*k+oy),x1=Math.min(mw-1,(W()-view.x)/z*k+ox),y1=Math.min(mh-1,(innerHeight-view.y)/z*k+oy);r.setAttribute('x',x0);r.setAttribute('y',y0);r.setAttribute('width',Math.max(4,x1-x0));r.setAttribute('height',Math.max(4,y1-y0))}
function initMini(){const g=$('mini'),go=e=>{const r=g.getBoundingClientRect();cam=null;view.x=W()/2-(e.clientX-r.left-mb.ox)/mb.k*view.z;view.y=innerHeight/2-(e.clientY-r.top-mb.oy)/mb.k*view.z;applyView()};g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);go(e)};g.onpointermove=e=>{if(e.buttons)go(e)};$('blev').onclick=levels;$('bnum').onclick=numMenu}
