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
  function key(person,line,years){
    const who=person.split(' · ')[0]
    const text=who==='Papá'&&line.startsWith('¿Dónde estás, ')?'¿Dónde estás?':line
    const young=ageOf(who,years)<16
    let h=2166136261
    for(const c of (young?'j|':'')+who+'|'+text)h=Math.imul(h^c.codePointAt(0),16777619)
    return {who,text:spoken(who,text),young,file:'assets/voces/'+(h>>>0).toString(16).padStart(8,'0')+'.mp3'}
  }
  function pause(person,line){
    const text=spoken(person,line)
    if(/…|miedo|perdón|lo siento|te prometí|despedida/i.test(text))return 435
    if(/[!?]$/.test(text))return text.length<30?170:220
    return text.length>68?325:245
  }
  return {key,delivery,spoken,pause}
})()
if(typeof module!=='undefined')module.exports=Cast

// El motor y el catálogo pueden usar Cast sin navegador ni Web Audio.
const Dubbing=typeof document==='undefined'?null:(()=>{
  const av=Atmosphere.settings
  let current=null
  function mark(person,line,years,caption=line){
    const who=person.split(' · ')[0]
    const label='Escuchar '+(who==='Yo'?'mi voz':'a '+who)
    return `<span class="take" data-actor="${html(who)}" data-years="${years}" data-line="${html(line)}"><button type="button" class="listen" aria-label="${html(label)}" title="${html(label)}" aria-pressed="false">${icon('audio',17)}</button>${html(Cast.spoken(who,caption))}</span>`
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
    return enabled()&&root.isConnected&&!document.hidden&&!$('film')&&!$('mobile')&&
      (root.tagName!=='DIALOG'||root.open)
  }
  async function load(el,run){
    const {actor,line,years}=el.dataset
    const {file:path}=Cast.key(actor,line,Number(years))
    const file=location.protocol==='file:'?path:path+'?v=16'
    const {rate,warmth}=Cast.delivery(actor,Number(years))
    if(!run.ctx||location.protocol==='file:')return {file,rate}
    const res=await fetch(file,{signal:run.controller.signal})
    if(!res.ok)throw Error('Toma no disponible')
    const data=await res.arrayBuffer()
    return {buffer:await run.ctx.decodeAudioData(data),rate,warmth}
  }
  function play(run,take,done){
    const {ctx,bus}=run
    if(!take.buffer){
      const audio=new Audio(take.file)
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
    source.connect(tone).connect(gain).connect(bus)
    run.halt=()=>{source.onended=null;source.stop();gain.disconnect()}
    source.onended=()=>done(false)
    source.start()
  }
  function start(root,one){
    stop()
    if(!available(root))return
    const lines=one?[one]:[...root.querySelectorAll('.take')]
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
      if(!available(root)||!el.isConnected)return stop()
      let finished=false,upcoming
      function done(error){
        if(finished||current!==run)return
        finished=true
        el.classList.remove('speaking')
        el.querySelector('.listen').setAttribute('aria-pressed','false')
        if(error){
          stop()
          el.querySelector('.listen').title='No se pudo reproducir. Pulsa para reintentar'
        }else if(upcoming)setTimeout(()=>next(i+1,upcoming),Cast.pause(el.dataset.actor,el.dataset.line))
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
    queueMicrotask(()=>{if(available(root))start(root)})
  }
  function scene(root){
    stop()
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
    const root=button.closest('dialog,details,form')
    if(root)start(root,button.closest('.take'))
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  window.addEventListener('pagehide',stop)
  document.addEventListener('close',e=>{if(!e.target.open&&current?.root===e.target)stop()},true)
  document.addEventListener('toggle',e=>{if(!e.target.open&&current?.root===e.target)stop()},true)
  return {mark,scene,stop,auto}
})()
