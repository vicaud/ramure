// Fabrique la version anglaise : seuls les textes visibles changent, le code reste le même.
// anglais.txt : « français|anglais », une ligne par texte. node traduire.mjs [--verifier]
import fs from 'fs';import * as acorn from 'acorn';
const D=new Map(fs.readFileSync('anglais.txt','utf8').trim().split('\n').map(l=>{const i=l.lastIndexOf('|');return[l.slice(0,i),l.slice(i+1)]})),vus=new Set(),oublis=new Set();
const seg=(s,q)=>s.replace(/^(\s*)([\s\S]*?)(\s*)$/,(m,a,x,b)=>{const y=D.get(x);if(y===undefined){if(/[à-ÿÀ-Ý«»]/.test(x)&&/[a-zà-ÿ«»]/.test(x)&&!/^Aéœ|\[|\\|function|^\W+$/.test(x))oublis.add(x);return m}vus.add(x);return(/^”/.test(y)?'':a)+(q==="'"?y.replace(/'/g,"\\'"):y)+(/“$/.test(y)?'':b)});
const attr=(x,q)=>x.replace(/((?:title|placeholder|aria-label|alt)=")([^"]*)/g,(m,a,v)=>a+seg(v,q));
const texte=(s,q)=>s.split(/(<[^>]*>|<[^>]*$|^[^<>]*"[^<>]*>)/).map((x,i)=>i%2?attr(x,q):/(?:title|placeholder|aria-label)="/.test(x)?attr(x,q):seg(x,q)).join('');
function js(s){let o='',p=0;for(const t of acorn.tokenizer(s,{ecmaVersion:'latest'})){const c=t.type.label;if(c!=='string'&&c!=='template')continue;const d=c==='string'?1:0,q=c==='string'?s[t.start]:'`';o+=s.slice(p,t.start+d)+texte(s.slice(t.start+d,t.end-d),q);p=t.end-d}return o+s.slice(p)}
// --fichier x : la traduction part sur la sortie, sans rien écrire
if(process.argv[2]==='--fichier'){process.stdout.write(js(fs.readFileSync(process.argv[3],'utf8')));process.exit(0)}
let faux=0;const ecrire=(f,t)=>{if(process.argv.includes('--verifier')){if(fs.readFileSync('app/'+f,'utf8')!==t){console.log('à refaire :',f);faux=1}}else fs.writeFileSync('app/'+f,t)};
for(const f of['app','doc','rev','nouveautes','importer','accueil','creer'])ecrire(f+'-en.js',js(fs.readFileSync(`app/${f}.js`,'utf8')));
let h=fs.readFileSync('app/index.html','utf8').replace('lang="fr"','lang="en"').replace(/src="(app|doc|rev|nouveautes|importer|accueil|creer)\.js"/g,'src="$1-en.js"');h=h.split(/(<[^>]*>)/).map((x,i)=>i%2?x.replace(/((?:title|placeholder|aria-label)=")([^"]*)/g,(m,a,v)=>a+seg(v)):seg(x)).join('').replace('</head>','<style>.blk.vide:after{content:"Title"}.blk.note.vide:after{content:"Write here…"}</style></head>');ecrire('index-en.html',h);
js(fs.readFileSync('telephone/tel.js','utf8'));
if(oublis.size){console.log('sans traduction :\n'+[...oublis].join('\n'));faux=1}
const inutiles=[...D.keys()].filter(k=>!vus.has(k));if(inutiles.length)console.log('inutilisés :',inutiles.join(' / '));
process.exit(faux);
