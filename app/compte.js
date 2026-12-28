// Compte Ramure : un code personnel donne l'identifiant, le jeton et la clé de chiffrement.
const fs=require('fs'),path=require('path'),S=require('./sync.js'),{creds,seal,unseal,empreinte,hasard}=require('./chiffre.js');
const AB='ABCDEFGHJKMNPQRSTVWXYZ23456789';
const show=c=>c.match(/.{1,4}/g).join('-');
const newCode=()=>Array.from({length:16},()=>AB[hasard(AB.length)]).join('');
const norm=t=>{const c=String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return c.length===16&&[...c].every(x=>AB.includes(x))?c:null};
const MSG={401:'code inconnu',413:'une carte est trop lourde',429:'trop de comptes créés aujourd’hui',507:'le compte est plein'};
module.exports=(base,fetch)=>{const creds_=async c=>creds(c);
  async function call(k,method,p,body,ms=20000){let r;try{r=await fetch(base+p,{method,headers:{authorization:`Bearer ${k.id}.${k.token}`,...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(ms)})}catch{throw Object.assign(Error('pas de connexion'),{offline:true})}
    if(r.status===409)return{conflict:true};if(!r.ok)throw Object.assign(Error(MSG[r.status]||'le serveur ne répond pas'),{status:r.status});return r.json()}
  // le dossier « miroir » est l'image locale du compte ; la fusion est la même que pour un dossier partagé
  async function sync({code,local,home,ref,trash,save}){const k=await creds(code),mir=path.join(home,'cartes'),mf=path.join(home,'meta.json');fs.mkdirSync(mir,{recursive:true});
    let m={cursor:0,rev:{},hash:{},pend:{}};try{m={...m,...JSON.parse(fs.readFileSync(mf,'utf8'))}}catch{}
    const keep=()=>{S.write(home,'meta.json',JSON.stringify(m));save()},rd=f=>{try{return fs.readFileSync(path.join(mir,f),'utf8')}catch{return null}};
    const st=id=>({r:rd(id+'.ramure'),s:+rd(id+'.supprime')||0}),hs=empreinte;
    let changed=false;for(let t=0;t<6;t++){
      for(;;){const c=await call(k,'GET','/v1/changes?since='+m.cursor);for(const i of c.items){if(!S.okId(i.id))continue;const o=await unseal(k,i.id,i.data);
          // envoi en attente dépassé par un autre PC : on revient à la version commune pour garder les deux
          if(i.id in m.pend){if(m.pend[i.id]==null)delete ref[i.id];else ref[i.id]=m.pend[i.id];delete m.pend[i.id]}
          if(o.r)S.write(mir,i.id+'.ramure',o.r);else fs.rmSync(path.join(mir,i.id+'.ramure'),{force:true});if(o.s)S.setTomb(mir,i.id,o.s);else S.noTomb(mir,i.id);
          m.rev[i.id]=i.rev;m.hash[i.id]=hs(o);m.cursor=Math.max(m.cursor,i.rev)}
        keep();if(!c.more)break}
      const old={...ref};changed=S.merge(local,mir,ref,trash)||changed;const todo=[];
      for(const id of S.ids(mir)){const o=st(id);if(hs(o)!==m.hash[id]){if(!(id in m.pend))m.pend[id]=old[id]??null;todo.push([id,o])}}keep();
      let clash=false;for(const[id,o]of todo){const r=await call(k,'PUT','/v1/item/'+id,{base:m.rev[id]||0,data:await seal(k,id,o)});if(r.conflict){clash=true;continue}m.rev[id]=r.rev;m.hash[id]=hs(o);delete m.pend[id];keep()}
      if(!clash)break}
    return changed}
  // questions et corrections : le serveur fait lire le passage à l'IA, puis l'oublie
  const IA={429:'les questions gratuites d’aujourd’hui sont épuisées. Elles reviennent dans la nuit',502:'l’IA n’a pas répondu correctement. Réessaie dans un instant',413:'ce passage est trop long',401:'ce compte n’existe plus',400:'ce passage est trop court'};
  const ia=(code,op,b)=>{if(!['questions','juger','contester','expliquer'].includes(op))throw Error('ia');return creds_(code).then(k=>call(k,'POST','/v1/ia/'+op,b,90000)).catch(e=>{throw Error(IA[e.status]||e.message)})};
  return{newCode,norm,show,sync,ia,create:async code=>call(await creds(code),'POST','/v1/account'),check:async code=>call(await creds(code),'GET','/v1/changes?since=999999999'),remove:async code=>call(await creds(code),'DELETE','/v1/account')}};
