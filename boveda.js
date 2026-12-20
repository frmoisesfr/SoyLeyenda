// Almacén en memoria para el bucle síncrono del juego. Una transacción por instantánea.
// El diario de cierre salva la última decisión si el navegador cancela la transacción.
const Boveda=(()=>{
 const key=i=>'leyenda1-career'+(i===1?'':'-'+i)
 const slots=Array.from({length:10},(_,i)=>i+1)
 const journal=i=>'leyenda21-pending-'+i
 const data=new Map(), listeners=[]
 let db,blocked=false
 const warning=msg=>{blocked=true;listeners.forEach(f=>f(msg))}
 const io={
  getItem(k){return db?data.get(k)??null:localStorage.getItem(k)},
  setItem(k,v){if(!db)return localStorage.setItem(k,v);data.set(k,v)},
  removeItem(k){if(!db)return localStorage.removeItem(k);data.delete(k)}
 }
 function save(i,raw,replace=false){
  if(!db)return
  const k=key(i),base=data.get(k+'-revision')||0
  const entry={base,raw,replace}
  const text=JSON.stringify(entry)
  try{localStorage.setItem(journal(i),text)}catch{}
  const tx=db.transaction('slots','readwrite'),table=tx.objectStore('slots'),req=table.get(i)
  data.set(k+'-revision',base+1)
  req.onsuccess=()=>{
   const prev=req.result
   if((prev?.revision||0)!==base){tx.abort();return}
   const copies=replace?[]:[prev?.raw,...(prev?.copies||[])].filter(x=>x&&x!==raw).slice(0,4)
   table.put({raw,copies,revision:base+1},i)
   data.set(k+'-copies',copies)
  }
  tx.oncomplete=()=>{
   try{
    if(localStorage.getItem(journal(i))===text)localStorage.removeItem(journal(i))
    if(replace){localStorage.removeItem(k);localStorage.removeItem(k+'-previous')}
   }catch{}
  }
  tx.onabort=()=>warning('No se pudo confirmar la partida. Comprueba otras pestañas y exporta tu progreso.')
  return new Promise(resolve=>{tx.addEventListener('complete',()=>resolve(true));tx.addEventListener('abort',()=>resolve(false))})
 }
 async function start(){
  const initial=[]
  try{
   const conn=await new Promise((ok,fail)=>{
    const req=indexedDB.open('soy-leyenda-web',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('slots')
    req.onerror=req.onblocked=fail
    req.onsuccess=()=>ok(req.result)
   })
   const table=conn.transaction('slots').objectStore('slots')
   const rows=await Promise.all(slots.map(i=>new Promise((ok,fail)=>{
    const req=table.get(i);req.onsuccess=()=>ok(req.result);req.onerror=fail
   })))
   db=conn
   for(const i of slots){
    const k=key(i),row=rows[i-1]
    let raw=row?.raw,copies=row?.copies||[],legacy=false,replace=false
    try{
     if(!row){
      raw=localStorage.getItem(k)
      copies=[localStorage.getItem(k+'-previous')].filter(Boolean)
      legacy=!!raw||!!copies.length
     }
     const pending=JSON.parse(localStorage.getItem(journal(i)))
     if(pending&&pending.base===(row?.revision||0)&&pending.raw!==raw){
      copies=pending.replace?[]:[raw,...copies].filter(Boolean)
      raw=pending.raw;legacy=true;replace=pending.replace
     }
    }catch{}
    data.set(k,raw||null);data.set(k+'-previous',copies[0]||null)
    data.set(k+'-copies',copies);data.set(k+'-revision',row?.revision||0)
    if(legacy){
     if(!row&&copies.length)initial.push(save(i,copies[0]))
     if(raw)initial.push(save(i,raw,replace))
    }
   }
   await Promise.all(initial)
   conn.onversionchange=()=>{conn.close();warning('Hay una actualización abierta en otra pestaña. Exporta tu partida.')}
  }catch{if(!db)return}
 }
 return {slots,io,save,start,copies:i=>data.get(key(i)+'-copies')||[],watch:f=>listeners.push(f),get ready(){return !!db},get blocked(){return blocked}}
})()
