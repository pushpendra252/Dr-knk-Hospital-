// 1. कैशे का नाम बदलकर v2 किया ताकि सभी डिवाइस में नया कोड अपडेट हो जाए
const CACHE_NAME = 'hospital-dashboard-cache-v2';
const ASSETS = [
    'index.html',
    'app.js',
    'manifest.json'
];

// 2. फ़ाइलों को कैशे मेमोरी में सेव करना
self.addEventListener('install', function(e) {
    e.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(ASSETS);
        })
    );
    self.skipWaiting(); // नए सर्विस वर्कर को तुरंत एक्टिव करने के लिए
});

// 3. पुराना कैशे (v1) डिलीट करना ताकि नया कोड तुरंत काम करे
self.addEventListener('activate', function(e) {
    e.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames.map(function(thisCacheName) {
                    if (thisCacheName !== CACHE_NAME) {
                        console.log("पुराना कैशे डिलीट किया जा रहा है:", thisCacheName);
                        return caches.delete(thisCacheName);
                    }
                })
            );
        })
    );
    return self.clients.claim(); // सभी खुले टैब को तुरंत अपडेट करने के लिए
});

// 4. ऑनलाइन/ऑफलाइन फ़ाइलें लोड करना
self.addEventListener('fetch', function(e) {
    e.respondWith(
        caches.match(e.request).then(function(response) {
            return response || fetch(e.request);
        })
    );
});