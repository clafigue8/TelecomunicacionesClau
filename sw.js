// Service worker de NetLab2.0 (antes TeleClau): la app abre sin conexión.
// Código y páginas: primero la red (siempre la última versión); sin conexión, la copia guardada.
// Iconos y fuentes: primero la copia guardada. No toca la API de Claude ni nada que no sea GET.
const APP = "tc-app-v8", MEDIA = "tc-media-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== APP && k !== MEDIA) await caches.delete(k);
  await self.clients.claim();
})()));

// La página envía la lista de archivos que cargó para guardar ya la primera visita.
self.addEventListener("message", (e) => {
  const urls = (e.data && e.data.cache) || [];
  e.waitUntil(Promise.all(urls.map(async (u) => {
    try {
      const url = new URL(u);
      if (url.origin !== location.origin && !/^fonts\.(gstatic|googleapis)\.com$/.test(url.hostname)) return;
      const c = await caches.open(isMedia(url) ? MEDIA : APP);
      if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); }
    } catch (err) { /* sin conexión: se guardará en otra visita */ }
  })));
});

const isMedia = (url) => url.hostname === "fonts.gstatic.com" || /\/assets\/icon\//.test(url.pathname);

async function cacheFirst(req) {
  const c = await caches.open(MEDIA), hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) c.put(req, r.clone());
  return r;
}
async function networkFirst(req) {
  const c = await caches.open(APP);
  try {
    const r = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error("lenta")), 6000))]);
    if (r.ok) c.put(req, r.clone());
    return r;
  } catch (err) {
    const hit = (await c.match(req)) || (req.mode === "navigate" ? (await c.match("./")) || (await c.match("index.html")) : null);
    if (hit) return hit;
    throw err;
  }
}
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (isMedia(url)) { e.respondWith(cacheFirst(req)); return; }
  if (url.origin === location.origin || url.hostname === "fonts.googleapis.com") e.respondWith(networkFirst(req));
});
