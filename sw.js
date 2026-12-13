const CACHE_NAME = 'lyricist-v8';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.PNG',
  './icon-512.PNG',
  './improvements.css',
  './fix-keyboard.js'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(PRECACHE.map(url => cache.add(url)))
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => res.text())
        .then(html => {
          let injected = html;

          // Inyectar Sentry
          if (!injected.includes('sentry-cdn.com')) {
            const sentryScript = `
              <script
  src="https://js-de.sentry-cdn.com/55189b16024daeb369531107b69adb04.min.js"
  crossorigin="anonymous"
></script>
            `;
            injected = injected.replace('</head>', sentryScript + '</head>');
          }

          // Inyectar CSS
          if (!injected.includes('improvements.css')) {
            injected = injected.replace(
              '</head>',
              '<link rel="stylesheet" href="./improvements.css"></head>'
            );
          }

          // Inyectar JS del teclado
          if (!injected.includes('fix-keyboard.js')) {
            injected = injected.replace(
              '</body>',
              '<script src="./fix-keyboard.js" defer></script></body>'
            );
          }

          const response = new Response(injected, {
            headers: { 'Content-Type': 'text/html; charset=utf-8' }
          });
          const clone = response.clone();
          caches.open(CACHE_NAME).then(c => c.put('./index.html', clone));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  if (url.origin === location.origin) {
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(res => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, clone));
          }
          return res;
        });
      })
    );
  }
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
