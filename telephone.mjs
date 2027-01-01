// Fabrique la version iPhone dans web/ : node telephone.mjs. Une page par langue, tout dedans, sauf la lecture des PDF.
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';import {execFileSync} from 'child_process';
const A=f=>fs.readFileSync('app/'+f,'utf8'),W=f=>fs.readFileSync('telephone/'+f,'utf8'),v=JSON.parse(A('package.json')).version,out=process.argv[2]||'web';fs.mkdirSync(out,{recursive:true});
const sur=s=>s.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\!--'),sha=s=>`'sha256-${createHash('sha256').update(s).digest('base64')}'`;
const modules=['sync','compte'].map(m=>`MODS['./${m}.js']=(()=>{const module={exports:{}};${A(m+'.js')}\n;return module.exports})();`).join('\n');
const P={};for(const l of['fr','en']){const s=l==='en'?'-en':'',js=f=>fs.existsSync(`app/${f}${s}.js`)?A(`${f}${s}.js`):A(f+'.js');
  let h=A(`index${s}.html`);const corps=h.slice(h.indexOf('<body>')+6,h.indexOf('<script src')),sup=h.match(/<style>[\s\S]*?<\/style>/)?.[0]||'';
  const tel=l==='en'?execFileSync('node',['traduire.mjs','--fichier','telephone/tel.js'],{encoding:'utf8',maxBuffer:1e8}):W('tel.js');
  const code=sur([`'use strict';window.TEL={h:()=>innerHeight,occupe:()=>false};`,...['nouveautes','font','curseurs','doc','coller','importer','son','rev','exemple','accueil','app'].map(js),tel].join('\n;\n')),web=sur(W('web.js').replace('/*MODULES*/',()=>modules).replace('/*VERSION*/',v));
  P[l]=E=>`<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><title>Ramure</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'self';script-src 'self' ${sha(code)} ${sha(web)};style-src 'self' 'unsafe-inline';img-src 'self' data: blob:;font-src 'self' data:;object-src 'none';base-uri 'none';form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover,interactive-widget=overlays-content"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Ramure"><meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<meta name="theme-color" content="#fbfbfa" media="(prefers-color-scheme:light)"><meta name="theme-color" content="#18191b" media="(prefers-color-scheme:dark)"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icone-180.png"><link rel="icon" href="icone-180.png">
<!-- empreinte:${E} --><style>@font-face{font-family:x;src:local(x)}${A('style.css')}${W('tel.css')}#attente{position:fixed;inset:0;display:grid;place-items:center;padding:30px;text-align:center;background:var(--bg);z-index:30}</style>${sup}</head><body>${corps}<div id="attente"></div>
<script type="text/plain" id="code">${code}</script><script>${web}</script></body></html>`}
const E=createHash('sha256').update(P.fr('')+P.en('')+W('sw.js')+W('manifest.webmanifest')+A('pdfjs.js')).digest('hex').slice(0,16);
const put=(f,x)=>fs.writeFileSync(path.join(out,f),x);put('index.html',P.fr(E));put('en.html',P.en(E));put('sw.js',W('sw.js').replace('/*EMPREINTE*/',E));put('manifest.webmanifest',W('manifest.webmanifest'));put('pdfjs.js',A('pdfjs.js'));for(const i of['icone-180.png','icone-512.png'])fs.copyFileSync('telephone/'+i,path.join(out,i));
// l'annonce que lit l'application Android ; son numéro ne monte que si une page a changé
const F={};for(const f of['index.html','en.html','pdfjs.js','icone-180.png'])F[f]=createHash('sha256').update(fs.readFileSync(path.join(out,f))).digest('hex');let av={n:0};try{av=JSON.parse(fs.readFileSync(path.join(out,'android.json'),'utf8'))}catch{}
if(JSON.stringify(av.fichiers)!==JSON.stringify(F))put('android.json',JSON.stringify({n:Math.floor(Date.now()/1000),version:v,fichiers:F},null,1)+'\n');
console.log(v,E,fs.statSync(path.join(out,'index.html')).size,'octets');
