// Solo almacena archivos de distribución. Las partidas viven aparte en la bóveda.
importScripts('./archivos.js')
const prefix='soy-leyenda-local-',key=prefix+build,scope=self.registration.scope,marker=scope+'completo'
const assets=new Set(files.map(x=>new URL(x,scope).href))
const previousClients=new Set()
let loading,ready
async function state(){
 const current=await caches.match(marker,{cacheName:key})
 if(current)return {complete:true}
 for(const name of (await caches.keys()).reverse()){
   if(name.startsWith(prefix)&&name!==key&&await caches.match(marker,{cacheName:name}))return {previous:name}
 }
 return {}
}
const inventory=()=>ready??=state()
self.addEventListener('install',ev=>ev.waitUntil(self.skipWaiting()))
self.addEventListener('activate',ev=>ev.waitUntil(self.clients.claim()))
const listeners=new Set()
const notify=t=>{for(const port of listeners)port.postMessage(t)}
async function download(){
 try{
   const {complete,previous}=await inventory()
   if(!complete){
     const cache=await caches.open(key)
     // Las voces anteriores se conservan byte a byte. El resto de los recursos se renueva.
     const sources=[prefix+'240381681a45',prefix+'81bc1d390998'].includes(previous)?await caches.open(previous):null
     let done=0
     for(let i=0;i<files.length;i+=8){
       await Promise.all(files.slice(i,i+8).map(async url=>{
         const req=new Request(new URL(url,scope),{cache:'reload',mode:'same-origin',credentials:'omit'})
         if(!await cache.match(req)){
           const old=sources&&url.startsWith('assets/voces/')&&await sources.match(req)
           if(old)await cache.put(req,old)
           else await cache.add(req)
         }
         done++
       }))
       if(i%40===0)notify('Copiando en el dispositivo · '+done+' / '+files.length)
     }
     await cache.put(marker,new Response('ok'))
     ready=Promise.resolve({complete:true})
     previousClients.clear()
   }
   for(const name of await caches.keys()){
     if(name!==key&&name.startsWith(prefix)&&await caches.match(marker,{cacheName:name}))await caches.delete(name)
   }
   notify('Disponible sin conexión. Puedes añadir el juego a tu pantalla de inicio.')
 }catch{
   notify('Descarga incompleta. Comprueba el espacio y vuelve a pulsar para continuar.')
 }finally{
   listeners.clear()
   loading=null
 }
}
self.addEventListener('message',ev=>{
 if(ev.data!=='precargar'||!ev.ports[0])return
 listeners.add(ev.ports[0])
 ev.waitUntil(loading??=download())
})
self.addEventListener('fetch',ev=>{
 const req=ev.request,nav=req.mode==='navigate'
 const path=nav?req.url.split('?')[0]:req.url,url=path===scope?scope+'index.html':path
 if(req.method!=='GET'||!assets.has(url))return
 ev.respondWith((async()=>{
   const {complete,previous}=await inventory()
   // Nunca se arranca una versión a medio descargar. Si el navegador está sin red,
   // la página y todos sus scripts proceden juntos de la última copia completa.
   if(!complete&&(!previous||nav||!previousClients.has(ev.clientId))){
     try{return await fetch(req)}
     catch(err){
       if(!previous||!nav)throw err
       previousClients.add(ev.resultingClientId)
     }
   }
   const stored=await caches.match(url,{cacheName:complete?key:previous})
   if(!stored)return fetch(req)
   const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'')
   if(!range)return stored
   const blob=await stored.blob(),start=Number(range[1]),end=Math.min(blob.size-1,Number(range[2]||blob.size-1))
   if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}})
   return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Content-Length':end-start+1,'Content-Type':blob.type,'Accept-Ranges':'bytes'}})
 })())
})
