/* Sunspire PWA Service Worker
   - Cache-first for immutable painted .webp art & icons (fast loads + offline play).
   - Network-first for HTML/CSS/JS/manifest so balance updates roll out automatically. */
const ART_CACHE = "sunspire-art-v1";
const APP_CACHE = "sunspire-app-v2";
const CORE_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./sunspire_core.css",
  "./host.js",
  "./manifest.json",
  "./games/sfx.js",
  "./games/qrcode.js",
  "./games/dungeon_atlas.js",
  "./games/dungeon_data.js",
  "./games/desk_dungeon.js",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) => cache.addAll(CORE_FILES)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== ART_CACHE && k !== APP_CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for art assets (.webp / .png)
  if (url.pathname.includes("/assets/")) {
    event.respondWith(
      caches.open(ART_CACHE).then((cache) =>
        cache.match(event.request).then((hit) => {
          if (hit) return hit;
          return fetch(event.request).then((resp) => {
            if (resp && resp.ok) cache.put(event.request, resp.clone());
            return resp;
          });
        })
      )
    );
    return;
  }

  // Network-first for game code & HTML so updates land automatically
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(APP_CACHE).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
