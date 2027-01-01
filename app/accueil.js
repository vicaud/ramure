'use strict';
/* ---------- premier lancement ----------
   un seul chemin : mon cours, puis ma carte, puis la première question */
const lg=document.documentElement.lang==='en'?'en':'fr';
function bienvenue(pas=1){const c=$('help').firstElementChild,fin=()=>{$('help').hidden=true;if(tel)poser_()};rec=null;$('help').hidden=false;
  c.innerHTML=pas===1?`<div class="bv">${DEMO()}<h2>Ton cours devient une carte.<br>Puis elle t’interroge.</h2><p>Ajoute un chapitre. Mapi en fait une carte, te pose les questions qui comptent et te montre ce qui reste flou.</p><button class="go" data-b="cours">Ajouter mon cours</button><button class="go2" data-b="exemple">Essayer avec un exemple</button><p class="bvl"><button data-b="vide">Partir d’une carte vide</button><button data-b="code">J’ai déjà un code</button></p></div>`
    :`<div class="bv"><h2>Ajoute ton cours</h2><p>Un chapitre suffit pour commencer.</p><button class="go2 bvf" data-b="fichier">Choisir un fichier<small>PDF, Word, PowerPoint, texte</small></button><p class="ou">ou</p><textarea placeholder="Colle ton cours ici" aria-label="Texte du cours"></textarea><button class="go" data-b="carte">Faire ma carte</button><p class="bvl"><button data-b="retour">Retour</button></p></div>`;
  c.scrollTop=0;if(pas===1)c.querySelector('.go').focus({preventScroll:true,focusVisible:false});else if(!tel)c.querySelector('textarea').focus();
  c.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>({cours:()=>pref('rythme')?bienvenue(2):questions3(0),retour:()=>bienvenue(1),vide(){fin();newDoc()},exemple(){fin();exemple()},
    code(){fin();if(tel)return connexion();settings().then(()=>{typing=true;drawSet();$('codeIn')?.focus()})},
    fichier(){const i=document.createElement('input');i.type='file';if(!tel)i.accept=FORMATS.map(x=>'.'+x).join(',');i.onchange=async()=>{if(!i.files.length)return;fin();const av=doc;await importer(await lus(i.files));if(doc!==av)apresCours()};i.click()},
    async carte(){const t=c.querySelector('textarea').value.trim();if(t.length<200)return toast('Ce texte est trop court : colle au moins un paragraphe entier');fin();const av=doc;await importer([{name:(lg==='en'?'My course':'Mon cours')+'.txt',buf:new TextEncoder().encode(t).buffer}]);if(doc!==av){doc.cours=t.slice(0,4e5);touch();apresCours()}}})[b.dataset.b]())}
// la carte apparaît d'abord, entière ; la révision s'ouvre juste après
function apresCours(){if(doc.roots.flatMap(sous).length>20)for(const r of doc.roots)for(const n of r.children)n.collapsed=n.children.length>0;touch();setVue('carte');render(true);fit();const t=deployer();setTimeout(()=>{if(!rvo&&!editing)reviser()},t+500)}
function exemple(){if(plein())return;const x=EXEMPLES[lg],d=adopt(parse(x.carte),x.titre);docs.push(d);d._ex=1;const l=d.roots.flatMap(sous),par=t=>l.find(n=>n.text.startsWith(t)),p=par(x.partie);
  d.qs=x.qs.map(q=>({id:uid(),q:q.q,type:q.type,points:q.points,indices:q.indices,passage:q.passage,part:p.id,case:par(q.case).id}));delete d._ex;d.roots.forEach(replier);open(d);touch();saveNow();setVue('carte');const t=deployer();setTimeout(()=>{if(!rvo)reviser(p.id)},t+400)}

/* ---------- quand ça ne passe pas ---------- */
function souci(t,m){const c=$('help').firstElementChild,fin=()=>{$('help').hidden=true;if(tel)poser_()};rec=null;$('toast').classList.remove('show');$('help').hidden=false;c.innerHTML=`<div class="bv sc">${mapi('pluie',190)}<h2>${t}</h2><p>${esc(m)}</p><button class="go" data-b="coller">Coller le texte à la place</button><button class="go2" data-b="fin">Fermer</button></div>`;c.querySelector('[data-b=coller]').onclick=()=>bienvenue(2);c.querySelector('[data-b=fin]').onclick=fin}

/* ---------- la version gratuite ----------
   100 cartes. Celles qui existent déjà restent toujours ouvertes, modifiables et synchronisées. */
const MAX_=100,nbCartes=()=>docs.filter(d=>!d._w).length;
function plein(){if(nbCartes()<MAX_)return false;const c=$('help').firstElementChild;rec=null;$('toast').classList.remove('show');if(tel)biblio(false);$('help').hidden=false;
  c.innerHTML=`<div class="bv sc">${mapi('carte',200)}<h2>Tu as tes ${MAX_} cartes gratuites</h2><p>Elles restent toutes à toi. Pour en ajouter une, supprime une carte dont tu n’as plus besoin.</p><button class="go" data-b="voir">Voir mes cartes</button><button class="go2" data-b="fin">Fermer</button></div>`;
  const fin=()=>{$('help').hidden=true;if(tel)poser_()};c.querySelector('[data-b=voir]').onclick=()=>{fin();tel?biblio(true):side(true)};c.querySelector('[data-b=fin]').onclick=fin;return true}

/* ---------- trois questions ----------
   elles restent sur l'appareil et règlent vraiment la suite : la longueur des séances et le rythme des rappels */
const BLOQUE=[['oubli','J’oublie tout après avoir relu','C’est normal','Relire rend le texte familier, et on croit le savoir. Chercher la réponse de mémoire fait bien mieux retenir. C’est ce que Mapi te fait faire.'],['long','Mes cours sont trop longs','On ne retient pas une pile de pages','On retient une structure, puis les détails s’y accrochent. Mapi te montre d’abord les grandes parties, et tu ouvres le reste une branche à la fois.'],['flou','Je ne sais pas si j’ai compris','Seul, c’est difficile à voir','On se rend compte qu’une idée est floue au moment de l’expliquer. Mapi te demande de le faire en deux phrases, puis te dit ce qui manque.'],['tard','Je repousse toujours','Le plus dur, c’est de commencer','Alors on commence petit : une partie, trois questions, quelques minutes. Tu peux t’arrêter quand tu veux, tout est gardé.']];
const QUAND=[['jours','Dans quelques jours','Rappels dès le lendemain'],['mois','Ce mois-ci','Rappels à 1, 2, 4 et 8 jours'],['loin','Plus tard dans l’année','Rappels à 1, 3, 7 et 21 jours']],DUREE=[['3','3 minutes','3 questions'],['5','5 minutes','5 questions'],['8','8 minutes','8 questions']];
function questions3(e,rep={}){const c=$('help').firstElementChild,choix=(t,l,k)=>`<h2>${t}</h2><div class="qs">${l.map(([v,x,s])=>`<button data-q="${k}" data-v="${v}"><b>${x}</b>${k==='bloque'?'':`<small>${s}</small>`}</button>`).join('')}</div>`,a=BLOQUE.find(x=>x[0]===rep.bloque);
  const corps=[()=>choix('Qu’est-ce qui te bloque le plus ?',BLOQUE,'bloque'),()=>`<div class="dit">${mapi('carte',210)}<h2>${a[2]}</h2><p>${a[3]}</p></div><button class="go" data-q="suite">Continuer</button>`,()=>choix('C’est pour quand ?',QUAND,'quand'),()=>choix('Tu préfères des séances de…',DUREE,'duree'),
    ()=>`${mapi('bravo',170)}<h2>Ton plan est prêt</h2><ul class="plan"><li>${COCHE}<span>${rep.duree} questions par séance</span></li><li>${COCHE}<span>${QUAND.find(x=>x[0]===rep.quand)[2]}</span></li><li>${COCHE}<span>Ce qui est fragile passe toujours en premier</span></li></ul><button class="go" data-q="fin">Ajouter mon cours</button>`][e]();
  c.innerHTML=`<div class="bv pas"><i class="av"><i style="--a:${Math.max(0,e)/5};--v:${(e+1)/5}"></i></i>${corps}${e<4?'<p class="bvl"><button data-q="passer">Passer</button></p>':''}</div>`;c.scrollTop=0;
  c.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{vib();const k=b.dataset.q;if(k==='passer'||k==='fin')return bienvenue(2);if(k!=='suite'){rep[k]=b.dataset.v;b.classList.add('pris');if(k==='quand')pref('rythme',rep.quand);if(k==='duree'){rvN=+rep.duree;pref('rvn',rvN)}}setTimeout(()=>questions3(e+1,rep),k==='suite'?0:260)})}

/* ---------- y revenir ----------
   un petit nombre sur Réviser : les questions dont c'est le moment */
const aRevoir=d=>(d?.qs||[]).filter(q=>!q.off&&q.et&&(q.du||0)<=Date.now()).length;
function majNombre(){const n=aRevoir(doc),b=$('bRev');let s=b.querySelector('b');if(!n)return s?.remove();if(!s){s=document.createElement('b');b.append(s)}s.textContent=n;s.title=n>1?`${n} questions à revoir`:'1 question à revoir'}
