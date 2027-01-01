'use strict';
/* ---------- premier lancement ----------
   un seul chemin : mon cours, puis ma carte, puis la première question */
const lg=document.documentElement.lang==='en'?'en':'fr';
function bienvenue(pas=1){const c=$('help').firstElementChild,fin=()=>{$('help').hidden=true;if(tel)poser_()};rec=null;$('help').hidden=false;
  c.innerHTML=pas===1?`<div class="bv"><h2>Ton cours devient une carte.<br>Puis elle t’interroge.</h2><p>Ajoute un chapitre. Ramure en fait une carte, te pose les questions qui comptent et te montre ce qui reste flou.</p><button class="go" data-b="cours">Ajouter mon cours</button><button class="go2" data-b="exemple">Essayer avec un exemple</button><p class="bvl"><button data-b="vide">Partir d’une carte vide</button><button data-b="code">J’ai déjà un code</button></p></div>`
    :`<div class="bv"><h2>Ajoute ton cours</h2><p>Un chapitre suffit pour commencer.</p><button class="go2 bvf" data-b="fichier">Choisir un fichier<small>PDF, Word, PowerPoint, texte</small></button><p class="ou">ou</p><textarea placeholder="Colle ton cours ici" aria-label="Texte du cours"></textarea><button class="go" data-b="carte">Faire ma carte</button><p class="bvl"><button data-b="retour">Retour</button></p></div>`;
  c.scrollTop=0;if(pas===1)c.querySelector('.go').focus({preventScroll:true,focusVisible:false});else if(!tel)c.querySelector('textarea').focus();
  c.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>({cours:()=>bienvenue(2),retour:()=>bienvenue(1),vide(){fin();newDoc()},exemple(){fin();exemple()},
    code(){fin();if(tel)return connexion();settings().then(()=>{typing=true;drawSet();$('codeIn')?.focus()})},
    fichier(){const i=document.createElement('input');i.type='file';if(!tel)i.accept=FORMATS.map(x=>'.'+x).join(',');i.onchange=async()=>{if(!i.files.length)return;fin();const av=doc;await importer(await lus(i.files));if(doc!==av)apresCours()};i.click()},
    async carte(){const t=c.querySelector('textarea').value.trim();if(t.length<200)return toast('Ce texte est trop court : colle au moins un paragraphe entier');fin();const av=doc;await importer([{name:(lg==='en'?'My course':'Mon cours')+'.txt',buf:new TextEncoder().encode(t).buffer}]);if(doc!==av){doc.cours=t.slice(0,4e5);touch();apresCours()}}})[b.dataset.b]())}
// la carte apparaît d'abord, entière ; la révision s'ouvre juste après
function apresCours(){if(doc.roots.flatMap(sous).length>20)for(const r of doc.roots)for(const n of r.children)n.collapsed=n.children.length>0;touch();setVue('carte');render();fit();setTimeout(()=>{if(!rvo&&!editing)reviser()},1500)}
function exemple(){const x=EXEMPLES[lg],d=adopt(parse(x.carte),x.titre);docs.push(d);d._ex=1;const l=d.roots.flatMap(sous),par=t=>l.find(n=>n.text.startsWith(t)),p=par(x.partie);
  d.qs=x.qs.map(q=>({id:uid(),q:q.q,type:q.type,points:q.points,indices:q.indices,passage:q.passage,part:p.id,case:par(q.case).id}));delete d._ex;d.roots.forEach(replier);open(d);touch();saveNow();setVue('carte');setTimeout(()=>{if(!rvo)reviser(p.id)},900)}

/* ---------- y revenir ----------
   un petit nombre sur Réviser : les questions dont c'est le moment */
const aRevoir=d=>(d?.qs||[]).filter(q=>!q.off&&q.et&&(q.du||0)<=Date.now()).length;
function majNombre(){const n=aRevoir(doc),b=$('bRev');let s=b.querySelector('b');if(!n)return s?.remove();if(!s){s=document.createElement('b');b.append(s)}s.textContent=n;s.title=n>1?`${n} questions à revoir`:'1 question à revoir'}
