const CACHE_NAME = 'tech-rescue-v1.0.1';
const CORE_ASSETS = [
  './',
  './index.html',
  './category.html',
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
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isLessonOrData =
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('materials.json') ||
    url.pathname.includes('/materials/') ||
    url.searchParams.has('t') ||
    url.searchParams.has('v');

  // category.html, materials.json, HTML ലെസണുകൾ -> എപ്പോഴും Network-ൽ നിന്ന് (Cache-ൽ കുടുങ്ങില്ല)
  if (isSameOrigin && isLessonOrData) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return response;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }) || caches.match('./index.html'))
    );
    return;
  }

  // ബാക്കി CORE_ASSETS / CSS / JS -> Cache First, ഇല്ലെങ്കിൽ Network
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
