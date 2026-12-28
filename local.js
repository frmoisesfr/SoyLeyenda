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
  // Solo las partidas con el bloque nuevo pasan por estas comprobaciones.
  // Los guardados antiguos reciben su primera semana al cerrar la ronda actual.
  function valid22(s){
    const x=s.road,A=game.A,n=E.now(s),total=E.total(s)
    if(x===undefined)return !s.history.some(r=>r?.reels||r?.week?.log?.[0]?.v22)
    const list=(a,k,p)=>Array.isArray(a)&&a.length<=k&&a.every(p)
    const dict=a=>a&&typeof a==='object'&&!Array.isArray(a)
    const str=x=>typeof x==='string'
    const metric=a=>A.vector(a,11,-180,600)
    const safeText=t=>str(t)&&!/[<>"&]/.test(t)
    const actor=t=>safeText(t)&&t.length<=48
    const map=a=>A.vector(a,12,0,11)&&new Set(a).size===12
    const stats=a=>a&&map(a.order)&&A.vector(a.gaps,12,0,900000)
    if(!x||!s.tour||!s.visor||!int(x.mode,0,2)||!int(x.from,1,n+1)||!A.vector(x.body,3)||!A.vector(x.strength,2)||
       !A.vector(x.skill,5,0,30000)||!int(x.trust,0,100)||!dict(x.fear)||!dict(x.scouts))return false
    const zones=o=>dict(o)&&Object.keys(o).every(k=>int(+k,0,65)&&String(+k)===k)
    if(!zones(x.fear)||!Object.values(x.fear).every(v=>int(v,0,100))||!Object.entries(x.scouts).every(([key,v])=>
        /^(p[0-9]{1,2}|g[0-9]{1,2}_[0-9]{1,10})$/.test(key)&&zones(v)&&Object.values(v).every(a=>A.vector(a,3,0,total)&&a[0]<=5&&a[1]<=5&&a[2]<=n)))return false
    if(!list(x.chapters,12,c=>c&&int(c.id,0,11)&&actor(c.who)&&int(c.track,0,21)&&int(c.due,1,total+E.rounds(s))&&
      list(c.picks,2,v=>int(v,0,1))&&c.picks.length>0&&(!c.closed||c.picks.length===2)&&
      A.vector(c.dates,c.picks.length+Number(!!c.closed),1,n)&&c.dates.every((d,i)=>!i||c.dates[i-1]<=d)&&
      list(c.known,15,actor)&&c.known.includes('Yo')&&c.known.includes(c.who)&&(c.id!==3||int(c.scar,0,65)))||
      new Set(x.chapters.map(c=>c.id)).size!==x.chapters.length||!list(x.quiet,12,a=>Array.isArray(a)&&int(a[0],1,n)&&int(a[1],0,11)&&actor(a[2]))||
      !list(x.letters,150,l=>l&&int(l.n,1,n)&&actor(l.who)&&str(l.text)&&int(l.topic,-1,11)&&typeof l.open==='boolean'))return false
    if(x.apology&&(!game.H.at(s,2)?.closed||!int(x.apology.due,1,total)))return false
    const w=x.week
    if(!w&&n>=x.from)return false
    if(w){
      if(w.n!==n||!list(w.runs,4,r=>r&&A.vector(r.conf,4,-2,2)&&int(r.part,0,3)&&int(r.symptom,0,3)&&A.vector(r.laps,3,1000,220000)&&
        r.ms===Math.min(...r.laps)&&Array.isArray(r.data)&&r.data.length===3&&r.data.every(a=>A.vector(a,3,0,200000))&&
        r.laps.every((a,j)=>a===r.data.reduce((v,col)=>v+col[j],0)))||!int(w.selected,0,Math.max(0,w.runs.length-1))||
        w.lock&&!w.runs.length||w.work!=null&&!int(w.work,0,4)||w.diagnosis!=null&&!int(w.diagnosis,0,3))return false
      if(w.follow){
        const {id,k,phase,info}=w.follow,c=game.H.at(s,id)
        if(!c||!int(k,0,2)||c.dates[k]!==n||phase!==s.phase||!['practice','result'].includes(phase)||!str(info))return false
      }
    }
    const flash=f=>f&&f.v22&&int(f.id,0,6)&&int(f.pick,0,3)&&int(f.part,0,2)&&int(f.index,0,71)&&int(f.target,0,11)&&
       int(f.zone,0,65)&&int(f.ms,-5000,5000)&&Array.isArray(f.deltas)&&f.deltas.length===2&&f.deltas.every(Number.isFinite)&&Number.isFinite(f.risk)
    const lab=l=>l&&A.vector(l.conf,4,-2,2)&&int(l.part,0,3)&&int(l.delta,-2000,2000)
    const validWeek=v=>v&&lab(v.lab)&&int(v.experience,0,2)&&(!v.flashes||Object.values(v.flashes).every(flash))&&
      list(v.log,3,e=>e?.v22&&int(e.set,0,3)&&int(e.choice,0,2)&&list(e.splits,72,Number.isFinite)&&
        (!e.flash||flash(e.flash))&&(!e.frames||e.frames.length===e.splits.length&&list(e.frames,72,q=>stats(q)&&stats(q.apex)&&int(q.zone,0,65))&&
        list(e.stock,12,t=>Array.isArray(t)&&t.length===8&&t.every(y=>Number.isFinite(y)&&y>=0&&y<=136))&&e.stock.length===12&&A.vector(e.compound,12,0,3)&&
        e.trace?.length===e.splits.length&&Array.isArray(e.moments))&&
        (!e.trace||list(e.trace,72,metric)&&list(e.refTrace,72,metric)&&e.trace.length===e.refTrace.length))
    if(n>=x.from&&s.week&&(s.week.lab||game.segments.includes(s.phase)||s.phase==='qualifying')&&!validWeek(s.week))return false
    if(n>=x.from&&game.segments.includes(s.phase)&&(!s.week?.forecast||!int(s.week.tyre,0,3)||!s.week.log.every(e=>e.frames)))return false
    return s.history.every((r,i)=>{
      if(!r)return false
      if(!r.reels)return !r.week?.log?.[0]?.v22
      if(i+1<x.from||!int(r.circuit,0,21)||!validWeek(r.week)||!r.reels.length)return false
      return list(r.reels,4,v=>{
        const m=v?.m
        return actor(v?.name)&&metric(v.metric)&&int(v.light,0,3)&&A.vector(m,11,-900000,900000)&&int(m[0],0,4)&&int(m[1],0,71)&&
          m[2]===r.circuit*3+m[1]%3&&int(m[3],1,12)&&int(m[4],0,12)&&int(m[5],0,11)&&int(m[8],0,1)&&int(m[9],-1,3)&&
          (v.move==null||int(v.move,0,6)&&m[9]>=0)&&(m[0]!==2||r.fall?.zone===m[2]&&str(r.fall.cause))
      })
    })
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
      const validChanges=diff=>Array.isArray(diff)&&diff.length<=22&&diff.every(pair=>
        Array.isArray(pair)&&pair.length===3&&typeof pair[0]==='string'&&
        Number.isFinite(pair[1])&&Number.isFinite(pair[2]))
      requireValid(['threads','mem','rep','secrets','rare','posts','covers','lineage','public','media'].every(k=>Array.isArray(v[k]))&&
        int(v.from,1,E.total(c)+1)&&v.rep.length===10&&v.public.length===7&&v.media.length===6&&
        [...v.rep,...v.public,...v.media].every(x=>int(x,0,100))&&v.secrets.every(id=>int(id,0,39))&&v.rare.every(id=>int(id,0,49))&&
        (!v.rareLog||Array.isArray(v.rareLog)&&v.rareLog.every(x=>Array.isArray(x)&&int(x[1],0,49)))&&
        v.threads.every(t=>int(t.id,0,59)&&Array.isArray(t.picks)&&t.picks.length<=5)&&
        v.mem.every(m=>int(m.id,0,59)&&int(m.j,0,4)&&int(m.i,0,4)&&Array.isArray(m.people))&&
        v.posts.every(x=>Array.isArray(x)&&int(x[1],0,8))&&v.covers.every(x=>Array.isArray(x)&&int(x[1],0,5))&&
        v.lineage.every(l=>typeof l.name==='string'&&typeof l.rival==='string')&&
        (!v.day||Array.isArray(v.day.used)&&int(v.day.left,0,6)&&
          (!v.day.routine||validChanges(v.day.routine.diff))&&
          (v.day.results===undefined||Array.isArray(v.day.results)&&v.day.results.length<=12&&
            v.day.results.every(r=>r&&int(r.id,0,11)&&validChanges(r.diff)))))
    }
    requireValid(game.bonds.valid(c)&&game.lives.valid(c)&&valid22(c))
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
