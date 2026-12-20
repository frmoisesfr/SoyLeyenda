// Solo se instala a petición de la persona que juega. Nunca recibe partidas.
importScripts('./archivos.js')
const prefix='soy-leyenda-local-',key=prefix+build,scope=self.registration.scope
const assets=new Set(files.map(x=>new URL(x,scope).href))
self.addEventListener('install',ev=>ev.waitUntil(self.skipWaiting()))
self.addEventListener('activate',ev=>ev.waitUntil(self.clients.claim()))
self.addEventListener('message',ev=>{
 if(ev.data!=='precargar'||!ev.ports[0])return
 const notify=t=>ev.ports[0].postMessage(t)
 ev.waitUntil((async()=>{
   try{
     const cache=await caches.open(key)
     let done=0
     for(let i=0;i<files.length;i+=8){
       await Promise.all(files.slice(i,i+8).map(async url=>{
         const req=new Request(new URL(url,scope),{cache:'reload',mode:'same-origin',credentials:'omit'})
         if(!await cache.match(req))await cache.add(req)
         done++
       }))
       if(i%40===0)notify('Copiando en el dispositivo · '+done+' / '+files.length)
     }
     await cache.put(scope+'completo',new Response('ok'))
     for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==key)await caches.delete(name)
     notify('Disponible sin conexión. Puedes añadir el juego a tu pantalla de inicio.')
   }catch{notify('Descarga incompleta. Comprueba el espacio y vuelve a pulsar para continuar.')}
 })())
})
self.addEventListener('fetch',ev=>{
 const req=ev.request,url=req.mode==='navigate'&&req.url.split('?')[0]===scope?scope+'index.html':req.url
 if(req.method!=='GET'||!assets.has(url))return
 ev.respondWith((async()=>{
   const stored=await caches.match(url,{cacheName:key})
   if(!stored)return fetch(req)
   const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'')
   if(!range)return stored
   const blob=await stored.blob(),start=Number(range[1]),end=Math.min(blob.size-1,Number(range[2]||blob.size-1))
   if(start>end)return new Response(null,{status:416})
   return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Content-Length':end-start+1,'Content-Type':blob.type,'Accept-Ranges':'bytes'}})
 })())
})
