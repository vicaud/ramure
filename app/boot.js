// Démarre la version la plus récente : celle de l'installateur, ou une mise à jour téléchargée.
// Une mise à jour qui n'arrive pas à s'ouvrir deux fois de suite est écartée, et l'ancienne version revient.
const {app}=require('electron'),fs=require('fs'),path=require('path'),C=require('crypto');
const ici=require('./package.json').version,base=path.join(app.getPath('userData'),'maj'),fe=path.join(base,'etat.json');
const plus=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false};
const lire=()=>{try{return{active:null,essais:0,refus:[],...JSON.parse(fs.readFileSync(fe,'utf8'))}}catch{return{active:null,essais:0,refus:[]}}};
const ecrire=e=>{try{fs.mkdirSync(base,{recursive:true});fs.writeFileSync(fe+'.tmp',JSON.stringify(e));fs.renameSync(fe+'.tmp',fe)}catch{}};
// chaque fichier doit être exactement celui qui a été publié
function entiere(v){try{const d=path.join(base,v),l=JSON.parse(fs.readFileSync(path.join(d,'liste.json'),'utf8'));return l['main.js']&&Object.entries(l).every(([f,h])=>C.createHash('sha256').update(fs.readFileSync(path.join(d,f))).digest('hex')===h)}catch{return false}}
if(!app.requestSingleInstanceLock())app.quit();
else{const e=lire();let v=ici,dir=__dirname;
  if(e.active&&/^\d+\.\d+\.\d+$/.test(e.active)&&plus(e.active,ici)&&!e.refus.includes(e.active)){
    if(e.essais>=2||!entiere(e.active)){e.refus=[...e.refus,e.active].slice(-20);e.active=null;e.essais=0;ecrire(e)}
    else{e.essais++;ecrire(e);v=e.active;dir=path.join(base,v)}}
  try{for(const f of fs.readdirSync(base))if(/^\d+\.\d+\.\d+/.test(f)&&f!==v&&f!==e.active)fs.rmSync(path.join(base,f),{recursive:true,force:true})}catch{}
  global.RAMURE={version:v,base,plus,lire,ecrire,confirme(){const n=lire();if(n.active===v&&n.essais){n.essais=0;ecrire(n)}}};
  try{require(path.join(dir,'main.js'))}catch(x){if(dir===__dirname)throw x;const n=lire();n.refus.push(v);n.active=null;n.essais=0;ecrire(n);app.relaunch();app.exit(0)}}
