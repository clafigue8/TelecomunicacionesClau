// Telecomall se unió a TeleClau. Este service worker sustituye al antiguo: se da de baja y lleva las
// pestañas abiertas a la app única. No borra cachés: compartían nombre con las de TeleClau, que limpia las viejas.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(new URL("../#inicio", self.registration.scope).href);
})()));
