
const CACHE_NAME = 'game-of-life-v1'
const ASSETS = [
  '/',
  '/index.html',
  '/src/styles.css',
  '/manifest.webmanifest',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png'
]

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  )
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(clients.claim())
})

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  e.respondWith(
    caches.match(e.request).then(resp => resp || fetch(e.request).then(r => {
      return caches.open(CACHE_NAME).then(cache => { cache.put(e.request, r.clone()); return r })
    })).catch(()=>caches.match('/index.html'))
  )
})
