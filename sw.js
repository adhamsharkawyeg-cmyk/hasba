/* حسبة — كاش بسيط عشان التطبيق يفتح من غير نت */
const CACHE = "hasba-v11";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
/* إشعارات الخلفية: بتيجي من سيرفر الإشعارات */
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { try { d = { body: e.data.text() }; } catch (__) {} }
  const title = d.title || "حسبة";
  const body = d.body || "";
  e.waitUntil(self.registration.showNotification(title, {
    body: body, icon: "./icon-192.png", badge: "./icon-192.png",
    dir: "rtl", lang: "ar", tag: "hasba-daily", data: { url: "./index.html" }
  }));
  if (d.ack && d.id) {
    e.waitUntil(fetch(d.ack, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: d.id, ok: true, title: title, body: body, at: new Date().toISOString(), ua: navigator.userAgent })
    }).catch(() => {}));
  }
});

/* لما يدوس على التنبيه يفتح التطبيق */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window", includeUncontrolled:true}).then(list => {
    for (const c of list) { if ("focus" in c) return c.focus(); }
    return clients.openWindow("./index.html");
  }));
});
