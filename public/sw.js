// 1) ImgBB chobi cache (aar network-e jay na, offline-eo dekha jay)  2) Notification dekhano ar click korle app-e niye jaoa. (Tab bondho thakle push ashe na.)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const id = event.notification.data?.id;
    event.waitUntil(
        self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
            const open = list.find((c) => "focus" in c);
            if (open) {
                open.postMessage({ type: "open-chat", id });
                return open.focus();
            }
            return self.clients.openWindow("/");
        })
    );
});

const IMAGE_CACHE = "kb-images-v2";
const MAX_IMAGES = 250;

self.addEventListener("activate", (event) =>
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("kb-images-") && k !== IMAGE_CACHE).map((k) => caches.delete(k))))
    )
);

self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET" || req.destination !== "image") return;
    let url;
    try {
        url = new URL(req.url);
    } catch {
        return;
    }
    if (url.protocol !== "https:" || !url.hostname.endsWith(".ibb.co")) return;
    event.respondWith(cachedImage(req));
});

// ImgBB chobi kokhono bodlay na, tai cache-first
async function cachedImage(req) {
    const cache = await caches.open(IMAGE_CACHE);
    const hit = await cache.match(req.url);
    if (hit) return hit;
    try {
        // CORS header thakle cache kora jay (opaque response onek quota khay)
        const res = await fetch(req.url, { mode: "cors", credentials: "omit" });
        if (res.ok) {
            await cache.put(req.url, res.clone());
            trim(cache);
            return res;
        }
    } catch {
        // CORS na dile ager moto sadharon vabe anbo
    }
    return fetch(req);
}

// puron gulo age bad (cache-er serial-e)
async function trim(cache) {
    const keys = await cache.keys();
    await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_IMAGES)).map((k) => cache.delete(k)));
}
