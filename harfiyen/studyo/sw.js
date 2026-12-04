// Generated at build time — caches the Harfiyen app shell for full offline use.
const CACHE_NAME = "harfiyen-shell-be2c6f4e0e-17f0ada078";
const CACHE_PREFIX = "harfiyen-shell-be2c6f4e0e-";
const BUILD_ID = "mx909sml";
const APP_BASE = "/video/harfiyen/studyo/";
const APP_INDEX = APP_BASE + "index.html";
const PRECACHE = ["/video/harfiyen/studyo/","/video/harfiyen/studyo/apple-touch-icon.png","/video/harfiyen/studyo/assets/anton-latin-400-normal-Byf51wtH.woff2","/video/harfiyen/studyo/assets/anton-latin-ext-400-normal-SyiqE2Jt.woff2","/video/harfiyen/studyo/assets/asr.worker-rixMdngh.js","/video/harfiyen/studyo/assets/bangers-latin-400-normal-DeHY8Ncq.woff2","/video/harfiyen/studyo/assets/bangers-latin-ext-400-normal-7BLmjjiv.woff2","/video/harfiyen/studyo/assets/bebas-neue-latin-400-normal-9mHNbWWO.woff2","/video/harfiyen/studyo/assets/bebas-neue-latin-ext-400-normal-DWiEslNC.woff2","/video/harfiyen/studyo/assets/faces.worker-BUNQOF1X.js","/video/harfiyen/studyo/assets/google-sans-flex-latin-ext-wght-normal-C0VXOeWd.woff2","/video/harfiyen/studyo/assets/google-sans-flex-latin-wght-normal-CRMKv9uI.woff2","/video/harfiyen/studyo/assets/index-C42P3f6S.js","/video/harfiyen/studyo/assets/index-De9R97NN.css","/video/harfiyen/studyo/assets/inter-cyrillic-ext-wght-normal-BOeWTOD4.woff2","/video/harfiyen/studyo/assets/inter-cyrillic-wght-normal-DqGufNeO.woff2","/video/harfiyen/studyo/assets/inter-greek-ext-wght-normal-DlzME5K_.woff2","/video/harfiyen/studyo/assets/inter-greek-wght-normal-CkhJZR-_.woff2","/video/harfiyen/studyo/assets/inter-latin-ext-wght-italic-0pjOp8NU.woff2","/video/harfiyen/studyo/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2","/video/harfiyen/studyo/assets/inter-latin-wght-italic-DpCbqKDY.woff2","/video/harfiyen/studyo/assets/inter-latin-wght-normal-Dx4kXJAl.woff2","/video/harfiyen/studyo/assets/inter-vietnamese-wght-normal-CBcvBZtf.woff2","/video/harfiyen/studyo/assets/literata-latin-ext-wght-italic-CC1SwlwQ.woff2","/video/harfiyen/studyo/assets/literata-latin-ext-wght-normal-BnEbWgdZ.woff2","/video/harfiyen/studyo/assets/literata-latin-wght-italic-Bm_GJfSc.woff2","/video/harfiyen/studyo/assets/literata-latin-wght-normal-DLxlUchJ.woff2","/video/harfiyen/studyo/assets/luckiest-guy-latin-400-normal-dJClyBWO.woff2","/video/harfiyen/studyo/assets/luckiest-guy-latin-ext-400-normal-Dzj4o2hI.woff2","/video/harfiyen/studyo/assets/montserrat-latin-ext-wght-italic-C8utfXoj.woff2","/video/harfiyen/studyo/assets/montserrat-latin-ext-wght-normal-BsZE-iaG.woff2","/video/harfiyen/studyo/assets/montserrat-latin-wght-italic-jzfX-GOl.woff2","/video/harfiyen/studyo/assets/montserrat-latin-wght-normal-l_AIctKy.woff2","/video/harfiyen/studyo/assets/mt.worker-QoYsMGXT.js","/video/harfiyen/studyo/assets/ort-wasm-simd-threaded.asyncify-CGX8rfbW.mjs","/video/harfiyen/studyo/assets/ort-wasm-simd-threaded.asyncify-D5D0fo7z.wasm","/video/harfiyen/studyo/assets/poppins-latin-800-italic-B-yag6pl.woff2","/video/harfiyen/studyo/assets/poppins-latin-800-normal-Bd8-pIP1.woff2","/video/harfiyen/studyo/assets/poppins-latin-ext-800-italic-CC1kBym6.woff2","/video/harfiyen/studyo/assets/poppins-latin-ext-800-normal-CDgOlX-1.woff2","/video/harfiyen/studyo/assets/render.worker-CyqYzz7S.js","/video/harfiyen/studyo/assets/schibsted-grotesk-latin-ext-wght-italic-DXGbHdV-.woff2","/video/harfiyen/studyo/assets/schibsted-grotesk-latin-ext-wght-normal-hsMS0n0O.woff2","/video/harfiyen/studyo/assets/schibsted-grotesk-latin-wght-italic-DtRJvQ1U.woff2","/video/harfiyen/studyo/assets/schibsted-grotesk-latin-wght-normal-Bb8VGrTG.woff2","/video/harfiyen/studyo/assets/speakers.worker-PCN-JZkN.js","/video/harfiyen/studyo/assets/src-uYlbGspW.js","/video/harfiyen/studyo/assets/tts.worker-BoCtJiVI.js","/video/harfiyen/studyo/assets/wave.worker-p3iX_kd3.js","/video/harfiyen/studyo/brand/harfiyen-logo-light.png","/video/harfiyen/studyo/brand/harfiyen-logo.png","/video/harfiyen/studyo/brand/harfiyen-mark-light.png","/video/harfiyen/studyo/brand/harfiyen-mark.png","/video/harfiyen/studyo/favicon-16.png","/video/harfiyen/studyo/favicon-32.png","/video/harfiyen/studyo/icon-512.png","/video/harfiyen/studyo/index.html","/video/harfiyen/studyo/models/duyu-small/model.json","/video/harfiyen/studyo/models/seda-formatter/model.json","/video/harfiyen/studyo/models/seda-v0.2/model.json"];

// The files of this build, by the path a request has (percent-encoded as the browser sends it).
const SHELL = new Set(PRECACHE.map((p) => new URL(p, self.location.origin).pathname));

// Only the file that was asked for is kept: HTML for a page, anything but HTML otherwise. A host that answers a
// path it does not have with the app's page (status 200) would otherwise leave that page cached as a script or
// a manifest until the next build.
function keep(res, path) {
  if (!res.ok) return false;
  const html = (res.headers.get("content-type") || "").includes("text/html");
  return html === (path === APP_BASE || path.endsWith(".html"));
}

function cleanResponse(res) {
  if (!res.redirected) return res;
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          PRECACHE.map((url) =>
            fetch(url, { cache: "reload" })
              .then((res) => (keep(res, url) ? cache.put(url, cleanResponse(res)) : undefined))
              .catch(() => undefined),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then((clients) => clients.forEach((c) => c.postMessage({ type: "sw-build", id: BUILD_ID }))),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Model weights and the large ONNX WASM binary live in "seda-models-v1" (modelStore.ts).
  if (
    url.pathname.endsWith(".onnx") ||
    url.pathname.endsWith(".bin") ||
    url.pathname.includes("ort-wasm-simd-threaded.asyncify.wasm") ||
    (url.pathname.includes("/models/") && !url.pathname.endsWith("/model.json"))
  ) {
    return;
  }

  // Navigation and model.json: try network first for fresh updates, fall back to cache when offline.
  if (req.mode === "navigate" || url.pathname.endsWith("/model.json")) {
    event.respondWith(
      fetch(req)
        .then(async (res) => {
          // The app's page is kept as /index.html; another page (/mcp) under its own path, so it never takes the app's place.
          const key = req.mode === "navigate" && (url.pathname === APP_BASE || url.pathname === APP_INDEX) ? APP_INDEX : url.pathname;
          if (keep(res, key)) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(key, cleanResponse(res.clone())).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const hit =
            (await cache.match(url.pathname)) ||
            (req.mode === "navigate" ? (await cache.match(APP_INDEX)) || (await cache.match(APP_BASE)) : undefined);
          if (hit) return hit;
          throw new Error("Offline");
        }),
    );
    return;
  }

  // Not a file of this build (an older build's chunk asked for by a tab still running it, say): straight to the
  // network, and nothing is kept.
  if (!SHELL.has(url.pathname)) return;

  // App shell assets (JS, workers, .mjs, CSS, fonts, icons): Cache-First.
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const hit = (await cache.match(url.pathname)) || (await cache.match(req));
      if (hit) return hit;
      const res = await fetch(req);
      if (keep(res, url.pathname)) cache.put(url.pathname, cleanResponse(res.clone())).catch(() => {});
      return res;
    }),
  );
});
