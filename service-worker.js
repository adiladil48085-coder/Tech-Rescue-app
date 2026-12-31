const CACHE_NAME = 'tech-rescue-v1.0.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './materials.json',
  './README.md',
  './css/dashboard.css',
  './css/themes.css',
  './css/responsive.css',
  './js/storage.js',
  './js/activity-log.js',
  './js/theme-manager.js',
  './js/branding.js',
  './js/profile.js',
  './js/dashboard-editor.js',
  './js/folder-manager.js',
  './js/upload-manager.js',
  './js/download-manager.js',
  './js/file-manager.js',
  './js/notes-manager.js',
  './js/shortcuts.js',
  './js/search.js',
  './js/presentation.js',
  './js/backup.js',
  './js/navigation.js',
  './js/app.js',
  './assets/icons/tr-logo.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
