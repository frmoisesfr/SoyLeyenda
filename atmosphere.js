// Señales originales sintetizadas en el navegador. Solo suenan tras un gesto.
const Atmosphere=(()=>{
  let ctx,bus,buffer,frame=0,x=0,y=0
  const settings={sound:true,motion:true,volume:32,music:65,voices:90,autoVoice:true}
  try{Object.assign(settings,JSON.parse(localStorage.getItem('leyenda-av')))}catch{}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const silent=()=>!settings.sound||!settings.volume
  const still=()=>reduce.matches||!settings.motion
  // Se conservan las dos posiciones durante la sesión. El bus de efectos es independiente.
  const songs=new Map()
  let track=null,unlocked=false,speaking=false,intensity=1
  function duck(value){
    if(speaking===value)return
    speaking=value
    soundtrack()
  }
  function output(){
    wake()
    return {ctx,bus}
  }
  function channel(key){
    if(songs.has(key))return songs.get(key)
    const audio=new Audio()
    audio.preload='none'
    audio.loop=true
    const song={audio,gain:null,timer:0}
    if(ctx&&location.protocol!=='file:'){
      audio.crossOrigin='anonymous'
      const gain=ctx.createGain()
      gain.gain.value=0
      ctx.createMediaElementSource(audio).connect(gain).connect(bus)
      song.gain=gain.gain
    }
    audio.src='assets/'+key+'.m4a'
    songs.set(key,song)
    return song
  }
  function mix(song,level,fade){
    const {audio,gain}=song
    clearTimeout(song.timer)
    if(gain){
      const now=ctx.currentTime
      gain.cancelScheduledValues(now)
      gain.setValueAtTime(gain.value,now)
      gain.linearRampToValueAtTime(level,now+fade)
    }else audio.volume=level*settings.volume/100
    if(!level){
      if(fade)song.timer=setTimeout(()=>audio.pause(),fade*1000)
      else audio.pause()
    }
  }
  function soundtrack(){
    const active=track&&unlocked&&!silent()&&settings.music&&!document.hidden&&!document.getElementById('film')
    if(!active){
      for(const song of songs.values())mix(song,0,0)
      return
    }
    const song=channel(track)
    for(const entry of songs.values()){
      if(entry!==song&&!entry.audio.paused)mix(entry,0,.65)
    }
    mix(song,settings.music/100*intensity*(speaking ? .21 : 1),speaking ? .09 : .45)
    if(song.audio.paused)song.audio.play().catch(()=>{}) // Otro gesto puede desbloquear el audio.
  }
  function score(phase){
    const next=['practice','qualifying','race','chase','finale'].includes(phase)?'rush':'batman'
    if(track===next)return
    track=next
    soundtrack()
  }
  function tension(level){
    if(level===intensity)return
    intensity=level;soundtrack()
  }
  // Motor, perseguidor, aire dentro del casco, respiración y tribuna. Se destruyen juntos.
  function trackside(signal,level){
    let kit=null,gear=1,change=-1
    function setup(){
      wake()
      if(!ctx)return
      const root=ctx.createGain(),pan=ctx.createStereoPanner?.()||ctx.createGain(),noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
      let seed=3151
      const data=noise.getChannelData(0)
      for(let j=0;j<data.length;j++){seed=Math.imul(seed,1664525)+1013904223|0;data[j]=seed/2147483648}
      root.gain.value=0;root.connect(bus);pan.connect(root)
      const channels=['sawtooth','triangle','sawtooth','air','air','air','sine'].map((shape,j)=>{
        const hum=shape==='air',o=hum?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter()
        if(hum){o.buffer=noise;o.loop=true}else o.type=shape
        g.gain.value=0
        f.type=hum?'bandpass':'lowpass'
        f.frequency.value=[480+level*111,700,780,1350,570,900,120][j]
        f.Q.value=hum?[0,0,0,.8,1.8,.65,0][j]:.43
        o.connect(f).connect(g).connect(j===2?pan:root);o.start()
        return {o,g,f}
      })
      kit={root,channels,pan}
    }
    function quiet(){
      if(kit)kit.root.gain.setTargetAtTime(0,ctx.currentTime,.025)
      tension(1)
    }
    signal.addEventListener('abort',()=>{
      quiet()
      if(!kit)return
      const saved=kit
      for(const {o} of saved.channels)o.stop(ctx.currentTime+.12)
      setTimeout(()=>saved.root.disconnect(),220)
      kit=null
    })
    document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()},{signal})
    return (x,pose,immersive=true)=>{
      if(signal.aborted||x.done||x.paused||document.hidden||silent()||document.getElementById('film')||!pose)return quiet()
      if(!kit)setup()
      if(!kit)return
      const {root,channels,pan}=kit,[speed,brake,gas,,next]=pose,t=ctx.currentTime
      const nearest=x.order.filter(Boolean).sort((a,b)=>Math.abs(x.gaps[0]-x.gaps[a])-Math.abs(x.gaps[0]-x.gaps[b]))[0]
      const delta=nearest?x.gaps[0]-x.gaps[nearest]:2200,close=Math.max(0,1-Math.abs(delta)/625)
      if(next!==gear){gear=next;change=t}
      const top=[9900,11900,13300,13900,14600,17300][level],ratio=Math.min(1,speed/((24+level*5)*gear))
      const rpm=top*(.31+.52*ratio+gas*.0016)*(t-change<.09?.78:1),freq=rpm/[118,109,91,92,76,61][level]
      const heat=Math.min(1,.17+brake*.003+close*.48+(x.lastLap?.15:0)),pulse=1+Math.sin(t*4.2),lap=x.at%1
      const stand=Math.max(0,Math.cos(lap*Math.PI*4))**7
      const volumes=[.036+gas*.00032,.027,.059*close,.031+speed*.00033+Number(!!x.rain)*.055,.037*heat*pulse,.15*stand*(.38+close),.068*heat*Math.max(0,Math.sin(t*(8+heat*5)))**13]
      const pitch=[freq,freq*.497,freq*(.94+.14*Math.tanh(-delta/235)),1000+speed*3,500+pulse*170,640+380*stand,56]
      for(const [j,{o,g,f}] of channels.entries()){
        const param=o.frequency||f.frequency
        param.setTargetAtTime(pitch[j],t,.045)
        g.gain.setTargetAtTime(volumes[j],t,j===5?.15:.04)
      }
      pan.pan?.setTargetAtTime((nearest%2?1:-1)*(.22+.64*close),t,.085)
      const enabled=!Aventura.pref.ambient
      root.gain.setTargetAtTime(!enabled?0:(immersive?1:.43)*(speaking?.4:1),t,.08)
      tension(close>.5?.54:x.lastLap?.94:.73)
    }
  }
  function unlock(){
    if(!track||document.getElementById('film'))return
    unlocked=true
    wake()
    if(songs.get(track)?.audio.paused!==false)soundtrack()
  }
  document.addEventListener('click',unlock,true)
  document.addEventListener('keydown',unlock,true)
  window.addEventListener('pagehide',()=>songs.forEach(song=>mix(song,0,0)))
  window.addEventListener('pageshow',soundtrack)
  function sync(){
    document.documentElement.classList.toggle('still-mode',still())
    if(still())document.querySelectorAll('.drift,.still').forEach(el=>el.style.removeProperty('translate'))
    if(bus)bus.gain.setTargetAtTime(silent()?0:settings.volume/100,ctx.currentTime,.01)
  }
  function change(key,value){
    settings[key]=value
    try{localStorage.setItem('leyenda-av',JSON.stringify(settings))}catch{}
    sync()
    if(!silent()&&unlocked)wake()
    soundtrack()
  }
  function wake(){
    if(silent())return
    const Synth=window.AudioContext||window.webkitAudioContext
    if(!Synth)return
    try{
      if(!ctx){
        ctx=new Synth()
        bus=ctx.createGain()
        bus.connect(ctx.destination)
        sync()
        buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
        const channel=buffer.getChannelData(0)
        for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    }catch{ctx=null}
  }
  function voice(type,from,to,delay,duration,level,attack=.012){
    const t=ctx.currentTime+delay,amp=ctx.createGain()
    const src=type==='air'?ctx.createBufferSource():ctx.createOscillator()
    const filter=ctx.createBiquadFilter()
    if(type==='air'){
      src.buffer=buffer
      filter.type='bandpass'
      filter.frequency.value=from
      filter.frequency.exponentialRampToValueAtTime(to,t+duration)
    }else{
      src.type=type
      src.frequency.setValueAtTime(from,t)
      src.frequency.exponentialRampToValueAtTime(to,t+duration*.85)
      filter.frequency.value=type==='sawtooth'?780:3200
    }
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(level,t+attack)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    src.connect(filter).connect(amp).connect(bus)
    src.start(t);src.stop(t+duration+.01)
  }
  function engine(delay=0){
    for(const [offset,start,end,len] of [[0,70,202,.72],[.34,140,278,.96]]){
      for(const h of [1,2.01,3])voice('sawtooth',start*h,end*h,delay+offset,len,.105/h,len*.36)
    }
    voice('air',380,2400,delay,1.5,.15,.55)
  }
  function cue(key){
    if(silent()||document.hidden)return
    wake()
    if(!ctx)return
    const note=(f,t=0,l=.44)=>voice('sine',f,f,t,l,.19)
    if(key==='phone'){note(660,0,.17);note(988,.085,.24)}
    else if(key==='grid'){
      for(let i=0;i<5;i++)note(470,i*.16,.135)
      note(940,.85,.32)
    }else if(key==='pass'){voice('air',380,2400,0,.49,.11,.14);voice('triangle',155,370,0,.32,.08)}
    else if(key==='practice')engine()
    else if(key==='chase'||key==='finale'){engine();voice('air',1800,410,0,1.15,.18,.21)}
    else if(key==='qualifying'){note(660);note(880,.1);voice('air',450,1850,0,.7,.1)}
    else if(key==='win'||key==='end'){
      ;[392,494,587,784,988].forEach((f,i)=>note(f,i*.13,1.1))
      voice('air',500,1550,0,1.8,.22,.46)
    }else if(key==='fall'){
      voice('air',1450,140,0,1.1,.38)
      voice('triangle',154,45,0,.84,.29)
    }else if(key==='result'){note(440);note(659,.14,.8)}
    else if(key==='life'){note(330);note(494,.2,1.2)}
    else{voice('triangle',420,195,0,.086,.14,.003);voice('air',3500,1000,0,.058,.07,.002)}
  }
  // Ruido filtrado, motores en el paddock y avisos en interiores. Nada se descarga.
  setInterval(()=>{
    if(!ctx||silent()||document.hidden||speaking||document.querySelector('dialog[open],#film')||
       !document.querySelector('.scene21')||Aventura.pref.ambient||!Aventura.pref.quality)return
    const i=Aventura.loc()
    if(document.querySelector('.wet21'))voice('air',2400,1900,0,3.8,.036,.3)
    if([9,10,11,12,13,20].includes(i)){
      voice('triangle',65,290,.1,2.1,.022,.55);voice('air',280,800,0,3,.023,.55)
    }else if([5,6].includes(i))voice('air',160,270,0,4,.059,.4)
    else if(i===15)voice('sine',790,790,.2,.1,.036)
    else if([14,18,24].includes(i))voice('air',450,980,0,3.5,.075,.65)
    else {voice('air',720,380,0,3,.013,.4);voice('sine',1380,1260,1,.14,.006)}
  },4100)
  function sparks(count){
    return '<div class="embers" aria-hidden="true">'+Array.from({length:count},(_,i)=>
      `<i style="left:${(i*17+13)%98}%;bottom:${(i*29+2)%72}%;animation-delay:-${(i*2.7)%7}s;animation-duration:${4+i%5}s"></i>`).join('')+'</div>'
  }
  function move(){
    frame=0
    if(still())return
    const root=document.querySelector('dialog[open]')||document
    root.querySelectorAll('.drift,.still').forEach(el=>{
      const r=el.parentElement.getBoundingClientRect()
      if(r.bottom<0||r.top>innerHeight)return
      const k=el.classList.contains('drift')?1:.6
      const scroll=Math.max(-1,Math.min(1,(r.top+r.height/2-innerHeight/2)/innerHeight))
      el.style.translate=(x*5*k)+'px '+((y*3+scroll*4)*k)+'px'
    })
  }
  function queue(){if(!frame&&!still())frame=requestAnimationFrame(move)}
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return
    x=e.clientX/innerWidth*2-1;y=e.clientY/innerHeight*2-1;queue()
  },{passive:true})
  window.addEventListener('scroll',queue,{passive:true,capture:true})
  reduce.addEventListener('change',sync)
  document.addEventListener('visibilitychange',()=>{
    soundtrack()
    if(!ctx)return
    if(document.hidden)ctx.suspend().catch(()=>{})
    else if(!silent())wake()
  })
  sync()
  return {duck,output,settings,trackside,score,soundtrack,cue,sparks,change,silent,reduce}
})()
