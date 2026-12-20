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
  if(G.segments.includes(s.phase))return G.track(s)[3]==='Lluvia'&&s.phase!=='race'?13:12
  if(s.phase==='qualifying')return 11
  if(s.phase==='practice')return d.done?10:d.used.length?8:7
  if(!s.history.length)return 0
  if(s.phase==='life')return s.tour.own.includes(3)||s.tour.own.includes(5)?4:2
  if(!G.track(s)[1].includes('España'))return 5+(s.round%2)
  return a<16?s.round%2?1:0:s.cash<2000||s.tour.own.includes(2)&&!s.tour.own.includes(3)?3:4
 }
 function thought(){
  const t=s.tour,m=t.mind,r=s.history.at(-1),past=s.history.filter(x=>x.track===G.track(s)[0]),a=G.age(s)
  if(s.phase==='end')return 'Apago el motor y sigo sintiendo el manillar en las manos. ¿Y mañana?'
  if(s.phase==='result')return r.crash?'El médico pregunta por el dolor. Yo solo pienso en cómo llamar a casa.':r.pos===1?'Busqué a los míos antes de mirar el marcador. Esta vuelta de honor es suya.':r.skip?'Me sé de memoria cada baldosa de este pasillo.':'Repaso la última frenada. Ya sé qué le voy a preguntar a Berto.'
  if(s.health<65||past.some(x=>x.crash)&&m[1]>20)return 'He vuelto a oír el golpe en sueños. Antes de salir necesito recorrer esa curva a pie.'
  if(s.family<45)return 'Anoche llamé a casa. Colgué antes del segundo tono. Hoy voy a esperar.'
  if(m[6]>65||s.energy<42)return 'Las tres de la mañana y sigo dibujando curvas en el techo de la habitación.'
  if(past.some(x=>x.pos===1))return 'En este circuito ya sé a qué sabe ganar. Recuerdo hasta el olor de los guantes.'
  if(s.visor.mem.at(-1)?.i===3)return 'Ojalá no hubiera mentido. Ahora cada vez que suena el teléfono me da un vuelco el corazón.'
  if(!s.history.length)return 'Papá me deja la llave del diez. Me queda grande el mono, pero hoy la moto es mía.'
  if(G.segments.includes(s.phase))return s.world.traits[1]>55?'Veo un hueco. Si freno un metro más tarde, quizá entre.':'Respiro dentro del casco. Una curva cada vez.'
  return ['La maleta sigue abierta. No sé si estoy llegando o si ya me voy.','Berto reconoce mi moto de oído. Algún día quiero poder hacer lo mismo.','En el cristal del avión dibujo la trazada con la punta del dedo.','Cuando entrenaba en bici, esta cuesta me parecía una montaña.','Quiero acordarme de esta mañana aunque no gane nada.','He guardado el mensaje de casa para escucharlo justo antes de salir.'][[5,6].includes(loc())?2:(E.now(s)+a)%2?1:E.draw(s,410,2)?4:5]
 }
 const times=['07:30','08:15','09:30','11:00','13:30','15:00','17:00','19:30','21:00','23:00']
 const hour=()=>D.day(s).done?'23:00':times[Math.round((6-D.day(s).left)*1.5)]
 const clock=()=>({practice:D.day(s).done?'Viernes · 09:00':'Jueves · '+hour(),qualifying:'Sábado · 14:15',race:'Domingo · 13:55',chase:'Domingo · 14:10',finale:'Domingo · 14:30',result:'Domingo · 15:10',end:'Domingo · 18:43',contract:'Invierno · 12:00'})[s.phase]||'Víspera · '+hour()
 function home(){
  const i=loc(),d=D.day(s),wet=G.track(s)[3]==='Lluvia'
  const pin=(a,x,y,ic,l)=>`<button data-do="${a}" class="pin21" style="--left:${x}%;--top:${y}%">${icon(ic,19)}<span>${l}</span></button>`
  const pins=[[ 'g-garage',68,58,'motorbike','Moto'],['v-berto',22,28,'activity','Berto'],['phone-messages',88,44,'phone','Móvil'],['v-track',71,22,'flag','Estrategia'],['continue',38,42,'chevrons-right','Casco'],['paddock',89,15,'briefcase-business','Paddock']]
  if(![0,10,11,12,13,22].includes(i)){
   pins[0]=['v-day',68,58,'calendar-days','Agenda']
   pins[1]=['v-people',22,28,'users','Vínculos']
   pins[4]=['continue',38,42,'chevrons-right','Seguir']
  }
  if(s.visor.lineage.length&&G.trackId(s)===0)pins[3][4]='Curva '+html(s.visor.lineage.at(-1).name)
  const action=s.live?'Reanudar directo':s.beat?'Seguir conversación':s.phase==='end'?(s.ending?'Releer epílogo':'Elegir mi futuro'):({practice:'Preparar los libres',qualifying:'Clasificar',race:'Ver la salida',chase:'Atacar en carrera',finale:'Última vuelta',result:'Mi resultado',contract:'Negociar contrato'})[s.phase]||'Continuar historia'
  return `<section class="scene21 ${wet?'wet21':''} ${hour()>='19:30'?'late21':''}">${art(i,'back21')}${!still()?Atmosphere.sparks([0,8,22,40][pref.quality]):''}
    <div class="top21"><span>${clock()}</span><span>${icon(weather(),16)} ${G.track(s)[4]}° · ${html(G.track(s)[1])}</span></div>
    <span class="life21 spot${i}" aria-hidden="true"></span>
    <div class="pins21">${pins.map(p=>pin(...p)).join('')}</div>
    <div class="caption21"><div class="eyebrow">T${s.season}　/　R${s.round+1}　 ·　 ${category()}　 ·　 ${G.age(s)} años</div>
    <h1>${where[i]}</h1><p>«${thought()}»</p><div class="buttons">${btn('continue',action+icon('chevrons-right',20),'primary')}${b('day',D.free(s)&&!d.done?'Mi día · '+d.left+' h':'Mi agenda','secondary')}</div></div>
    <div class="pilot21">${face('Yo',G.age(s),'calma')}<div><strong>#${s.number} ${html(s.name)}</strong><small>Salud ${s.health} · Energía ${s.energy}</small></div></div></section>`
 }
 const apps=()=>[['press','bell','Portadas'],['feed','users','Comunidad'],['radio','audio','Radio Motor'],['book','history','Mi libro']].map(([a,i,l])=>b(a,icon(i,18)+l,'gl-link')).join('')
 const menu=()=>`<div class="gl-strip vstrip">${b('day',icon('calendar-days',17)+'Mi día','gl-link')}${b('track',icon('flag',17)+'Circuito','gl-link')}${b('people',icon('users',17)+'Vínculos','gl-link')}${b('book',icon('history',17)+'Mi libro','gl-link')}${b('press',icon('bell',17)+'Medios','gl-link')}</div>`
 const options=()=>`<h3>La memoria del asfalto</h3><div class="gl-tabs">${[['gestion','Vista',pref.gestion?'Gestión':'Aventura'],['auto','Rutina',pref.auto?'Automática':'Manual'],['soft','Drama',pref.soft?'Suave':'Completo'],['timer','Decisiones',pref.timer?'15 segundos':'Sin reloj'],['quality','Calidad',['Ahorro','Media','Alta','Ultra'][pref.quality]],['ambient','Ambiente',pref.ambient?'Apagado':'Activado']].map(([k,t,l])=>b('pref-'+k,t+' · '+l,'gl-link')).join('')}</div>`
 const row=(x,y)=>`<div class="gl-row"><span>${x}</span><b>${y}</b></div>`
 function available(){return D.available(s,pref.soft)}
 function day(){
  const d=D.day(s),rare=D.surprise(s),events=available()
  if(!D.free(s)||d.done||E.now(s)<s.visor.from)return modal('Mi día','<p>'+(d.done?'Ya has organizado el tiempo libre de esta ronda.':'Termina la escena pendiente. La rutina se abre antes de los libres.')+'</p>'+b('people','Los que viajan conmigo')+btn('continue','Continuar historia','primary full'),'Agenda')
  const choices=D.tasks.map(([label,h,v],i)=>d.used.includes(i)?row(label,'✓'):h>d.left||i===7&&!s.partner||i===4&&s.health<65?'':b('task-'+i,`${label} · ${h} h <small>${Object.entries(v).map(([k,x])=>G.labels[k]+' '+(x>0?'+':'')+x).join(' · ')}</small>`)).join('')
  modal('Mi día · '+hour(),`<p>${thought()}</p>${Vista22.rendezvous()}${rare>=0?'<p>'+D.rare[rare]+'</p>'+b('rare-'+rare,'Echar una mano · −3 energía'):''}
   ${events.length?'<h3>Una conversación antes de salir</h3>'+events.map(p=>b('talk-'+p.id,html((p.who==='Pareja'?s.partner:p.who))+' · '+p.title)).join(''):''}
   ${d.talked?'<p>La conversación queda en tu libro.</p>':''}<h3>${d.left} h libres</h3>${choices}
   ${b('finish','Terminar el día','primary full')}${b('auto','Organizar el tiempo restante')}`,'Tiempo personal · '+G.track(s)[0])
 }
 function finish(auto){
  if(!D.free(s))return
  const d=D.day(s)
  if(auto)for(const i of [s.energy<68?9:2,s.partner?7:6,0,1,9,6])D.task(s,i)
  d.done=true;save();render();dialog.close();if(s.phase==='practice')play()
 }
 function intercept(){
  if(!D.free(s)||D.day(s).done||s.health<65||E.now(s)<s.visor.from)return false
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
  const m=D.choose(s,id,i,pref.soft)
  if(!m)return
  save();render()
  const actor=m.people[0],j=m.j
  const pose=[['sonrisa','alegría','sorpresa','orgullo','alegría'],['decepción','tristeza','preocupación','calma','cansancio'],['sorpresa','sonrisa','orgullo','calma','sonrisa'],['enfado','preocupación','decepción','enfado','tristeza'],['preocupación','tristeza','cansancio','decepción','llanto']][i][j]
  const mood=({sonrisa:'alegría',orgullo:'alegría',tristeza:'decepción',llanto:'decepción',sorpresa:'nervios',cansancio:'preocupación'})[pose]||pose
  const gestures={sonrisa:'Se le escapa una sonrisa.',alegría:'Se ríe y vuelve a mirarte.',sorpresa:'Levanta las cejas. No esperaba eso.',orgullo:'Endereza la espalda y asiente.',decepción:'Aparta la mirada.',tristeza:'Se le apaga la voz.',preocupación:'Frunce el ceño.',calma:'Respira despacio.',cansancio:'Cierra los ojos un momento.',enfado:'Aprieta la mandíbula.',llanto:'Se seca los ojos sin decir nada.'}
  modal(L.scripts[id].title,`<div class="exchange" data-pose="${pose}">${i===4?'<p>Dejas que el silencio se alargue.</p>':speech('Yo',Replicas.answer(id,j,i,!!m.text22))}<em class="gesture21">${gestures[pose]}</em>${speech(actor,L.close[j][i],false,mood)}</div>
  <p>${html(actor)} · Confianza ${(m.delta>0?'+':'')+m.delta}${m.promise?' · Cumpliste tu palabra':''}${m.shared?' · Lo sabrá '+m.shared:''}</p>${b('day','Volver al día','primary full')}`,'Lo que queda')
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
  modal(name,`<svg viewBox="0 0 210 120" style="width:100%;height:160px"><path d="${Timing.paths[G.trackId(s)]}" fill="none" stroke="var(--orange)" stroke-width="5"/></svg><h3>${city} · ${climate}</h3>`+(s.visor.lineage.length&&G.trackId(s)===0?row('Homenaje','Curva '+html(s.visor.lineage.at(-1).name)):'')+row('Longitud y curvas',p.m+' m · '+p.turns)+row('Desnivel y firme',p.hill+' m · '+p.surface)+row('Adelantar',['Difícil','Medio','Fácil'][p.pass])+row('Desgaste',Math.round(p.wear*100)+' %')+row('Clave',G.labels[skill])+`<p>${city.endsWith(s.country)?'Se oye a tu afición desde el garaje.':'La grada local espera a sus favoritos.'}</p>`+past.map(r=>row('Temporada '+r.season,position(r))).join('')+btn('g-data','Ver telemetría','primary full')+btn('g-garage','Reglajes','secondary full'),'Cuaderno de pista')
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
  if(cmd==='task'){D.task(s,i);save();render();return day()}
  if(cmd==='finish'||cmd==='auto')return finish(cmd==='auto')
  if(cmd==='talk'||cmd==='ask')return talk(i,cmd==='ask')
  if(cmd==='answer')return answer(i,+value)
  if(cmd==='rare'&&D.surprise(s)===i){
   s.visor.rare.push(i);(s.visor.rareLog??=[]).push([Era.now(s),i]);D.day(s).talked=true;s.energy=E.clamp(s.energy-3);s.fans+=32;save();render();return day()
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
 return {loc,pref,apply,home,apps,menu,face,options,handle,intercept,finale,art,where,b,row,still,speech}
})()
