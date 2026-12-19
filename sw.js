/* Multiply Mayhem service worker.
   Versioned cache: bump CACHE_VERSION on every release so old files are
   cleaned up. Navigations are network-first so users are never trapped on
   an old version; static assets are cache-first for instant offline play. */
const CACHE_VERSION = "mm-v9";
const CORE_ASSETS = [
  ".",
  "index.html",
  "styles.css",
  "app.js",
  "manifest.webmanifest",
  "offline.html",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/favicon.ico",
  "characters/kade.webp",
  "characters/lyra.webp",
  "characters/zola.webp",
  "characters/dante.webp",
  "characters/mira.webp",
  "characters/soren.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      /* cache:"reload" bypasses the HTTP cache, so an update can never
         precache the previous release's files into the new cache. */
      Promise.all(CORE_ASSETS.map((url) => cache.add(new Request(url, { cache: "reload" }))))
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      /* Only our own caches: other apps on this origin (e.g. Binify)
         keep their offline caches. */
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("mm-") && k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          /* Only the app shell may refresh the cached index; visiting
             offline.html (or any other page) must not poison it. */
          const isShell = url.pathname.endsWith("/") || url.pathname.endsWith("/index.html");
          if (response && response.ok && isShell) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put("index.html", copy));
          }
          return response;
        })
        .catch(() =>
          caches.match("index.html", { ignoreSearch: true })
            .then((cached) => cached || caches.match("offline.html"))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
