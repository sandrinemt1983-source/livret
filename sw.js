// Hors connexion : garde le livret sur l'appareil. Les images de l'avatar viennent de la sauvegarde, pas du site.
const V='399cc866cc',C='livret-app-'+V,F='livret-polices',B=['./','base.js?v='+V,'app.js?v='+V,'manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(B)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('livret-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const VIDE='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="#e9c9dc" stroke="#a9779b" stroke-width="2" stroke-linejoin="round"><path d="M50 22C38 40 38 60 50 74C62 60 62 40 50 22Z"/><path d="M22 40C24 60 34 72 50 74C46 58 38 46 22 40Z"/><path d="M78 40C76 60 66 72 50 74C54 58 62 46 78 40Z"/></g></svg>';
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(u.origin===location.origin&&/\/av\/[a-z]+\.webp$/.test(u.pathname)){e.respondWith(caches.open('livret-av').then(c=>c.match(u.href,{ignoreSearch:true})).then(x=>x||new Response(VIDE,{headers:{'Content-Type':'image/svg+xml','Cache-Control':'no-store'}})));return}
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(caches.open(F).then(c=>c.match(r).then(x=>x||fetch(r).then(n=>{if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}))));return}
 if(u.origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(n=>{if(n.ok){const c=n.clone();caches.open(C).then(x=>x.put('./',c))}return n}).catch(()=>caches.open(C).then(c=>c.match('./'))));return}
 e.respondWith(caches.match(r).then(x=>x||fetch(r)))});
