// Ramure hors connexion : la version installée s'ouvre tout de suite, la suivante se prépare derrière.
const V='7c48f211a529c15a',NOM='ramure-'+V,PAGES=['index.html','en.html'],RESTE=['pdfjs.js','manifest.webmanifest','icone-180.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(NOM);for(const f of PAGES){const r=await fetch(f+'?v='+V,{cache:'reload'}),t=await r.clone().text();if(!r.ok||!t.includes('empreinte:'+V))throw Error('pas encore en ligne');await c.put(f,r)}
  for(const f of RESTE){const r=await fetch(f+'?v='+V,{cache:'reload'});if(!r.ok)throw Error(f);await c.put(f,r)}await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('ramure-')&&k!==NOM)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),d=new URL(self.registration.scope);if(e.request.method!=='GET'||u.origin!==d.origin||!u.pathname.startsWith(d.pathname))return;const f=u.pathname.slice(d.pathname.length)||'index.html';if(![...PAGES,...RESTE].includes(f))return;
  e.respondWith(caches.open(NOM).then(c=>c.match(f)).then(r=>r||fetch(e.request)))});
