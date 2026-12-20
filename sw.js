/* Service Worker سایت «ملی با ما»
   - صفحه و آیکون‌ها کش می‌شن تا اپ بدون اینترنت هم باز بشه
   - قیمت‌ها و درخواست‌های سایت‌های دیگه هیچ‌وقت کش نمی‌شن (همیشه از شبکه) */
var CACHE = "melibama-v3";
var SHELL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;      /* tgju، نوبیتکس، فاویکون‌ها و ... مستقیم از شبکه */
  if (url.pathname.endsWith("/prices.json")) return; /* قیمت همیشه تازه */

  if (req.mode === "navigate") {
    /* اول شبکه (نسخه‌ی جدید)، اگه نبود نسخه‌ی کش‌شده */
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put("index.html", copy); });
        return res;
      }).catch(function () { return caches.match("index.html"); })
    );
    return;
  }

  /* بقیه (آیکون‌ها و manifest): اول کش، بعد شبکه */
  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      });
    })
  );
});
