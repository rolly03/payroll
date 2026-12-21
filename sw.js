// Payroll System offline cache. Change VERSION whenever you upload a new index.html.
var VERSION='payroll-v3';
var FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){
  // Cache each file on its own so one missing file cannot stop the whole install.
  e.waitUntil(caches.open(VERSION).then(function(c){
    return Promise.all(FILES.map(function(f){return c.add(f).catch(function(){})}));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){return n!==VERSION}).map(function(n){return caches.delete(n)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(hit){
    if(hit)return hit;
    return fetch(r).then(function(res){
      if(res&&res.ok&&new URL(r.url).origin===location.origin){var cp=res.clone();caches.open(VERSION).then(function(c){c.put(r,cp)})}
      return res;
    }).catch(function(){
      return caches.match('./index.html').then(function(x){return x||caches.match('./')});
    });
  }));
});
