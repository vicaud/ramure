// Fusionne le dossier local et un dossier partagé (OneDrive, Google Drive, Dropbox…).
// Le local reste toujours complet. « base » retient la version commune : elle dit quel côté a changé.
const fs=require('fs'),path=require('path');
const okId=i=>typeof i==='string'&&/^[a-z0-9]{4,40}$/.test(i);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function write(dir,name,data){const f=path.join(dir,name),t=f+'.tmp';fs.writeFileSync(t,data);fs.renameSync(t,f)}
function read(dir,id){let t;try{t=fs.readFileSync(path.join(dir,id+'.ramure'),'utf8')}catch(e){return e.code==='ENOENT'?null:{bad:true}}try{const d=JSON.parse(t);return Array.isArray(d.roots)&&d.roots.length?{d,t,u:d.updated||0}:{bad:true}}catch{return{bad:true}}}
const tomb=(dir,id)=>{try{return+fs.readFileSync(path.join(dir,id+'.supprime'),'utf8')||0}catch{return 0}};
const setTomb=(dir,id,v)=>write(dir,id+'.supprime',String(v));
const noTomb=(dir,id)=>fs.rmSync(path.join(dir,id+'.supprime'),{force:true});
const put=(dir,x)=>write(dir,x.d.id+'.ramure',x.t);
function fork(x){const d=JSON.parse(x.t);d.id=uid();d.created=Date.now();d.roots[0].text=(d.roots[0].text||'Sans titre')+' (copie)';return{d,t:JSON.stringify(d),u:d.updated||0}}
function ids(...dirs){const s=new Set();for(const d of dirs)for(const f of fs.readdirSync(d)){const m=/^(.+)\.(ramure|supprime)$/.exec(f);if(m&&okId(m[1]))s.add(m[1])}return s}
// renvoie true si le dossier local a changé
function merge(local,remote,base,trash){let changed=false;
  for(const id of ids(local,remote)){const L=read(local,id),R=read(remote,id);if(L?.bad||R?.bad)continue; // fichier en cours de copie : on attend
    const tl=tomb(local,id),tr=tomb(remote,id),t=Math.max(tl,tr),last=Math.max(L?L.u:0,R?R.u:0);
    if(t){if(last>t){noTomb(local,id);noTomb(remote,id)}
      else{if(tl!==t)setTomb(local,id,t);if(tr!==t)setTomb(remote,id,t);if(L){trash(path.join(local,id+'.ramure'));changed=true}if(R)fs.rmSync(path.join(remote,id+'.ramure'),{force:true});delete base[id];continue}}
    if(L&&!R){put(remote,L);base[id]=L.u}
    else if(R&&!L){put(local,R);base[id]=R.u;changed=true}
    else if(L&&R){if(L.u===R.u||JSON.stringify(L.d.roots)===JSON.stringify(R.d.roots)&&L.d.mode===R.d.mode&&L.d.num===R.d.num&&JSON.stringify(L.d.txt)===JSON.stringify(R.d.txt)){if(L.u!==R.u){if(L.u>R.u)put(remote,L);else{put(local,R);changed=true}}base[id]=Math.max(L.u,R.u)}
      else if(base[id]===L.u){put(local,R);base[id]=R.u;changed=true}
      else if(base[id]===R.u){put(remote,L);base[id]=L.u}
      else{const[win,old]=L.u>R.u?[L,R]:[R,L],c=fork(old);put(local,c);put(remote,c);base[c.d.id]=c.u;put(local,win);put(remote,win);base[id]=win.u;changed=true}}}
  return changed}
module.exports={okId,ids,write,read,merge,fork,put,setTomb,noTomb};
