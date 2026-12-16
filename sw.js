// Kiddy3D Service Worker - Offline Caching for iPad PWA
const CACHE_NAME = 'kiddy3d-v17.0';
const CACHE_VERSION = 17;

// Assets that MUST be cached for offline operation
const CRITICAL_ASSETS = [
  './',
  './index.html',
  './style.css?v=13',
  './app.js?v=15',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// Optional assets that can be cached opportunistically
const OPTIONAL_ASSETS = [
  'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Lexend:wght@400;500;600;700;800&display=swap'
];

// Patterns that should NEVER be cached (live streams, dynamic content)
const NEVER_CACHE_PATTERNS = [
  '/webcam',
  '/nozzle',
  '/stream',
  '/video',
  'youtube.com',
  'youtu.be',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

// Check if a request URL matches any never-cache patterns
function shouldNeverCache(url) {
  return NEVER_CACHE_PATTERNS.some(pattern => url.includes(pattern));
}

// Check if response is valid for caching
function isCacheableResponse(response) {
  return response && response.status === 200 && response.type !== 'opaque';
}

// Install event - cache critical assets with error handling
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        // Cache critical assets one by one to handle partial failures
        return Promise.allSettled(
          CRITICAL_ASSETS.map(url => 
            cache.add(url).catch(err => {
              console.warn(`[SW] Failed to cache critical asset: ${url}`, err);
              // Don't fail install for optional failures
            })
          )
        ).then(results => {
          const failures = results.filter(r => r.status === 'rejected');
          if (failures.length > 0) {
            console.warn(`[SW] ${failures.length} critical assets failed to cache`);
          }
        });
      })
      .then(() => {
        console.log(`[SW] Installed ${CACHE_NAME}`);
        return self.skipWaiting();
      })
      .catch(err => {
        console.error('[SW] Install failed:', err);
      })
  );
});

// Activate event - clean up old caches and claim clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => {
        return Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              console.log(`[SW] Deleting old cache: ${key}`);
              return caches.delete(key);
            }
          })
        );
      })
      .then(() => {
        console.log(`[SW] Activated ${CACHE_NAME}`);
        return self.clients.claim();
      })
  );
});

// Fetch event - stale-while-revalidate strategy with robust fallbacks
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Skip non-HTTP requests
  if (!url.protocol.startsWith('http')) {
    return;
  }
  
  // Never cache live streams, webcams, or dynamic content
  if (shouldNeverCache(event.request.url)) {
    return;
  }
  
  // Handle navigation requests specially for offline fallback
  const isNavigation = event.request.mode === 'navigate' || event.request.destination === 'document';
  
  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        // If we have a cached response, return it and optionally update in background
        if (cachedResponse) {
          // Stale-while-revalidate for static assets
          const isStaticAsset = 
            event.request.destination === 'style' || 
            event.request.destination === 'script' || 
            event.request.destination === 'document' ||
            event.request.destination === 'image' ||
            event.request.destination === 'font';
            
          if (isStaticAsset) {
            // Update cache in background (don't await)
            fetch(event.request)
              .then((networkResponse) => {
                if (isCacheableResponse(networkResponse)) {
                  caches.open(CACHE_NAME)
                    .then((cache) => cache.put(event.request, networkResponse))
                    .catch(() => {});
                }
              })
              .catch(() => {});
          }
          return cachedResponse;
        }
        
        // No cached response - fetch from network
        return fetch(event.request)
          .then((networkResponse) => {
            // Cache successful responses for static assets
            if (isCacheableResponse(networkResponse)) {
              const isStaticAsset = 
                event.request.destination === 'style' || 
                event.request.destination === 'script' || 
                event.request.destination === 'document' ||
                event.request.destination === 'image' ||
                event.request.destination === 'font' ||
                event.request.url.includes('fonts.googleapis.com') ||
                event.request.url.includes('fonts.gstatic.com');
                
              if (isStaticAsset && !shouldNeverCache(event.request.url)) {
                const responseToCache = networkResponse.clone();
                caches.open(CACHE_NAME)
                  .then((cache) => cache.put(event.request, responseToCache))
                  .catch(() => {});
              }
            }
            return networkResponse;
          })
          .catch((err) => {
            // Network failed - provide offline fallbacks
            console.warn(`[SW] Network fetch failed for ${event.request.url}:`, err.message);
            
            // For navigation/document requests, return cached index.html
            if (isNavigation) {
              return caches.match('./index.html');
            }
            
            // For images, return a placeholder
            if (event.request.destination === 'image') {
              return caches.match('./icons/icon.svg');
            }
            
            // For fonts, try to return a cached font
            if (event.request.destination === 'font') {
              return caches.match(event.request);
            }
            
            // For styles/scripts, try cache
            if (event.request.destination === 'style' || event.request.destination === 'script') {
              return caches.match(event.request);
            }
            
            // No fallback available
            throw err;
          });
      })
  );
});

// Handle messages from clients (e.g., skip waiting, get version)
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
  if (event.data === 'getVersion') {
    event.ports[0].postMessage({ version: CACHE_VERSION, cacheName: CACHE_NAME });
  }
  if (event.data === 'clearCache') {
    caches.delete(CACHE_NAME).then(() => {
      event.ports[0].postMessage({ success: true });
    });
  }
});

// Periodic background sync for cache updates (if supported)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'update-cache') {
    event.waitUntil(updateCriticalCache());
  }
});

async function updateCriticalCache() {
  try {
    const cache = await caches.open(CACHE_NAME);
    for (const url of CRITICAL_ASSETS) {
      try {
        const response = await fetch(url, { cache: 'no-cache' });
        if (isCacheableResponse(response)) {
          await cache.put(url, response);
        }
      } catch (err) {
        console.warn(`[SW] Background update failed for ${url}:`, err);
      }
    }
    console.log('[SW] Background cache update complete');
  } catch (err) {
    console.error('[SW] Background cache update error:', err);
  }
}

console.log(`[SW] Kiddy3D Service Worker ${CACHE_NAME} loaded`);