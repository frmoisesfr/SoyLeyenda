// Montaje en tiempo real. No se descargan películas ni se renderizan fuera del dispositivo.
const Reel=((Chapters,Lives,Story,G)=>{
 const films=[
 ['Manos de aceite',[8,0,9],'Taller · 06:12|La última junta entra en su sitio.|Papá me deja darle al arranque.','engine'],
 ['El dinero del viaje',[16,1,15],'En casa nadie habla del dinero.|Se cuenta dos veces antes de salir.|Los kilómetros se pagan entre todos.','road'],
 ['Otro apellido',[2,14,12],'Hay una copa en la estantería.|Y un apellido demasiado grande para mí.|Hoy salgo con mi nombre.','pulse'],
 ['Una mirada',[13,3,32],'Al otro lado de la valla…|Alguien ha visto algo en mí.|Ahora me toca verlo también.','road'],
 ['El escaparate',[4,40,41],'No le falta un tornillo.|No puedo comprar lo que me falta a mí.|Respiro.','pulse'],
 ['Desde la puerta',[5,22,12],'Mamá espera detrás del cristal.|El silencio dura una vuelta entera.|Le he prometido volver.','pulse'],
 ['La sombra de Bruno',[6,14,10],'Primero llegó mi hermano.|El mismo cuero, otra espalda.|En casa ya corríamos los dos.','engine'],
 ['Otra vez de pie',[7,26,13],'Aprendí a andar dos veces.|Una mañana dejé de contar los pasos.|Hoy vuelvo a contar curvas.','clinic'],
 ['Dormir en ruta',[15,23,35],'En la guantera hay un mapa de papel.|La lluvia borra la carretera.|Antes del amanecer ya estamos allí.','rain'],
 ['El domingo de los demás',[17,31,20],'Cuando yo corro los demás cumplen años.|Hay domingos que no vuelven.|Inés intenta guardarlos todos.','quiet'],
 ['Después del golpe',[43,24,27],'La grava se mete en todas partes.|En el hospital los minutos duran horas.|El alta es solo el principio.','clinic'],
 ['El hueco',[39,38,37],'Se apagan las luces.|En medio segundo podemos perderlo todo.|El apretón de manos llega después.','engine'],
 ['Sobre mojado',[42,34,40],'Cae la primera gota.|El circuito ya no es el de ayer.|Los dedos buscan el tacto del freno.','rain'],
 ['Sin focos',[47,56,46],'Cuando se va el público…|Una pantalla sigue encendida.|Hay carreras que empiezan de noche.','engine'],
 ['La cara que vendo',[48,49,54],'La prensa calcula mi valor por segundo.|Una palabra puede cambiar el titular.|Y mi teléfono no deja de sonar.','crowd'],
 ['Con tinta negra',[50,51,63],'Al otro lado de la mesa escuchan.|Aprendo a leer hasta los márgenes.|No todo cabe en un contrato.','pulse'],
 ['Una llave más',[28,29,58],'Primero fue un tren.|Después, una llave en el bolsillo.|Vivir de viaje también cansa.','road'],
 ['Memoria de familia',[19,75,69],'Con los años le cuesta enhebrar la aguja.|Las manos del álbum son las suyas.|Aún sabe arreglarlo todo.','quiet'],
 ['Los que vienen',[72,73,61],'Alguien me pregunta cómo se empieza.|Recuerdo lo pequeña que parecía la pista.|Presto el casco un momento.','crowd'],
 ['Después de la bandera',[76,77,79],'Las gradas se vacían antes que el box.|Todavía oigo el motor al cerrar los ojos.|Mañana decidiré adónde ir.','quiet']
 ]
 function forEvent(a){
  const c=Chapters.deck[a.id]
  if(c.id<8&&!a.echo)return c.id
  if(a.n>=49)return 19
  if(c.kind==='h')return 10
  if(c.kind==='j')return c.who==='Inés'?9:8
  if(c.kind==='r')return c.pic===34||c.id%2===0?12:11
  if(c.kind==='f')return a.echo?17:9
  if(c.kind==='m')return 14
  if(c.kind==='d')return c.who==='Marta'?15:13
  if(c.kind==='a')return 16
  if(c.kind==='s')return c.id===98||c.id===99?18:15
  return c.id%2?18:17
 }
 function ambience(kind){
  if(Atmosphere.silent()||kind==='quiet')return ()=>{}
  const {ctx,bus}=Atmosphere.output()
  if(!ctx||!bus)return ()=>{}
  const gain=ctx.createGain(),now=ctx.currentTime,voices=[]
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.32,now+.35)
  gain.connect(bus)
  if(['rain','crowd','road','engine'].includes(kind)){
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const data=buf.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.52
    filter.type='lowpass';filter.frequency.value={rain:4400,crowd:1100,road:320,engine:520}[kind]
    noise.buffer=buf;noise.loop=true;noise.connect(filter).connect(gain);noise.start();voices.push(noise)
    if(kind==='engine'){
      const osc=ctx.createOscillator(),amp=ctx.createGain()
      amp.gain.value=.12;osc.type='triangle';osc.frequency.value=55
      for(let i=0;i<4;i++){osc.frequency.exponentialRampToValueAtTime(265,now+1.6+i*2);osc.frequency.exponentialRampToValueAtTime(97,now+2+i*2)}
      osc.connect(amp).connect(gain);osc.start();voices.push(osc)
    }
  }else{
    for(let i=0;i<11;i++)for(const offset of kind==='pulse'?[0,.16]:[0]){
      const osc=ctx.createOscillator(),amp=ctx.createGain(),at=now+i*.84+offset
      osc.frequency.value=kind==='pulse'?62:790
      amp.gain.setValueAtTime(kind==='pulse'?.7:.09,at);amp.gain.exponentialRampToValueAtTime(.0001,at+.18)
      osc.connect(amp).connect(gain);osc.start(at);osc.stop(at+.19);voices.push(osc)
    }
  }
  return ()=>{gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setTargetAtTime(0,ctx.currentTime,.025)
    for(const v of voices)v.stop(ctx.currentTime+.12)
    setTimeout(()=>gain.disconnect(),200)}
 }
 function show(frames,doc=false){
   if($('film'))return
   Dubbing.stop()
   const d=document.createElement('dialog')
   d.id='film';d.className='montage';d.setAttribute('aria-label',doc?'Mi documental':'Vidas cruzadas')
   document.body.append(d)
   d.innerHTML='<div class="exposure"></div><div class="projection"></div><div class="moviebar"><button id="prev-shot">Anterior</button><button id="pause-shot"></button><button id="next-shot">Siguiente</button><button id="film-skip">'+(doc?'Cerrar':'Saltar')+'</button></div>'
   d.showModal();Atmosphere.soundtrack()
   let i=0,timer,stop=()=>{},paused=Atmosphere.reduce.matches||!Atmosphere.settings.motion
   const frame=d.querySelector('.exposure'),caption=d.querySelector('.projection')
   function close(){
     clearTimeout(timer);stop();document.removeEventListener('visibilitychange',visibility)
     d.remove();Atmosphere.soundtrack()
     if(!doc&&dialog.open)Dubbing.auto(dialog)
   }
   function visibility(){if(document.hidden&&!paused){paused=true;draw()}}
   function draw(){
     clearTimeout(timer);stop()
     const [title,pic,body,sound]=frames[i]
     frame.innerHTML=(pic>=80?Gloria.atlas(pic-80,'screen-shot'):Paths.photo(pic,'screen-shot'))+(sound==='rain'?'<div class="rain-sheet"></div>':Atmosphere.sparks(17))
     caption.innerHTML=`<div class="shot-index">${doc?'Mi historia':'Vidas cruzadas'} · ${i+1} / ${frames.length}</div><h2>${html(title)}</h2><p>${html(body)}</p>`
     d.classList.toggle('still-frame',paused)
     $('prev-shot').disabled=!i
     $('pause-shot').textContent=paused?'Reproducir':'Pausa'
     $('next-shot').textContent=i===frames.length-1?'Terminar':'Siguiente'
     stop=paused?()=>{}:ambience(sound)
     if(!paused)timer=setTimeout(next,doc?Math.max(5200,body.length*65):2600)
   }
   function next(){if(i===frames.length-1)d.close();else{i++;draw()}}
   d.onclose=close
   $('film-skip').onclick=()=>d.close()
   $('pause-shot').onclick=()=>{paused=!paused;draw()}
   $('prev-shot').onclick=()=>{if(i>0){i--;draw()}}
   $('next-shot').onclick=next
   document.addEventListener('visibilitychange',visibility);draw()
 }
 function play(id){
   const [title,pics,copy,sound]=films[id]
   show(pics.map((p,i)=>[title,p,copy.split('|')[i],sound]))
 }
 function biography(s){
   const w=s.world,h=s.history,l=G.legacy(s),e=s.ending&&G.endings(s).find(x=>x.id===s.ending)
   const first=h[0],injury=h.find(x=>x.crash||x.skip),best=h.filter(x=>x.pos).sort((a,b)=>b.level-a.level||a.pos-b.pos)[0]
   const key=w.events.filter(x=>x.echo).at(-1)||w.events.at(-1),c=key&&Chapters.deck[key.id]
   const rival=[...w.drivers].sort((a,b)=>b.wins-a.wins)[0]
   const distance=w.people['Papá'][0]
   const origin=w.old?'Tu carrera ya estaba en marcha cuando empezó este diario.':Lives.origins[w.o][2]
   const answer=key&&(key.first===2?'Guardaste silencio.':'«'+(key.echo?c.branch[key.first+3]:c.answers[key.first])+'»')
   return [
     [s.name+' · #'+s.number,w.old?9:w.o,origin,'quiet'],
     ['La primera salida',first?.crash?43:39,first?'En '+first.track+', '+(first.pos?'cruzaste la meta en posición '+first.pos:'la carrera quedó incompleta')+'. Tu primera decisión fue «'+first.decision+'».':'La primera bandera todavía espera.','engine'],
     ['Quienes creyeron en ti',69,distance>=70?'Papá sigue siendo la primera persona a la que llamarías.':'Hay llamadas a casa que aún te cuesta hacer.','quiet'],
     ['El precio del viaje',injury?24:28,injury?'El golpe de '+injury.track+' cambió el viaje. Has tenido '+h.filter(r=>r.skip).length+' bajas médicas.':'Has cambiado de equipo o renovado '+s.deals.length+' veces. En el camino, '+s.lifeLog.length+' decisiones personales.','pulse'],
     ['La otra moto',37,h.length?rival.name+' ha ganado '+rival.wins+' carreras en tu parrilla. Nico y tú '+(w.drivers[2].relation>=60?'seguís hablando fuera de pista.':'tenéis cuentas pendientes.'):'Todavía no conoces el ritmo de tus rivales.','crowd'],
     ['La carrera que recuerdo',best?.pos===1?64:44,best?best.track+' · '+G.classes[best.level]+'. Acabaste en posición '+best.pos+' con esta maniobra: '+best.strategy+'.':'Aún no has terminado una carrera en pista.','engine'],
     [c?.title||'Lo que guardas',c?.pic??75,c?'A los '+Story.E.age(s,key.n)+' años, con '+c.who+'. '+answer:'Los recuerdos se escriben al cerrar las conversaciones.','quiet'],
     [s.phase==='end'?'La última vuelta':'Hasta hoy',77,h.length+' carreras · '+l.podiums+' podios · '+l.wins+' victorias. '+Lives.nickname(s)+'.','road'],
     [e?.title||l.verdict,79,e?e.close+' '+Story.coda(s):'Tu vida fuera del circuito también cuenta. Familia '+s.family+' · Ánimo '+s.mood+' · Equipo '+s.rapport+'.','quiet']
   ]
 }
 function bio(){show(biography(s),true)}
 return {show,play,bio,films,forEvent,biography}
})(
  ...(typeof module==='undefined'?[Chapters,Lives,Story,Game]:[require('./chapters'),require('./lives'),require('./story'),require('./engine')])
)
if(typeof module!=='undefined')module.exports=Reel
