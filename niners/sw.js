// Niners Sweep service worker.
// Pages, code and styles: network first, so updates show up right away; the cached copy is used offline.
// Fonts and icons: cache first, since they never change.
// Bump the version in C on every release so old caches get cleared.
const C='niners-v7';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png',
  './css/fonts.css','./css/app.css',
  './js/diag.js','./js/core.js','./js/rewards.js','./js/scores.js','./js/trivia.js','./js/battle.js','./js/kick.js','./js/gameday.js','./js/live.js','./js/social.js','./js/online.js','./js/app.js',
  './fonts/graduate-latin-400-normal.woff2','./fonts/barlow-latin-400-normal.woff2','./fonts/barlow-latin-600-normal.woff2','./fonts/barlow-latin-800-normal.woff2',
  './fonts/barlow-condensed-latin-600-normal.woff2','./fonts/barlow-condensed-latin-800-normal.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('niners-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==location.origin)return;
  const fresh=req.mode==='navigate'||/\.(html|js|css|webmanifest)$/.test(url.pathname)||url.pathname.endsWith('/');
  if(fresh){
    e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r})
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('./index.html'):Response.error()))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return r})));
});
