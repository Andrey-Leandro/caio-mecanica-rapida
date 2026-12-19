const key = "caio-v1";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(key)
      .then((c) =>
        c.addAll(["/", "/identidade.webp", "/logo.png", "/caio.png"]),
      )
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) => e.waitUntil(self.clients.claim());
self.onfetch = (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (
    u.origin !== location.origin ||
    r.method !== "GET" ||
    (!["/", "/identidade.webp", "/logo.png", "/caio.png"].includes(
      u.pathname,
    ) &&
      !u.pathname.startsWith("/assets/"))
  )
    return;
  e.respondWith(
    fetch(r)
      .then(async (res) => {
        if (res.ok && !u.search)
          await (await caches.open(key)).put(r, res.clone());
        return res;
      })
      .catch(() => caches.match(u.pathname)),
  );
};
