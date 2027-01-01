'use strict';
/* Importer un fichier en gardant sa mise en page. Tout se passe sur le PC.
   Chaque format devient du HTML simple, relu par lireHTML (coller.js) comme un collage. */

/* ---------- archives zip (docx, pptx, odt) ---------- */
async function dezip(buf){const u=new Uint8Array(buf),v=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=u.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('zip');
  const td=new TextDecoder(),m=new Map();let p=v.getUint32(e+16,true);for(let i=v.getUint16(e+10,true);i--;){if(v.getUint32(p,true)!==0x02014b50)break;const n=v.getUint16(p+28,true);m.set(td.decode(u.subarray(p+46,p+46+n)),{c:v.getUint16(p+10,true),t:v.getUint32(p+20,true),o:v.getUint32(p+42,true)});p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
  return{noms:[...m.keys()],async txt(n){const f=m.get(n);if(!f)return'';const a=f.o+30+v.getUint16(f.o+26,true)+v.getUint16(f.o+28,true),d=u.subarray(a,a+f.t);if(!f.c)return td.decode(d);return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}}}
const xml=t=>new DOMParser().parseFromString(t||'<x/>','text/xml');
const fils=(e,n)=>e?[...e.children].filter(c=>c.localName===n):[],fil=(e,n)=>fils(e,n)[0]||null,at=(e,n)=>{if(!e)return null;for(const a of e.attributes)if(a.localName===n)return a.value;return null};
const oui=e=>!!e&&!/^(0|false|none|off)$/.test(at(e,'val')??'1');
const TEINTE={yellow:'#ffe97a',green:'#b6f0b0',cyan:'#a8f0f0',magenta:'#f7b0f0',blue:'#b0c4ff',red:'#ffb3b3',darkYellow:'#e6d28a',darkGreen:'#a9d8a9',darkCyan:'#9fd6d6',darkMagenta:'#dcb0dc',darkBlue:'#b0b8e6',darkRed:'#e6b0b0'};
// un morceau de texte et sa mise en forme
const bout=(t,o)=>{if(!t)return'';let h=esc(t).replace(/\n/g,'<br>');if(o.b)h=`<b>${h}</b>`;if(o.i)h=`<i>${h}</i>`;if(o.u)h=`<u>${h}</u>`;if(o.s)h=`<s>${h}</s>`;return o.px||o.fond?`<span style="${o.px?`font-size:${o.px}px;`:''}${o.fond?`background-color:${o.fond}`:''}">${h}</span>`:h};
const rgbDe=h=>/^[0-9a-f]{6}$/i.test(h||'')?`rgb(${[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).join(', ')})`:'';

/* ---------- Word ---------- */
async function docxHTML(buf){const z=await dezip(buf),doc_=xml(await z.txt('word/document.xml')),sty=xml(await z.txt('word/styles.xml')),num=xml(await z.txt('word/numbering.xml')),rel=new Map([...xml(await z.txt('word/_rels/document.xml.rels')).documentElement.children].map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]));
  const S=new Map(),base=fil(fil(fil(sty.documentElement,'docDefaults'),'rPrDefault'),'rPr');let defaut='';
  for(const s of fils(sty.documentElement,'style')){const id=at(s,'styleId');S.set(id,s);if(at(s,'type')==='paragraph'&&at(s,'default')==='1')defaut=id}
  const chaine=id=>{const l=[];for(let s=S.get(id);s&&l.length<12&&!l.includes(s);s=S.get(at(fil(s,'basedOn'),'val')))l.push(s);return l};
  const memo=new Map(),style=id=>{if(memo.has(id))return memo.get(id);const r={h:null};for(const s of chaine(id).reverse()){const nm=(at(fil(s,'name'),'val')||'').toLowerCase(),pp=fil(s,'pPr'),rp=fil(s,'rPr'),ol=at(fil(pp,'outlineLvl'),'val'),m=/^(?:heading|titre) (\d)$/.exec(nm);if(/^(title|titre)$/.test(nm))r.h=0;else if(m)r.h=+m[1];else if(ol!=null)r.h=+ol<9?+ol+1:null;if(/^(toc|tm) ?\d/.test(nm))r.toc=true;const n=fil(pp,'numPr');if(n)r.num={id:at(fil(n,'numId'),'val')??r.num?.id,lv:+(at(fil(n,'ilvl'),'val')||(/^list \w+ (\d)$/.exec(nm)?.[1]||1)-1)};forme(rp,r)}memo.set(id,r);return r};
  function forme(rp,o){if(!rp)return o;for(const[k,n]of[['b','b'],['i','i'],['s','strike']]){const e=fil(rp,n);if(e)o[k]=oui(e)}const u=fil(rp,'u');if(u)o.u=oui(u);const z_=at(fil(rp,'sz'),'val');if(z_)o.px=z_*2/3;const hl=at(fil(rp,'highlight'),'val'),sh=at(fil(rp,'shd'),'fill');if(hl)o.fond=TEINTE[hl]?rgbDe(TEINTE[hl].slice(1)):'';else if(sh)o.fond=rgbDe(sh);if(fil(rp,'vanish'))o.cache=oui(fil(rp,'vanish'));return o}
  const abs=new Map(fils(num.documentElement,'abstractNum').map(a=>[at(a,'abstractNumId'),a])),nums=new Map(fils(num.documentElement,'num').map(n=>[at(n,'numId'),abs.get(at(fil(n,'abstractNumId'),'val'))]));
  const genre=q=>{const a=nums.get(q?.id);if(!a)return null;const l=fils(a,'lvl').find(l=>at(l,'ilvl')===String(q.lv)),f=at(fil(l,'numFmt'),'val');return f==='none'?null:f==='bullet'||!f?'ul':'ol'};
  const defPx=forme(base,{}).px||(style(defaut).px)||14.7;
  // contenu d'un paragraphe ; champ : on saute les instructions, on garde le résultat
  function texte(p,st,etat={instr:0,cadres:[]}){let o='';for(const e of p.children){const n=e.localName;
      if(n==='r'){const rp=fil(e,'rPr'),rs=at(fil(rp,'rStyle'),'val'),f=forme(rp,rs?{...st,...style(rs)}:{...st});if(f.cache)continue;let t='';const pose=()=>{o+=bout(t,{...f,px:Math.round(f.px||defPx),u:f.u&&!etat.lien});t=''};
        for(const c of e.children){const k=c.localName;if(k==='fldChar'){const y=at(c,'fldCharType');if(y==='begin')etat.instr++;else if(y==='separate'||y==='end'&&etat.instr>0)etat.instr=Math.max(0,etat.instr-1)}else if(etat.instr)continue;else if(k==='t')t+=c.textContent;else if(k==='tab')t+=' ';else if(k==='br'||k==='cr'){if(at(c,'type')!=='page')t+='\n'}else if(k==='noBreakHyphen')t+='‑';else if(k==='sym'){const s={F0FE:'☒',F0FD:'☒',F052:'☑',F0A8:'☐',F06F:'☐',F0E0:'→',F0A7:'•',F0B7:'•'}[(at(c,'char')||'').toUpperCase()];if(s)t+=s}else if(k==='AlternateContent'||k==='pict'||k==='drawing')for(const b of c.querySelectorAll('*'))if(b.localName==='txbxContent'&&!dansFallback(b,c))etat.cadres.push(b)}
        pose()}
      else if(n==='hyperlink'){const u=rel.get(at(e,'id')),x=texte(e,st,{...etat,lien:true});o+=u&&/^(https?:|mailto:)/i.test(u)?`<a href="${esc(u)}">${x}</a>`:x}
      else if(n==='sdt'){const c=[...fil(e,'sdtPr')?.children||[]].find(x=>x.localName==='checkbox');o+=c?`<input type="checkbox"${oui(fil(c,'checked'))&&fil(c,'checked')?' checked':''}>`:texte(fil(e,'sdtContent')||e,st,etat)}
      else if(n==='oMath'||n==='oMathPara')o+=bout([...e.querySelectorAll('*')].filter(x=>x.localName==='t').map(x=>x.textContent).join(''),{});
      else if(/^(ins|smartTag|fldSimple|customXml|moveTo|bdo|dir)$/.test(n))o+=texte(e,st,etat)}return o}
  const dansFallback=(b,h)=>{for(let e=b.parentElement;e&&e!==h.parentElement;e=e.parentElement)if(e.localName==='Fallback')return true;return false};
  function bloc(c){let o='';for(const e of c.children){const n=e.localName;
      if(n==='p'){const pp=fil(e,'pPr'),id=at(fil(pp,'pStyle'),'val')||defaut,s=style(id);if(s.toc)continue;const ol=at(fil(pp,'outlineLvl'),'val'),h=ol!=null?(+ol<9?+ol+1:null):s.h,np=fil(pp,'numPr'),q=np?{id:at(fil(np,'numId'),'val')??s.num?.id,lv:+(at(fil(np,'ilvl'),'val')??s.num?.lv??0)}:s.num,g=genre(q),et={instr:0,cadres:[]},x=texte(e,s,et),vide=!x.replace(/<(?!input)[^>]*>/g,'').trim();
        if(!vide)o+=h===0?`<p class="MsoTitle">${x}</p>`:h!=null?`<h${Math.min(h,6)}>${x}</h${Math.min(h,6)}>`:g?`<${g}><li aria-level="${q.lv+1}">${x}</li></${g}>`:`<p>${x}</p>`;for(const b of et.cadres)o+=bloc(b)}
      else if(n==='tbl'){const rows=fils(e,'tr').map(r=>r.children.length&&[...r.children].flatMap(c=>c.localName==='sdt'?fils(fil(c,'sdtContent'),'tc'):c.localName==='tc'?[c]:[]).map(c=>{const tp=fil(c,'tcPr'),vm=fil(tp,'vMerge');return{n:+(at(fil(tp,'gridSpan'),'val')||1),c,h:vm&&at(vm,'val')!=='restart'?'':bloc(c)}})).filter(r=>r&&r.length);
        // un cadre d'une seule case n'est pas un tableau
        o+=rows.length===1&&rows[0].length===1?rows[0][0].h:`<table>${rows.map(r=>`<tr>${r.map(c=>`<td colspan="${c.n}">${c.h}</td>`).join('')}</tr>`).join('')}</table>`}
      else if(n==='sdt')o+=[...fil(e,'sdtPr')?.children||[]].some(x=>x.localName==='docPartObj'&&/table of contents/i.test(at(fil(x,'docPartGallery'),'val')||''))?'':bloc(fil(e,'sdtContent')||e);
      else if(/^(ins|customXml|moveTo)$/.test(n))o+=bloc(e)}return o}
  const corps=fil(doc_.documentElement,'body');if(!corps)throw Error('docx');return bloc(corps)}

/* ---------- LibreOffice ---------- */
async function odtHTML(buf){const z=await dezip(buf),d=xml(await z.txt('content.xml')),s2=xml(await z.txt('styles.xml')),S=new Map(),L=new Map();for(const x of[s2,d])for(const e of x.querySelectorAll('*')){if(e.localName==='style')S.set(at(e,'name'),e);if(e.localName==='list-style')L.set(at(e,'name'),e)}
  const sty=(n,k=0)=>{const e=S.get(n);if(!e||k>9)return{};const o={...sty(at(e,'parent-style-name'),k+1)},t=fil(e,'text-properties');if(/^Title$/.test(n))o.titre=true;if(t){for(const a of t.attributes){const v=a.value;if(a.name==='fo:font-weight')o.b=/bold|[6-9]00/.test(v);if(a.name==='fo:font-style')o.i=v==='italic';if(a.name==='fo:font-size'&&/pt$/.test(v))o.px=parseFloat(v)*4/3;if(a.localName==='text-underline-style')o.u=v!=='none';if(a.localName==='text-line-through-style')o.s=v!=='none';if(a.name==='fo:background-color')o.fond=rgbDe(v.slice(1))}}return o};
  const tx=(e,st)=>[...e.childNodes].map(n=>n.nodeType===3?bout(n.data,st):n.nodeType!==1?'':n.localName==='span'?tx(n,{...st,...sty(at(n,'style-name'))}):n.localName==='a'?`<a href="${esc(at(n,'href')||'')}">${tx(n,st)}</a>`:n.localName==='s'?' ':n.localName==='tab'?' ':n.localName==='line-break'?'<br>':/^(note|annotation|frame|bookmark.*|soft-page-break)$/.test(n.localName)?'':tx(n,st)).join('');
  const bl=(e,lv=0,ln='')=>[...e.children].map(n=>{const k=n.localName,st=sty(at(n,'style-name'));if(k==='h'){const q=Math.min(6,+(at(n,'outline-level')||1));return`<h${q}>${tx(n,{})}</h${q}>`}if(k==='p'){const x=tx(n,st);return st.titre?`<p class="MsoTitle">${x}</p>`:`<p>${x}</p>`}
    if(k==='list'){const nm=at(n,'style-name')||ln,num=L.get(nm)&&[...L.get(nm).children].find(c=>at(c,'level')===String(lv+1))?.localName==='list-level-style-number',g=num?'ol':'ul';return[...n.children].map(i=>[...i.children].map(c=>c.localName==='list'?bl({children:[c]},lv+1,nm):`<${g}><li aria-level="${lv+1}">${c.localName==='h'?tx(c,{}):tx(c,sty(at(c,'style-name')))}</li></${g}>`).join('')).join('')}
    if(k==='table'){const rs=[...n.querySelectorAll('*')].filter(r=>r.localName==='table-row');return`<table>${rs.map(r=>`<tr>${[...r.children].filter(c=>/^(covered-)?table-cell$/.test(c.localName)).map(c=>`<td>${bl(c)}</td>`).join('')}</tr>`).join('')}</table>`}
    return/^(section|text-box|index-body)$/.test(k)&&k!=='index-body'?bl(n,lv,ln):''}).join('');
  const c=[...d.querySelectorAll('*')].find(e=>e.localName==='text'&&e.parentElement.localName==='body');if(!c)throw Error('odt');return bl(c)}

/* ---------- PowerPoint : une diapositive = une partie ---------- */
async function pptxHTML(buf){const z=await dezip(buf),P=xml(await z.txt('ppt/presentation.xml')),rels=async f=>new Map([...xml(await z.txt(f)).documentElement.children].map(r=>[r.getAttribute('Id'),r.getAttribute('Target')])),R=await rels('ppt/_rels/presentation.xml.rels');let o='',i=0;
  const ids=[...P.querySelectorAll('*')].filter(e=>e.localName==='sldId').map(e=>[...e.attributes].find(a=>a.name.endsWith(':id'))?.value);
  for(const id of ids){const f='ppt/'+(R.get(id)||'').replace(/^\/?(ppt\/)?/,''),d=xml(await z.txt(f)),rl=await rels(f.replace(/slides\/([^/]+)$/,'slides/_rels/$1.rels'));if(d.documentElement.getAttribute('show')==='0')continue;const q=[];
    const par=p=>[...p.children].map(r=>{if(r.localName==='br')return'<br>';if(r.localName!=='r'&&r.localName!=='fld')return'';const rp=fil(r,'rPr'),l=rl.get(at(fil(rp,'hlinkClick'),'id')),x=bout(fil(r,'t')?.textContent||'',{b:at(rp,'b')==='1',i:at(rp,'i')==='1',u:/^sng/.test(at(rp,'u')||'')&&!l,s:/Strike$/.test(at(rp,'strike')||'')});return l&&/^https?:/.test(l)?`<a href="${esc(l)}">${x}</a>`:x}).join('');
    const nu=h=>h.replace(/<[^>]*>/g,'').trim(),voir=e=>{for(const s of e.children){const k=s.localName;if(k==='grpSp')voir(s);else if(k==='sp'){const ph=[...s.querySelectorAll('*')].find(x=>x.localName==='ph'),ty=ph?at(ph,'type')||'body':null,tb=fil(s,'txBody');if(!tb||/^(sldNum|dt|ftr|hdr)$/.test(ty))continue;const ps=fils(tb,'p').map(p=>({h:par(p),pp:fil(p,'pPr')})).filter(p=>nu(p.h));if(!ps.length)continue;
          if(/^(ctrTitle|title)$/.test(ty))q.unshift({t:ps.map(p=>nu(p.h)).join(' ')});else q.push({x:ps.map(p=>{const lv=+(at(p.pp,'lvl')||0),num=fil(p.pp,'buAutoNum'),puce=!fil(p.pp,'buNone')&&(num||fil(p.pp,'buChar')||ty==='body'&&ps.length>1),g=num?'ol':'ul';return puce?`<${g}><li aria-level="${lv+1}">${p.h}</li></${g}>`:`<p>${p.h}</p>`}).join('')})}
        else if(k==='graphicFrame'){const t=[...s.querySelectorAll('*')].find(x=>x.localName==='tbl');if(t)q.push({x:`<table>${fils(t,'tr').map(r=>`<tr>${fils(r,'tc').map(c=>`<td>${fils(fil(c,'txBody'),'p').map(p=>`<p>${par(p)}</p>`).join('')}</td>`).join('')}</tr>`).join('')}</table>`})}}};
    const arbre=[...d.querySelectorAll('*')].find(e=>e.localName==='spTree');if(!arbre)continue;voir(arbre);const t=q[0]?.t;if(!q.length)continue;i++;
    o+=(t?i===1?`<p class="MsoTitle">${esc(t)}</p>`:`<h2>${esc(t)}</h2>`:'')+q.filter(b=>b.x).map(b=>b.x).join('')}
  return o}

/* ---------- PDF ---------- */
// puces et cases des polices de symboles
const GLY={0xb7:'•',0xa7:'▪',0x6f:'◦',0x6e:'▪',0xd8:'•',0xfc:'•',0xa8:'☐',0x71:'☐',0xfe:'☑',0xfd:'☒',0x52:'☑',0xe0:'→'};
const charge=f=>new Promise((r,j)=>{const s=document.createElement('script');s.src=f;s.onload=r;s.onerror=()=>j(Error(f));document.head.append(s)});
async function pdfHTML(buf){if(!window.pdfjsLib)await charge('pdfjs.js');let d;const L=window.pdfjsLib.getDocument({data:new Uint8Array(buf),disableFontFace:true,fontExtraProperties:true,verbosity:0,stopAtErrors:false});
  try{d=await L.promise}catch(e){throw Error(e.name==='PasswordException'?'This PDF is password-protected':'This PDF can’t be read')}
  try{const pages=[];let lettres=0;
    for(let i=1;i<=Math.min(d.numPages,400);i++){const p=await d.getPage(i),[c,arbre,an]=await Promise.all([p.getTextContent({includeMarkedContent:true}),p.getStructTree().catch(()=>null),p.getAnnotations().catch(()=>[])]);await p.getOperatorList().catch(()=>{});
      const F={};for(const k in c.styles){let n='';try{const f=p.commonObjs.get(k);n=(f.name||'')+(f.bold||f.black?' Bold':'')+(f.italic?' Italic':'')}catch{}F[k]={b:/bold|black|heavy|semibold|demi/i.test(n),i:/italic|oblique/i.test(n)}}
      const v=p.getViewport({scale:1}),liens=an.filter(a=>a.subtype==='Link'&&/^(https?:|mailto:)/i.test(a.url||'')).map(a=>({r:a.rect,u:a.url})),items=[],mc=new Map(),pile=[];
      for(const x of c.items){if(x.type){if(x.type==='endMarkedContent')pile.pop();else pile.push(x.id||(x.tag==='Artifact'?'-':pile.at(-1)||''));continue}
        const str=x.str.replace(/[\uf000-\uf0ff]/g,g=>GLY[g.charCodeAt(0)&255]||'•');const h=Math.hypot(x.transform[2],x.transform[3])||x.height,o={s:str,x:x.transform[4],y:x.transform[5],w:x.width,h,eol:x.hasEOL,...F[x.fontName]};const cx=o.x+o.w/2,cy=o.y+h/3;o.l=x.str.trim()&&liens.find(l=>cx>=l.r[0]&&cx<=l.r[2]&&cy>=l.r[1]&&cy<=l.r[3])?.u||'';if(Math.abs(x.transform[1])>Math.abs(x.transform[0]))continue;
        lettres+=x.str.trim().length;const id=pile.at(-1);if(id==='-')o.art=true;items.push(o);if(id&&id!=='-'){mc.has(id)?mc.get(id).push(o):mc.set(id,[o])}}
      pages.push({items,mc,arbre,W:v.width,H:v.height});p.cleanup()}
    if(lettres<20)throw Error('This PDF only contains images: there is no text to import');
    // la structure enregistrée dans le PDF, si elle couvre vraiment le texte
    let vu=0,tot=0,roles=0;for(const p of pages){const w=n=>{if(n.type==='content')vu+=(p.mc.get(n.id)||[]).reduce((a,o)=>a+o.s.trim().length,0);else{if(/^(H\d?|Title|L|Table)$/.test(n.role))roles++;(n.children||[]).forEach(w)}};if(p.arbre)w(p.arbre);tot+=p.items.reduce((a,o)=>a+(o.art?0:o.s.trim().length),0)}
    return vu>tot*.7&&roles?pdfArbre(pages):pdfPages(pages)}finally{L.destroy()}}
// des fragments à la suite, en gras, italique et liens
function suiteHTML(l,titre){let o='',av=null;const g=[];for(const x of l){let s=x.s;if(av&&s&&!/\s$/.test(av.s)&&!/^\s/.test(s)&&(av.eol||av.saut||Math.abs(av.y-x.y)>x.h*.6)){const q=g.at(-1);if(q&&/[a-zà-ÿ]-$/.test(q.s)&&/^[a-zà-ÿ]/.test(s)&&!/-[a-zà-ÿ]+-$/.test(q.s)&&!/\b(elle|lui|eux|vous|nous|moi|toi|soi|peut|c’est|celui|ceux|celle|celles|au|par|ci|là)s?-$/i.test(q.s))q.s=q.s.slice(0,-1);else if(!(q&&/-$/.test(q.s)))s=' '+s}
    if(x.s||x.eol){if(!x.s&&av){av.saut=true;continue}av=x;const q=g.at(-1);if(q&&q.b===x.b&&q.i===x.i&&q.l===x.l)q.s+=s;else if(!s.trim()&&q)q.s+=s;else g.push({s,b:x.b,i:x.i,l:x.l,px:x.h})}}
  for(const q of g){const x=bout(q.s,{b:q.b&&!titre,i:q.i,px:titre?0:Math.round(q.px*13.33)/10});o+=q.l?`<a href="${esc(q.l)}">${x}</a>`:x}return o}
function pdfArbre(pages){const out=[];// [genre, html, texte, colonnes]
  let xs=[];pages.forEach((p,np)=>{let premier=true;const cont=n=>n.type==='content'?p.mc.get(n.id)||[]:n.type?[]:/^(Lbl|Artifact)$/.test(n.role)?[]:(n.children||[]).flatMap(cont),brut=l=>l.map(x=>x.s).join('').trim();
    const pose=(k,h,t,c)=>{const q=out.at(-1);
      // un paragraphe ou un tableau coupé par le changement de page
      if(premier&&np&&q){if(k==='p'&&q[0]==='p'&&!/[.!?:;»]$/.test(q[2])&&/^[a-zà-ÿ(«]/.test(t)){q[1]+=' '+h;q[2]+=' '+t;premier=false;return}if(k==='table'&&q[0]==='table'&&q[3]===c.n){if(c.r[0]===q[4])c.l.shift();q[1]+=c.l.join('');premier=false;return}}premier=false;if(k!=='li')xs=[];out.push([k,k==='table'?c.l.join(''):h,t,c?.n,c?.r[0]])};
    const cell=n=>{const ps=[];const w=m=>{if(m.type)return;if(/^(P|H\d?|LI|Div)$/.test(m.role)&&!(m.children||[]).some(c=>/^(P|LI|L)$/.test(c.role))){const l=cont(m);if(brut(l))ps.push(suiteHTML(l))}else(m.children||[]).forEach(w)};w({role:'x',children:n.children});return ps.length?ps.map(x=>`<p>${x}</p>`).join(''):suiteHTML(cont(n))};
    const visite=(n,lv,num)=>{if(n.type){const l=p.mc.get(n.id)||[];if(brut(l))pose('p',suiteHTML(l),brut(l));return}const r=n.role,ch=n.children||[];if(/^(Artifact|TOC|TOCI|Lbl)$/.test(r))return;
      const hm=/^H(\d)?$/.exec(r);if(hm||r==='Title'){const l=cont(n);if(brut(l))pose(r==='Title'?'t':'h'+Math.min(6,+hm[1]||2),suiteHTML(l,true),brut(l));return}
      if(r==='L')return ch.forEach(c=>visite(c,lv+1,num));
      if(r==='LI'){const lbl=ch.filter(c=>c.role==='Lbl').flatMap(c=>(c.children||[]).flatMap(cont)),t=brut(lbl),sous=[],dir=[];const w=m=>{if(m.role==='L')sous.push(m);else if(m.role==='LBody'||m.role==='Div'||m.role==='NonStruct'||m.role==='P'&&(m.children||[]).some(c=>c.role==='L'))(m.children||[]).forEach(w);else if(m.role!=='Lbl')dir.push(m)};ch.forEach(w);const l=dir.flatMap(m=>{const q=cont(m);if(q.length)q.at(-1).saut=true;return q});
        const fm=(q=>{let r=null;const w=m=>{if(m.role==='Form')r=m.alt||'?';(m.children||[]).forEach(w)};q.forEach(w);return r})(ch.filter(c=>c.role!=='LBody')),glyphe=/^[☐☑☒✓✔□■]/.test(t)?t[0]:fm?/^(not|non|un|dé|pas)|\?/i.test(fm)?'☐':'☑':'',corps=brut(l),x0=l.find(o=>o.s.trim())?.x??0;if(corps){while(xs.length&&xs.at(-1)>x0+3)xs.pop();if(!xs.length||x0>xs.at(-1)+5)xs.push(x0);lv=xs.length;pose('li',`<${/\w/.test(t)&&!/^o$/.test(t)?'ol':'ul'}><li aria-level="${lv}">${glyphe?(/[☑☒✓✔■]/.test(glyphe)?'☑ ':'☐ '):''}${suiteHTML(l)}</li></${/\w/.test(t)&&!/^o$/.test(t)?'ol':'ul'}>`,corps)}return sous.forEach(s=>visite(s,lv))}
      if(r==='Table'){const tr=[],w=m=>{if(m.role==='TR')tr.push(m);else if(!m.type)(m.children||[]).forEach(w)};w(n);const l=tr.map(t=>(t.children||[]).filter(c=>/^T[HD]$/.test(c.role))).filter(x=>x.some(c=>brut(cont(c))));if(!l.length)return;return pose('table','','',{n:Math.max(...l.map(x=>x.length)),r:l.map(x=>x.map(c=>brut(cont(c))).join('|')),l:l.map(x=>`<tr>${x.map(c=>`<td>${cell(c)}</td>`).join('')}</tr>`)})}
      if(/^(P|Caption|BlockQuote|Note|Code|Formula|Span|Link|Quote|Reference|Em|Strong)$/.test(r)&&!ch.some(c=>/^(P|L|Table|H\d?)$/.test(c.role))){const l=cont(n);if(brut(l))pose('p',suiteHTML(l),brut(l));return}
      if(r==='Figure')return;ch.forEach(c=>visite(c,lv,num))};
    if(p.arbre)visite(p.arbre,0)});
  return out.map(([k,h])=>k==='li'?h:k==='t'?`<p class="MsoTitle">${h}</p>`:k==='table'?`<table>${h}</table>`:`<${k}>${h}</${k}>`).join('')}

/* PDF sans structure : on la retrouve d'après la position et la taille des mots */
function pdfPages(pages){const med=l=>{const s=[...l].sort((a,b)=>a-b);return s[s.length>>1]||0};
  // lignes, puis morceaux séparés par un grand blanc
  const lire=p=>{const it=p.items.filter(o=>o.s.trim()&&!o.art).sort((a,b)=>b.y-a.y||a.x-b.x),L=[];for(const o of it){const l=L.findLast?.(q=>Math.abs(q.y-o.y)<Math.min(q.h,o.h)*.45);if(l&&L.length-L.indexOf(l)<4){l.it.push(o);l.h=Math.max(l.h,o.h)}else L.push({y:o.y,h:o.h,it:[o]})}
    for(const l of L){l.it.sort((a,b)=>a.x-b.x);l.sg=[];for(const o of l.it){const s=l.sg.at(-1),e=s?o.x-s.x1:0;if(s&&(e<o.h*1.15||/^([•◦▪·‣●○■□☐☑☒–-]|\(?[0-9a-zA-Z]{1,3}[.)])$/.test(s.t.trim())&&s.it.length===1&&e<o.h*4)){if(e>o.h*.12&&!/\s$/.test(s.t)&&!/^\s/.test(o.s)){s.it.push({...o,s:' '+o.s});s.t+=' '+o.s}else{s.it.push(o);s.t+=o.s}s.x1=o.x+o.w}else l.sg.push({x:o.x,x1:o.x+o.w,y:l.y,h:o.h,it:[o],t:o.s})}l.sg.forEach(s=>s.h=Math.max(...s.it.map(o=>o.h)))}return L};
  const P=pages.map(p=>({...p,L:lire(p)}));
  // en-têtes, pieds de page et numéros répétés
  const cle=l=>l.sg.map(s=>s.t).join(' ').replace(/\d+/g,'#').trim(),rep=new Map();for(const p of P)for(const l of new Set(p.L.filter(l=>l.y>p.H*.9||l.y<p.H*.1).map(cle)))rep.set(l,(rep.get(l)||0)+1);
  for(const p of P)p.L=p.L.filter(l=>{if(l.y<=p.H*.9&&l.y>=p.H*.1)return true;const k=cle(l);return!(P.length>2&&rep.get(k)>=Math.max(3,P.length*.4)||/^(page )?[-– ]*#( ?(\/|sur|of) ?#)?[-– ]*$/i.test(k))});
  const poids=new Map();for(const p of P)for(const l of p.L)for(const s of l.sg){const k=Math.round(s.h*2)/2;poids.set(k,(poids.get(k)||0)+s.t.length)}const corps=[...poids].sort((a,b)=>b[1]-a[1])[0]?.[0]||11;
  const out=[];
  for(const p of P){// deux colonnes de texte : une gouttière que presque rien ne traverse
    const sg=p.L.flatMap(l=>l.sg);let cols=[p.L];for(let x=p.W*.38;x<p.W*.62&&cols.length<2;x+=4){const g=sg.filter(s=>s.x1<=x+2),d=sg.filter(s=>s.x>=x-2),tr=sg.length-g.length-d.length,lg=l=>med(l.map(s=>s.x1-s.x));if(g.length>11&&d.length>11&&tr<=Math.max(3,sg.length*.08)&&lg(g)>p.W*.26&&lg(d)>p.W*.26){const cote=f=>p.L.map(l=>({...l,sg:l.sg.filter(f)})).filter(l=>l.sg.length),yc=Math.max(...d.map(s=>s.y)),haut=s=>s.y>yc+s.h||s.x<x-2&&s.x1>x+2&&s.y>yc;cols=[cote(haut),cote(s=>!haut(s)&&s.x<x-2),cote(s=>!haut(s)&&s.x>=x-2)]}}
    for(const L of cols){if(!L.length)continue;const bord=Math.max(...L.flatMap(l=>l.sg.map(s=>s.x1))),gauche=Math.min(...L.flatMap(l=>l.sg.map(s=>s.x))),larg=bord-gauche,ec=med(L.slice(1).map((l,i)=>L[i].y-l.y).filter(v=>v>0&&v<corps*2.2))||corps*1.3;let cur=null;const fin=()=>{if(cur)out.push(cur);cur=null};
      for(let i=0;i<L.length;i++){const l=L[i];
        if(l.sg.length>1){// tableau : au moins deux lignes de cases alignées
          let j=i,n=1,X=l.sg.map(s=>s.x);for(let k=i+1;k<L.length;k++){const m=L[k],ok=m.sg.length>1?m.sg.some(s=>X.some(x=>Math.abs(x-s.x)<corps*.9)):X.some(x=>Math.abs(x-m.sg[0].x)<corps*.9);if(L[k-1].y-m.y>corps*4.2||!ok||m.sg.length===1&&Math.abs(m.sg[0].x-X[0])<corps*.9&&(m.sg[0].x1>X[1]+corps||L[k-1].y-m.y>ec*1.7))break;if(m.sg.length>1){n++;for(const s of m.sg)if(!X.some(x=>Math.abs(x-s.x)<corps*.9))X.push(s.x)}j=k}
          if(n>1){fin();X.sort((a,b)=>a-b);const R=L.slice(i,j+1),sauts=R.slice(1).map((m,k)=>R[k].y-m.y),mi=Math.min(...sauts),serre=sauts.some(v=>v<mi*1.25)&&sauts.some(v=>v>mi*1.35),rows=[];R.forEach((m,k)=>{const neuve=!k||(serre?sauts[k-1]>mi*1.35:m.sg.some(s=>Math.abs(s.x-X[0])<corps*.9));if(neuve)rows.push(X.map(()=>[]));for(const s of m.sg){let c=0;X.forEach((x,q)=>{if(s.x>=x-corps*.9)c=q});if(rows.at(-1)[c].length)rows.at(-1)[c].at(-1).saut=true;rows.at(-1)[c].push(...s.it)}});
            out.push({k:'table',np:P.indexOf(p),n:X.length,tete:rows[0].map(c=>c.map(o=>o.s).join('')).join('|'),r:rows.map(r=>`<tr>${r.map(c=>`<td>${suiteHTML(c)}</td>`).join('')}</tr>`)});i=j;continue}}
        const it=l.sg.flatMap((s,k)=>k?[{...s.it[0],s:' '+s.it[0].s},...s.it.slice(1)]:s.it),t=l.sg.map(s=>s.t).join(' ').trim(),x=l.sg[0].x,x1=l.sg.at(-1).x1,h=l.sg[0].h,gras=it.every(o=>o.b||!o.s.trim()),m=/^([•◦▪·‣●○■□☐☑☒✓]|[–-](?=\s))\s*/.exec(t)||h<corps*1.1&&!gras&&/^\(?(\d{1,2}|[a-z])[.)]\s+/.exec(t),dy=cur?cur.y-l.y:0;
        if(cur&&!m&&Math.abs(cur.hh-h)<corps*.09&&cur.gras===gras&&dy>0&&dy<=(h>corps*1.1?h*1.5:ec*1.12)&&(cur.k==='li'?x>=cur.x+2||cur.x1>bord-larg*.2&&x>=cur.x-2:cur.k==='h'||h>corps*1.1||cur.x1>bord-larg*.22)){cur.it.at(-1).saut=true;cur.it.push(...it);cur.y=l.y;cur.x1=x1;continue}
        fin();cur={k:m?'li':'p',it,x,x1,y:l.y,hh:h,gras,num:!!m&&/\w/.test(m[1]),sg:m?m[1]:'',mk:m?m[0]:''}}
      fin()}}
  // paragraphes et tableaux coupés entre deux pages ou deux colonnes
  for(let i=1;i<out.length;i++){const a=out[i-1],b=out[i];if(a.k==='p'&&b.k==='p'&&Math.abs(a.hh-b.hh)<corps*.09&&a.gras===b.gras&&!/[.!?:;»]\s*$/.test(a.it.at(-1).s)&&/^\s*[a-zà-ÿ(«]/.test(b.it[0].s)){a.it.at(-1).saut=true;a.it.push(...b.it);out.splice(i--,1)}else if(a.k==='table'&&b.k==='table'&&b.np===a.np+1&&a.n===b.n){if(a.tete===b.tete)b.r.shift();a.r.push(...b.r);a.np=b.np;out.splice(i--,1)}}
  // niveaux des puces d'après leur retrait
  let xs=[];return out.map((b,i)=>{if(b.k==='table')return`<table>${b.r.join('')}</table>`;if(b.k==='p'){xs=[];return'<p>'+suiteHTML(b.it)+'</p>'}
    while(xs.length&&xs.at(-1)>b.x+3)xs.pop();if(!xs.length||b.x>xs.at(-1)+3)xs.push(b.x);let reste=b.mk.length;const it=b.it.map(o=>({...o}));for(const o of it){if(!reste)break;const n=Math.min(reste,o.s.length);o.s=o.s.slice(n);reste-=n}const g=b.num?'ol':'ul',c=/[□☐]/.test(b.sg)?'☐ ':/[☑☒✓]/.test(b.sg)?'☑ ':'';return`<${g}><li aria-level="${xs.length}">${c}${suiteHTML(it.filter(o=>o.s))}</li></${g}>`}).join('')}

/* ---------- tableur en texte ---------- */
function csv(t){const s=[';','\t',','].map(c=>[c,t.split('\n')[0].split(c).length]).sort((a,b)=>b[1]-a[1])[0][0],r=[[]];let c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'&&t[i+1]==='"'){c+='"';i++}else if(x==='"')q=false;else c+=x}else if(x==='"'&&!c)q=true;else if(x===s){r.at(-1).push(c.trim());c=''}else if(x==='\n'){r.at(-1).push(c.trim());c='';r.push([])}else if(x!=='\r')c+=x}r.at(-1).push(c.trim());const l=r.filter(x=>x.some(Boolean)),n=Math.max(0,...l.map(x=>x.length));return l.length?[{k:'tb',rows:l.map(x=>[...x,...Array(n-x.length).fill('')])}]:[]}

/* ---------- un fichier devient une carte ---------- */
const FORMATS=['docx','docm','pdf','pptx','odt','html','htm','csv','md','txt','opml','ramure','epub','xlsx','rtf','doc','ppt','srt','vtt','jpg','jpeg','png','webp','mp3','m4a','wav','ogg','mp4','mov','webm'];
const enTexte=b=>{const u=new Uint8Array(b);if(u[0]===0xff&&u[1]===0xfe)return new TextDecoder('utf-16le').decode(u);const t=new TextDecoder().decode(u);return t.includes('\ufffd')?new TextDecoder('windows-1252').decode(u):t};
/* ---------- livres EPUB, classeurs Excel, RTF ---------- */
async function epubHTML(buf){const z=await dezip(buf),o=/full-path="([^"]+)"/.exec(await z.txt('META-INF/container.xml'))?.[1];if(!o)throw Error('epub');const d=xml(await z.txt(o)),base=o.includes('/')?o.slice(0,o.lastIndexOf('/')+1):'',tous=[...d.querySelectorAll('*')],it=new Map(tous.filter(e=>e.localName==='item').map(e=>[e.getAttribute('id'),e.getAttribute('href')]));
  const titre=tous.find(e=>e.localName==='title')?.textContent;let h=titre?`<p class="MsoTitle">${esc(titre)}</p>`:'',n=0;for(const r of tous.filter(e=>e.localName==='itemref')){const f=it.get(r.getAttribute('idref'));if(!f||n>3e6)continue;const t=await z.txt(base+decodeURIComponent(f.split('#')[0])),b=new DOMParser().parseFromString(t,'text/html').body;b?.querySelectorAll('script,style,img,svg,nav').forEach(e=>e.remove());if(b&&b.textContent.trim().length>2){h+=b.innerHTML;n+=t.length}}return h}
async function xlsxHTML(buf){const z=await dezip(buf),si=[...xml(await z.txt('xl/sharedStrings.xml')).documentElement.children].map(s=>[...s.querySelectorAll('*')].filter(e=>e.localName==='t'&&e.parentElement.localName!=='rPh').map(e=>e.textContent).join('')),rel=new Map([...xml(await z.txt('xl/_rels/workbook.xml.rels')).documentElement.children].map(r=>[r.getAttribute('Id'),r.getAttribute('Target').replace(/^\/?(xl\/)?/,'')]));let h='';
  for(const s of [...xml(await z.txt('xl/workbook.xml')).querySelectorAll('*')].filter(e=>e.localName==='sheet')){const d=xml(await z.txt('xl/'+rel.get(at(s,'id')))),L=[];for(const r of [...d.querySelectorAll('*')].filter(e=>e.localName==='row').slice(0,400)){const l=[];for(const c of r.children){let i=0;for(const x of (c.getAttribute('r')||'').replace(/\d/g,''))i=i*26+x.charCodeAt(0)-64;i=i?i-1:l.length;const t=c.getAttribute('t'),v=fil(c,'v')?.textContent??'';while(l.length<i&&l.length<40)l.push('');l.push(t==='s'?si[+v]||'':t==='inlineStr'?c.textContent:t==='b'?v==='1'?'✓':'':v)}if(l.some(x=>x.trim()))L.push(l)}
    if(!L.length)continue;const m=Math.min(20,Math.max(...L.map(l=>l.length)));h+=`<h2>${esc(s.getAttribute('name')||'')}</h2><table>${L.map(l=>`<tr>${Array.from({length:m},(_,i)=>`<td>${esc(l[i]||'')}</td>`).join('')}</tr>`).join('')}</table>`}return h}
function rtfHTML(t){t=t.replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|pict|\*)(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}/g,'').replace(/\\'([0-9a-f]{2})/gi,(m,x)=>new TextDecoder('windows-1252').decode(new Uint8Array([parseInt(x,16)]))).replace(/\\u(-?\d+) ?\??/g,(m,n)=>String.fromCharCode((+n+65536)%65536)).replace(/\\(par|line|row)\b ?/g,'\n').replace(/\\(tab|cell)\b ?/g,' ').replace(/\\[a-z]+-?\d* ?/gi,'').replace(/\\([{}\\])/g,'$1').replace(/[{}]/g,'');return t.split(/\n+/).map(x=>x.trim()).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('')}
async function lireFichier(nom,buf){const ext=(/\.(\w+)$/.exec(nom)||[])[1]?.toLowerCase(),nu=nom.replace(/\.\w+$/,'');let bl;
  if(ext==='docx'||ext==='docm')bl=lireHTML(await docxHTML(buf));else if(ext==='pdf')bl=lireHTML(await pdfHTML(buf));else if(ext==='pptx')bl=lireHTML(await pptxHTML(buf));else if(ext==='odt')bl=lireHTML(await odtHTML(buf));else if(ext==='html'||ext==='htm')bl=lireHTML(enTexte(buf));else if(ext==='csv')bl=csv(enTexte(buf));else if(ext==='epub')bl=lireHTML(await epubHTML(buf));else if(ext==='xlsx')bl=lireHTML(await xlsxHTML(buf));else if(ext==='rtf')bl=lireHTML(rtfHTML(enTexte(buf)));
  else if(ext==='doc'||ext==='ppt')throw Error('Old format: save it as .docx or PDF first');else return null;
  if(!bl.length)throw Error('This file contains no text');const p=planter(bl),r=N();titrer(r,p);replier(p);r.text=r.text||nu;r.children=p.children;if(p.tb)r.tb=[...r.tb||[],...p.tb];return adopt([r],nu)}
