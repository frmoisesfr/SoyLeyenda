// La campaña conserva la clave de las ediciones anteriores. El archivo portátil
// solo incluye datos de juego. Los ajustes de audio y movimiento son del dispositivo.
const Partida=(()=>{
  const game=typeof module==='undefined'?Game:require('./engine.js')
  const phone=typeof module==='undefined'?Mobile:require('./mobile.js')
  const vault=typeof window==="undefined"?null:Boveda
  const E=game.script.E,limit=9000000
  let slot=1
  if(typeof window!=='undefined')try{slot=vault.slots.includes(+localStorage.getItem('leyenda-slot'))?+localStorage.getItem('leyenda-slot'):1}catch{}
  const slotKey=i=>'leyenda1-career'+(i===1?'':'-'+i)
  const key=slotKey(slot),backup=key+'-previous'
  // Compresión de diccionario para temporadas de hasta 550 grandes premios.
  // Los JSON exportados se mantienen como texto legible.
  function pack(raw){
    if(raw.length<90000)return raw
    const text=new TextEncoder().encode(raw),table=new Map(),out=[]
    let word=text[0],code=256
    for(let i=1;i<text.length;i++){
      const b=text[i],k=word*256+b
      if(table.has(k)){word=table.get(k);continue}
      out.push(String.fromCharCode(word))
      if(code<55000)table.set(k,code++)
      word=b
    }
    return '~20'+out.join('')+String.fromCharCode(word)
  }
  function unpack(raw){
    if(!raw?.startsWith('~20'))return raw
    const table=Array.from({length:256},(_,i)=>String.fromCharCode(i))
    let w=table[raw.charCodeAt(3)],size=1
    const out=[w]
    for(let i=4;i<raw.length;i++){
      const k=raw.charCodeAt(i),entry=table[k]??(k===table.length?w+w[0]:'')
      requireValid(!!entry&&(size+=entry.length)<limit)
      if(table.length<55000)table.push(w+entry[0])
      out.push(entry);w=entry
    }
    return new TextDecoder().decode(Uint8Array.from(out.join(''),x=>x.charCodeAt(0)))
  }
  function inspect(i){
    try{
      const data=vault.io.getItem(slotKey(i))
      if(!data)return null
      return decode(data)
    }catch{return {damaged:true}}
  }
  function switchTo(i){
    if(!vault.slots.includes(i)||i===slot)return
    if(!game.needsProfile(s)&&!state.write(s))return toast(state.issue)
    localStorage.setItem('leyenda-slot',i)
    location.reload()
  }
  const phases=['event','life','practice','qualifying','race','chase','finale','result','talk','contract','end']
  const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
  function requireValid(condition){
    if(!condition)throw Error('La copia está incompleta o pertenece a otra versión.')
  }
  function check(value,depth=0){
    requireValid(depth<=20)
    if(typeof value==='string')requireValid(value.length<=1000&&!/[<>"]/.test(value))
    if(typeof value==='number')requireValid(Number.isFinite(value))
    if(value&&typeof value==='object')for(const [k,v] of Object.entries(value)){
      requireValid((/^[a-zA-Z0-9_]+$/.test(k)||['Papá','Mamá','Inés','Nico Weber'].includes(k))&&!['__proto__','prototype','constructor'].includes(k))
      if(depth!==0||k!=='name')check(v,depth+1)
    }
  }
  function decode(raw){
    requireValid(typeof raw==='string'&&raw.length<=limit)
    const file=JSON.parse(unpack(raw))
    if(file?.format)requireValid(file.format==='soy-leyenda'&&file.version===1)
    const c=file?.format?file.pilot:file
    requireValid(c&&E.valid(c)&&!c.daily&&int(c.seed,0,4294967295)&&int(c.season,1,E.seasons(c))&&
      int(c.round,0,E.rounds(c)-1)&&int(c.level,0,game.classes.length-1)&&int(c.team,0,game.teams.length-1)&&
      int(c.number,1,99)&&typeof c.name==='string'&&c.name.trim()&&c.name.length<=24&&
      typeof c.country==='string'&&int(c.style,0,game.styles.length-1)&&phases.includes(c.phase)&&Array.isArray(c.history)&&c.history.length<=E.total(c)&&
      Array.isArray(c.actions)&&c.actions.length<=E.total(c)*9+32&&c.actions.every(x=>int(x,0,4)))
    delete c.daily
    check(c)
    if(c.visor){
      const v=c.visor
      requireValid(['threads','mem','rep','secrets','rare','posts','covers','lineage','public','media'].every(k=>Array.isArray(v[k]))&&
        int(v.from,1,E.total(c)+1)&&v.rep.length===10&&v.public.length===7&&v.media.length===6&&
        [...v.rep,...v.public,...v.media].every(x=>int(x,0,100))&&v.secrets.every(id=>int(id,0,39))&&v.rare.every(id=>int(id,0,49))&&
        (!v.rareLog||Array.isArray(v.rareLog)&&v.rareLog.every(x=>Array.isArray(x)&&int(x[1],0,49)))&&
        v.threads.every(t=>int(t.id,0,59)&&Array.isArray(t.picks)&&t.picks.length<=5)&&
        v.mem.every(m=>int(m.id,0,59)&&int(m.j,0,4)&&int(m.i,0,4)&&Array.isArray(m.people))&&
        v.posts.every(x=>Array.isArray(x)&&int(x[1],0,8))&&v.covers.every(x=>Array.isArray(x)&&int(x[1],0,5))&&
        v.lineage.every(l=>typeof l.name==='string'&&typeof l.rival==='string')&&
        (!v.day||Array.isArray(v.day.used)&&int(v.day.left,0,6)))
    }
    requireValid(game.bonds.valid(c)&&game.lives.valid(c))
    const p=game.restore(c)
    requireValid(['energy','health','mood','family','speed','corner','control','rapport','prestige','love','tension'].every(k=>Number.isFinite(p[k])&&p[k]>=0&&p[k]<=100)&&
      Number.isFinite(p.fans)&&Number.isFinite(p.cash)&&p.cash>=0&&Number.isFinite(p.setup)&&
      (p.sponsor===null||int(p.sponsor,0,game.sponsors.length-1))&&
      (p.upgrade===null||int(p.upgrade,0,game.upgrades.length-1))&&
      ['duels','offers','brandOffers'].every(k=>p[k]&&typeof p[k]==='object'&&!Array.isArray(p[k]))&&
      ['deals','lifeLog','payments'].every(k=>Array.isArray(p[k]))&&phone.valid(p)&&game.validBeat(p))
    const n=game.script.number(p)
    requireValid(p.history.length===n-1+Number(['result','talk','contract','end'].includes(p.phase)))
    requireValid(p.history.every((r,i)=>r&&r.season===Math.floor(i/E.rounds(c))+1&&r.round===i%E.rounds(c)&&Array.isArray(r.order)&&int(r.level,0,5)))
    if(p.phase==='talk')requireValid(game.script.fork(p))
    if(p.phase==='life')requireValid(game.relationship(p))
    if(p.phase==='qualifying')requireValid(p.week&&typeof p.week==='object')
    if(p.live)requireValid((p.live.cam==null||int(p.live.cam,0,7))&&(p.live.left==null||int(p.live.left,0,150)))
    if(p.live)requireValid(game.segments.includes(p.phase)&&int(p.live.choice,0,2)&&
      [1,2,4].includes(p.live.speed)&&int(p.live.selected,0,11)&&typeof p.live.paused==='boolean'&&
      Number.isFinite(p.live.at)&&p.live.at>=0&&p.live.at<=game.laps(p))
    if(p.ending)requireValid(p.phase==='end'&&game.endings(p).some(x=>x.id===p.ending))
    if(game.segments.includes(p.phase))game.segment(p,p.live?.choice??0)
    game.story(p);game.standings(p);game.promotion(p);phone.timeline(p)
    return p
  }
  const encode=pilot=>JSON.stringify({format:'soy-leyenda',version:1,pilot})
  function storage(io){
    let last=null,good=null,issue='',recovered=false
    function load(fresh){
      try{
        last=io.getItem(key)
        for(const candidate of [last,io.getItem(backup),...(vault?.copies(slot)||[])]){
          if(!candidate)continue
          try{
            const p=decode(candidate)
            recovered=candidate!==last
            good=candidate
            return p
          }catch{}
        }
        if(last)issue='No se pudo leer la partida. Se conservará hasta que importes otra o reinicies.'
        else {io.setItem(key+'-check','1');io.removeItem(key+'-check')}
      }catch{issue='Este dispositivo ha bloqueado el guardado. Exporta una copia antes de salir.'}
      return fresh()
    }
    function write(p,replace=false){
      if(issue&&!replace)return false
      try{
        const data=pack(JSON.stringify(p))
        if(!replace&&io.getItem(key)!==last){
          issue='Otra ventana ha cambiado la partida. Exporta una copia antes de volver a abrir el juego.'
          return false
        }
        if(!replace&&data===last)return true
        if(!replace&&good&&good!==data){
          try{io.setItem(backup,good)}catch{io.removeItem(backup)}
        }
        io.setItem(key,data)
        vault?.save(slot,data,replace)
        last=good=data
        issue=''
        if(replace){recovered=false;io.removeItem(backup)}
        return true
      }catch{
        issue='No se ha podido guardar. Exporta tu partida antes de salir.'
        return false
      }
    }
    return {load,write,get issue(){return issue},get recovered(){return recovered}}
  }
  const state=storage(vault?.io||{
    getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)
  })
  function indicator(){
    const node=document.querySelector('[data-save]')
    if(!node)return
    const issue=state.issue||vault.blocked;node.classList.toggle('unsaved',!!issue)
    node.innerHTML=icon(issue?'triangle-alert':'circle-check',16)+(issue?'Sin guardar · Exportar':'Guardado en este dispositivo')
  }
  function start(){
    vault.watch(msg=>{toast(msg);indicator()})
    if(state.recovered)toast('Se ha recuperado el último guardado válido.')
    if(state.issue)toast(state.issue)
    addEventListener('pagehide',()=>{if(!game.needsProfile(s))save()})
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&!game.needsProfile(s))save()})
  }
  const description=()=>state.issue||'Tu historia se guarda automáticamente en este dispositivo. Exporta una copia antes de mover el juego o borrar sus datos.'
  function download(text,filename,mime){
    if(window.PilotoLocal)return window.PilotoLocal.guardar(text,filename)
    if(window.webkit?.messageHandlers?.guardar)return window.webkit.messageHandlers.guardar.postMessage({text,filename})
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([text],{type:mime}))
    a.download=filename
    document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  function exportGame(){
    download(encode(s),'Soy-Leyenda-T'+s.season+'-R'+(s.round+1)+'.json','application/json')
  }
  const card=p=>`<div class="pilot-file"><strong>#${p.number}</strong><div><b>${html(p.name)}</b>
    <small>${game.classes[p.level]} · ${game.age(p)} años</small>
    <small>Temporada ${p.season} · ${p.phase==='end'?'Retirada':'Ronda '+(p.round+1)}</small></div></div>`
  function panel(){
    modal('Mi partida',card(s)+'<p>'+description()+'</p>'+
      btn("g-slots","Cambiar de partida · Ranura "+slot,"secondary full")+
      (vault.ready?btn('v-copies','Copias automáticas','secondary full'):'')+btn('export',icon('download',18)+'Exportar partida','primary full')+
      btn('import','Importar partida','secondary full')+
      '<p class="note">La copia incluye tus carreras, contratos, conversaciones y decisiones. Guarda el archivo JSON para continuar en otro dispositivo.</p>','Historia personal')
  }
  function choose(){
    const input=document.createElement('input')
    input.type='file';input.accept='.json,application/json'
    input.onchange=async()=>{
      const file=input.files[0]
      if(!file)return
      try{
        requireValid(file.size<=limit)
        const candidate=decode(await file.text())
        requireValid(!game.needsProfile(candidate))
        const playing=!game.needsProfile(s)
        modal('¿Cargar esta historia?',card(candidate)+
          (playing?'<p>La copia sustituirá la carrera de <b>'+html(s.name)+'</b> en este dispositivo. Puedes exportar tu partida actual antes de continuar.</p>'+btn('export','Exportar partida actual','secondary full'):'')+
          '<p role="alert" id="file-error"></p><button id="accept-file" class="primary full">Cargar partida</button>'+
          btn('close','Cancelar','secondary full'),'Copia local')
        $('accept-file').onclick=()=>{
          const previous=s
          try{
            s=candidate
            render()
            if(!state.write(s,true))throw Error()
            navigate('home')
            toast('Historia recuperada')
          }catch{
            s=previous;render()
            $('file-error').textContent='No se pudo cargar la copia. Conservas tu partida anterior.'
          }
        }
      }catch{
        modal('No se pudo importar','<p>Selecciona una partida JSON de Soy Leyenda. Tu progreso sigue intacto.</p>'+btn('import','Elegir otro archivo','secondary full'),'Copia local')
      }
    }
    input.click()
  }
  return {slot,inspect,switchTo,pack,unpack,load:state.load,save:p=>{const before=state.issue;state.write(p);if(!before&&state.issue)toast(state.issue)},
    replace:p=>{if(!state.write(p,true))throw Error(state.issue)},get issue(){return state.issue},start,description,indicator,panel,choose,download,exportGame,decode,encode,storage}
})()
if(typeof module!=='undefined')module.exports=Partida
