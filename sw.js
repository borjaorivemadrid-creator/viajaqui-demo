const C="viajaqui-v1";
// Una versión nueva de este archivo empieza a funcionar de inmediato.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 // No se guardan en caché las respuestas del ingreso con Google.
 if(/(identitytoolkit|securetoken)\.googleapis|apis\.google|googleusercontent/.test(new URL(e.request.url).hostname))return;
 // Los archivos de la app se comprueban siempre con el servidor, para no mostrar una versión vieja.
 const propio=new URL(e.request.url).origin===location.origin;
 e.respondWith(fetch(e.request,propio?{cache:"no-cache"}:{}).then(r=>{const c=r.clone();caches.open(C).then(k=>k.put(e.request,c));return r})
  .catch(()=>caches.match(e.request)));
});
