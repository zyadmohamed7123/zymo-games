/* ألعاب زيمو service worker — cache shell, network-first pages */
var CACHE='zymo-v5';
var SHELL=['./','index.html','offline.html','assets/zymo.css','assets/zymo.js','data/config.js','favicon.svg','manifest.webmanifest'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();
   caches.open(CACHE).then(function(c){c.put(e.request,cp)});return r})
  .catch(function(){return caches.match(e.request).then(function(m){return m||caches.match('offline.html')})}));
});
