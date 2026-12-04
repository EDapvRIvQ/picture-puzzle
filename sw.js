const CACHE = "picture-puzzle-7c28fdaa";
const PRECACHE = ["./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png","./assets/index-BwtfLLvb.css","./assets/index-CVpaavoR.js"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;
  event.respondWith(load(request));
});

async function load(request) {
  const cache = await caches.open(CACHE);
  if (request.mode === "navigate") {
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected) {
        await cache.put("./index.html", response.clone());
      }
      return response;
    } catch (error) {
      const page = await cache.match("./index.html");
      if (page) return page;
      throw error;
    }
  }
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && !response.redirected) {
    await cache.put(request, response.clone());
  }
  return response;
}
