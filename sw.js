// Macht die App offline nutzbar. Bei jeder Änderung an der App APP erhöhen, bei neuen Modellen OCR (auch in app.js).
const APP = 'app-4', OCR = 'ocr-1';
const SHELL = ['./', 'style.css', 'app.js', 'search.js', 'parse.js', 'export.js', 'scan.js', 'scanner.js', 'scan-worker.js', 'vendor/qr-worker.js', 'vendor/zxing_reader.wasm', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/latin.woff2', 'fonts/latin-ext.woff2', 'fonts/cyrillic.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => /^(app|ocr)-/.test(n) && n !== APP && n !== OCR).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
