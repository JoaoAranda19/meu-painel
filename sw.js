/* Service worker do Meu painel: guarda o app no aparelho para funcionar offline. */
const CACHE = 'meu-painel-76b846a995';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  // cache:'reload' ignora o cache HTTP, para a versão nova não vir velha
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Responde do cache na hora e atualiza em segundo plano (a versão nova aparece na próxima abertura). */
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const salvo = await cache.match(req, {ignoreSearch: true});
    const rede = fetch(req).then(r => { if(r && r.ok) cache.put(req, r.clone()); return r; }).catch(() => null);
    if(salvo){ e.waitUntil(rede); return salvo; }
    const r = await rede;
    return r || (req.mode === 'navigate' ? cache.match('./index.html') : Response.error());
  }));
});
