const CACHE = 'bloom-v1';
const FILES = ["bloom-background.jpeg", "bloom-engine.js", "bucket-list.css", "bucket-list.html", "bucket-list.js", "finance.css", "finance.html", "finance.js", "goals.css", "goals.html", "goals.js", "habit%20tracker.html", "habit-tracker.css", "habit-tracker.js", "icon-192.png", "icon-512.png", "index.html", "journal-girl.png", "journal.css", "journal.html", "journal.js", "manifest.json", "planner.html", "planner.js", "script.js", "settings.css", "settings.html", "settings.js", "style.css", "vision-board.css", "vision-board.html", "vision-board.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// Newest version when online, saved copy when offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
