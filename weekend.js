// Cada posición del atlas identifica una viñeta. La vida y la competición
// usan el mismo encuadre tanto en la portada como en los diálogos.
const plates={
  pit:['box',0],fast:['box',1],grid:['box',2],pov:['box',3],
  fight:['duelo',0],rain:['duelo',1],flag:['duelo',2],cup:['duelo',3],
  family:['vida',0],couple:['vida',1],social:['vida',2],sunset:['vida',3],
  deal:['paddock',0],press:['paddock',1],recovery:['paddock',2],fall:['paddock',3],
  school:['memoria',0],travel:['memoria',1],crew:['memoria',2],notes:['memoria',3]
}
const chapters=[
  'taller social rain family','travel social notes pit','deal sunset school pit',
  'travel press pit family','press press school fight','pit rain social family',
  'pit travel school social','school pov press pit','recovery press family family',
  'school crew travel sunset','fast school pit recovery','travel notes family pit',
  'press notes pit sunset'
].join(' ').split(' ')
const weekendLabels={practice:'Libres',qualifying:'Clasificación',race:'Salida',chase:'Media carrera',finale:'Última vuelta'}
const timestamps={practice:'Viernes · 10:00',qualifying:'Sábado · 14:15',race:'Domingo · 14:00'}
const cast={taller:'garaje',family:'familia',pit:'boxedad',crew:'boxedad',recovery:'salud',cup:'victoria',
  school:'escuela',nico:'rival',press:'prensa',couple:'pareja',deal:'acuerdo'}
function still(key,years=G.age(s)){
  if(Object.hasOwn(cast,key)){
    const stage=key==='couple'?(years<22?0:years<26?1:years<32?2:3):Story.stage(years)
    return `<div class="still tile quadrant${stage}" data-years="${years}" style="background-image:url(assets/${cast[key]}.webp)"></div>`
  }
  const [file,q]=plates[key]||[key,0]
  return `<div class="still ${plates[key]?'tile quadrant'+q:'full-image'}" style="background-image:url(assets/${file}.png)"></div>`
}
function eventArt(){
  const recovery=s.phase==='event'?s.health<65:s.scene?.recovery
  if(recovery)return 'recovery'
  const echo=Story.echo(s)
  if(echo)return echo.thread.art
  if(Era.extra(s))return Era.scene(s).art
  const n=Era.core(s)||1
  const original=Episodes.pick(s,false)?.art||chapters[n-1]
  const speaker=Dialogue.scene(s)[0].split(' · ')[0]
  if(speaker==='Nico Weber')return 'nico'
  if(speaker==='Papá')return original==='family'?'family':'taller'
  if(speaker==='Inés'||speaker==='Mamá')return 'family'
  if(speaker==='Berto'&&['notes','crew','travel','sunset'].includes(original))return 'pit'
  return original
}
function shot(){
  const last=s.history.at(-1),rain=G.track(s)[3]==='Lluvia'
  if(s.beat)return Narrator.beatInfo().art
  switch(s.phase){
    case 'talk':return Story.fork(s).art
    case 'life':return 'couple'
    case 'event':return eventArt()
    case 'practice':return s.health<65?'recovery':'pit'
    case 'qualifying':return rain?'rain':'fast'
    case 'race':return 'grid'
    case 'chase':return rain?'rain':s.week.pos===1?'fast':'pov'
    case 'finale':return rain?'rain':s.week.pos===1?'flag':'fight'
    case 'contract':return 'deal'
    case 'end':return 'sunset'
    case 'result':return last.crash?'fall':last.skip?'recovery':last.pos<=3?'cup':'flag'
  }
}
function picture(key,tag='',cls='',years=G.age(s)){
  return `<div class="frame ${cls} ${key}" aria-hidden="true">
    ${still(key,years)}
    ${key==='rain'?'<div class="drops"></div>':''}${Atmosphere.sparks(10)}${tag}</div>`
}
function trail(){
  const track=['event','practice','qualifying','race','result']
  const step=s.beat?0:Math.max(0,track.indexOf(['chase','finale'].includes(s.phase)?'race':['talk','contract','end'].includes(s.phase)?'result':s.phase))
  return `<div class="trail" aria-label="Fases del fin de semana">${['Previa','Libres','Clasificación','Carrera','Meta'].map((name,i)=>
    `<span class="${step===i?'now':step>i?'done':''}">${name}</span>`).join('')}</div>`
}
function chrono(ms){
  return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')
}
const diffTime=ms=>'+'+(ms/1000).toFixed(3).replace('.',',')+' s'
function sessionArt(){
  const w=s.week,phase=s.phase
  const tag=timestamps[phase]||(['chase','finale'].includes(phase)?'Vuelta '+(phase==='chase'?Math.ceil(G.laps(s)/2):G.laps(s))+' / '+G.laps(s):'')
  const showPos=w&&G.segments.includes(phase)
  const badge=showPos?`<strong class="bigpos">P${w.pos}<small> / 12</small></strong>`:''
  const lights=phase==='race'?'<div class="lights"><i></i><i></i><i></i><i></i><i></i></div>':''
  return picture(shot(),`${lights}<div class="photo-hud"><span>${tag}</span>${badge}</div>`,'cover')
}
function timedGrid(rows){
  const roster=G.standings(s)
  return `<details class="telemetry"><summary>Parrilla completa · 12 pilotos</summary>${rows.map((driver,i)=>
    `<div class="${driver.id===0?'mine':''}"><span>P${i+1} · ${html(roster.find(x=>x.id===driver.id).name)}</span><b>${chrono(driver.ms)}</b></div>`).join('')}</details>`
}
function preRaceTools(){
  return `<div class="race-tools">${btn('during-budget',icon('wrench',16)+(s.upgrade!==null?G.upgrades[s.upgrade].name:money(s.cash)))}${btn('during-rival',icon('flame',16)+G.stances[s.stance][0])}</div>`
}
const pilotName=id=>html(G.standings(s).find(t=>t.id===id).name)
function trackMessage(){
  const w=s.week,phase=s.phase,rain=G.track(s)[3]==='Lluvia'
  const prev=w.log.at(-1)
  const ahead=prev&&w.pos>1?pilotName(prev.order[w.pos-2]):''
  const behind=prev&&w.pos<12?pilotName(prev.order[w.pos]):''
  if(phase==='race'){
    const start=w.start===1?'Sales desde la pole. La primera curva es tuya si consigues mantener la rueda delantera en el suelo.':
      w.start<=3?'Primera fila. Si aciertas con el embrague, puedes entrar en la primera curva en cabeza.':
      w.start>=9?'Delante tienes un muro de motos. Se abre un hueco junto al piano, pero se estrecha al frenar.':
      'Ves una línea limpia por el interior. A tu lado, '+pilotName(w.grid[w.start-2].id)+' también la está mirando.'
    return (w.spoiled?'Perdiste la vuelta rápida y cuenta el registro de reserva. ':'')+start
  }
  const difference=prev.from-prev.pos
  const update=difference===0?'Mantienes tu posición.':difference>0?'Has ganado '+difference+(difference===1?' puesto.':' puestos.'):'Has cedido '+(-difference)+(difference===-1?' puesto.':' puestos.')
  if(Asfalto.active(s)){
    const gap=w.pos>1?prev.gap-prev.gaps[w.pos-2]:prev.gaps[1]
    const desc=w.pos===1?behind+' está a '+Timing.seconds(gap)+' por detrás.':ahead+' está a '+Timing.seconds(gap)+' por delante.'
    const z=Asfalto.zone(G.trackId(s),0),k=(phase==='chase'?Math.ceil(G.laps(s)/2)-1:G.laps(s)-1)*3
    const c=Asfalto.climate(s,G.trackId(s),k,G.laps(s),w.forecast)
    const advice=G.incident(s)?.text||(c.puddle?'Hay un charco en el interior de '+z.name+'.':c.wet?'La línea se estrecha sobre el asfalto mojado.':
      gap>z.room?'Tienes espacio para gestionar tu ritmo.':w.pos===1?'Mira la pizarra antes de defender tu línea.':'Estás en distancia de ataque al llegar a '+z.name+'.')
    return update+' '+desc+' '+advice
  }
  const road=phase==='chase'?G.incident(s)?.text:
    prev.later?'La maniobra anterior ha funcionado. Tienes dos puntos extra de ritmo en el último tramo.':
    w.grip<30?'Queda poca goma. Si fuerzas la entrada, la moto puede abrirse en plena curva.':
    rain?'Ya ves la bandera entre el agua. Queda una frenada sobre el asfalto mojado.':
    ['En la última curva, el público se levanta. Una trazada ancha te daría más velocidad en la recta.','El motor ya va al corte. Solo queda una frenada antes de la bandera.','El piano aún está húmedo. Puedes intentar cruzar la moto en la salida.','Última vuelta de la temporada. A tu equipo le queda una sola pizarra por enseñarte.'][s.round%4]
  return update+' '+(w.pos===1?behind+' se pega a tu rueda.':ahead+' va justo delante. ')+ ' '+road
}
function sessionTitle(){
  const w=s.week
  switch(s.phase){
    case 'practice':return s.health<65?'Pendiente del alta':'Entrenamientos libres'
    case 'qualifying':return 'Clasificación'
    case 'race':return w.start===1?'La pole es tuya':'Se enciende el semáforo'
    case 'chase':return G.incident(s)?.title||'El ritmo del grupo'
    case 'finale':if(Asfalto.active(s))return 'Última vuelta · P'+w.pos
      return w.pos===1?'Defiende la victoria':w.pos===4?'El podio está a una curva':'Última vuelta'
  }
}
function firstPractice(){
  if(s.history.length)return ''
  if(s.scene?.intent)return '<p>Se oye tu nombre por los altavoces. «'+html(s.name)+', dorsal '+s.number+', a pista». Papá te deja pasar primero.</p>'
  const memory=[
    'Reconoces la marca de tiza que hizo papá en la suspensión. Vas a comprobar si vuestro ajuste funciona.',
    'Ayer tus amigos te enseñaron dónde soltar el freno en la curva dos. Hoy tendrás que encontrar la referencia a solas.',
    'Dormiste de un tirón. Mientras los demás bostezan, tú ya llevas puestos los guantes.'
  ][s.actions[0]]
  return `<p>${memory} Por los altavoces suena tu nombre. «${html(s.name)}, dorsal ${s.number}, a pista».</p>`
}
function session(){
  const [name,,skill,weather,temp]=G.track(s)
  const w=s.week,phase=s.phase
  let body=''
  if(phase==='practice'){
    const note=Era.reserve(s)?`<p>Hoy pruebas el prototipo. Volverás a la parrilla en la ronda ${Math.ceil(Era.rounds(s)/2)+1}.</p>${go("Enviar la telemetría y seguir")}`:Era.grounded(s)?`<p>Sin alta médica. El equipo inscribe al sustituto. Tu rehabilitación sigue en Mi vida.</p>${go("Seguir con la recuperación")}`:s.health<65?`<p>Salud ${s.health}/100. Necesitas 65 para tener el alta. Puedes intentar recuperarte con fisioterapia si aún no has invertido.</p>${go('Descansar esta ronda')}`:
      `<p>${weather==='Lluvia'?'Saldrás en mojado. En el box han montado neumáticos de lluvia.':'Tu jefe técnico deja el cronómetro sobre el depósito.'}
      ${Asfalto.active(s)&&s.road.mentor?'Lees el mensaje del taller. '+Dubbing.mark('Berto',Tramas.cues[17][1],G.age(s)):Asfalto.active(s)&&s.road.week.delegated?Dubbing.mark('Berto',Tramas.cues[s.road.week.selected===0?25:s.road.week.selected===s.road.week.runs.length-1?26:27][1],G.age(s)):Dubbing.mark('Berto',['Nos quedan seis vueltas. ¿Preparamos el sábado o pensamos ya en la carrera?','La goma tarda en entrar en temperatura. Elige qué quieres probar antes de volver al box.','Hoy nos interesa cómo responde la moto al frenar. ¿Qué probamos primero?','Hay una ventana sin tráfico. Dime en qué nos centramos esta tanda.'][s.round%4],G.age(s))}</p>
      ${G.practice.map(([label,detail],i)=>choice(i,label,detail)).join('')}`
    body=`<div class="session-facts">${icon(weather==='Lluvia'?'cloud-rain':'sun',17)} ${weather} · ${temp} °C <span>${G.labels[skill]} ${s[skill]}</span><span>Energía ${s.energy}</span></div>
      ${firstPractice()}${note}`
  }else if(phase==='qualifying'){
    body=`<div class="session-facts">Libres · P${w.fpPos} <span>${chrono(w.fpTime)}</span><span>Energía ${s.energy}</span></div>
      <p>${['El ensayo de ayer te da tres puntos extra para esta vuelta.','Ayer preparaste la carrera. Hoy toca encontrar velocidad a una vuelta.','Con la suspensión ajustada, la moto se siente más estable.'][w.practice]} ${w.fpPos<=3?'Tu tiempo está entre los mejores.':'El equipo te señala un hueco en el tráfico.'} Si fallas, cuenta tu vuelta de reserva.</p>
      ${G.qualifying(s).map(([label,boost,chance,cost],i)=>choice(i,label,(boost?'Ritmo +'+boost+' · Energía −'+cost:'Sin coste de energía')+' · '+chance+' % de fallo')).join('')}`
  }else{
    const prev=w.log.at(-1)
    const gap=prev?(prev.pos===1?'En cabeza':diffTime(prev.gap)+' del líder'):chrono(w.grid?.[w.start-1]?.ms??w.best??w.fpTime)
    body=`<div class="session-facts"><strong>${gap}</strong><span class="tyre ${w.grip<30?'low':''}" style="--grip:${w.grip}%">Goma ${w.grip} %</span><span>Energía ${s.energy}</span></div>
      <p>${trackMessage()}</p>
      ${phase==='race'?timedGrid(w.grid):''}
      ${G.moves(s).map(({name,wear,cost,danger,pace,shortfall,later},i)=>choice(i,name,
        `${Asfalto.active(s)?'Estimación · ':''}Ritmo ${pace>=0?'+':''}${rating(pace)} · Goma −${wear} · Energía −${cost} · ${danger} % de caída${i===2?' · Salud −2':''}${later?' · Final +'+later:''}${shortfall?' <span class="minus">Sin agarre al final</span>':''}`)).join('')}
      ${phase==='race'?reportCard(w.base):''}`
  }
  const preparing=phase==='practice'||phase==='qualifying'
  const extras=preparing?Vista22.banner():''
  if(preparing&&Asfalto.active(s)&&s.health>=65&&!Era.grounded(s)&&!Era.reserve(s)){
    const practice=phase==='practice'
    const goal=practice?'Última tanda de libres. Elige qué quieres mejorar antes del sábado.':'Tu vuelta decide tu puesto en la salida del domingo. Elige cuánto quieres arriesgar.'
    const optional=preRaceTools()+extras
    const tools=Gloria.tools()
    const important=!practice||s.tour.day?.orders&&s.tour.day.order==null
    const settings=optional+(important?'':tools)
    body=Jornada.steps(practice?1:2)+'<p class="jd-goal">'+goal+'</p>'+(practice?Jornada.routine():'')+(important?tools:'')+body+
      (s.road.mode===2?settings:Jornada.more('Reglajes, presupuesto y rival',settings))
  }else if(phase==='race'&&Asfalto.active(s)&&s.road.mode!==2&&w.forecast){
    const choices=Jornada.more('Neumáticos y retransmisión',Gloria.tools())
    body=Jornada.steps(3)+'<p class="jd-goal">Elige cómo afrontar la primera curva. Neumático de salida · '+Sectores.tyres[w.tyre].toLowerCase()+'.</p>'+choices+body
  }else body=extras+Gloria.tools()+body+(preparing?preRaceTools():'')
  modal(sessionTitle(),body,name,true)
}
function raceLog(r){
  const w=r.week
  if(!w)return ''
  const net=w.start-r.pos
  const recap=r.crash?'Caída en la vuelta '+(r.fall?.lap??w.log.at(-1).lap):r.pos===1&&w.start===1?'De la pole a la victoria':net>0?'Remontada de '+net+(net===1?' puesto':' puestos'):net<0?'Pierdes '+(-net)+(net===-1?' puesto':' puestos'):'Mantienes la posición de salida'
  return `<details class="telemetry"><summary>P${w.start} → ${r.pos?'P'+r.pos:'NC'} · ${recap}</summary>
    <div>Libres · ${G.practice[w.practice][0]}<b>P${w.fpPos}</b></div>
    <div>Clasificación · ${chrono(w.grid?.[w.start-1]?.ms??w.best??w.fpTime)}<b>P${w.start}</b></div>
    ${w.log.map(e=>`<div>V${e.lap} · ${e.name}<b>${e.crash?'Caída':'P'+e.pos}</b></div>`).join('')}</details>`
}

// El cierre recuerda el desenlace y las decisiones tomadas en la campaña.
function chronicle(r){
  if(r.reserve)return 'Recoges los datos. El equipo marca dos puntos de frenada con rotulador rojo y se lleva la libreta a fábrica.'
  if(r.skip)return 'Ves la carrera desde el muro. Al acabar, los mecánicos se quedan contigo para preparar la vuelta a pista.'
  if(r.crash){
    const moment=r.week?.log.at(-1)
    const cause=r.fall?'Vuelta '+r.fall.lap+' · '+Asfalto.zones[Math.floor(r.fall.zone/3)][r.fall.zone%3]+'. '+r.fall.cause+'.':moment?.shortfall?'Ya no queda agarre al intentar la maniobra.':G.track(s)[3]==='Lluvia'?'Sobre la pintura mojada se cierra la dirección.':'La rueda delantera pierde apoyo.'
    if(r.injury!=null)return cause+" El centro médico confirma el diagnóstico. "+Era.injuries[r.injury]+"."
    return cause+' Sales de la grava con el hombro dolorido. Necesitas 65 de salud para volver a competir.'
  }
  if(!r.week)return r.pos===1?'¡Victoria! Tu equipo sale a recibirte.':'La bandera a cuadros cierra la ronda.'
  const past=s.history.slice(0,-1),last=r.week.log.at(-1)
  if(s.season===Era.seasons(s)&&s.round===Era.rounds(s)-1)return 'Cortas gas al cruzar la meta. Reconoces a tu familia al otro lado de la valla. Esta vez no vuelves al box hasta haber saludado a cada grada.'
  if(!past.length&&(s.scene?.intent||s.message)==='Aprender con papá')return 'Papá espera junto a la báscula con la vieja libreta del taller. «'+Dubbing.mark('Papá','Ya tenemos la primera página',G.age(s))+'», te dice mientras apunta tu tiempo.'
  if(!past.length&&(s.scene?.intent||s.message)==='Rodar con mis amigos')return 'Tus amigos saltan junto a la valla de la curva dos. Les señalas la marca de frenada con el guante. También es su vuelta.'
  if(!past.length&&(s.scene?.intent||s.message)==='Descansar en casa')return 'Al bajar de la moto, papá te acerca una botella de agua. «'+Dubbing.mark('Papá','¿Te quedaban fuerzas?',G.age(s))+'» Sonríes. Por fin sabes cuánto dura una carrera de verdad.'
  if(r.round===Era.rounds(s)-1&&r.rank===1&&s.level===4&&!G.qualifies(s))return 'El equipo te recibe con la copa de Moto2. Tu representante guarda el teléfono. Esta vez, el título no ha bastado para conseguir la plaza en MotoGP.'
  if(r.round===Era.rounds(s)-1&&r.rank===1)return 'Ves al equipo encaramado a la valla. En la pizarra solo han escrito una palabra. «¡CAMPEÓN!»'
  if(r.pos===1&&past.some(p=>p.crash)&&!past.slice(past.findLastIndex(p=>p.crash)).some(p=>p.pos===1))return 'En el parque cerrado buscas a quien te acompañó durante la recuperación. Es tu primera victoria desde aquella caída.'
  if(r.pos===1&&!past.some(p=>p.pos===1))return 'Al bajar de la moto, todo el box corre hacia ti. Es tu primera victoria. Tardas unos segundos en quitarte el casco.'
  if(last.shortfall&&last.from<r.pos)return 'El neumático se agota antes del último vértice. Al abrir gas, la moto se va larga y pierdes posiciones.'
  if(last.from>r.pos&&r.pos<=3)return 'Tu última maniobra ha cambiado el podio. Hasta el último metro no sabías si habías llegado a tiempo.'
  if(r.duel?.won&&r.duel.other===r.pos+1)return r.duel.name+' cruza la meta justo detrás. En la vuelta de honor levanta el pulgar. La próxima vez no te dejará ese hueco.'
  if(r.pos===1)return 'Al cortar gas escuchas los gritos que el motor tapaba. Desde el muro ondea la bandera de tu equipo.'
  if(s.partner&&s.love>=65)return 'Te espera un mensaje de '+s.partner+'. «'+Dubbing.mark(s.partner,'He visto cada vuelta. Cuando vuelvas, cenamos y me cuentas esa última curva',G.age(s))+'».'
  if(r.week.spoiled&&r.week.start>r.pos)return 'El sábado parecía perdido, pero hoy recuperaste terreno. El jefe técnico ya ha marcado dónde se puede mejorar la vuelta rápida.'
  if(r.pos<=3)return 'Te señalan el pasillo que lleva al podio. Guardas los guantes en el casco y sales a buscar a tu equipo.'
  return ['Tu padre te hace una seña desde el muro. En el box ya están comparando la salida con la última vuelta.',
    'Se apaga el motor. Tu mecánico se agacha junto a la rueda trasera y te pide que le cuentes cómo se sentía al abrir gas.',
    'El equipo repasa contigo la cámara de a bordo. Congeláis la imagen justo antes de la última frenada.',
    'Las persianas del box empiezan a bajar. Mientras cargáis la moto, repasáis lo que cambiaríais el año que viene.'][s.round%4]
}
