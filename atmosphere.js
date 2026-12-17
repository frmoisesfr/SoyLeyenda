// Señales originales sintetizadas en el navegador. Solo suenan tras un gesto.
const Atmosphere=(()=>{
  let ctx,bus,buffer,frame=0,x=0,y=0
  const settings={sound:true,motion:true,volume:32}
  try{Object.assign(settings,JSON.parse(localStorage.getItem('leyenda-av')))}catch{}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const silent=()=>!settings.sound||!settings.volume
  const still=()=>reduce.matches||!settings.motion
  function sync(){
    document.documentElement.classList.toggle('still-mode',still())
    if(still())document.querySelectorAll('.drift,.still').forEach(el=>el.style.removeProperty('translate'))
    if(bus)bus.gain.setTargetAtTime(silent()?0:settings.volume/100,ctx.currentTime,.01)
  }
  function change(key,value){
    settings[key]=value
    try{localStorage.setItem('leyenda-av',JSON.stringify(settings))}catch{}
    sync()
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
    if(!ctx)return
    if(document.hidden)ctx.suspend().catch(()=>{})
    else if(!silent())wake()
  })
  sync()
  return {settings,cue,sparks,change,silent,reduce}
})()
