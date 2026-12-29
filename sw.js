"use strict";
const PREFIX='fuburg-smart-care:'+self.registration.scope+':';
const CACHE=PREFIX+'v018-mobile-r4';
const ASSETS=["./", "./index.html", "./care.js", "./center.js", "./core.js", "./faq-en.json", "./faq-th.json", "./faq.js", "./faq.json", "./icon-192.png", "./icon-512.png", "./locale-dict.js", "./locale.js", "./logo.png", "./manifest.webmanifest", "./mobile.css", "./mobile.js", "./management.js", "./people.js", "./portable-voice.js", "./style.css", "./transport.js", "./ui.js", "./voice-catalog.json", "./voice-pack.js", "./voice.js", "./web-engine.js"];
const URLS=new Set(ASSETS.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))));});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(r.mode==='navigate'){event.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(new URL('./index.html',self.registration.scope).href)||fetch(r);})());return;}
 if(!URLS.has(u.href))return;event.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(r)||fetch(r);})());
});

self.addEventListener('message',event=>{if(event.data?.type==='FUBURG_ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());});
