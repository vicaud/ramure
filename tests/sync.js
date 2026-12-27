const S=require('../app/sync.js'),fs=require('fs'),p=require('path'),A=require('assert');const R='/tmp/ts';fs.rmSync(R,{recursive:true,force:true});for(const d of['a','b','r'])fs.mkdirSync(p.join(R,d),{recursive:true});
const D=(id,t,u)=>{const d={id,updated:u,roots:[{id:'x',text:t,x:0,y:0,children:[]}]};return{d,t:JSON.stringify(d),u}};const ba={},bb={},rm=f=>fs.rmSync(f);const a=R+'/a',b=R+'/b',r=R+'/r';
const sa=()=>S.merge(a,r,ba,rm),sb=()=>S.merge(b,r,bb,rm),tx=d=>fs.readdirSync(d).filter(f=>f.endsWith('.ramure')).map(f=>JSON.parse(fs.readFileSync(p.join(d,f))).roots[0].text).sort().join();
S.put(a,D('carte1','v1',10));sa();A(sb());A.equal(tx(b),'v1');A(!sb());
S.put(b,D('carte1','v2',20));sb();sa();A.equal(tx(a),'v2');                       // modif simple
S.put(a,D('carte1','A',30));S.put(b,D('carte1','B',40));sa();sb();sa();A.equal(tx(a),'A (copie),B');A.equal(tx(b),tx(a));sa();sb();A.equal(tx(b),'A (copie),B'); // conflit
S.setTomb(a,'carte1',50);fs.rmSync(a+'/carte1.ramure');sa();sb();A.equal(tx(b),'A (copie)');A.equal(tx(r),'A (copie)'); // suppression
S.put(b,D('carte2','x',60));sb();fs.writeFileSync(r+'/carte2.ramure','{"tronq');sa();A.equal(tx(b),'A (copie),x');S.put(r,D('carte2','x',60));sa();A.equal(tx(a),'A (copie),x'); // fichier tronqué
S.setTomb(a,'carte2',70);fs.rmSync(a+'/carte2.ramure');S.put(b,D('carte2','repris',80));sa();sb();sa();A.equal(tx(a),'A (copie),repris'); // supprimée ici, modifiée ailleurs ensuite
for(const f of fs.readdirSync(r))fs.rmSync(p.join(r,f));sa();A.equal(tx(a),'A (copie),repris');A.equal(tx(r),tx(a)); // dossier vidé : rien n'est perdu
console.log('sync ok');
