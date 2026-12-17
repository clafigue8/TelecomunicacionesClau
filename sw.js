// Service worker de Telecomall: la web funciona sin conexión.
// - Páginas, código y estilos: primero la red (siempre la última versión); sin conexión, la copia guardada.
// - Iconos y fuentes: primero la copia guardada.
// No toca las peticiones a la API de Claude ni nada que no sea GET.
const APP = "tc-app-v1", MEDIA = "tc-media-v1";
const CORE = ["./", "index.html", "css/styles.css", "js/app.js", "js/calc.js", "js/labs.js", "js/problems.js", "js/store.js", "js/diag.js", "js/claude.js",
  "js/data/index.js", "js/data/glosario.js", "js/data/fase1.js", "js/data/fase2.js", "js/data/fase3.js", "js/data/fase4.js", "js/data/fase5.js", "js/data/fase6.js",
  "manifest.webmanifest", "assets/icon/icon.svg"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(APP).then((c) => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== APP && k !== MEDIA) await caches.delete(k);
  await self.clients.claim();
})()));

const isMedia = (url) => url.hostname === "fonts.gstatic.com" || url.hostname === "fonts.googleapis.com" || /\/assets\//.test(url.pathname);

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin && !isMedia(url)) return;
  if (isMedia(url)) {
    e.respondWith(caches.open(MEDIA).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone());
      return r;
    }));
    return;
  }
  e.respondWith(caches.open(APP).then(async (c) => {
    try {
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone());
      return r;
    } catch {
      return (await c.match(req, { ignoreSearch: true })) || (await c.match("index.html"));
    }
  }));
});
