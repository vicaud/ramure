import {Miniflare} from 'miniflare';import fs from 'fs';import p from 'path';import A from 'assert';import {createRequire} from 'module';const require=createRequire(import.meta.url);const S=require('../app/sync.js');
const mf=new Miniflare({modules:true,scriptPath:'serveur/worker.js',compatibilityDate:'2026-01-01',d1Databases:['DB'],port:8799});const db=await mf.getD1Database('DB');for(const q of fs.readFileSync('serveur/schema.sql','utf8').split(';').map(s=>s.trim()).filter(Boolean))await db.prepare(q).run();
const U='http://127.0.0.1:8799';await mf.ready;let net=true,hook=null;const f=async(u,o)=>{if(!net)throw Error('x');if(hook&&o.method==='PUT'){const h=hook;hook=null;await h()}return fetch(u,o)};const K=require('../app/compte.js')(U,f);
const R='/tmp/tc';fs.rmSync(R,{recursive:true,force:true});const code=K.newCode();A.equal(K.norm(K.show(code).toLowerCase()+' '),code);
const pc=n=>{const local=p.join(R,n,'l'),home=p.join(R,n,'h');fs.mkdirSync(local,{recursive:true});const ref={};return{local,go:()=>K.sync({code,local,home,ref,trash:x=>fs.rmSync(x),save(){}}),put(id,t,u){const d={id,updated:u,roots:[{id:'x',text:t,x:0,y:0,children:[]}]};S.put(local,{d,t:JSON.stringify(d),u})},del(id,u){S.setTomb(local,id,u);fs.rmSync(p.join(local,id+'.ramure'))},tx:()=>fs.readdirSync(local).filter(x=>x.endsWith('.ramure')).map(x=>JSON.parse(fs.readFileSync(p.join(local,x))).roots[0].text).sort().join()}};
const a=pc('a'),b=pc('b');await A.rejects(K.check(code),/code inconnu/);await K.create(code);await K.check(code);
a.put('carte1','Secret v1',10);await a.go();await b.go();A.equal(b.tx(),'Secret v1');
const row=await db.prepare('SELECT data FROM items').first();A(!Buffer.from(row.data,'base64').toString('latin1').includes('Secret'));A(!JSON.stringify(await db.prepare('SELECT * FROM accounts').all()).includes(code));
b.put('carte1','v2',20);await b.go();await a.go();A.equal(a.tx(),'v2');
net=false;a.put('carte1','A',30);await A.rejects(a.go(),/connexion/);b.put('carte1','B',40);net=true;await b.go();await a.go();await b.go();A.equal(a.tx(),'A (copie),B');A.equal(b.tx(),a.tx()); // hors ligne des deux côtés
hook=async()=>{a.put('carte1','A2',50);await a.go()};b.put('carte1','B2',60);await b.go();await a.go();await b.go();console.log('course :',a.tx());A(a.tx().includes('A2 (copie)')&&a.tx().includes('B2'));A.equal(a.tx(),b.tx()); // envoi simultané
hook=async()=>{throw Error('coupe')};b.put('carte2','x',70);await A.rejects(b.go());net=true;b.put('carte2','x2',80);await b.go();await a.go();A(a.tx().includes('x2')&&!a.tx().includes('x (copie)')); // coupure en plein envoi
a.del('carte2',Date.now());await a.go();await b.go();A(!b.tx().includes('x2'));
for(let i=0;i<40;i++)a.put('lot'+String(i).padStart(3,'0'),'n'+i,100+i);await a.go();const c=pc('c');await c.go();A.equal(c.tx(),a.tx()); // nouvel appareil, plusieurs pages
A.equal((await fetch(U+'/v1/changes',{headers:{authorization:'Bearer '+'0'.repeat(32)+'.'+'0'.repeat(64)}})).status,401);
for(let i=0;i<9;i++)await K.create(K.newCode());await A.rejects(K.create(K.newCode()),/trop/);
await K.remove(code);await A.rejects(a.go(),/code inconnu/);A.equal((await db.prepare('SELECT count(*) n FROM items').first()).n,0);A(a.tx().length>10);
console.log('compte ok');if(process.argv[2]){await db.prepare('DELETE FROM limits').run();console.log('serveur pret');setTimeout(()=>process.exit(),180000)}else{await mf.dispose();process.exit()}
