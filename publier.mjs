// Prépare une mise à jour : node publier.mjs [dossier de sortie]
// Le numéro vient de app/package.json et les nouveautés de app/nouveautes.js.
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {createHash} from 'crypto';
const out=process.argv[2]||'maj',src=process.argv[3]||'app',v=JSON.parse(fs.readFileSync(src+'/package.json')).version;
const lis=f=>new Function(fs.readFileSync(`${src}/${f}.js`,'utf8')+';return NOUV')(),N=lis('nouveautes'),E=lis('nouveautes-en');if(N[0][0]!==v)throw Error(`nouveautes.js commence par ${N[0][0]}, pas par ${v}`);
const fichiers={};for(const f of fs.readdirSync(src).sort())if(/^[A-Za-z0-9-]+\.(js|css|html|png|json|txt)$/.test(f)&&f!=='boot.js')fichiers[f]=fs.readFileSync(path.join(src,f)).toString('base64');
const b=zlib.gzipSync(JSON.stringify({version:v,fichiers}),{level:9}),nom=`ramure-${v}.json.gz`,electron=+/electronVersion:'(\d+)/.exec(fs.readFileSync('pack.mjs','utf8'))[1];
fs.mkdirSync(out,{recursive:true});for(const f of fs.readdirSync(out))if(/^ramure-.*\.json\.gz$/.test(f))fs.rmSync(path.join(out,f));fs.writeFileSync(path.join(out,nom),b);
fs.writeFileSync(path.join(out,'derniere.json'),JSON.stringify({version:v,date:N[0][1],notes:N[0][2],notes_en:E[0][2],electron,fichier:nom,taille:b.length,sha256:createHash('sha256').update(b).digest('hex')},null,1)+'\n');
console.log(v,b.length,'octets');
