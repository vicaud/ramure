'use strict';
/* ---------- le contradicteur ----------
   doc.cours : texte du cours collé une fois pour tout le chapitre
   doc.qs    : questions déjà écrites {id,part,case,q,type,points,indices,passage,et,at,du,n,off}
               et = 'ok' | 'part' | 'non' ; du = date à partir de laquelle la question revient
   Les deux restent hors de doc.roots : annuler une modification de la carte ne les touche pas. */
let rvo=false,ss=null,cache=null,rvPart=null,rvAide='';
const RVL=tel?0:384,ACC='#1C8FD1',VERT='#5B7A1E',AMBRE='#C98A1B',COUL={ok:VERT,part:AMBRE,non:AMBRE};
const lu=k=>{try{return localStorage['r_'+k]}catch{}};
let rvN=[3,5,8].includes(+lu('rvn'))?+lu('rvn'):5,pastilles=lu('dots')!=='0';
const verrou=()=>rvo&&!!ss?.q;
const lab=n=>disp(n).replace(/\s+/g,' ').trim()||'Sans titre';
const sous=n=>{const o=[],w=x=>{o.push(x);x.children.forEach(w)};w(n);return o};
// les parties à réviser : les grandes branches, ou les idées centrales quand elles n'ont qu'un niveau
const parties=()=>doc.roots.flatMap(r=>r.children.some(c=>c.children.length)?r.children:r.children.length?[r]:[]);
const partDe=n=>{const p=new Set(parties());for(;n;n=n._p)if(p.has(n))return n;return null};
const chaqueQ=()=>(doc.qs||[]).filter(q=>!q.off);
const questions=p=>chaqueQ().filter(q=>{const c=get(q.case);return c?inside(c,p):q.part===p.id});
let etat_=new Map();
function etatsRev(){etat_=new Map();if(!doc?.qs)return majNombre();for(const q of chaqueQ())if(q.et&&get(q.case)){const v=etat_.get(q.case);etat_.set(q.case,q.et==='ok'&&v!=='part'?'ok':'part')}majNombre()}
const pastille=n=>pastilles&&etat_.get(n.id);

/* ---------- le passage du cours qui va avec la partie ---------- */
const racines=t=>new Set(norm(t).split(/[^a-z0-9]+/).filter(w=>w.length>4).map(w=>w.slice(0,6)));
const texteDe=n=>sous(n).map(x=>x.text+(x.note?'\n'+x.note:'')+(x.tb||[]).map(t=>'\n'+t.map(l=>l.join(' : ')).join('\n')).join('')).join('\n');
function extrait(n){const p=partDe(n)||n,P=parties(),base=doc.cours||'';if(!base){const t=texteDe(n);return t.length>=500?t.slice(0,12000):''}
  const par=base.split(/\n+/).map(s=>s.trim()).filter(Boolean),mots_=P.map(x=>racines(texteDe(x))),df=new Map();mots_.forEach(s=>s.forEach(w=>df.set(w,(df.get(w)||0)+1)));
  const note=(t,s)=>{let v=0;for(const w of racines(t))if(s.has(w))v+=1/(df.get(w)||1);return v};
  const ip=P.indexOf(p);let choix=par;
  if(ip>=0&&P.length>1){let der=-1;const a=par.map(t=>{const v=mots_.map(s=>note(t,s)),m=Math.max(...v);if(m>=1)der=v.indexOf(m);return der});choix=par.filter((_,i)=>a[i]===ip)}
  const taille=l=>l.reduce((s,t)=>s+t.length+1,0);
  if(taille(choix)<700){const s=mots_[ip]||racines(texteDe(p)),r=[...par.keys()].sort((x,y)=>note(par[y],s)-note(par[x],s)),g=new Set;let c=0;for(const i of r){g.add(i);c+=par[i].length;if(c>1800)break}choix=par.filter((_,i)=>g.has(i))}
  if(n!==p){const s=racines(texteDe(n)),g=choix.filter(t=>note(t,s)>=1);if(taille(g)>=250)choix=g}
  let c=0;return choix.filter(t=>(c+=t.length+1)<12000).join('\n')}

/* ---------- préparer les questions ---------- */
const enCours={};
function preparer(p,k){const key=doc.id+p.id;return enCours[key]||=(async()=>{const did=doc.id,l=sous(p).slice(0,40),cours=extrait(p);if(cours.length<200)throw Error('Le cours ne parle pas assez de cette partie pour poser de bonnes questions.');
    const r=await fond(store.ia('questions',{cours,partie:lab(p),cases:l.map(lab),deja:(doc.qs||[]).filter(q=>l.some(n=>n.id===q.case)).map(q=>q.q),n:k}));
    const d=did===doc.id?doc:docs.find(x=>x.id===did);if(!d)return;(d.qs||=[]).push(...r.questions.map(q=>({...q,id:uid(),part:p.id,case:l[q.case-1]?.id||p.id})));
    if(d===doc)touch();else{d.updated=Date.now();try{store.save(d.id,JSON.stringify(d),d._b);d._b=d.updated}catch{}}
  })().finally(()=>delete enCours[key])}
// d'abord ce qui est fragile, puis le neuf, puis ce qui est à revoir, et seulement après ce qui est su
function file(p,k){const t=Date.now(),rang=q=>!q.et?1:q.et!=='ok'?0:q.du<=t?2:3;return questions(p).sort((a,b)=>rang(a)-rang(b)||(a.at||0)-(b.at||0)).slice(0,k)}
const manque=(p,k)=>{const l=questions(p);return l.length<24&&l.filter(q=>q.et!=='ok'||q.du<=Date.now()).length<k};

// oublier : plus de questions vues, de pastilles ni de résultats ; le texte du cours reste
const aRevise=d=>!!d.qs?.length;
function oublierRev(tout){fermerRev();let n=0;for(const d of tout?docs:[doc]){if(!aRevise(d))continue;delete d.qs;n++;if(d===doc)touch();else{d.updated=Date.now();try{store.save(d.id,JSON.stringify(d),d._b);d._b=d.updated}catch(e){toast('Enregistrement impossible : '+e.message)}}}if(saveT)saveNow();render();return n}

/* ---------- ouvrir, fermer ---------- */
function largeur(o){if(rvo===o)return;const dx=(o?-1:1)*RVL/2;rvo=o;document.body.classList.toggle('rev',o);$('rv').inert=!o;$('bRev').classList.toggle('on',o);cam=null;view.x+=dx;applyView()}
function fermerRev(){if(!rvo)return;ss=null;cache=null;vuC=null;cesser();largeur(false);render();cv.focus()}
async function reviser(cible){if(rvo&&!cible){return fermerRev()}commit();closePop();side(false);if(vue!=='carte')setVue('carte');const n=cible&&get(cible);sel=null;multi.clear();ss=null;cache=null;largeur(true);
  rvPart=(n||get(rvPart)&&partDe(get(rvPart))||parties()[0])?.id||null;render();ecran('attente','Un instant…');
  if(!web)try{S=await store.sync()}catch{}if(!rvo)return;
  if(!web&&!S?.compte){rvCible=cible||null;return ecran('compte')}if(!parties().length&&!n)return ecran('vide');
  if(!extrait(n||parties()[0])&&!doc.cours)return ecran('cours');if(n)return lancer(n,3);choisir()}
// le code se crée ici même, d'un seul geste, puis la révision reprend où elle allait
let rvCible=null;async function creerCode(){ecran('attente','Je prépare tout…');try{if(saveT)saveNow();S=await store.compte('create');toast('Ton code est rangé dans les Paramètres')}catch(e){return ecran('compte',phrase(e.message))}const c=rvCible;rvCible=null;if(!rvo)return;ecran('attente','Un instant…');const n=c&&get(c);rvPart=(n||parties()[0])?.id||null;if(!parties().length&&!n)return ecran('vide');if(!extrait(n||parties()[0])&&!doc.cours)return ecran('cours');lancer(n||parties()[0],3)}
// l'écran de choix prépare déjà les questions de la partie choisie
let avance=0;
function choisir(){ss=null;cache=null;render();ecran('choix');clearTimeout(avance);const p=get(rvPart);avance=setTimeout(()=>{if(rvo&&!ss&&p&&get(p.id)===p&&extrait(p)&&manque(p,rvN))preparer(p,rvN).catch(()=>{})},1500)}
async function lancer(p,k=rvN,l){rvPart=p.id;clearTimeout(avance);const moi=ss={p:p.id,k,i:0,l:l||[],res:new Map(),q:null};
  try{if(!l){if(manque(p,k)){for(let q=p;q;q=q._p)q.collapsed=false;render();centrer(p);ecran('attente','Je lis ton cours et je prépare les questions. Une vingtaine de secondes.');lire(p);try{await preparer(p,k)}catch(e){if(!questions(p).length)throw e}finally{cesser()}}if(ss!==moi)return;const q=get(p.id);if(!q)return choisir();ss.l=file(q,k).map(q=>q.id)}
    if(!ss.l.length)throw Error('Le cours ne donne pas de bonne question sur cette partie. Ajoute un passage plus complet.');question()}
  catch(e){if(ss!==moi)return;ss=null;if(finiE(e.message))return ecran('pause');rvAide=phrase(e.message);ecran('choix');rvAide=''}}
// les questions gratuites reviennent à minuit, heure universelle : on donne l'heure d'ici
const finiE=m=>/épuisées|run out/.test(m),demain=()=>{const d=new Date;return new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+1)).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})};
const phrase=m=>m[0].toUpperCase()+m.slice(1)+(/[.!?]$/.test(m)?'':'.');
const qDe=id=>(doc.qs||[]).find(q=>q.id===id);
function question(){while(ss.i<ss.l.length&&(!qDe(ss.l[ss.i])||qDe(ss.l[ss.i]).off))ss.i++;if(ss.i>=ss.l.length)return bilan();const q=qDe(ss.l[ss.i]);
  ss.q=q.id;ss.err='';ss.essai=0;ss.acquis=q.points.map(()=>'non');ss.rep='';ss.v=null;ss.avis=false;ss.exp=null;
  // la case interrogée cache ses sous-cases ; une case du bout cache aussi ses voisines
  let c=get(q.case);if(c&&!c.children.length&&c._p?._p)c=c._p;for(let p=c;p;p=p._p)p.collapsed=false;cache=c?.id||null;vuC=null;render();centrer(c);ecran('question')}
function centrer(n){if(!n||n._x===undefined)return;const z=Math.min(1.25,Math.max(.8,view.z)),k=z/view.z,x=W()/2,y=HE()/2;view.x=x-(x-view.x)*k;view.y=y-(y-view.y)*k;view.z=z;applyView();glide(W()/2-(n._x+n._w/2)*z,HE()*.4-(n._y+n._h/2)*z)}
function noter(q,et,direct){const j=864e5;q.et=et;q.at=Date.now();if(et==='ok'){q.n=direct?(q.n||0)+1:0;q.du=q.at+({jours:[1,1,1,2],proche:[1,1,1,2],mois:[1,2,4,8]}[pref('rythme')]||[1,3,7,21])[Math.min(3,q.n)]*j}else{q.n=0;q.du=q.at}touch();render()}
async function valider(contre){const q=qDe(ss.q),moi=ss,rep=contre?ss.rep:$('rvrep').value.trim();if(!rep)return $('rvrep').focus();if(ss.wait)return;ss.wait=true;ss.err='';ss.rep=rep;$('rv').classList.add('lit');$('rv').querySelectorAll('button,textarea').forEach(b=>b.disabled=true);
  try{const r=await fond(store.ia(contre?'contester':'juger',{q:q.q,points:q.points,passage:q.passage,reponse:rep}));if(ss!==moi||ss.q!==q.id)return;
    if(!contre)ss.essai++;const o={oui:2,partiel:1,non:0},pts=r.points.map((v,i)=>o[v]>=o[ss.acquis[i]]?v:ss.acquis[i]);const v=!r.erreur&&pts.every(x=>x==='oui')?'ok':pts.some(x=>x!=='non')?'part':'non';
    if(contre){ss.avis=true;ss.confirme=v!=='ok'}if(!r.erreur||contre)ss.acquis=pts;const i=pts.findIndex(x=>x!=='oui');
    ss.v={et:v,erreur:r.erreur,extrait:r.extrait,aide:i<0?'':q.indices[i]||'Relis bien la question.',flou:pts[i]==='partiel'};
    if(v==='ok'){ss.res.set(q.id,{et:'ok',n:ss.essai,exp:!!ss.res.get(q.id)?.exp});noter(q,'ok',ss.essai===1&&!ss.res.get(q.id).exp)}else{ss.res.set(q.id,{...ss.res.get(q.id),et:v,n:ss.essai});noter(q,v)}vib(v==='ok'?'reussi':'rate');if(v==='ok'&&!contre&&await coche_()&&(ss!==moi||ss.q!==q.id))return
  }catch(e){if(ss!==moi)return;ss.wait=false;if(finiE(e.message)){$('rv').classList.remove('lit');return ecran('pause','1')}ss.err=phrase(e.message);ecran('question');$('rvrep').value=rep;return}
  finally{moi.wait=false;$('rv').classList.remove('lit')}
  ecran('question');if(ss.v?.et==='ok')devoiler()}
async function expliquer(){const q=qDe(ss.q),moi=ss;ecran('attente','Je relis ton cours…');try{const r=await fond(store.ia('expliquer',{q:q.q,points:q.points,passage:q.passage}));if(ss!==moi)return;ss.exp=r.texte}catch{if(ss!==moi)return;ss.exp=q.points.join('. ')+'.'}
  const d=ss.res.get(q.id);ss.res.set(q.id,{et:d?.et||'non',n:ss.essai,exp:true});noter(q,d?.et||'non');if(!d?.exp)ss.l.push(q.id);ecran('explication');devoiler()}
function suivante(){ss.i++;question()}
function bilan(){if(!ss.res.size)return choisir();ss.q=null;cache=null;vuC=null;render();ecran('bilan');if([...ss.res.values()].every(r=>r.et==='ok'))vib('reussi');const p=get(ss.p);if(p)centrer(p)}

/* ---------- le panneau ---------- */
const pt=c=>`<i class="pt" style="${c?`background:${c}`:'box-shadow:inset 0 0 0 1.4px var(--mute)'}"></i>`;
const COCHE=`<svg class="coche" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="${VERT}"/><path d="m6 10.4 2.7 2.7L14.200 7.400" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>`;
// où l'on en est dans la série : la ligne avance quand une question est comprise
const barre=v=>{const a=ss.av||0;ss.av=v;return`<i class="av" aria-hidden="true"><i style="--a:${a};--v:${v}"></i></i>`};
const TYPE={exemple:'Trouve un exemple',relier:'Relie deux idées',corriger:'Corrige l’erreur',expliquer:'Explique'};
function ecran(e,x=''){const b=$('rv').firstElementChild,tete=(t,f='×')=>`<div class="rh"><span>${t}</span><button data-r="${f==='×'?'fermer':'arreter'}" ${f==='×'?'aria-label="Fermer" title="Fermer"':''}>${f}</button></div>`;let h='';b.dataset.e=e;
  if(e==='attente')h=tete(ss?.q?'Révision':'Réviser')+`<div class="rw" role="status">${mapi('lit',190)}<p>${x}</p></div>`;
  else if(e==='compte')h=tete('Réviser')+`<h2>Prêt pour la première question ?</h2><p>Pour te corriger, le passage étudié et ta réponse partent à une IA. Nuaji ne les garde pas.</p><p>Nuaji crée aussi ton code personnel, sans adresse mail ni mot de passe. Il chiffre tes cartes et les retrouve sur tes autres appareils.</p>${x?`<p class="al">${esc(x)}</p>`:''}<button class="go" data-r="creer">C’est parti</button><button class="go2" data-r="param">J’ai déjà un code</button>`;
  else if(e==='pause')h=tete('Réviser')+`<div class="rw">${mapi('dort',200)}<h2>C’est tout pour aujourd’hui</h2><p>Les questions gratuites reviennent à ${demain()}. ${x?'Ta réponse et ta carte sont gardées.':'Ta carte est gardée.'}</p></div><button class="go" data-r="fermer">D’accord</button>`;
  else if(e==='vide')h=tete('Réviser')+`${mapi('carte',190)}<h2>Cette carte est encore vide</h2><p>Ajoute les grandes parties de ton cours, puis reviens ici.</p>`;
  else if(e==='cours')h=tete('Réviser')+`<h2>${doc.cours?'Ton cours':'Ajoute ton cours'}</h2><p>Colle le chapitre entier, une seule fois. Les questions viendront uniquement de ce texte.</p><textarea id="rvcours" placeholder="Coller le cours ici" aria-label="Texte du cours">${esc(doc.cours||'')}</textarea><div class="rl"><button data-r="fichier">Importer un fichier</button><span>Word, texte ou Markdown</span></div><button class="go" data-r="garder">Enregistrer</button><p class="pied">Le cours reste rangé avec ta carte. Pendant une révision, seul le passage étudié est envoyé à l’IA de Cloudflare.</p>`;
  else if(e==='choix'){const P=parties();if(!P.some(p=>p.id===rvPart))rvPart=P.includes(partDe(get(rvPart)))?partDe(get(rvPart)).id:P[0]?.id;
    h=tete('Réviser')+`<h2>Quelle partie ?</h2><div class="rp">${P.map(p=>{const l=questions(p).filter(q=>q.et),k=l.filter(q=>q.et==='ok').length;return`<button data-p="${p.id}" class="${p.id===rvPart?'on':''}">${pt(!l.length?'':k===l.length?VERT:AMBRE)}<span>${esc(lab(p))}</span><small>${l.length?`${k} sur ${l.length}`:'jamais vu'}</small></button>`}).join('')}</div>
    <div class="seg rn" role="group" aria-label="Nombre de questions">${[3,5,8].map(n=>`<button data-n="${n}" class="${n===rvN?'on':''}">${n} questions</button>`).join('')}</div><p>Environ ${rvN} minutes. Ce qui est fragile passe en premier.</p>${rvAide?`<p class="al">${esc(rvAide)}</p>`:''}<button class="go" data-r="debut">Commencer</button><p class="pied">${doc.cours?`Cours ajouté : ${Math.max(1,Math.round(doc.cours.length/2500))} page${doc.cours.length>=3750?'s':''}`:'Sans cours, les questions viennent du texte de la carte.'} <button class="lnk" data-r="cours">${doc.cours?'Changer':'Ajouter le cours'}</button></p>`}
  else if(e==='question'){const q=qDe(ss.q),v=ss.v,ok=v?.et==='ok';h=tete(`Question ${ss.i+1} sur ${ss.l.length}`,'Arrêter')+barre((ss.i+(ok?1:0))/ss.l.length)+`<small class="ty">${TYPE[q.type]||TYPE.expliquer}</small><h2>${esc(q.q)}</h2>`;
    if(v)h+=`<blockquote>${esc(ss.rep)}</blockquote><div class="vd" role="status"><b>${ok?COCHE:pt(COUL[v.et])}${ok?'Compris':v.et==='part'?'Incomplet':'Pas encore'}</b>${ok?`<p>L’essentiel à garder :</p><ul>${q.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:`<p>${v.erreur?(v.extrait?`« ${esc(v.extrait)} » contredit ton cours. `:'Une partie de ta réponse contredit ton cours. '):''}${v.aide?(v.flou?'Une idée reste floue. ':v.et==='part'?'Il manque une idée. ':'')+esc(v.aide):v.erreur?'Reprends cette idée.':''}</p>${ss.confirme?`<p>Le deuxième avis est le même. Le passage du cours : « ${esc(q.passage)} »</p>`:''}`}</div>`;
    h+=ok?`<button class="go" data-r="suite">${ss.i+1<ss.l.length?'Question suivante':'Voir le bilan'}</button>`:`<textarea id="rvrep" maxlength="1200" placeholder="${v?'Réessaie en 1 à 3 phrases':'Réponds en 1 à 3 phrases, avec tes mots'}" aria-label="Ta réponse"></textarea>${ss.err?`<p class="al ko" role="alert">${mapi('pluie',84)}<span>${esc(ss.err)} Ta réponse est gardée.</span></p>`:''}<button class="go" data-r="valider">${ss.err?'Réessayer':'Valider'}</button><div class="pied rk">${v?'<button data-r="expliquer">Explique-moi</button>':''}<button data-r="tard">Plus tard</button><button data-r="inutile">Question inutile</button>${v&&!ss.avis?'<button data-r="contester">Je ne suis pas d’accord</button>':''}</div>`}
  else if(e==='explication'){const q=qDe(ss.q);h=tete(`Question ${ss.i+1} sur ${ss.l.length}`,'Arrêter')+`<h2>${esc(q.q)}</h2><p class="ex">${esc(ss.exp)}</p><small class="ty">Dans ton cours</small><blockquote>${esc(q.passage)}</blockquote><p>La question reviendra à la fin, pour vérifier que c’est acquis.</p><button class="go" data-r="suite">Continuer</button>`}
  else if(e==='bilan'){const l=[...ss.res].map(([id,r])=>({q:qDe(id),r})).filter(o=>o.q),k=l.filter(o=>o.r.et==='ok').length,m=l.length-k;
    h=tete('Bilan')+`${k===l.length?mapi('bravo',200):`<div class="anneau" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="an" cx="60" cy="60" r="52" pathLength="1" style="--v:${k/l.length}"/></svg><b>${k}<small>/${l.length}</small></b></div>`}<h2>${k} ${k>1?'questions comprises sur':'question comprise sur'} ${l.length}</h2><div class="rp">${l.map(({q,r})=>`<button data-c="${q.case}" title="${esc(q.q)}">${pt(COUL[r.et])}<span>${esc(get(q.case)?lab(get(q.case)):q.q)}</span><small>${r.et!=='ok'?'à revoir':r.exp?'après explication':r.n===1?'1er essai':r.n+' essais'}</small></button>`).join('')}</div><p>${m?'Clique sur une ligne pour aller à la case. Ce qui est à revoir passera en premier la prochaine fois.':'Clique sur une ligne pour aller à la case. Ces questions reviendront dans quelques jours.'}</p>${m?`<button class="go" data-r="refaire">${m>1?`Refaire les ${m} à revoir`:'Refaire la question à revoir'}</button>`:''}<button class="${m?'go2':'go'}" data-r="retour">Choisir une autre partie</button>`}
  b.innerHTML=h;b.scrollTop=0;const pas=e+(ss?.q||'')+(ss?.v?ss.essai:'');if(pas!==b._pas){b._pas=pas;b.classList.remove('neuf');void b.offsetWidth;b.classList.toggle('suiv',e==='question'&&!ss?.v);b.classList.add('neuf')}b.querySelectorAll('button').forEach(k=>k.onclick=()=>geste(k.dataset));
  const t=b.querySelector('textarea');if(t){if(t.id==='rvrep')t.onkeydown=k=>{if(k.key==='Enter'&&!k.shiftKey&&!k.isComposing){k.preventDefault();k.stopPropagation();valider()}};t.focus({preventScroll:true})}else b.querySelector('.go')?.focus({preventScroll:true,focusVisible:false})}
function geste({r,p,n,c}){if(p){rvPart=p;choisir();return centrer(get(p))}if(n){rvN=+n;pref('rvn',n);return choisir()}if(c)return centrer(get(c));
  if(r==='fermer')fermerRev();else if(r==='arreter')bilan();else if(r==='creer')creerCode();else if(r==='param'){fermerRev();tel?connexion():settings().then(()=>{typing=true;drawSet()})}else if(r==='cours')ecran('cours');else if(r==='fichier')coursFichier();
  else if(r==='garder'){const t=$('rvcours').value.trim();if(t&&t.length<300)return toast('Ce texte est trop court pour poser de bonnes questions');if(t.length>4e5)return toast('Ce texte est trop long : garde un seul chapitre');t?doc.cours=t:delete doc.cours;touch();if(!parties().length)return ecran('vide');choisir()}
  else if(r==='debut'){const q=get(rvPart);if(!q)return;if(!extrait(q))return ecran('cours');lancer(q)}else if(r==='valider')valider();else if(r==='contester')valider(true);else if(r==='expliquer')expliquer();
  else if(r==='tard'){const id=ss.l.splice(ss.i,1)[0];if(ss.i<ss.l.length){ss.l.push(id);toast('Cette question reviendra à la fin')}question()}else if(r==='inutile'){const q=qDe(ss.q),moi=ss,i0=ss.i;q.off=1;ss.res.delete(q.id);touch();const x=get(ss.p)&&questions(get(ss.p)).find(q=>!q.et&&!ss.l.includes(q.id));if(x)ss.l.push(x.id);question();(tel?defaire:toast)('Question retirée',()=>{delete q.off;touch();if(ss!==moi||!rvo)return;if(x&&!ss.res.has(x.id))ss.l=ss.l.filter(y=>y!==x.id);ss.i=i0;question()})}
  else if(r==='suite')suivante();else if(r==='refaire'){const q=get(ss.p);if(q)lancer(q,rvN,[...ss.res].filter(([,r])=>r.et!=='ok').map(([i])=>i))}else if(r==='retour')choisir()}
function coursFichier(){const i=document.createElement('input');i.type='file';i.accept='.docx,.txt,.md';i.onchange=async()=>{const f=i.files[0];if(!f)return;try{const t=/\.docx$/i.test(f.name)?await lireDocx(await f.arrayBuffer()):await f.text();if(t.trim().length<20)throw 0;$('rvcours').value=t.trim()}catch{toast('Ce fichier ne peut pas être lu')}};i.click()}
// un .docx est une archive zip : on y prend seulement le texte
async function lireDocx(b){const v=new DataView(b),u=new Uint8Array(b);let e=b.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw 0;let o=v.getUint32(e+16,true);
  for(let k=v.getUint16(e+10,true);k--;){const nl=v.getUint16(o+28,true),nom=new TextDecoder().decode(u.subarray(o+46,o+46+nl));if(nom==='word/document.xml'){const m=v.getUint16(o+10,true),c=v.getUint32(o+20,true),l=v.getUint32(o+42,true),d=l+30+v.getUint16(l+26,true)+v.getUint16(l+28,true);let r=new Response(u.slice(d,d+c)).body;if(m===8)r=r.pipeThrough(new DecompressionStream('deflate-raw'));
      const x=new DOMParser().parseFromString(await new Response(r).text(),'text/xml'),w='http://schemas.openxmlformats.org/wordprocessingml/2006/main';return[...x.getElementsByTagNameNS(w,'p')].map(p=>[...p.getElementsByTagNameNS(w,'*')].map(t=>t.localName==='t'?t.textContent:t.localName==='tab'||t.localName==='br'?' ':'').join('')).join('\n')}
    o+=46+nl+v.getUint16(o+30,true)+v.getUint16(o+32,true)}throw 0}
// 1 : sous-case de la case interrogée, dessinée en « ? » ; 2 : plus bas, cachée. La carte garde sa forme.
function voile(n){if(!cache)return 0;let d=1;for(let p=n._p;p;p=p._p,d=2)if(p.id===cache)return d;return 0}
const interro=n=>{const m=T().mute;return`<rect x=".7" y=".7" width="${n._w-1.4}" height="${n._h-1.4}" rx="9" fill="${T().bg}" stroke="${m}" stroke-width="1.4" stroke-dasharray="5 4"/><text x="${n._w/2}" y="${n._h/2+5}" text-anchor="middle" font-size="15" fill="${m}">?</text>`};
