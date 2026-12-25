/* Poelita — service worker : rend l'appli installable et utilisable hors ligne */
const V = 'cookapli-v195';
<<<<<<< HEAD
const SHELL = ['./', 'quantites.js?v=1', 'index.html', 'presentation.html', 'onglets.js', 'minuteur.js?v=4', 'rappels.js?v=2', 'sons/minuteur-f.mp3', 'sons/minuteur-m.mp3', 'planif.js', 'simples.js?v=2', 'bilan.js?v=1', 'simples/riz.webp', 'simples/pates.webp', 'simples/pommes-de-terre.webp', 'simples/salade-verte.webp', 'courses.html', 'perso.html', 'ma-recette.html', 'mesrecettes.js?v=1', 'photo.js?v=1', 'partage.js?v=2', 'planning.html', 'anti-gaspi.html', 'saisons.html', 'commentaire.js', 'accueil.js', 'budget.js', 'vignettes.css?v=1', 'filtres.js', 'mesoutils.js', 'liens-livre.js?v=13', 'prix.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'icon.svg', 'logo-blanc.svg', 'mascotte/pouce.webp', 'mascotte/caddie.webp', 'mascotte/boites.webp', 'mascotte/accueil-miroir.webp', 'mascotte/fete.webp'];
=======
const SHELL = ['./', 'quantites.js?v=1', 'index.html', 'presentation.html', 'onglets.js', 'minuteur.js?v=4', 'rappels.js?v=3', 'sons/minuteur-f.mp3', 'sons/minuteur-m.mp3', 'planif.js', 'simples.js?v=2', 'bilan.js?v=1', 'simples/riz.webp', 'simples/pates.webp', 'simples/pommes-de-terre.webp', 'simples/salade-verte.webp', 'courses.html', 'perso.html', 'ma-recette.html', 'mesrecettes.js?v=1', 'photo.js?v=1', 'partage.js?v=2', 'planning.html', 'anti-gaspi.html', 'saisons.html', 'commentaire.js', 'accueil.js', 'budget.js', 'vignettes.css?v=1', 'filtres.js', 'mesoutils.js', 'liens-livre.js?v=13', 'prix.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'icon.svg', 'logo-blanc.svg', 'mascotte/pouce.webp', 'mascotte/caddie.webp', 'mascotte/boites.webp', 'mascotte/accueil-miroir.webp', 'mascotte/fete.webp'];
>>>>>>> origin/main
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cookapli-') && k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* réseau d'abord (mises à jour immédiates), cache si hors ligne */
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
