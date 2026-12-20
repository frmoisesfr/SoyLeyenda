// Clave estable de la toma. El catálogo comprueba también las colisiones.
const Cast=(()=>{
  // Los años indican la edad del protagonista en la fecha del diálogo.
  const replies=typeof module==='undefined'?Replies:require('./replies.js')
  const spoken=(who,line)=>who==='Yo'&&Object.hasOwn(replies,line)?replies[line]:line
  const offsets={Papá:30,Mamá:28,'Inés':-2,Leo:-3,'Lía':-14,Cruz:23,Berto:26,Mara:14,
    Alma:15,Marta:20,Alexis:1,Dani:1,Vega:1,Noa:1,Piloto:-19,Representante:25,'Jefe de equipo':28}
  function ageOf(who,years){return years+(offsets[who]||0)}
  function delivery(who,years){
    const age=ageOf(who,years)
    // El timbre juvenil tiene su propia grabación. La afinación y el color
    // prosiguen gradualmente entre cumpleaños, sin saltos al cambiar de equipo.
    const curve=[[8,1.033],[12,1.022],[14,1.014],[16,1.009],[21,1.003],[26,1],[36,.991],[50,.983],[70,.971]]
    const i=curve.findIndex(([limit])=>age<=limit)
    const [a,v]=curve[Math.max(0,i-1)], [b,w]=curve[Math.max(0,i)]
    const rate=i<0 ? .97 : i===0 ? v : v+(w-v)*(age-a)/(b-a)
    return {age,rate,warmth:Math.max(-1.5,Math.min(2,(age-24)*.06))}
  }
  function key(person,line,years,alt=false){
    const who=person.split(' · ')[0]
    const text=who==='Papá'&&line.startsWith('¿Dónde estás, ')?'¿Dónde estás?':line
    const young=who==='Leo'||(who!=='Piloto'&&ageOf(who,years)<16)
    let h=2166136261
    for(const c of (alt?'bis|':'')+(young?'j|':'')+who+'|'+text)h=Math.imul(h^c.codePointAt(0),16777619)
    return {who,text:spoken(who,text),young,file:'assets/voces/'+(h>>>0).toString(16).padStart(8,'0')+'.mp3'}
  }
  function pause(person,line){
    const text=spoken(person,line)
    if(/dormirme|guardé porque|me enteré|última (caja|temporada)|guardar el secreto|una hoja en blanco/i.test(text))return 620
    if(/…|miedo|perdón|lo siento|te prometí|despedida|volver a confiar|dos sacos/i.test(text))return 470
    if(/[!?]$/.test(text))return text.length<30?170:220
    return text.length>68?325:245
  }
  // Una acotación explícita de la escena tiene prioridad sobre la lectura del texto.
  const moods={
    calma:[1,0,0,0,0],alegría:[1.026,-.4,1.3,-35,1],
    preocupación:[.985,1,-1,90,2],enfado:[1.017,-.5,1.6,45,3],
    decepción:[.969,1.5,-1.7,150,2],nervios:[1.032,-1,.6,-45,2]
  }
  function emotion(text){
    if(/¡qué susto|miedo|te duele|trist|caída|médic|dormir tranquilo|salud|pasillo|ayuda|cuidado|hospital|¿dónde estás/i.test(text))return 'preocupación'
    if(/me has dejado|esperaba|olvida|perdón|no llego|grabaciones|no tenía fuerzas|lo siento|no podía más|supongo|ya…|tres días/i.test(text))return 'decepción'
    if(/¡podías|se acabó|no me sirve|insult|manías|detesto|borra mi|enfad|no quiero|mandaste/i.test(text))return 'enfado'
    if(/¿y si|tiembla|me cuesta|nervi|nudo|bloque|a tiempo|prisa|me atrevo/i.test(text))return 'nervios'
    if(/¡|gracias|feliz|me gusta|sonríe|me alegro|celebr|nos reímos|mejor día/i.test(text))return 'alegría'
    return 'calma'
  }
  return {key,delivery,spoken,pause,moods,emotion}
})()
if(typeof module!=='undefined')module.exports=Cast

// El motor y el catálogo pueden usar Cast sin navegador ni Web Audio.
const Dubbing=typeof document==='undefined'?null:(()=>{
  const av=Atmosphere.settings
  let current=null
  function mark(person,line,years,caption=line,mood=Cast.emotion(Cast.spoken(person,line))){
    const who=person.split(' · ')[0]
    const label='Escuchar '+(who==='Yo'?'mi voz':'a '+who)
    return `<span class="take" data-mood="${mood}" data-actor="${html(who)}" data-years="${years}" data-line="${html(line)}"><button type="button" class="listen" aria-label="${html(label)}" title="${html(label)}" aria-pressed="false">${icon('audio',17)}</button>${html(Cast.spoken(who,caption))}</span>`
  }
  function stop(){
    if(!current)return
    const old=current
    current=null
    old.controller.abort()
    old.halt?.()
    old.root.querySelectorAll('.speaking').forEach(el=>{
      el.classList.remove('speaking')
      el.querySelector('.listen').setAttribute('aria-pressed','false')
    })
    old.root.querySelector('.listen-all')?.setAttribute('aria-pressed','false')
    Atmosphere.duck(false)
  }
  const enabled=()=>!Atmosphere.silent()&&av.voices>0
  function available(root){
    return enabled()&&root.isConnected&&!document.hidden&&!$('film')&&(!$('mobile')?.open||root.closest('#mobile'))&&
      (root.tagName!=='DIALOG'||root.open)
  }
  // Los paquetes llevan cada toma en un script local para poder ecualizar
  // desde file: sin XHR, servidor ni permisos de acceso al sistema de archivos.
  function readTake(file,signal){
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script')
      const clear=()=>{tag.remove();signal.removeEventListener('abort',cancel)}
      const cancel=()=>{clear();reject(Error('Toma no disponible'))}
      if(signal.aborted)return cancel()
      signal.addEventListener('abort',cancel)
      tag.onload=()=>{
        clear()
        try{resolve(Uint8Array.from(atob(tag.take),c=>c.charCodeAt(0)).buffer)}
        catch(e){reject(e)}
      }
      tag.onerror=cancel
      tag.src=file+'.js'
      document.head.append(tag)
    })
  }
  async function load(el,run){
    const {actor,line,years}=el.dataset
    const {file}=Cast.key(actor,line,Number(years),!!el.closest('[data-bis]'))
    const base=Cast.delivery(actor,Number(years))
    const [tempo,bass,presence]=Cast.moods[el.dataset.mood]
    const rate=base.rate*tempo,warmth=base.warmth+bass
    const remote=actor!=='Yo'&&!!el.closest('.handset')
    if(!document.documentElement.hasAttribute('data-takes'))return {file,rate}
    const data=await readTake(file,run.controller.signal)
    if(!run.ctx)return {file:URL.createObjectURL(new Blob([data],{type:'audio/mpeg'})),rate}
    return {buffer:await run.ctx.decodeAudioData(data),rate,warmth,presence,remote}
  }
  function play(run,take,done){
    const {ctx,bus}=run
    if(!take.buffer){
      const audio=new Audio(take.file)
      if(take.file.startsWith('blob:'))audio.onloadeddata=()=>URL.revokeObjectURL(take.file)
      audio.preservesPitch=false
      audio.webkitPreservesPitch=false
      audio.playbackRate=take.rate
      audio.volume=av.voices*av.volume/10000
      run.halt=()=>{audio.onended=audio.onerror=null;audio.pause()}
      audio.onended=()=>done(false)
      audio.onerror=()=>done(true)
      audio.play().catch(()=>done(true))
      return
    }
    const source=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),gain=ctx.createGain()
    source.buffer=take.buffer
    source.playbackRate.value=take.rate
    tone.type='lowshelf'
    tone.frequency.value=310
    tone.gain.value=take.warmth
    gain.gain.value=av.voices/100
    const colour=ctx.createBiquadFilter()
    colour.type='peaking'
    colour.frequency.value=2450
    colour.gain.value=take.presence
    let out=source.connect(tone).connect(colour)
    if(take.remote){
      const high=ctx.createBiquadFilter(),low=ctx.createBiquadFilter()
      high.type='highpass'
      high.frequency.value=235
      low.type='lowpass'
      low.frequency.value=4800
      out=out.connect(high).connect(low)
    }
    out.connect(gain).connect(bus)
    run.halt=()=>{source.onended=null;source.stop();gain.disconnect()}
    source.onended=()=>done(false)
    source.start()
  }
  function start(root,one){
    stop()
    if(!available(root))return
    const lines=one?[one]:[...root.querySelectorAll('.take')].filter(el=>!el.closest('details:not([open])'))
    if(!lines.length)return
    const run=current={root,controller:new AbortController(),...Atmosphere.output()}
    root.querySelector('.listen-all')?.setAttribute('aria-pressed','true')
    // Como máximo una réplica por adelantado. Nunca se precargan decisiones.
    const prepare=i=>lines[i]&&load(lines[i],run).catch(()=>null)
    async function next(i,pending){
      if(current!==run)return
      if(!pending||!available(root))return stop()
      const el=lines[i]
      const timeout=setTimeout(()=>{if(current===run)stop()},10000)
      const take=await pending
      clearTimeout(timeout)
      if(current!==run)return
      if(!available(root)||!el.isConnected||el.closest('details:not([open])'))return stop()
      let finished=false,upcoming
      function done(error){
        if(finished||current!==run)return
        finished=true
        el.classList.remove('speaking')
        el.querySelector('.listen').setAttribute('aria-pressed','false')
        if(error){
          stop()
          el.querySelector('.listen').title='No se pudo reproducir. Pulsa para reintentar'
        }else if(upcoming)setTimeout(()=>next(i+1,upcoming),Cast.pause(el.dataset.actor,el.dataset.line)+Cast.moods[el.dataset.mood][3])
        else stop()
      }
      if(!take)return done(true)
      el.classList.add('speaking')
      el.querySelector('.listen').setAttribute('aria-pressed','true')
      Atmosphere.duck(true)
      try{
        play(run,take,done)
        upcoming=prepare(i+1)
      }catch{done(true)}
    }
    next(0,prepare(0))
  }
  function auto(root){
    if(!root||!av.autoVoice||!root.querySelector('.take'))return
    // Se puede abrir una película en el mismo turno que el capítulo.
    queueMicrotask(()=>{if(available(root)&&!root.querySelector('#r22-play[data-paused]'))start(root)})
  }
  function portraits(root){
    for(const take of root.querySelectorAll('.speech .take')){
      const {actor,years,mood}=take.dataset
      take.closest('.speech').insertAdjacentHTML('afterbegin',Calls.face(actor,+years,mood))
    }
  }
  function scene(root){
    stop()
    portraits(root)
    const first=root.querySelector('.exchange .take')
    if(first){
      const controls=document.createElement('div')
      controls.className='dialogue-audio'
      controls.innerHTML=`<button type="button" class="listen-all" aria-pressed="false">${icon('audio',16)}<span>Escuchar diálogo</span><span>Detener diálogo</span></button>`
      first.closest('.exchange').before(controls)
    }
    auto(root)
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('.listen,.listen-all')
    if(!button)return
    if(button.getAttribute('aria-pressed')==='true')return stop()
    if(!enabled()){
      const message='Activa el sonido y el volumen de voces en Ajustes'
      const note=document.createElement('span')
      note.className='voice-note'
      note.textContent=message
      button.after(note)
      setTimeout(()=>note.remove(),3000)
      return
    }
    const root=button.closest('#mobile')||button.closest('dialog,details,form')
    if(root)start(root,button.closest('.take'))
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('pagehide',stop)
  document.addEventListener('close',e=>{if(!e.target.open&&current?.root===e.target)stop()},true)
  document.addEventListener('toggle',e=>{if(!e.target.open&&(current?.root===e.target||e.target.matches('.dossier')&&e.target.querySelector('.speaking')))stop()},true)
  return {readTake,mark,scene,stop,auto,portraits}
})()
