// Nubo Transfer: guarda en el disco lo que la página va descifrando (sin tenerlo entero en memoria). La página le pasa
// los trozos ya descifrados por un MessageChannel y este service worker se los da al navegador como una descarga normal.
'use strict';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
var pending = new Map();
self.addEventListener('message', function (e) {
  var d = e.data;
  if (!d || d.type !== 'dl' || !e.ports[0]) return;
  var port = e.ports[0], ctrl;
  var stream = new ReadableStream({
    start: function (c) { ctrl = c; },
    cancel: function () { port.postMessage({ cancel: true }); }
  });
  port.onmessage = function (m) {
    var x = m.data;
    if (x.chunk) ctrl.enqueue(new Uint8Array(x.chunk));
    else if (x.done) ctrl.close();
    else if (x.abort) ctrl.error(new Error('cancelado'));
  };
  pending.set(String(d.id), { stream: stream, name: String(d.name || 'archivo'), size: d.size });
  setTimeout(function () { pending.delete(String(d.id)); }, 120000);
  port.postMessage({ ready: true });
});
self.addEventListener('fetch', function (e) {
  var m = new URL(e.request.url).pathname.match(/\/dl\/([\w-]+)$/);
  if (!m || !pending.has(m[1])) return;
  var p = pending.get(m[1]);
  pending.delete(m[1]);
  var h = { 'Content-Type': 'application/octet-stream', 'Content-Security-Policy': "default-src 'none'",
    'Content-Disposition': "attachment; filename*=UTF-8''" + encodeURIComponent(p.name) };
  if (typeof p.size === 'number' && p.size >= 0) h['Content-Length'] = String(p.size);
  e.respondWith(new Response(p.stream, { headers: h }));
});
