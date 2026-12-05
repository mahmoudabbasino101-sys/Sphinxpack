/* Service Worker خاص بصفحة الأدمن بس (عشان تتثبّت كتطبيق).
   مقصود إنه بسيط: بيثبّت الصفحة والأيقونات أوفلاين كغلاف بس،
   وأي بيانات (منتجات/طلبات) بتتجاب دايمًا لايف من الإنترنت ومن Firebase،
   فمفيش خطر إنك تشوف بيانات قديمة أو مخزّنة غلط. */
const CACHE = "sphinxpack-admin-shell-v1";
const SHELL = [
  "admin.html",
  "assets/admin.css",
  "assets/admin.js",
  "assets/images/admin-icon-192.png",
  "assets/images/admin-icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // بيانات Firebase ومنتجات/طلبات: على طول من الإنترنت، من غير أي كاش
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(e.request).then((cached) => {
      const fresh = fetch(e.request)
        .then((res) => {
          if (res && res.ok) caches.open(CACHE).then((c) => c.put(e.request, res.clone()));
          return res;
        })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
