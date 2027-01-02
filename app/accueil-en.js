'use strict';
/* ---------- premier lancement ----------
   un seul chemin : mon cours, puis ma carte, puis la première question */
const lg=document.documentElement.lang==='en'?'en':'fr';
let colle_='';function bienvenue(pas=1){if(pas===2)return creer(true);const c=$('help').firstElementChild,fin=()=>{$('help').hidden=true;if(tel)poser_()};rec=null;$('help').hidden=false;
  c.innerHTML=`<div class="bv">${DEMO()}<h2>Your notes become<br>a mind map.</h2><p>Write, or add a document, a photo or a recording. Nuaji sorts it all into a clear map, and quizzes you when you want to study.</p><button class="go" data-b="cours">Start</button></div><button class="deja" data-b="code">I already have a code</button>`;
  c.scrollTop=0;c.querySelector('.go').focus({preventScroll:true,focusVisible:false});
  c.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>({cours:()=>pref('demarre')?bienvenue(2):demarrage(),
    code(){fin();if(tel)return connexion();settings().then(()=>{typing=true;drawSet();$('codeIn')?.focus()})}})[b.dataset.b]())}
// la carte apparaît d'abord, entière ; la révision s'ouvre juste après
function apresCours(){if(doc.roots.flatMap(sous).length>20)for(const r of doc.roots)for(const n of r.children)n.collapsed=n.children.length>0;touch();setVue('carte');render(true);fit();const t=deployer();setTimeout(()=>{if(!rvo&&!editing)reviser()},t+500)}
function exemple(){const x=EXEMPLES[lg],d=adopt(parse(x.carte),x.titre);docs.push(d);d.exm=1+count(d.roots[0]);d._ex=1;const l=d.roots.flatMap(sous),par=t=>l.find(n=>n.text.startsWith(t)),p=par(x.partie);
  d.qs=x.qs.map(q=>({id:uid(),q:q.q,type:q.type,points:q.points,indices:q.indices,passage:q.passage,part:p.id,case:par(q.case).id}));delete d._ex;d.roots.forEach(replier);open(d);touch();saveNow();setVue('carte');const t=deployer();if(etudie())setTimeout(()=>{if(!rvo)reviser(p.id)},t+400)}

/* ---------- quand ça ne passe pas ---------- */
function souci(t,m){const c=$('help').firstElementChild,fin=()=>{$('help').hidden=true;if(tel)poser_()};rec=null;$('toast').classList.remove('show');$('help').hidden=false;c.innerHTML=`<div class="bv sc">${mapi('pluie',190)}<h2>${t}</h2><p>${esc(m)}</p><button class="go" data-b="coller">Paste the text instead</button><button class="go2" data-b="fin">Close</button></div>`;c.querySelector('[data-b=coller]').onclick=()=>bienvenue(2);c.querySelector('[data-b=fin]').onclick=fin}

/* ---------- la formule ----------
   100 cases gratuites en tout, puis un essai de 7 jours sans carte bancaire. L'exemple et la carte d'accueil ne comptent pas.
   Ceux qui avaient déjà des cartes avant la version 3.2 gardent tout.
   OUVERT passera à true quand on pourra s'abonner : d'ici là, un essai terminé ne bloque personne. */
const MAX_=100,JOURS=7,OUVERT=false,AVANT=Date.UTC(2027,0,1,23,30),JOUR=864e5;
const nbDe=d=>Math.max(0,d.roots.reduce((t,r)=>t+1+count(r),0)-(d.exm||0)),total=()=>docs.reduce((t,d)=>d._w?t:t+nbDe(d),0);
const ancien=()=>!!pref('ancien')||docs.some(d=>!d._w&&!d.exm&&d.created<AVANT)&&(pref('ancien','1'),true),reste=()=>{const t=+pref('essai');return t?Math.max(0,Math.ceil((t+JOURS*JOUR-Date.now())/JOUR)):0};
const libre=()=>ancien()||!!pref('abonne')||!!pref('essai')&&(!OUVERT||reste()>0);
const permis=(n=1)=>libre()||total()+n<=MAX_||(mur({n}),false);
const laisser=n=>libre()||total()+n<=MAX_?Promise.resolve(true):new Promise(f=>mur({n,suite:()=>f(true),refus:()=>f(false)}));
function mur({n=0,suite,refus}={}){const c=$('help').firstElementChild,fin=f=>{$('help').hidden=true;if(tel)poser_();f?.()};if(editing)commit();if(tel){biblio(false);deplie(false)}rec=null;$('toast').classList.remove('show');$('help').hidden=false;
  const t=!n?['How your trial works','No payment today, no bank card']:n>1?[`This map has ${n} boxes`,`The free version holds ${MAX_} in total. Try it without limits for 7 days.`]:[`You’ve used your ${MAX_} free boxes`,'They stay yours. Carry on without limits for 7 days.'],e=(i,h,p)=>`<li><i>${i}</i><b>${h}</b><span>${p}</span></li>`;
  c.innerHTML=`<div class="bv mur"><button class="mx" data-b="non" aria-label="Close">×</button>${mapi('carte',150)}<h2>${t[0]}</h2><p>${t[1]}</p><ol>${e(1,'Today','Unlimited boxes, on all your maps.')}${e(5,'In 5 days','Nuaji lets you know the trial is ending soon.')}${e(7,'In 7 days',`You choose: subscribe, or go back to ${MAX_} boxes. Nothing is charged automatically.`)}</ol><button class="go" data-b="oui">Start my 7 free days</button><p class="prix">Then €29.99 a year (€2.50 a month),<br>or €4.99 month to month</p></div>`;c.scrollTop=0;
  c.querySelector('[data-b=non]').onclick=()=>fin(refus);c.querySelector('[data-b=oui]').onclick=()=>{pref('essai',String(Date.now()));vib('reussi');fin(suite);toast('Your 7-day trial has started')}}
// deux jours avant la fin, une seule fois
function rappelEssai(){if(!pref('essai')||pref('rappel')||pref('abonne')||reste()>2||!$('help').hidden)return;pref('rappel','1');const c=$('help').firstElementChild,r=reste();rec=null;$('help').hidden=false;
  c.innerHTML=`<div class="bv sc">${mapi('carte',190)}<h2>${r>1?`Your trial ends in ${r} days`:r?'Your trial ends tomorrow':'Your trial is over'}</h2><p>${OUVERT?`Then you choose: subscribe, or go back to ${MAX_} boxes.`:'Subscriptions aren’t open yet. You keep full access in the meantime.'}</p><button class="go" data-b="fin">OK</button></div>`;c.querySelector('[data-b=fin]').onclick=()=>{$('help').hidden=true;if(tel)poser_()}}
const formule=()=>`<h3>Plan</h3>`+(pref('essai')&&!ancien()?`<p>${reste()?`Free trial, ${reste()} ${reste()>1?'days':'day'} left. No bank card on file.`:'Trial over. You keep full access until subscriptions open.'}</p>`:ancien()?'<p>Full access, offered to early users.</p>':`<p>Free: ${Math.min(total(),MAX_)} boxes out of ${MAX_}</p><div class="jauge"><i style="width:${Math.min(100,total()/MAX_*100)}%"></i></div><div class="seg"><button data-k="mur" data-v="1">Try without limits for 7 days</button></div>`);

/* ---------- le démarrage ----------
   des questions qui servent : elles choisissent l'exemple, la longueur des séances et le rythme des rappels.
   Rien n'est envoyé, tout reste sur l'appareil. */
const USAGES=[['etudes','My studies','University, college, exams'],['lycee','High school','Classes, finals, presentations'],['travail','Work','Meetings, projects, ideas'],['perso','For myself','Trips, reading, personal projects'],['sais','I don’t know yet','I just want a look']];
const etudie=()=>!['travail','perso','sais'].includes(pref('usage'));
const GOUT={lycee:['Where is the DNA in a cell?','In the nucleus'],etudes:['What is the capital of Australia?','Canberra']};
const GENE=[['vrac','My notes are everywhere','Hand them over as they are','A text, photos, a voice memo: Nuaji groups what belongs together and turns it all into one map.'],['long','My texts are too long','A map makes it clear','Nuaji shows the main sections first, and you open the rest one branch at a time.'],['perdu','I can never find anything','Every idea has its place','Nuaji files each idea under a heading. And if you search for a word, it shows you where it is on the map.'],['tard','I don’t know where to start','Start with one sentence','Just write a topic. Nuaji suggests a first map, and you change it however you like.']];
const BLOQUE=[['oubli','I forget everything after rereading','That’s normal','Rereading makes the text familiar, so you think you know it. Finding the answer from memory makes it stick far better. That’s what Nuaji has you do.'],['long','My courses are too long','Nobody remembers a pile of pages','You remember a structure, and the details hang on to it. Nuaji shows you the main sections first, and you open the rest one branch at a time.'],['flou','I can’t tell if I’ve understood','It’s hard to see on your own','You notice an idea is fuzzy when you try to explain it. Nuaji asks you to do that in two sentences, then tells you what’s missing.'],['tard','I keep putting it off','Starting is the hardest part','So we start small: one section, three questions, a few minutes. You can stop whenever you like, everything is kept.']];
const QUAND=[['proche','In a few days','Reminders from the next day'],['mois','This month','Reminders after 1, 2, 4 and 8 days'],['loin','Later this year','Reminders after 1, 3, 7 and 21 days']],DUREE=[['3','3 minutes','3 questions'],['5','5 minutes','5 questions'],['8','8 minutes','8 questions']];
function demarrage(e=0,rep={}){const c=$('help').firstElementChild,de=(l,k)=>l.find(x=>x[0]===rep[k])||l.at(-1),choix=(t,l,k)=>`<h2>${t}</h2><div class="qs">${l.map(([v,x,s])=>`<button data-q="${k}" data-v="${v}">${dessin(v)}<span><b>${x}</b>${k==='bloque'||!s?'':`<small>${s}</small>`}</span></button>`).join('')}</div>`,li=t=>`<li>${COCHE}<span>${t}</span></li>`,vers=()=>mur({suite:()=>bienvenue(2),refus:()=>bienvenue(2)});
  // études et lycée : tout le chemin de la révision. Travail et perso : une seule question de plus. Je ne sais pas : directement dans l'app
  const ecole=!rep.usage||rep.usage==='etudes'||rep.usage==='lycee',L2=ecole?BLOQUE:GENE,plan=(h,l)=>`${mapi('bravo',170)}<h2>${h}</h2><ul class="plan">${l.map(li).join('')}</ul><button class="go" data-q="fin">Continue</button>`;
  const q1=['carte',()=>choix('What do you need it for?',USAGES,'usage')],q2=['cherche',()=>choix(ecole?'What gets in your way most?':'What bothers you most?',L2,'bloque')],rp=['',()=>{const a=de(L2,'bloque');return`<div class="dit">${mapi('carte',210)}<div class="bulle"><h2>${a[2]}</h2><p>${a[3]}</p></div></div><button class="go" data-q="suite">Show me</button>`}],
    pret=()=>plan('All set',['Hand over a text, a document, a photo or a voice memo','Nuaji turns it into a tidy map','Switch views and edit everything as you like']);
  const tout=ecole?[q1,q2,rp,['',()=>{const g=GOUT[rep.usage]||GOUT.etudes;return`<h2>Try it right now</h2><p>Find the answer in your head, then tap the box.</p><div class="gout"><b>${g[0]}</b><i></i><button data-q="retourne" aria-label="Show the answer"><span>?</span></button></div><div class="apres"><p>You searched before you saw. That’s what makes it stick.</p><button class="go" data-q="suite">Continue</button></div>`}],
    ['bravo',()=>choix('When is it for?',QUAND,'quand')],['simple',()=>choix('How long should a session be?',DUREE,'duree')],['',()=>plan('Your plan is ready',['One chapter at a time',`${rep.duree} questions per session, weakest first`,de(QUAND,'quand')[2]])]]:rep.usage==='sais'?[q1,['',pret]]:[q1,q2,rp,['',pret]];
  const pas=tout.map(x=>x[1]),n=pas.length;
  c.innerHTML=`<div class="bv pas"><i class="av"><i style="--a:${e/n};--v:${(e+1)/n}"></i></i>${pas[e]()}${e<n-1?'<p class="bvl"><button data-q="passer">Skip</button></p>':''}</div>${tel&&tout[e][0]?`<div class="coin">${mapi(tout[e][0],150)}</div>`:''}`;c.scrollTop=0;if(e===n-1)setTimeout(()=>{if(c.querySelector('.plan')){fete(innerWidth/2,innerHeight*.3);vib('reussi')}},420);
  c.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const k=b.dataset.q;if(k==='passer'||k==='fin'){pref('demarre','1');return vers()}
    if(k==='retourne'){if(b.classList.contains('vu'))return;b.classList.add('vu');vib('reussi');anime(b,[{transform:'scaleX(0)'}],{duration:480,easing:RESSORT});b.innerHTML=`<span>${(GOUT[rep.usage]||GOUT.etudes)[1]}</span>`;c.querySelector('.apres').classList.add('on');return}
    if(k!=='suite'){rep[k]=b.dataset.v;b.classList.add('pris');c.querySelector('.coin .mapi')?.animate([{transform:'none'},{transform:'scale(1.1,.86)',offset:.2},{transform:'translateY(-34px) scale(.95,1.08)',offset:.55},{transform:'none'}],{duration:420,easing:'ease-out'});if(k==='usage')pref('usage',rep.usage);if(k==='quand')pref('rythme',rep.quand);if(k==='duree'){rvN=+rep.duree;pref('rvn',rvN)}}setTimeout(()=>demarrage(e+1,rep),k==='suite'?0:260)})}

/* ---------- y revenir ----------
   un petit nombre sur Réviser : les questions dont c'est le moment */
const aRevoir=d=>(d?.qs||[]).filter(q=>!q.off&&q.et&&(q.du||0)<=Date.now()).length;
function majNombre(){const n=aRevoir(doc),b=$('bRev');let s=b.querySelector('b');if(!n)return s?.remove();if(!s){s=document.createElement('b');b.append(s)}s.textContent=n;s.title=n>1?`${n} questions to review`:'1 question to review'}
