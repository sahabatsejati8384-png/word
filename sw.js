// Service worker: aplikasi + font tetap bisa dibuka offline.
// Naikkan nomor VERSI setiap kali index.html diperbarui.
const VERSI = 'v2';
const CACHE = 'word-' + VERSI;
const CACHE_LUAR = 'word-luar-v2'; // font Google
const INTI = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

// Simpan semua CSS font + semua file font (.woff2) yang disebut di dalamnya
async function simpanFont() {
  const cache = await caches.open(CACHE_LUAR);
  const html = await (await fetch('./index.html', { cache: 'no-store' })).text();
  const cssUrls = [...html.matchAll(/https:\/\/fonts\.googleapis\.com\/css2\?[^"']+/g)].map(m => m[0].replace(/&amp;/g, '&'));
  for (const u of cssUrls) {
    try {
      const res = await fetch(u, { mode: 'cors' });
      if (!res.ok) continue;
      const css = await res.clone().text();
      await cache.put(u, res);
      const files = [...new Set([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map(m => m[1]))];
      for (const f of files) {
        try { if (!(await cache.match(f))) await cache.add(new Request(f, { mode: 'cors' })); } catch (e) {}
      }
    } catch (e) {}
  }
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(INTI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CACHE_LUAR).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => { e.waitUntil(simpanFont().catch(() => {})); })
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return res; })
        .catch(() => caches.match('./index.html').then(m => m || caches.match('./')))
    );
    return;
  }

  if (u.origin === location.origin) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res;
    })));
    return;
  }

  // Font Google: cache dulu (abaikan mode/Vary), jaringan sebagai cadangan
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE_LUAR).then(c => c.match(r.url, { ignoreVary: true }).then(m => {
      if (m) return m;
      return fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r.url, res.clone()); return res; });
    })));
  }
});
