const Aventura=(function(){
 const D=Director,L=Libreto,E=Era,pref={quality:2}
 try{Object.assign(pref,JSON.parse(localStorage.getItem('leyenda21-opciones')))}catch{}
 const b=(a,l,c='secondary full')=>btn('v-'+a,l,c)
 const still=()=>!Atmosphere.settings.motion||Atmosphere.reduce.matches||pref.quality===0
 function apply(){document.body.classList.toggle('quiet21',still());document.body.dataset.quality=pref.quality}
 const where=['Garaje familiar','Mi habitación','Mesa de casa','La furgoneta','Mi casa','Terminal de salidas','En vuelo','Hotel del circuito','A pie de pista','Paddock','Dentro del box','Clasificación','Parrilla de salida','Sobre mojado','La grada','Centro médico','Oficina del equipo','Sala de prensa','Gala de premios','Sala de trofeos','La escuela','Patio del colegio','Guardia de noche','Mi primera moto','El podio']
 const art=(i,cls='')=>{
  const big=[0,10,25,23].indexOf(i),n=big>=0?2:5,k=big>=0?big:i
  return `<span class="art21 ${cls}" style="--image:url(assets/${big>=0?'taller':'visor'}21.png);--sz:${n*100}%;--x:${k%n*100/(n-1)}%;--y:${Math.floor(k/n)*100/(n-1)}%"></span>`
 }
 const cast=['Yo','Papá','Mamá','Leo','Ari','Inés','Berto','Cruz','Nico Weber','Representante',...L.partners]
 const stage=age=>[14,16,18,22,26,30,34,37,100].findIndex(x=>age<x)
 function face(who,a,mood){
  const n=cast.indexOf(who)
  if(n<0)return ''
  const pair=n>=10,col=pair?[19,21,23,26,29,33,36,99].findIndex(v=>a<v):stage(a)
  const [lo,hi]=pair?[(n-10)*.25,(n-9)*.25]:[0,.113,.225,.337,.435,.534,.633,.73,.824,.908,1].slice(n,n+2)
  const size=1/(hi-lo)*108,y=((lo+hi)/2*size-50)/(size-100)*100,x=(col+.5)/(pair?8:9),sx=108*(pair?8:9)
  return `<span class="actor-face age21" data-tone="${mood}" style="background-image:url(assets/${pair?'parejas':'edades'}21.png);background-size:${sx}% ${size}%;background-position:${(x*sx-50)/(sx-100)*100}% ${y}%"></span>`
 }
 function loc(){
  const r=s.history.at(-1),a=G.age(s),d=D.day(s)
  if(s.phase==='end')return s.ending?19:23
  if(s.phase==='contract'||s.beat==='office')return 16
  if(s.phase==='result'||s.phase==='talk')return r?.crash||r?.skip?15:s.round===E.rounds(s)-1?18:r?.pos===1?24:9
  if(s.health<65)return 15
  if(s.phase==='qualifying'||Jornada.pending()==='grid')return 11
  if(G.segments.includes(s.phase))return G.track(s)[3]==='Lluvia'&&s.phase!=='race'?13:12

  if(s.phase==='practice')return d.done?10:d.used.length?8:9
  if(!s.history.length)return 0
  if(s.phase==='life')return s.tour.own.includes(3)||s.tour.own.includes(5)?4:2
  if(!G.track(s)[1].includes('España'))return 5+(s.round%2)
  return a<16?s.round%2?1:0:s.cash<2000||s.tour.own.includes(2)&&!s.tour.own.includes(3)?3:4
 }
 function thought(){
  const t=s.tour,m=t.mind,r=s.history.at(-1),past=s.history.filter(x=>x.track===G.track(s)[0]),a=G.age(s)
  if(s.phase==='practice'&&!s.beat&&s.health>=65&&!E.grounded(s)&&!E.reserve(s)){
    const last=D.day(s).results?.at(-1)
    const memory=[
      'Ya distingo la risa de cada mecánico sin levantar la vista de la tostada.',
      'Cierro los ojos y vuelvo a recorrer '+Asfalto.zone(G.trackId(s),0).name+'. Esta vez sé dónde soltar el freno.',
      'En la pantalla eran dos líneas. Desde la moto, ese metro de diferencia parece un mundo.',
      'Me pregunto qué frase de la entrevista elegirán para el titular.',
      'Si consigo relajar los hombros, las manos dejan de pelearse con el manillar.',
      'Alguien ha pintado el '+s.number+' en una sábana. Tengo que buscarla en la vuelta de honor.',
      'Al otro lado del teléfono sonaba la cafetera de casa. Por un segundo, estaba allí.',
      'He prometido llamar después. Esta vez voy a acordarme, pase lo que pase.',
      'Repito las señales del muro por si los nervios me hacen olvidar alguna.',
      'He cerrado los ojos un rato. Ya puedo escuchar el motor sin que me acelere el pulso.',
      'Qué raro. He venido a correr y lo primero que recordaré es a quién pude ayudar.',
      'Me pongo los guantes despacio. Sigo pensando en lo que acabamos de decirnos.'
    ]
    if(last&&memory[last.id])return memory[last.id]
  }
  if(s.phase==='end')return 'Apago el motor y sigo sintiendo el manillar en las manos. ¿Y mañana?'
  if(s.phase==='result')return r.crash?'El médico pregunta por el dolor. Yo solo pienso en cómo llamar a casa.':r.pos===1?'Busqué a los míos antes de mirar el marcador. Esta vuelta de honor es suya.':r.skip?'Me sé de memoria cada baldosa de este pasillo.':'Repaso la última frenada. Ya sé qué le voy a preguntar a Berto.'
  if(s.health<65||past.some(x=>x.crash)&&m[1]>20)return 'He vuelto a oír el golpe en sueños. Antes de salir necesito recorrer esa curva a pie.'
  if(s.family<45)return 'Anoche llamé a casa. Colgué antes del segundo tono. Hoy voy a esperar.'
  if(m[6]>65||s.energy<42)return 'Las tres de la mañana y sigo dibujando curvas en el techo de la habitación.'
  if(past.some(x=>x.pos===1))return 'En este circuito ya sé a qué sabe ganar. Recuerdo hasta el olor de los guantes.'
  if(s.visor.mem.at(-1)?.i===3)return 'Ojalá no hubiera mentido. Ahora cada vez que suena el teléfono me da un vuelco el corazón.'
  if(!s.history.length&&!['qualifying','race','chase','finale'].includes(s.phase))return 'Papá me deja la llave del diez. Me queda grande el mono, pero hoy la moto es mía.'
  if(Jornada.pending()==='grid')return s.week.pit?'Mañana veré pasar al grupo desde boxes. Tengo que mantener la cabeza fría.':'Mañana salgo en P'+s.week.start+'. Ya estoy imaginando la primera curva.'
  if(s.phase==='qualifying')return 'Esta vuelta decide desde dónde saldré mañana. Voy a buscar un hueco en la pista.'
  if(G.segments.includes(s.phase))return s.world.traits[1]>55?'Veo un hueco. Si freno un metro más tarde, quizá entre.':'Respiro dentro del casco. Una curva cada vez.'
  return ['La maleta sigue abierta. No sé si estoy llegando o si ya me voy.','Berto reconoce mi moto de oído. Algún día quiero poder hacer lo mismo.','En el cristal del avión dibujo la trazada con la punta del dedo.','Cuando entrenaba en bici, esta cuesta me parecía una montaña.','Quiero acordarme de esta mañana aunque no gane nada.','He guardado el mensaje de casa para escucharlo justo antes de salir.'][[5,6].includes(loc())?2:(E.now(s)+a)%2?1:E.draw(s,410,2)?4:5]
 }
 const times=['07:30','08:15','09:30','11:00','13:30','15:00','17:00','19:30','21:00','23:00']
 const hour=()=>D.day(s).done?'23:00':times[Math.round((6-D.day(s).left)*1.5)]
 const clock=()=>Jornada.pending()==='grid'?'Sábado · Clasificación':({practice:s.beat==='reply'?'Víspera':'Viernes · '+Jornada.clock(),qualifying:'Sábado · 14:15',race:'Domingo · 13:55',chase:'Domingo · 14:10',finale:'Domingo · 14:30',result:'Domingo · 15:10',end:'Domingo · 18:43',contract:'Invierno · 12:00'})[s.phase]||'Víspera · '+hour()
 function freeTime(){
   return D.free(s)&&!D.day(s).done&&s.health>=65&&E.now(s)>=s.visor.from
 }
 function next(){
   const step=Jornada.pending()
   if(step==='grid')return 'Ver mi posición de salida'
   if(step==='arrival')return 'Llegar al circuito'
   if(s.beat==='office')return s.sponsor===null?'Ver patrocinios':'Continuar historia'
   if(s.beat)return s.beat==='letter'?'Leer la carta':'Seguir conversación'
   if(s.live)return 'Reanudar directo'
   if(Lives.pending(s))return 'Seguir conversación'
   if(Bonds.pending(s))return 'Atender llamada'
   const job=Vista22.pending()
   if(job?.kind==='scene')return 'Seguir la historia'
   if(job?.kind==='receipt')return 'Ver qué ha cambiado'
   if(job?.kind==='appointment')return 'Volver al muro con Nico'
   if(job?.kind==='lab'&&s.road.mode!==0)return 'Preparar la moto'
   if(s.phase==='practice'){
     if(s.health<65||E.grounded(s))return 'Revisar mi recuperación'
     if(E.reserve(s))return 'Ver mi jornada de pruebas'
     if(freeTime()&&!pref.auto&&s.road?.mode!==0){
       const d=D.day(s)
       return (d.used.length?'Retomar mi día':'Organizar mi día')+(d.left?' · '+Jornada.duration(d.left):'')
     }
     return 'Ir a los libres'
   }
   if(s.phase==='end')return s.ending?'Releer epílogo':'Elegir mi futuro'
   return ({talk:'Responder',life:'Vida personal',event:'Tomar una decisión',qualifying:'Clasificar',race:'Preparar la salida',chase:'Elegir ritmo',finale:'Última vuelta',result:'Ver mi resultado',contract:'Negociar contrato'})[s.phase]||'Continuar historia'
 }
 function progress(){
   const phase=Jornada.pending()==='grid'?'qualifying':s.phase
   const idx=({practice:D.day(s).done?1:0,qualifying:2,race:3,chase:3,finale:3,result:3})[phase]
   return idx==null||s.beat==='reply'||s.health<65||E.reserve(s)||E.grounded(s)?'':Jornada.steps(idx)
 }
 function home(){
  const i=loc(),wet=G.track(s)[3]==='Lluvia'
  return `<section class="scene21 ${wet?'wet21':''} ${s.phase!=='practice'&&hour()>='19:30'?'late21':''}">${i===24?picture('cup','','podium22'):art(i,'back21')}${!still()?Atmosphere.sparks([0,8,22,40][pref.quality]):''}
    <div class="top21"><span>${clock()}</span><span>${icon(weather(),16)} ${G.track(s)[4]}° · ${html(G.track(s)[1])}</span></div>
    <span class="life21 spot${i}" aria-hidden="true"></span>
    <div class="caption21"><div class="eyebrow">T${s.season}　/　R${s.round+1}　 ·　 ${category()}　 ·　 ${G.age(s)} años</div>
    <h1>${where[i]}</h1><p>«${thought()}»</p>${progress()}
    <div class="buttons">${btn('continue',next()+icon('chevrons-right',20),'primary')}</div></div>
    <div class="pilot21">${face('Yo',G.age(s),Jornada.mood(s.phase==='practice'?D.day(s).results?.at(-1)?.diff:[]))}<div><strong>#${s.number} ${html(s.name)}</strong><small>Salud ${s.health} · Energía ${s.energy}</small></div></div></section>`
 }
 const apps=()=>[['press','bell','Portadas'],['feed','users','Comunidad'],['radio','audio','Radio Motor'],['book','history','Mi libro']].map(([a,i,l])=>b(a,icon(i,18)+l,'gl-link')).join('')
 const options=()=>`<h3>La memoria del asfalto</h3><div class="gl-tabs">${[['gestion','Vista',pref.gestion?'Gestión':'Aventura'],['auto','Rutina',pref.auto?'Automática':'Manual'],['soft','Drama',pref.soft?'Suave':'Completo'],['timer','Decisiones',pref.timer?'15 segundos':'Sin reloj'],['quality','Calidad',['Ahorro','Media','Alta','Ultra'][pref.quality]],['ambient','Ambiente',pref.ambient?'Apagado':'Activado']].map(([k,t,l])=>b('pref-'+k,t+' · '+l,'gl-link')).join('')}</div>`
 const row=(x,y)=>`<div class="gl-row"><span>${x}</span><b>${y}</b></div>`
 function available(){return D.available(s,pref.soft)}
 function day(){
  const d=D.day(s),rare=D.surprise(s),events=available()
  if(!D.free(s)||d.done||E.now(s)<s.visor.from)return modal('Mi día','<p>'+(d.done?'Ya has organizado el tiempo libre de esta ronda.':'Termina la escena pendiente. La rutina se abre antes de los libres.')+'</p>'+b('people','Los que viajan conmigo')+btn('continue','Continuar historia','primary full'),'Agenda')
  Jornada.agenda(events,rare)
 }
 function finish(auto){
  if(!D.free(s))return
  const d=D.day(s)
  if(d.done)return play()
  const before=Jornada.values()
  const start=d.used.length
  if(auto)for(const i of [s.energy<68?9:2,s.partner?7:6,0,1,9,6])D.task(s,i)
  d.done=true
  if(d.used.length>start)d.routine={diff:Jornada.changes(before)}
  save()
  render()
  if(d.used.length>start&&!pref.auto&&s.road?.mode!==0)return Jornada.summary(start,before)
  play()
 }
 function intercept(){
  if(!freeTime())return false
  if(pref.auto||s.road?.mode===0)finish(true);else day()
  return true
 }
 const speech=(who,line,bis=false,mood=Cast.emotion(line),years=G.age(s))=>`<div class="speech ${who==='Yo'?'mine':''}" ${bis?'data-bis':''}><b>${html(who==='Yo'?s.name:who)}</b>${Dubbing.mark(who,line,years,line,mood)}</div>`
 function talk(id,ask=false){
  if(!available().some(p=>p.id===id))return day()
  const {p,actor,j,people,special,opts,group,reaction}=D.scene(s,id)
  const memory=s.visor.mem.findLast(x=>x.id===id)
  const past=memory?'La última vez · '+Gloria.day(memory.n)+' · '+(memory.i===4?'Guardaste silencio.':'«'+Replicas.answer(id,memory.j,memory.i,!!memory.text22)+'»'):''
  const personal=j===0&&ask
  const alt=s.visor.rep[p.group]<45||!!E.draw(s,7865+id,2)
  modal(p.title,`<p>${past} ${reaction}</p><div class="exchange">${group?speech(people[1],L.aside[j-1]):''}
   ${speech(actor,p.lines[j],alt)}${group?speech(people[2],L.aside[j+1]):''}${personal?speech('Yo',p.question,alt)+speech(actor,Hilos[id][0]):''}</div>
   ${!ask&&j===0?b('ask-'+id,p.question,'primary full'):''}
   ${opts.map(i=>b('answer-'+id+'-'+i,Replicas.answer(id,j,i,Asfalto.active(s))+(i===3?' · Mentir':''))).join('')}`,(group?'Conversación de grupo':special?'Una noche a solas':'En privado')+' · '+(j+1)+' / 5')
 }
 function answer(id,i){
  const before=Jornada.values()
  const m=D.choose(s,id,i,pref.soft)
  if(!m)return
  const entry=Jornada.record(11,before)
  save();render()
  const actor=m.people[0],j=m.j
  const pose=[['sonrisa','alegría','sorpresa','orgullo','alegría'],['decepción','tristeza','preocupación','calma','cansancio'],['sorpresa','sonrisa','orgullo','calma','sonrisa'],['enfado','preocupación','decepción','enfado','tristeza'],['preocupación','tristeza','cansancio','decepción','llanto']][i][j]
  const mood=({sonrisa:'alegría',orgullo:'alegría',tristeza:'decepción',llanto:'decepción',sorpresa:'nervios',cansancio:'preocupación'})[pose]||pose
  const gestures={sonrisa:'Se le escapa una sonrisa.',alegría:'Se ríe y vuelve a mirarte.',sorpresa:'Levanta las cejas. No esperaba eso.',orgullo:'Endereza la espalda y asiente.',decepción:'Aparta la mirada.',tristeza:'Se le apaga la voz.',preocupación:'Frunce el ceño.',calma:'Respira despacio.',cansancio:'Cierra los ojos un momento.',enfado:'Aprieta la mandíbula.',llanto:'Se seca los ojos sin decir nada.'}
  modal(L.scripts[id].title,`<div class="exchange" data-pose="${pose}">${i===4?'<p>Dejas que el silencio se alargue.</p>':speech('Yo',Replicas.answer(id,j,i,!!m.text22))}<em class="gesture21">${gestures[pose]}</em>${speech(actor,L.close[j][i],false,mood)}</div>
  <p>${html(actor)} · Confianza ${(m.delta>0?'+':'')+m.delta}${m.promise?' · Cumpliste tu palabra':''}${m.shared?' · Lo sabrá '+m.shared:''}</p>${Jornada.receipt(entry.diff)}${b('day','Volver a mi día','primary full')}`,'Lo que queda')
 }
 function people(){
  const v=s.visor
  modal('Los que viajan conmigo',L.cast.map((a,i)=>{
   const who=i===4?s.partner:a
   if(!who||i===8&&G.age(s)<29)return ''
   const last=v.mem.findLast(m=>L.scripts[m.id].group===i)
   return row(Calls.face(who,G.age(s))+' '+html(who),v.rep[i]+' / 100'+(last?'<small>'+L.scripts[last.id].title+' · '+(last.j+1)+'/5</small>':''))
  }).join('')+(s.history.at(-1)?.risk21?'<p>Papá celebra tu valentía. Mamá vio el riesgo de caída. Berto sigue mirando el desgaste.</p>':'')+`<h3>Confidencias · ${v.secrets.length}</h3>`+v.secrets.map(id=>row(L.scripts[id].title,L.scripts[id].lines[2])).join('')+b('book','Leer mis recuerdos')+b('films','Cine de mi carrera')+b('lineage','Universo deportivo')+btn('continue','Continuar historia','primary full'),'Reputación personal')
 }
 function track(){
  const [name,city,skill,climate]=G.track(s),p=Pistas.info(G.trackId(s)),past=s.history.filter(r=>r.track===name)
  modal(name,Jornada.track()+`<h3>${city} · ${climate}</h3>`+(s.visor.lineage.length&&G.trackId(s)===0?row('Homenaje','Curva '+html(s.visor.lineage.at(-1).name)):'')+row('Longitud y curvas',p.m+' m · '+p.turns)+row('Desnivel y firme',p.hill+' m · '+p.surface)+row('Adelantar',['Difícil','Medio','Fácil'][p.pass])+row('Desgaste',Math.round(p.wear*100)+' %')+row('Clave',G.labels[skill])+`<p>${city.endsWith(s.country)?'Se oye a tu afición desde el garaje.':'La grada local espera a sus favoritos.'}</p>`+past.map(r=>row('Temporada '+r.season,position(r))).join('')+btn('g-data','Ver telemetría','primary full')+btn('r-lab','Reglajes y tandas','secondary full'),'Cuaderno de pista')
  Maqueta.mount(dialog.querySelector('.jd-map'),G.trackId(s))
 }
 function copies(){
  modal('Copias automáticas',Boveda.copies(Partida.slot).map((raw,i)=>{
   try{const p=Partida.decode(raw);return b('copy-'+i,html(p.name)+' · T'+p.season+' · R'+(p.round+1)+' · Descargar #'+(i+1))}catch{return ''}
  }).join('')+'<p>Descarga la copia y elige Importar partida para revisarla antes de sustituir tu carrera.</p>'+btn('backups','Volver','secondary full'),'Ranura '+Partida.slot)
 }
 function finale(){Mundo.film(23,true)}
 function handle(a){
  const [,cmd,arg,value]=a.split('-'),i=+arg
  if($('mobile')?.open)$('mobile').close()
  if(cmd==='pref'){
   pref[arg]=arg==='quality'?(pref.quality+1)%4:!pref[arg]
   try{localStorage.setItem('leyenda21-opciones',JSON.stringify(pref))}catch{}
   render();return showOptions()
  }
  if(cmd==='copies')return copies()
  if(cmd==='copy')return Partida.download(Partida.encode(Partida.decode(Boveda.copies(Partida.slot)[i])),'Copia-'+(i+1)+'.json','application/json')
  if(!s.visor)return
  if(cmd==='day')return day()
  if(cmd==='task')return Jornada.task(i)
  if(cmd==='finish'||cmd==='auto')return finish(cmd==='auto')
  if(cmd==='talk'||cmd==='ask')return talk(i,cmd==='ask')
  if(cmd==='answer')return answer(i,+value)
  if(cmd==='rare'&&D.surprise(s)===i){
   const before=Jornada.values()
   s.visor.rare.push(i);(s.visor.rareLog??=[]).push([Era.now(s),i]);D.day(s).talked=true;s.energy=E.clamp(s.energy-3);s.fans+=32;Jornada.record(10,before);save();render();return day()
  }
  if(cmd==='berto'){
   if(Asfalto.active(s)&&Asfalto.canWork(s)&&Director.day(s).done)return Vista22.lab()
   const k=['speed','corner','control'].indexOf(G.track(s)[2])
   return modal(s.road?.mentor?'Berto · Desde el taller':'Berto · Puesta a punto','<p>«'+['Nos espera una recta larga. Acortaría el desarrollo solo si cuesta salir de la curva.','Prueba a soltar el freno antes de inclinar. Si se abre la trazada, revisamos el chasis.','Me preocupa el agarre. Dime si vibra la maneta al frenar con la moto recta.'][k]+'»</p>'+btn('g-garage','Trabajar en la moto','primary full')+btn('g-data','Ver telemetría','secondary full'),'Informe del mecánico','pit')
  }
  if(cmd==='people')return people()
  if(cmd==='track')return track()
  if(cmd==='final')return finale()
  if(cmd==='epilogue')return Narrator.finale()
  return Mundo.handle(cmd,i,+value)
 }
 return {loc,thought,pref,apply,home,apps,next,progress,freeTime,face,options,handle,intercept,finale,art,where,b,row,still,speech}
})()
