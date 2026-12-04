const SHELL = [
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
] as const;

export function shellFiles(): string[] {
  return [...SHELL];
}

export function workerScriptUrl(base: string, pageHref: string): string {
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return new URL(`${prefix}sw.js`, pageHref).href;
}

export function serviceWorkerSource(files: readonly string[]): string {
  const precache = files.map(relativeSitePath);
  const cacheName = `picture-puzzle-${fnv(precache.join("|"))}`;
  return `const CACHE = ${JSON.stringify(cacheName)};
const PRECACHE = ${JSON.stringify(precache)};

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
`;
}

function relativeSitePath(file: string): string {
  if (!file.startsWith("./") || file.includes("..") || file.includes("\\") || file.includes("://") || /\s/.test(file)) {
    throw new Error(`Offline file must stay inside this site folder (${file})`);
  }
  return file;
}

function fnv(value: string): string {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}
