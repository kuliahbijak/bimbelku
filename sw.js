/* =====================================================================
 * BelajarKu — sw.js (service worker)
 * Aset statis: cache-first + segarkan di latar (stale-while-revalidate).
 * Panggilan API Google Apps Script TIDAK PERNAH di-cache (selalu jaringan).
 * Naikkan VERSI setiap rilis bersama ?v= di index.html.
 * ===================================================================== */
const VERSI = '1.0.0';
const AWALAN = 'belajarku-';
const CACHE = AWALAN + VERSI;
const INTI = [
  './', './index.html', './manifest.webmanifest',
  './css/app.css?v=1.0.0',
  './js/config.js?v=1.0.0', './js/core.js?v=1.0.0', './js/api.js?v=1.0.0', './js/kit.js?v=1.0.0',
  './js/hal-umum.js?v=1.0.0', './js/hal-admin.js?v=1.0.0', './js/hal-akademik.js?v=1.0.0', './js/hal-keuangan.js?v=1.0.0',
  './js/hal-wali.js?v=1.0.0', './js/hal-ai.js?v=1.0.0', './js/hal-notif.js?v=1.0.0', './js/app.js?v=1.0.0',
  './assets/favicon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/apple-touch-icon.png'
];
const LUAR_BOLEH = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', function (ev) {
  ev.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(INTI); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf(AWALAN) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (ev) {
  const req = ev.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  /* API Apps Script, Drive, YouTube, login Google: selalu langsung ke jaringan */
  if (/(^|\.)google(usercontent)?\.com$|youtube|ytimg|googleapis\.com$/.test(url.hostname) && LUAR_BOLEH.indexOf(url.hostname) === -1) return;
  const sendiri = url.origin === self.location.origin;
  if (!sendiri && LUAR_BOLEH.indexOf(url.hostname) === -1) return;
  /* navigasi: index dari cache bila offline */
  if (req.mode === 'navigate') {
    ev.respondWith(fetch(req).then(function (r) { const salin = r.clone(); caches.open(CACHE).then(function (c) { c.put('./index.html', salin); }); return r; })
      .catch(function () { return caches.match('./index.html'); }));
    return;
  }
  ev.respondWith(caches.match(req).then(function (ada) {
    const segar = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) { const salin = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, salin); }); } return r; }).catch(function () { return ada; });
    return ada || segar;
  }));
});
self.addEventListener('message', function (ev) { if (ev.data === 'lewati-tunggu') self.skipWaiting(); });
