// Offline support for the games. Pages: network first, so a new version shows up as soon as
// the device is online; the cached copy is used offline. Fonts and icons: cache first.
// Bump VERSION when files are added or removed.
const VERSION='jeux-v5';
const FILES=["./", "index.html", "2048.html", "anagrammes.html", "chansons.html", "cible.html", "contraires.html", "FreeCell.html", "frise.html", "klondike.html", "labyrinthe.html", "napier.html", "Mots%20m%C3%AAl%C3%A9s.html", "potager.html", "spider.html", "sudoku.html", "demineur.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const fonts=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(u.origin!==location.origin&&!fonts)return;
  if(fonts||u.pathname.includes('/icons/')){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
      if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(VERSION).then(ca=>ca.put(r,c))}
      return res;
    })));
    return;
  }
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const c=res.clone();caches.open(VERSION).then(ca=>ca.put(r,c))}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
