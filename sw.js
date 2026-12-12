// Service worker: aplikasi tetap bisa dibuka offline.
// Naikkan nomor VERSI setiap kali index.html diperbarui.
const VERSI = 'v4';
const CACHE = 'word-' + VERSI;
const CACHE_LUAR = 'word-luar'; // font Google dll.
const INTI = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(INTI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CACHE_LUAR).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  // version.json: selalu dari jaringan (jangan di-cache)
  if (u.origin === location.origin && u.pathname.endsWith('/version.json')) return;

  // Halaman: coba jaringan dulu (agar update cepat), jika offline pakai cache
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return res; })
        .catch(() => caches.match('./index.html').then(m => m || caches.match('./')))
    );
    return;
  }

  // File sendiri: cache dulu
  if (u.origin === location.origin) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res;
    })));
    return;
  }

  // Font Google: simpan saat pertama kali online, lalu pakai dari cache
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE_LUAR).then(c => c.match(r).then(m => {
      const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => m);
      return m || net;
    })));
  }
});
