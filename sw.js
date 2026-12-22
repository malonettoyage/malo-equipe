// Garde l'app sur le téléphone pour qu'elle s'ouvre même sans réseau.
const V = 'malo-equipe-v24';
const FILES = ['./', 'index.html', 'styles.css', 'config.js', 'store.js', 'store-supabase.js', 'app.js', 'manifest.webmanifest', 'logo-malo.png', 'logo-app-96.png', 'logo-app-180.png', 'logo-app-512.png', 'logo-app-masque.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; // le serveur Supabase n'est jamais mis en cache ici
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
