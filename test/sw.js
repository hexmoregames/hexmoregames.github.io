// Önce ağ, olmazsa son görülen kopya. Sunucu (Supabase) istekleri ve yönetim sayfası saklanmaz.
const AD = 'hx-test-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (o) => o.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('hx-test-') && k !== AD).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (o) => { const u = new URL(o.request.url); if (o.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/yonetim/')) return;
  o.respondWith(fetch(o.request).then((r) => { if (r.ok) { const k = r.clone(); caches.open(AD).then((c) => c.put(u.pathname, k)); } return r; }).catch(async () => (await caches.match(u.pathname)) || Response.error())); });
