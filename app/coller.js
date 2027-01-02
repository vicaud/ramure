'use strict';
/* Coller un texte structuré : titres, paragraphes, listes, cases à cocher et tableaux.
   1. lireHTML : ce que donnent Word, Google Docs, Notion, Claude ou une page web
   2. lireTexte : le texte brut, où la structure se devine
   3. planter : une suite de blocs devient des cases
   Une case « co » est du corps de texte, pas un titre : 'p' paragraphe, 'u' puce, 'o' liste numérotée. */

const BLOCS=/^(P|DIV|SECTION|ARTICLE|MAIN|HEADER|FOOTER|ASIDE|FIGURE|FIGCAPTION|BLOCKQUOTE|PRE|DL|DT|DD|ADDRESS|DETAILS|SUMMARY|FORM|FIELDSET|BODY)$/;
const HORS=/^(STYLE|SCRIPT|META|TITLE|LINK|TEMPLATE|SVG|IMG|NOSCRIPT|OBJECT|IFRAME|SELECT|TEXTAREA|VIDEO|AUDIO|CANVAS)$/;
const pxDe=v=>{const m=/^([\d.]+)(px|pt|em|rem)?$/.exec((v||'').trim());return m?+m[1]*({pt:4/3,em:16,rem:16}[m[2]]||1):0};

function lireHTML(h){
  const d=new DOMParser().parseFromString(h,'text/html'),out=[];let t='',f=[],gros=0,gras=true;
  const ajoute=(x,c)=>{if(!x)return;if(!c.pre){x=x.replace(/[ \t\r\n\f]+/g,' ');if(!t||/[ \n]$/.test(t))x=x.replace(/^ /,'')}if(!x)return;t+=x;f.push([x.length,ms(c.m)]);if(x.trim()){gros=Math.max(gros,c.px);gras=gras&&c.m.L.includes('b')}};
  const vide=c=>{let e=t.length;while(e&&/[ \n]/.test(t[e-1]))e--;let a=0;while(a<e&&t[a]==='\n')a++;const tx=t.slice(a,e),fx=rcut(rjoin(f),a,e),px=gros,b=gras;t='';f=[];gros=0;gras=true;if(!tx&&!(c.li&&c.li.tache&&!c.li.b))return;
    if(c.h!=null)return out.push({k:'h',lv:c.h,t:tx.replace(/\n/g,' '),f:fx.map(([l,m])=>{const o=mp(m);o.L=o.L.replace('b','');return[l,ms(o)]})});
    if(c.li){const L=c.li;if(L.b){if(L.b.t){L.b.t+='\n';L.b.f=rjoin(L.b.f,[[1,'']])}L.b.t+=tx;L.b.f=rjoin(L.b.f,fx);return}L.b={k:'li',lv:L.lv,o:L.o,t:tx,f:fx};if(L.tache)L.b.task=L.tache;return out.push(L.b)}
    out.push({k:'p',t:tx,f:fx,px,b})};
  const role=e=>(e.getAttribute('role')||'').toLowerCase(),coche=e=>e.checked||e.hasAttribute('checked')||e.getAttribute('aria-checked')==='true'||e.dataset.checked==='true'||e.dataset.state==='checked'?'done':'todo';
  const estCase=e=>e.tagName==='INPUT'&&e.type==='checkbox'||role(e)==='checkbox';
  const cellule=e=>{const g=out.length,av=[t,f,gros,gras];t='';f=[];const c={m:{L:''},px:0};suite(e,c);vide(c);const r=out.splice(g).map(b=>(b.task?(b.task==='done'?'☑ ':'☐ '):b.k==='li'?'• ':'')+(b.t??'')).join('\n');[t,f,gros,gras]=av;return r};
  const tableau=e=>{const lignes=[...e.querySelectorAll('tr,[role=row]')].filter(r=>r.parentElement.closest('table,[role=table],[role=grid]')===e),rows=lignes.map(r=>[...r.children].filter(c=>/^(TD|TH)$/.test(c.tagName)||/^(cell|gridcell|columnheader|rowheader)$/.test(role(c))).flatMap(c=>[cellule(c),...Array(Math.min(20,(c.colSpan||1)-1)).fill('')])).filter(r=>r.length),n=Math.max(0,...rows.map(r=>r.length));if(n)out.push({k:'tb',rows:rows.map(r=>[...r,...Array(n-r.length).fill('')])})};
  const fondDe=e=>{const m=/rgba?\((\d+), ?(\d+), ?(\d+)(?:, ?([\d.]+))?\)/.exec(e.style.backgroundColor||'');if(!m||m[4]==='0')return null;const c=[+m[1],+m[2],+m[3]],mx=Math.max(...c),mn=Math.min(...c);return mx-mn<24||mx<120?null:'#'+c.map(v=>Math.max(0,Math.min(255,Math.round((v-.66*251)/.34))).toString(16).padStart(2,'0')).join('')};
  function suite(e,c){for(const n of e.childNodes)noeud(n,c)}
  function noeud(n,c){
    if(n.nodeType===3)return ajoute(n.data,c);if(n.nodeType!==1||HORS.test(n.tagName.toUpperCase()))return;
    const g=n.tagName,r=role(n),st=n.getAttribute('style')||'';if(/mso-list:\s*ignore/i.test(st)||/display:\s*none/i.test(st))return;
    if(estCase(n)){if(c.li&&!c.li.b)c.li.tache=coche(n);else if(!t.trim()){c.tache=coche(n);if(c.hote)c.hote.tache=c.tache}return}
    if(g==='BR'){if(t&&!t.endsWith('\n'))t=t.replace(/ $/,'')&&t;if(t){t+='\n';f.push([1,''])}return}
    if(g==='HR'){vide(c);return}
    if(g==='TABLE'||r==='table'||r==='grid'){vide(c);return tableau(n)}
    const hm=/^H([1-6])$/.exec(g),titre=hm?+hm[1]:r==='heading'?+(n.getAttribute('aria-level')||2):/\bMsoTitle\b/.test(n.className)?0:null;
    if(titre!=null){vide(c);const x={...c,h:titre,li:null,m:{L:''}};suite(n,x);return vide(x)}
    if(g==='UL'||g==='OL'||g==='MENU'||r==='list'){vide(c);const x={...c,h:null,liste:{lv:(c.liste?.lv??-1)+1,o:g==='OL'},li:null};suite(n,x);return vide(x)}
    if(g==='LI'||r==='listitem'){vide(c);const L=c.liste||{lv:0,o:false},al=+n.getAttribute('aria-level'),x={...c,h:null,li:{lv:al?al-1:L.lv,o:L.o,tache:n.dataset.checked!=null?coche(n):null,b:null}};suite(n,x);return vide(x)}
    const mso=/mso-list:\s*l\d+\s+level(\d+)/i.exec(st);
    if(mso){vide(c);const q=[...n.querySelectorAll('span')].find(s=>/mso-list:\s*ignore/i.test(s.getAttribute('style')||'')),x={...c,h:null,li:{lv:mso[1]-1,o:/^\s*\(?[0-9a-z]{1,3}[.)]/i.test(q?.textContent||''),b:null}};suite(n,x);return vide(x)}
    const m={...c.m},w=n.style.fontWeight,dec=n.style.textDecorationLine||n.style.textDecoration||'',plus=k=>{if(!m.L.includes(k))m.L+=k};
    if(UNT[g]&&!(g==='B'&&/^(normal|400)$/.test(w)))plus(UNT[g]);if(/^(bold|bolder|[6-9]00)$/.test(w))plus('b');else if(/^(normal|400)$/.test(w))m.L=m.L.replace('b','');if(n.style.fontStyle==='italic')plus('i');if(/line-through/.test(dec))plus('s');if(/underline/.test(dec)&&!c.lien)plus('u');
    const fd=g==='CODE'||g==='PRE'?null:fondDe(n),bl=BLOCS.test(g);if(fd&&!bl)m.g=fd;else if(g==='MARK')plus('h');let lien=c.lien;if(g==='A'&&okUrl(n.getAttribute('href'))){m.l=n.getAttribute('href');lien=true}
    const x={...c,m,lien,px:pxDe(n.style.fontSize)||c.px,pre:c.pre||g==='PRE'||/white-space:\s*pre/i.test(st)&&g!=='SPAN'};
    if(!bl)return suite(n,x);
    // une case à cocher suivie de son texte, hors liste
    const cc=!c.li&&[...n.children].some(estCase);vide(c);if(cc){x.li={lv:0,o:false,tache:null,b:null};suite(n,x);return vide(x)}suite(n,x);vide(x);
  }
  const racine={m:{L:''},px:0};suite(d.body,racine);vide(racine);
  // cases et puces tapées à la main en début de ligne
  for(const b of out){const m=b.k!=='h'&&b.t&&/^(?:([☐☑☒✓✔])|([•◦▪‣]))[ \u00a0]*(?=\S)/.exec(b.t);if(!m||b.task||b.k==='li'&&m[2])continue;if(b.k==='p'){b.k='li';b.lv=m[2]&&/[◦▪]/.test(m[2])?1:0;b.o=false}if(m[1])b.task=m[1]==='☐'?'todo':'done';b.t=b.t.slice(m[0].length);b.f=rcut(b.f,m[0].length,1e9)}
  // un titre de document écrit en grand, au-dessus de vrais titres
  {const a=out[0],q=out.filter(b=>b.k==='p'&&b.px).map(b=>b.px).sort((x,y)=>x-y),c=q[q.length>>1];if(out.some(b=>b.k==='h')&&a.k==='p'&&c&&a.px>=c*1.3&&a.t.length<140){a.k='h';a.lv=0;a.t=a.t.replace(/\n/g,' ');a.f=[[a.t.length,'']]}}
  // aucun titre déclaré : la taille ou le gras des lignes courtes en tiennent lieu
  if(!out.some(b=>b.k==='h')){const ps=out.filter(b=>b.k==='p'),poids=new Map();ps.forEach(b=>poids.set(b.px,(poids.get(b.px)||0)+b.t.length));const corps=[...poids].sort((a,b)=>b[1]-a[1])[0]?.[0]||0,court=b=>b.t.length<=140&&!b.t.includes('\n'),gr=b=>corps&&b.px>=corps*1.12&&court(b),tl=[...new Set(ps.filter(gr).map(b=>b.px))].sort((a,b)=>b-a);
    if(ps.length>1)ps.forEach(b=>{const lv=gr(b)?tl.indexOf(b.px)+1:b.b&&court(b)&&!/[.;,]$/.test(b.t)?tl.length+1:0;if(lv){b.k='h';b.lv=lv;b.f=[[b.t.length,'']]}})}
  return out}

const PUCE=/^([•◦▪▫‣·●○■□–—*+-])[ \t\u00a0]+(?=\S)/,CASE=/^(?:[-*+•][ \t]+)?(?:\[([ xX✓]?)\]|([☐☑☒✓✔]))[ \t\u00a0]+(?=\S)/,NUM=/^(\d{1,3})[.)][ \t\u00a0]+(?=\S)/;
// gras, italique, barré, surligné et liens écrits en Markdown
function riche(s){const t=[],f=[];let p=0;const met=(x,m)=>{if(x){t.push(x);f.push([x.length,m])}};for(const m of s.matchAll(/\*\*(?=\S)(.+?)\*\*|__(?=\S)(.+?)__|~~(.+?)~~|==(.+?)==|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(?<![\w*])\*(?=[^\s*])([^*\n]+?)\*(?![\w*])/g)){met(s.slice(p,m.index),'');if(m[5])met(m[5],okUrl(m[6])?'|l'+m[6]:'');else met(m[1]||m[2]||m[3]||m[4]||m[7],m[1]||m[2]?'b':m[3]?'s':m[4]?'h':'i');p=m.index+m[0].length}met(s.slice(p),'');return{t:t.join(''),f:rjoin(f)}}

function lireTexte(brut){
  let L=brut.replace(/\r/g,'').replace(/[\u200b\ufeff]/g,'').split('\n');const out=[];
  // lignes coupées par un PDF : on recolle celles qui vont jusqu'au bout de la page
  const pl=L.map(l=>l.trim().length).filter(Boolean).sort((a,b)=>a-b),long=pl.length?pl[Math.floor(pl.length*.95)]:0,coupe=!L.some(l=>/\S\t+\S/.test(l))&&long>55&&long<130&&L.filter(l=>l.trim().length>long*.75&&!/[.!?:;]\s*$/.test(l)).length>=3;
  if(coupe){const o=[];let der=0;for(const l of L){const s=l.trim();if(/^\d+\s*\/\s*\d+$/.test(s))continue;const p=o.at(-1);if(s&&p&&der>long*.72&&!PUCE.test(s)&&!CASE.test(s)&&!NUM.test(s)&&!(/[.!?]$/.test(p)&&der<long*.86&&/^[A-ZÀ-Ý]/.test(s)))o[o.length-1]=/[a-zà-ÿ]-$/.test(p)?p+s:p+' '+s;else o.push(l.replace(/\s+$/,''));der=s.length}L=o}
  const col=l=>/^\s*\|.*\|\s*$/.test(l)?0:PUCE.test(l.trimStart())||CASE.test(l.trimStart())||/^\s*\d{1,3}[.)]\t/.test(l)?0:/\S[^\t]*\t/.test(l)?l.split('\t').length:0;
  const retrait=l=>l.match(/^[ \t]*/)[0].replace(/\t/g,'    ').length,nx=i=>{while(++i<L.length&&!L[i].trim());return i<L.length?L[i]:null};
  for(let i=0;i<L.length;i++){const l=L[i],s=l.trim();if(!s||/^([-*_])\1{2,}$/.test(s))continue;
    // tableau Markdown
    if(/^\|.*\|$/.test(s)&&/^\|?[\s:|-]+\|?$/.test((L[i+1]||'').trim())&&/-/.test(L[i+1])){const rows=[];for(;i<L.length&&/^\s*\|.*\|\s*$/.test(L[i]);i++)if(!/^[\s:|-]+$/.test(L[i]))rows.push(L[i].trim().slice(1,-1).split(/(?<!\\)\|/).map(c=>riche(c.trim().replace(/\\\|/g,'|')).t));i--;const n=Math.max(...rows.map(r=>r.length));out.push({k:'tb',rows:rows.map(r=>[...r,...Array(n-r.length).fill('')])});continue}
    // tableau collé depuis un document ou un tableur : des colonnes séparées par des tabulations
    const deb=/^\t\S/.test(l)&&col(L[i+1]||'')===l.split('\t').length?l.split('\t').length:col(l);
    if(deb>1){let j=i+1;const rows=[l.split('\t')];while(j<L.length&&L[j].trim()&&(col(L[j])===deb||/^\t/.test(L[j])&&L[j].split('\t').length===deb))rows.push(L[j++].split('\t'));if(rows.length>1){out.push({k:'tb',rows:rows.map(r=>r.map(c=>c.trim()))});i=j-1;continue}}
    let m;if(m=/^(#{1,6})\s+(.*?)\s*#*$/.exec(s)){out.push({k:'h',lv:+m[1],sur:true,...riche(m[2])});continue}
    if(m=CASE.exec(s)){out.push({k:'li',ret:retrait(l),task:/[xX✓☑☒✔]/.test(m[1]||m[2]||'')?'done':'todo',...riche(s.slice(m[0].length))});continue}
    if((m=PUCE.exec(s))&&!(/[–—]/.test(m[1])&&out.at(-1)?.k==='p'&&!PUCE.test((nx(i)||'').trim()))){out.push({k:'li',ret:retrait(l)+(/[◦○▪▫]/.test(m[1])?2:0),...riche(s.slice(m[0].length))});continue}
    if(m=NUM.exec(s)){out.push({k:'li',o:true,num:+m[1],ret:retrait(l),...riche(s.slice(m[0].length))});continue}
    out.push({k:'p',ret:retrait(l),...riche(s.replace(/^>\s?/,''))})}
  // « 1. Titre » isolé n'est pas une liste ; une vraie liste a au moins deux points qui se suivent
  out.forEach((b,i)=>{if(b.o&&!(out[i-1]?.o&&out[i-1].num===b.num-1)&&!(out[i+1]?.o&&out[i+1].num===b.num+1)){b.k='p';b.t=b.num+'. '+b.t;b.f=rjoin([[b.t.length-b.f.reduce((a,r)=>a+r[0],0),'']],b.f);delete b.o}});
  // niveaux des listes d'après le retrait
  let pile=[];for(const b of out){if(b.k!=='li'){pile=[];continue}while(pile.length&&pile.at(-1)>=b.ret+1)pile.pop();if(!pile.length||b.ret>pile.at(-1)+1)pile.push(b.ret);b.lv=pile.length-1}
  // titres : lignes courtes, sans point final, suivies de quelque chose
  if(!out.some(b=>b.sur)){const titre=(b,i)=>b.k==='p'&&b.t.length<=95&&/[\p{L}]/u.test(b.t)&&!/[.;,:!…»"]$/.test(b.t)&&!/^[\d«"“(@]|^[a-zà-ÿ]/.test(b.t)&&!/ · |https?:|@/.test(b.t)&&i<out.length-1||b.k==='p'&&PRE.test(b.t)&&b.t.length<=95&&!/[.;,]$/.test(b.t)&&i<out.length-1;
    const h=out.map(titre);if(out.some(b=>b.k!=='p')||out.some(b=>b.t.length>110)){let haut=false;out.forEach((b,i)=>{if(!h[i])return;const n=out[i+1],ty=typed(b.t);b.k='h';
      // sans autre indice, une partie qui ouvre sur un tableau ou une liste dépend de celle qui a commencé par un texte
      if(ty)b.lv=ty.ln+1;else if(!i&&(h[1]||out.length>2&&out[1].t?.length<=60))b.lv=0;else if(n&&!h[i+1]&&n.k!=='p'&&haut)b.lv=2;else{b.lv=1;haut=!!n&&(n.k==='p'||h[i+1])}})}}
  return out}

// des blocs aux cases ; r.tb : tableau placé avant tout texte
function planter(l){const r=N(),pile=[{n:r,lv:-9}];let der=null,li=[];
  for(const b of l){const x=b.k==='tb'?null:N(b.t);if(x&&!plain(b.f))x.f=b.f;
    if(b.k==='tb'){((der||r).tb||=[]).push(b.rows);continue}
    if(b.k==='h'){while(pile.at(-1).lv>=b.lv)pile.pop();pile.at(-1).n.children.push(x);pile.push({n:x,lv:b.lv});li=[]}
    else if(b.k==='p'){x.co='p';pile.at(-1).n.children.push(x);li=[]}
    else{x.co=b.o?'o':'u';if(b.task)x.task=b.task;while(li.length&&li.at(-1).lv>=b.lv)li.pop();(li.at(-1)||pile.at(-1)).n.children.push(x);li.push({n:x,lv:b.lv})}
    der=x}
  return r}

// structure reconnue dans le presse-papiers, ou null : le texte reste alors traité ligne par ligne
function structure(html,texte){
  const n=(l,k)=>l.filter(b=>b.k===k).length,note=l=>n(l,'h')*2+n(l,'li')+n(l,'tb')*4;
  const tx=(texte||'').replace(/\r/g,'').trim();if(!tx.includes('\n')&&!/<(h[1-6]|li|table)\b/i.test(html||''))return null;
  let a=[];if(html)try{a=lireHTML(html)}catch(e){console.warn(e)}
  const plan=/^(\t+| {2,})\S/m.test(tx)&&!/\S\t+\S/.test(tx)&&!/^\s*(?:[•◦]|\[[ xX]\])/m.test(tx),b=plan&&!/^#{1,6} /m.test(tx)?[]:lireTexte(tx);
  // Markdown fait seulement de titres et de puces : l'ancien format de carte
  const carte=/^\s*[-*+] /m.test(tx)&&!b.some(x=>x.k==='p'||x.k==='tb');
  let l=n(a,'h')||note(a)&&note(a)>=note(b)*.6?a:carte?[]:b;
  if(note(l)<3&&!l.some(x=>x.k==='p'&&x.t.length>110))return null;
  return l.length>1||l[0]?.k==='tb'?planter(l):null}

// un long cours arrive replié sur ses grandes parties, pour que la carte reste lisible
function replier(p){let k=0;const w=(n,d)=>{if(!n.co)k++;n.children.forEach(c=>w(c,d+1))};w(p,0);if(k<=40)return;const f=n=>{if(n.children.length)n.collapsed=true;n.children.forEach(f)};p.children.forEach(f)}
// le premier titre d'un collage devient celui d'une carte encore vide
function titrer(r,p){if(r.text.trim()||r.children.length||r.note)return;const h=p.children.filter(c=>!c.co),t=h[0];if(!t||p.children[0]!==t)return;if(h.length>1&&t.children.some(c=>!c.co||c.text.length>120||c.co!=='p'))return;r.text=t.text;if(t.f)r.f=t.f;if(t.tb)r.tb=[...r.tb||[],...t.tb];p.children=[...t.children,...p.children.slice(1)]}
