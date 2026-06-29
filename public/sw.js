// 风舟房源 PWA Service Worker
const CACHE_NAME = 'fengzhou-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/leaflet.min.js',
  '/leaflet.css',
  '/manifest.json',
];

// 安装：缓存核心资源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
});

// 激活：清理旧缓存
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
      );
    })
  );
});

// 请求拦截：缓存优先，网络回退
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).then((fetchResponse) => {
        // 缓存 JS/CSS/图片等静态资源
        if (event.request.url.match(/\.(js|css|png|jpg|svg|ico|woff|ttf)$/)) {
          const clone = fetchResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, clone);
          });
        }
        return fetchResponse;
      });
    }).catch(() => {
      // 离线时返回缓存的主页
      if (event.request.mode === 'navigate') {
        return caches.match('/');
      }
    })
  );
});
