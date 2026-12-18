// Service Worker for The Coffin of Andy and Leyley - Offline Playable
// Caches all game assets for offline play

const CACHE_NAME = 'andy-leyley-v11';

// Assets that definitely exist - core game files
const CORE_ASSETS = [
  './index.html',
  './manifest.json',
  './service-worker.js',
  './js/main.js',
  './js/rpg_core.js',
  './js/rpg_managers.js',
  './js/rpg_objects.js',
  './js/rpg_scenes.js',
  './js/rpg_sprites.js',
  './js/rpg_windows.js',
  './js/plugins.js',
  './js/lang_patch.js',
  './js/touch_ui.js',
  './js/cloudsave.js',
  './fonts/gamefont.css',
  // Core libs
  './js/libs/pixi.js',
  './js/libs/pixi-tilemap.js',
  './js/libs/pixi-picture.js',
  './js/libs/fpsmeter.js',
  './js/libs/lz-string.js',
  './js/libs/iphone-inline-video.browser.js',
  // Plugins
  './js/plugins/YEP_CoreEngine.js',
  './js/plugins/YEP_MessageCore.js',
  './js/plugins/RS_MessageAlign.js',
  './js/plugins/GALV_MessageBackground.js',
  './js/plugins/GALV_VisualNovelChoices.js',
  './js/plugins/Irina_VisualNovelBusts.js',
  './js/plugins/NonCombatMenu.js',
  './js/plugins/OrangeOverlay_AlteredByChancer.js',
  './js/plugins/YEP_RegionRestrictions.js',
  './js/plugins/YEP_SaveEventLocations.js',
  './js/plugins/OrangeEventHitboxes.js',
  './js/plugins/DisableMouse.js',
  './js/plugins/SRD_CameraCore.js',
  './js/plugins/ZE - Key Mapper.js',
  './js/plugins/GALV_RollCredits.js',
  './js/plugins/OrangeOverlay_AlteredByChancer.js',
  './js/plugins/YEP_MessageCore.js',
  // Title images
  './img/titles1/91b682859f543183.webp',
  './img/titles2/Title2.webp',
  './img/titles2/GameOver.webp',
  // Icons
  './icon/icon-192.png',
  './icon/icon-512.png',
  './icon/icon.png',
  // Fonts
  './fonts/gamefont.css',
  './fonts/GameFont.woff',
  './fonts/GameFont.woff2',
  './fonts/GameFont.ttf',
  './fonts/mplus-1m-regular.ttf',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Caching core assets...');
        // Cache core assets one by one, ignoring failures
        const cachePromises = CORE_ASSETS.map((url) => {
          return cache.add(url).catch((err) => {
            console.warn('[SW] Failed to cache:', url, err);
          });
        });
        return Promise.all(cachePromises).then(() => {
          console.log('[SW] Core assets cached');
          return self.skipWaiting();
        });
      })
      .catch((err) => {
        console.error('[SW] Install failed:', err);
      })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }
  
  // Skip cross-origin requests
  if (url.origin !== location.origin) {
    return;
  }

  // API calls (ping/events/log) must always hit the network; on the /game/ mirror they are same-origin.
  if (url.pathname.startsWith('/api/')) {
    return;
  }
  
  // Skip service worker self-requests
  if (url.pathname.includes('service-worker') || url.pathname.includes('manifest')) {
    return;
  }
  
  // Network-first for index.html so ping/API fixes reach players with stale tabs.
  if (event.request.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (!res.ok) {
            // GitHub Pages can return transient 5xx during a deploy; keep the cached shell usable.
            return caches.match(event.request)
              .then((r) => r || caches.match('./index.html'))
              .then((r) => r || res);
          }
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          return res;
        })
        .catch((err) => {
          if (err && err.name === 'AbortError') {
            return new Response('', { status: 499, statusText: 'Aborted' });
          }
          return caches.match(event.request)
            .then((r) => r || caches.match('./index.html'))
            .then((r) => r || new Response('', { status: 503, statusText: 'Offline' }));
        })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        
        return fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse.ok) {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME)
                .then((cache) => cache.put(event.request, responseClone));
            }
            return networkResponse;
          })
          .catch((err) => {
            if (err && err.name === 'AbortError') {
              return new Response('', { status: 499, statusText: 'Aborted' });
            }
            if (event.request.mode === 'navigate') {
              return caches.match('./index.html')
                .then((r) => r || new Response('', { status: 503, statusText: 'Offline' }));
            }
            return new Response('', { status: 503, statusText: 'Offline' });
          });
      })
      .catch((err) => {
        if (err && err.name === 'AbortError') {
          return new Response('', { status: 499, statusText: 'Aborted' });
        }
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html')
            .then((r) => r || new Response('', { status: 503, statusText: 'Offline' }));
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_CACHE_STATUS') {
    caches.open(CACHE_NAME).then((cache) => {
      cache.keys().then((keys) => {
        event.ports[0].postMessage({
          type: 'CACHE_STATUS',
          cachedCount: keys.length,
          assets: keys.map(k => k.url)
        });
      });
    });
  }
});

console.log('[SW] Service Worker loaded: ' + CACHE_NAME);