// Service worker: app shell cache + runtime cache for fonts.
// هر بار که فایل‌ها را عوض کردی، این عدد را بالا ببر تا کش قدیمی پاک شود.
const VERSION = "v3";
const SHELL = `moghzestan-shell-${VERSION}`;
const RUNTIME = `moghzestan-runtime-${VERSION}`;
const FILES = [
  "./", "./index.html", "./pwa.js", "./manifest.webmanifest",
  "./favicon.ico", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => ![SHELL, RUNTIME].includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never cache Supabase API calls
  if (url.hostname.endsWith(".supabase.co")) return;

  // Pages: network first, fall back to cache (so updates show up, and offline still works)
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(SHELL).then(c => c.put("./index.html", copy));
        return res;
      }).catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Everything else (own files, Google Fonts): stale-while-revalidate
  e.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req).then(res => {
        if (res && (res.ok || res.type === "opaque")) {
          const copy = res.clone();
          caches.open(RUNTIME).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
