'use strict';
/* ---------- premier lancement ----------
   un seul chemin : mon cours, puis ma carte, puis la première question */
const lg=document.documentElement.lang==='en'?'en':'fr';
function bienvenue(pas=1){const c=$('help').firstElementChild,fin=()=>{$('help').hidden=true;if(tel)poser_()};rec=null;$('help').hidden=false;
  c.innerHTML=pas===1?`<div class="bv">${DEMO()}<h2>Your course becomes a map.<br>Then it quizzes you.</h2><p>Add a chapter. Mapi turns it into a map, asks the questions that matter and shows you what’s still unclear.</p><button class="go" data-b="cours">Add my course</button><button class="go2" data-b="exemple">Try an example</button><p class="bvl"><button data-b="vide">Start with an empty map</button><button data-b="code">I already have a code</button></p></div>`
    :`<div class="bv"><h2>Add your course</h2><p>One chapter is enough to start.</p><button class="go2 bvf" data-b="fichier">Choose a file<small>PDF, Word, PowerPoint, text</small></button><p class="ou">or</p><textarea placeholder="Paste your course here" aria-label="Course text"></textarea><button class="go" data-b="carte">Make my map</button><p class="bvl"><button data-b="retour">Back</button></p></div>`;
  c.scrollTop=0;if(pas===1)c.querySelector('.go').focus({preventScroll:true,focusVisible:false});else if(!tel)c.querySelector('textarea').focus();
  c.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>({cours:()=>pref('rythme')?bienvenue(2):questions3(0),retour:()=>bienvenue(1),vide(){fin();newDoc()},exemple(){fin();exemple()},
    code(){fin();if(tel)return connexion();settings().then(()=>{typing=true;drawSet();$('codeIn')?.focus()})},
    fichier(){const i=document.createElement('input');i.type='file';if(!tel)i.accept=FORMATS.map(x=>'.'+x).join(',');i.onchange=async()=>{if(!i.files.length)return;fin();const av=doc;await importer(await lus(i.files));if(doc!==av)apresCours()};i.click()},
    async carte(){const t=c.querySelector('textarea').value.trim();if(t.length<200)return toast('This text is too short: paste at least a full paragraph');fin();const av=doc;await importer([{name:(lg==='en'?'My course':'Mon cours')+'.txt',buf:new TextEncoder().encode(t).buffer}]);if(doc!==av){doc.cours=t.slice(0,4e5);touch();apresCours()}}})[b.dataset.b]())}
// la carte apparaît d'abord, entière ; la révision s'ouvre juste après
function apresCours(){if(doc.roots.flatMap(sous).length>20)for(const r of doc.roots)for(const n of r.children)n.collapsed=n.children.length>0;touch();setVue('carte');render(true);fit();const t=deployer();setTimeout(()=>{if(!rvo&&!editing)reviser()},t+500)}
function exemple(){if(plein())return;const x=EXEMPLES[lg],d=adopt(parse(x.carte),x.titre);docs.push(d);d._ex=1;const l=d.roots.flatMap(sous),par=t=>l.find(n=>n.text.startsWith(t)),p=par(x.partie);
  d.qs=x.qs.map(q=>({id:uid(),q:q.q,type:q.type,points:q.points,indices:q.indices,passage:q.passage,part:p.id,case:par(q.case).id}));delete d._ex;d.roots.forEach(replier);open(d);touch();saveNow();setVue('carte');const t=deployer();setTimeout(()=>{if(!rvo)reviser(p.id)},t+400)}

/* ---------- quand ça ne passe pas ---------- */
function souci(t,m){const c=$('help').firstElementChild,fin=()=>{$('help').hidden=true;if(tel)poser_()};rec=null;$('toast').classList.remove('show');$('help').hidden=false;c.innerHTML=`<div class="bv sc">${mapi('pluie',190)}<h2>${t}</h2><p>${esc(m)}</p><button class="go" data-b="coller">Paste the text instead</button><button class="go2" data-b="fin">Close</button></div>`;c.querySelector('[data-b=coller]').onclick=()=>bienvenue(2);c.querySelector('[data-b=fin]').onclick=fin}

/* ---------- la version gratuite ----------
   100 cartes. Celles qui existent déjà restent toujours ouvertes, modifiables et synchronisées. */
const MAX_=100,nbCartes=()=>docs.filter(d=>!d._w).length;
function plein(){if(nbCartes()<MAX_)return false;const c=$('help').firstElementChild;rec=null;$('toast').classList.remove('show');if(tel)biblio(false);$('help').hidden=false;
  c.innerHTML=`<div class="bv sc">${mapi('carte',200)}<h2>You have your ${MAX_} free maps</h2><p>They all stay yours. To create a new one, delete one you no longer need.</p><button class="go" data-b="voir">See my maps</button><button class="go2" data-b="fin">Close</button></div>`;
  const fin=()=>{$('help').hidden=true;if(tel)poser_()};c.querySelector('[data-b=voir]').onclick=()=>{fin();tel?biblio(true):side(true)};c.querySelector('[data-b=fin]').onclick=fin;return true}

/* ---------- trois questions ----------
   elles restent sur l'appareil et règlent vraiment la suite : la longueur des séances et le rythme des rappels */
const BLOQUE=[['oubli','I forget everything after rereading','That’s normal','Rereading makes the text familiar, so you think you know it. Finding the answer from memory makes it stick far better. That’s what Mapi has you do.'],['long','My courses are too long','Nobody remembers a pile of pages','You remember a structure, and the details hang on to it. Mapi shows you the main sections first, and you open the rest one branch at a time.'],['flou','I can’t tell if I’ve understood','It’s hard to see on your own','You notice an idea is fuzzy when you try to explain it. Mapi asks you to do that in two sentences, then tells you what’s missing.'],['tard','I keep putting it off','Starting is the hardest part','So we start small: one section, three questions, a few minutes. You can stop whenever you like, everything is kept.']];
const QUAND=[['jours','In a few days','Reminders from the next day'],['mois','This month','Reminders after 1, 2, 4 and 8 days'],['loin','Later this year','Reminders after 1, 3, 7 and 21 days']],DUREE=[['3','3 minutes','3 questions'],['5','5 minutes','5 questions'],['8','8 minutes','8 questions']];
function questions3(e,rep={}){const c=$('help').firstElementChild,choix=(t,l,k)=>`<h2>${t}</h2><div class="qs">${l.map(([v,x,s])=>`<button data-q="${k}" data-v="${v}"><b>${x}</b>${k==='bloque'?'':`<small>${s}</small>`}</button>`).join('')}</div>`,a=BLOQUE.find(x=>x[0]===rep.bloque);
  const corps=[()=>choix('What gets in your way most?',BLOQUE,'bloque'),()=>`<div class="dit">${mapi('carte',210)}<h2>${a[2]}</h2><p>${a[3]}</p></div><button class="go" data-q="suite">Continue</button>`,()=>choix('When is it for?',QUAND,'quand'),()=>choix('How long should a session be?',DUREE,'duree'),
    ()=>`${mapi('bravo',170)}<h2>Your plan is ready</h2><ul class="plan"><li>${COCHE}<span>${rep.duree} questions per session</span></li><li>${COCHE}<span>${QUAND.find(x=>x[0]===rep.quand)[2]}</span></li><li>${COCHE}<span>Weak spots always come first</span></li></ul><button class="go" data-q="fin">Add my course</button>`][e]();
  c.innerHTML=`<div class="bv pas"><i class="av"><i style="--a:${Math.max(0,e)/5};--v:${(e+1)/5}"></i></i>${corps}${e<4?'<p class="bvl"><button data-q="passer">Skip</button></p>':''}</div>`;c.scrollTop=0;
  c.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{vib();const k=b.dataset.q;if(k==='passer'||k==='fin')return bienvenue(2);if(k!=='suite'){rep[k]=b.dataset.v;b.classList.add('pris');if(k==='quand')pref('rythme',rep.quand);if(k==='duree'){rvN=+rep.duree;pref('rvn',rvN)}}setTimeout(()=>questions3(e+1,rep),k==='suite'?0:260)})}

/* ---------- y revenir ----------
   un petit nombre sur Réviser : les questions dont c'est le moment */
const aRevoir=d=>(d?.qs||[]).filter(q=>!q.off&&q.et&&(q.du||0)<=Date.now()).length;
function majNombre(){const n=aRevoir(doc),b=$('bRev');let s=b.querySelector('b');if(!n)return s?.remove();if(!s){s=document.createElement('b');b.append(s)}s.textContent=n;s.title=n>1?`${n} questions to review`:'1 question to review'}
