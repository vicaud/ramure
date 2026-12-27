// Mises à jour : un petit fichier sur GitHub annonce la dernière version ; Ramure la télécharge sans rien demander
// et l'utilise au prochain démarrage.
const {app}=require('electron'),fs=require('fs'),path=require('path'),C=require('crypto'),zlib=require('zlib');
const URL_=process.env.RAMURE_MAJ||'https://raw.githubusercontent.com/vicaud/ramure/main/maj/derniere.json',SITE='https://github.com/vicaud/ramure/releases/latest';
const sha=b=>C.createHash('sha256').update(b).digest('hex'),okV=v=>/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v);
module.exports=(B,fetch,dire,langue=()=>'fr')=>{let s={version:B.version,etat:'a-jour'},enCours=null;const mettre=o=>{s={version:B.version,...o};dire();return s};
  async function va(){try{
      const r=await fetch(URL_+'?t='+Math.floor(Date.now()/3e5),{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('site');const m=await r.json(),e=B.lire();
      if(!okV(m.version)||!B.plus(m.version,B.version))return mettre({etat:'a-jour'});
      const notes=[].concat(m['notes_'+langue()]||m.notes||[]).map(n=>String(n).slice(0,200)).slice(0,12),o={nouvelle:m.version,notes};
      if(e.refus.includes(m.version))return mettre({etat:'a-jour'});
      if(+m.electron>+process.versions.electron.split('.')[0])return mettre({etat:'installateur',lien:SITE,...o});
      if(e.active===m.version)return mettre({etat:'prete',...o});
      if(!/^[\w.-]+\.json\.gz$/.test(m.fichier)||!(m.taille<4e6))throw Error('annonce');
      const f=await fetch(new URL(m.fichier,URL_).href,{signal:AbortSignal.timeout(120000)});if(!f.ok)throw Error('fichier');const b=Buffer.from(await f.arrayBuffer());
      if(b.length!==m.taille||sha(b)!==m.sha256)throw Error('fichier abîmé');
      const p=JSON.parse(zlib.gunzipSync(b,{maxOutputLength:2e7}));if(p.version!==m.version||!p.fichiers?.['main.js']||!p.fichiers['index.html'])throw Error('contenu');
      const tmp=path.join(B.base,'attente'),but=path.join(B.base,m.version),l={};fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp,{recursive:true});
      for(const[n,c]of Object.entries(p.fichiers)){if(!/^[A-Za-z0-9-]+\.(js|css|html|png|json|txt)$/.test(n)||n==='liste.json')throw Error('nom');const d=Buffer.from(c,'base64');fs.writeFileSync(path.join(tmp,n),d);l[n]=sha(d)}
      fs.writeFileSync(path.join(tmp,'liste.json'),JSON.stringify(l));fs.rmSync(but,{recursive:true,force:true});fs.renameSync(tmp,but);
      const n=B.lire();n.active=m.version;n.essais=0;B.ecrire(n);return mettre({etat:'prete',...o})
    }catch(x){return s.etat==='prete'?s:mettre({etat:'erreur'})}}
  const chercher=()=>enCours||=va().finally(()=>enCours=null);
  return{info:()=>s,chercher,installer(){if(s.etat==='prete'){app.relaunch();app.quit()}}}};
