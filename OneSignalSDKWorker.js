/* OneSignal + Offline Cache Worker (Root Scope) */
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

const CACHE = "ordered-pro-ultra-cache-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./admin.html",
  "./sales.html",
  "./warehouse.html",
  "./order.html",
  "./styles.css",
  "./firebase.js",
  "./app.js",
  "./guard.js",
  "./utils.js",
  "./admin.js",
  "./sales.js",
  "./warehouse.js",
  "./order.js",
  "./manifest.json",
  "./config.js",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()).catch(()=>{})
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try{
        const keys = await caches.keys();
        await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
      }catch{}
      await self.clients.claim();
    })()
  );
});

// Cache-first for same-origin GET requests (do not interfere with OneSignal/push)
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Only handle same-origin assets/pages
  if (url.origin !== self.location.origin) return;

  // Never cache Firestore / auth / dynamic api (none here, but keep safe)
  if (url.pathname.includes("/__/") || url.pathname.includes("firebase")) return;

  event.respondWith(
    (async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try{
        const res = await fetch(req);
        const cache = await caches.open(CACHE);
        cache.put(req, res.clone()).catch(()=>{});
        return res;
      }catch{
        // Offline fallback to app shell
        return (await caches.match("./index.html")) || Response.error();
      }
    })()
  );
});

// Improve notification click behavior (works for both OneSignal + local notifications)
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = "./warehouse.html";
  event.waitUntil(
    (async () => {
      const allClients = await clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of allClients) {
        if (client.url.includes("warehouse.html")) {
          return client.focus();
        }
      }
      return clients.openWindow(target);
    })()
  );
});
