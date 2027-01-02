// le texte va en description sans se perdre, l'ordre ne bouge pas, et les réponses de l'IA sont bien comprises
import fs from 'fs';import A from 'assert';
const s=fs.readFileSync('app/creer.js','utf8'),d=fs.readFileSync('app/doc.js','utf8'),part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b)),ligne=n=>d.match(new RegExp(`^const ${n}=.*$`,'m'))[0],f=n=>s.match(new RegExp(`^(const|function) ${n}\\b.*$`,'m'))[0];
const{lirePlan,lireLignes,epurer,modifier,appliquer,sous,N}=new Function(`const doc={roots:[]},undo=[],GRIS='#888',snap=()=>JSON.stringify(doc.roots),push=()=>undo.push(1),danse=f=>f(),done=()=>{},nextColor=()=>'#000',nextSide=()=>'R',lab=n=>n.text.replace(/\\s+/g,' ').trim()||'Sans titre',sous=n=>[n,...n.children.flatMap(sous)],ens=n=>n.children.filter(c=>!c._corps),aDesc=n=>!!n.note||n.children.some(c=>c._corps),unites=n=>[],enTout=()=>false;
const racines=t=>new Set(t.toLowerCase().split(/\\W+/).filter(w=>w.length>3)),insert=(n,p)=>{p.children.push(n);n._p=p},detach=n=>{const k=n._p.children;k.splice(k.indexOf(n),1)};
const N=(text,children=[],x={})=>{const n={text,children,...x};Object.defineProperty(n,'_p',{writable:true});for(const c of children)c._p=n;return n};
${['okRuns','rjoin','plain'].map(ligne).join('\n')}\n${['nbMots','versNote','memes'].map(f).join('\n')}\n${part('const NOMVUE',"function executer")}\n${part('function modifier','// un fichier déposé')}
return{lirePlan,lireLignes,epurer,modifier,appliquer,sous,N}`)();
const long='Ce que l’on ne remarque pas n’est presque jamais retenu, même si on l’a eu sous les yeux pendant des heures.',G=[[3,'b'],[long.length-3,'']];
const carte=()=>N('La mémoire',[N('Encoder',[N(long,[],{f:G}),N('Attention',[N('Exemple : un cours suivi avec son téléphone',[N('Encore un détail')]),N('Tableau',[],{tb:[['a']]})],{note:'déjà là'})]),N('Consolider',[N('Un paragraphe du document.',[],{co:'p',_corps:true})])]),L=r=>sous(r).filter(n=>!n._corps);
const tout=r=>sous(r).map(n=>n.text+'\n'+(n.note||'')).join('\n'),rien=(r,av)=>{for(const t of av)A(tout(r).includes(t),t)},textes=r=>sous(r).map(n=>n.text);
// 1 La mémoire, 2 Encoder, 3 long, 4 Attention, 5 Exemple, 6 Encore un détail, 7 Tableau, 8 Consolider
{const r=carte(),av=textes(r);epurer(r,L(r),'0 [1] La mémoire\n1 [2]\n2 [3] Le rôle de l’attention\n2 [4] Autre titre\n1 [8]','');rien(r,av);const[e,c]=r.children,[x,y]=e.children;
  A.equal(x.text,'Le rôle de l’attention');A.equal(x.note,long);A.deepEqual(x.nf,G);A(!x.f);A.equal(y.text,'Attention');A.equal(y.note,'déjà là\nExemple : un cours suivi avec son téléphone\n• Encore un détail');A.deepEqual(y.children.map(n=>n.text),['Tableau']);A.equal(c.children[0].text,'Un paragraphe du document.')}
// une réponse coupée en route ne fait perdre ni partie ni texte
{const r=carte(),av=textes(r);epurer(r,L(r),'0 [1]\n1 [2]','');rien(r,av);A.equal(r.children.length,2)}
{const r=carte();A.equal(epurer(r,L(r),'Désolé, je ne peux pas.',''),null)}
// les ordres, même avec du gras ou un tiret devant
{const p=lirePlan('**DIRE : ok**\n- TEXTE : 1\nVUE : frise\nMODIFIER :\n[2] Coder {couleur rouge} {à faire}\n> une explication\n[99] Case inventée\n[+ sous 8] Dormir\n[7] {supprimer}\n[3] Ce que l’on ne remarque pas...');A.equal(p.dire,'ok');A.equal(p.ordres.TEXTE,'1');A.equal(p.ordres.VUE,'frise');A(!p.ranger);
  const r=carte(),b=modifier(r,lireLignes(p.mod,L(r)),'');const e=r.children[0];A.equal(e.text,'Coder');A.equal(e.task,'todo');A.equal(e.color,'#BE2F3B');A.equal(e.note,'une explication');A(r.children.some(n=>n.text==='Case inventée'));A.equal(r.children[1].children.at(-1).text,'Dormir');A(!textes(r).includes('Tableau'));A.equal(e.children[0].text,long);A.deepEqual(b,{neu:2,mod:1,ret:1})}
// un nouvel ordre : une case oubliée revient, le paragraphe suit sa case
{const r=carte(),av=textes(r);appliquer(r,L(r),lireLignes(['0 [1]','1 [8]','2 [4]','1 [2]','2 [3]'],L(r)),'libre','range mieux');rien(r,av);A.deepEqual(r.children.map(n=>n.text),['Consolider','Encoder']);A(r.children[0].children.some(n=>n.text==='Attention')&&r.children[0].children.some(n=>n._corps))}
console.log('notes ok');
