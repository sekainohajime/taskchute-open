// 電波がなくても画面が開くように、画面のファイルを端末に残す。記録のやりとり（script.google.com）には、さわらない
const NOW = 'tco-bf1b41e58f', FONT = 'tco-font';
const FILES = ['./', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOW).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tco-') && k !== NOW && k !== FONT).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (u.origin === location.origin) {
    const hit = q.mode === 'navigate' ? './' : q;
    e.respondWith(caches.open(NOW).then(c => c.match(hit, { ignoreSearch: true })).then(r => r || fetch(q)));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(FONT).then(c => c.match(q).then(r => r || fetch(q).then(n => { if (n.ok) c.put(q, n.clone()); return n; }))));
  }
});
