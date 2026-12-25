const C="viajaqui-v1";
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 // No se guardan en caché las respuestas del ingreso con Google.
 if(/(identitytoolkit|securetoken)\.googleapis|apis\.google|googleusercontent/.test(new URL(e.request.url).hostname))return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(k=>k.put(e.request,c));return r})
  .catch(()=>caches.match(e.request)));
});
