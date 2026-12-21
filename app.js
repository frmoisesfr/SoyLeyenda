const G = Game
const $ = id => document.getElementById(id)
const html = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num = n=> n.toLocaleString('es-ES')
const fresh=()=>G.create(crypto.getRandomValues(new Uint32Array(1))[0])
let page='home',timer
let s
function save(){
  Partida.save(s)
  Partida.indicator()
}
function toast(text){
  $('toast').textContent=text
  $('toast').className='visible'
  clearTimeout(timer)
  timer=setTimeout(()=>$('toast').className='',3000)
}
icons.checkered='<path d="M4 21V4q4-2 8 0t9 0v11q-5 2-9 0t-8 0"/><path fill="currentColor" stroke="none" d="M4 4q2-1 4-.8v3.7q-2-.2-4 .8zm4 2.9q2 0 4 1v3.6q-2-1-4-1zm4-2.9q2 1 4 1v3.7q-2 0-4-1zm4 4.7q2 0 5-1v3.6q-2 1-5 1zM4 11.4q2-1 4-.8v3.7q-2 0-4 .7zm8-.1q2 1 4 1V16q-2 0-4-1z"/>'
function icon(name,size=20){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`
}
const btn=(action,text,cls='')=>`<button class="${cls}" data-do="${action}">${text}</button>`
const tool=(a,i,title,extra='')=>`<button class="tool ${extra}" aria-label="${title}" title="${title}" data-do="${a}">${icon(i,21)}</button>`
const pages=['home','pilot','paddock','calendar','table','legacy']
const countries={'España':'🇪🇸','Italia':'🇮🇹','Francia':'🇫🇷','Argentina':'🇦🇷','México':'🇲🇽','Colombia':'🇨🇴','Chile':'🇨🇱','Uruguay':'🇺🇾','Brasil':'🇧🇷','Perú':'🇵🇪','Ecuador':'🇪🇨','Venezuela':'🇻🇪','Portugal':'🇵🇹','Reino Unido':'🇬🇧','Alemania':'🇩🇪','Japón':'🇯🇵','Australia':'🇦🇺','EE. UU.':'🇺🇸','Indonesia':'🇮🇩','Otro':'🏁'}
const category=()=>G.classes[s.level]
const weather=()=>({'Soleado':'sun','Nublado':'cloud-sun','Lluvia':'cloud-rain'})[G.track(s)[3]]
const title=(i,t,add='')=>`<div class="section-title">${icon(i,22)}<h2>${t}</h2>${add}</div>`
const stat=(key,i,c)=>`<div class="stat" style="--color:${c}"><div>${icon(i,18)}${G.labels[key]}<strong>${s[key]}<small> / 100</small></strong></div><div class="bar"><span style="width:${s[key]}%"></span></div></div>`
const status=()=>`<section class="panel status">${title('activity','Estado del piloto')}
  ${stat('energy','zap','#49dfad')}${stat('health','heart','#ff627c')}${stat('mood','smile','#ffbe49')}${stat('family','users-round','#9285ff')}
  <div class="fans">${icon('users',19)} Seguidores <strong>${num(s.fans)}</strong></div></section>`
function trackArt(){
  const path=Timing.paths[G.trackId(s)]
  return `<div class="track"><div class="weather">${icon(weather(),17)}${G.track(s)[4]}°C</div>
    <svg viewBox="0 0 212 120" class="map" aria-label="Esquema de pista ficticio" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <path d="${path}" stroke="#06090c" stroke-width="10"/>
      <path d="${path}" stroke="#f5f6fa" stroke-width="4.3"/>
      <path d="${path}" stroke="#ff6926" stroke-dasharray="48 800" stroke-width="4.8"/>
      <circle cx="${Timing.line[G.trackId(s)][0]}" cy="${Timing.line[G.trackId(s)][1]}" r="4" fill="white" stroke="#ff6926" stroke-width="2.5"/>
    </svg></div>`
}
function nextCard(){
  const [name,where]=G.track(s)
  const done=['end','contract','talk','result'].includes(s.phase)
  return `<section class="panel next">${title('checkered',done?'Última carrera':'Próxima carrera',`<b class="tag">R${s.round+1}</b>`)}
   ${trackArt()}<h3>${name}</h3><div class="line">${icon('map-pin',16)}${where}</div>
   <div class="line">${icon('calendar-days',16)}${Gloria.dates()[s.round]}<i></i>${icon(weather(),17)}${G.track(s)[3]}</div>
   ${btn('calendar','Ver calendario '+icon('arrow-right',17),'link')}</section>`
}
// Los antecedentes de otras tramas se consultan en Legado.
function chapter(desc){
  const last=s.history.at(-1),first=html(s.name.split(/\s+/)[0])
  if(!last&&s.health<65)return desc
  if(!last&&Episodes.pick(s))return `${first}, dorsal ${s.number}. `+desc
  if(!last)return `«${first}, sujeta este lado». Papá alisa el dorsal ${s.number} con el pulgar. Queda una tarde antes de debutar en Valencia. Puedes quedarte a ajustar la moto con él, ir al circuito con tus amigos o guardar fuerzas para mañana.`
  return desc
}
function road(){
  return `<section class="panel road">${title('route','Camino a MotoGP',page==='legacy'?'':btn('legacy','Ver legado '+icon('chevron-right',16),'subtle'))}
    ${objectives()}<div class="steps">${G.classes.map((c,i)=>`<div class="${i===s.level?'current':i<s.level?'past':''}"><span>${icon(i<s.level?'check':i===s.level?'motorbike':'lock-keyhole',i===s.level?23:16)}</span>${c}</div>`).join('')}</div></section>`
}
function hero(){
  return `<section class="hero"><div class="drift"></div>${Atmosphere.sparks(25)}<div class="hero-info">
    <div class="eyebrow"><span class="dash"></span>${'Temporada '+s.season} <b>/</b> <span>Ronda ${s.round+1} de ${Era.rounds(s)}</span></div>
    <h1 class="${s.name.length>15?'long':''}">${html(s.name)} <em>#${s.number}</em></h1>
    <div class="identity"><span class="country">${countries[s.country]}</span>${s.country}<i></i>${G.age(s)} años<i></i>${icon('motorbike',21)}${category()}</div>
    <div class="buttons">${btn('continue',Interfaz.action()+icon('chevrons-right',21),'primary')}
    </div>${trail()}</section>`
}
const money=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'}).format(n)
const signed=n=>(n>0?'+':'')+money(n)
function objectives(){
  const info=G.promotion(s)
  const remaining=Era.rounds(s)-G.seasonRaces(s).length
  const lastYear=s.season===Era.seasons(s)
  const to=lastYear?'Última temporada · '+category():s.level===5?'Título de MotoGP':'Ascenso a '+G.classes[s.level+1]
  const impossible=info.requirements.some(r=>r.label!=='Puesto'&&r.value+remaining*(r.label==='Puntos'?25:1)<r.target)
  const hint=lastYear?'Al terminar esta temporada te retiras.':remaining&&impossible?'Ya no es posible ascender esta temporada. Aún puedes ganar prestigio y mejorar tu próximo contrato.':''
  return `<div class="goals"><b>${to}</b><div>${info.requirements.map(({label,value,target,met})=>
    `<span class="${met?'met':''}">${icon(met?'circle-check':'circle-dot',15)}${label==='Puesto'?(target===1?'Campeón':'Top '+target)+(remaining<Era.rounds(s)?' · '+value+'.º':''):label+' '+value+'/'+target}</span>`).join('')}</div>${hint?'<small>'+hint+'</small>':''}</div>`
}
function summaryDeal(){
  const goal=G.teamProgress(s)
  const {pay,bonus,pace}=G.terms(s.team,s.deal,s.level)
  return `<p>${G.teams[s.team][1]}</p>
    ${goal?'<p>Objetivo · '+goal.goal+' · '+goal.n+'/'+goal.need+' · Prima '+money(goal.prize)+'</p>':''}<div class="finance"><span>Sueldo por ronda <b>${money(pay)}</b></span><span>Prima por podio <b>${money(bonus)}</b></span><span>Ritmo de la moto <b>+${num(pace)}</b></span></div>`
}
function personal(){
  if(G.age(s)<18)return ''
  return `<section class="panel">${title('heart','Vida personal')}
    ${s.partner?`${picture('couple','','memory-photo')}<h3>${s.partner} · ${s.cohabit?'Viviendo juntos':'En pareja'}</h3>
      <p>${s.cohabit?'La convivencia te da 5 de energía entre rondas. ':''}El vínculo baja con el tiempo entre visitas. A partir de 65 ganas 5 de ánimo. Por debajo de 40 pierdes 5.</p>
      ${stat('love','heart','#ff718b')}`:'<p>Sin pareja. En la segunda ronda de cada temporada puedes conocer a alguien o seguir por tu cuenta.</p>'}
    ${s.lifeLog.slice(-4).reverse().map(l=>`<div class="record"><b>T${l.season}</b>${l.label}${l.ended?' · Fin de la relación':''}</div>`).join('')}</section>`
}
function paddock(){
  return heading('Mi equipo')+`
    <section class="panel">${title('motorbike',G.teams[s.team][0],'<b class="tag">'+G.packages[s.deal][0]+'</b>')}
      ${summaryDeal()}${stat('prestige','star','#ffbb48')}${objectives()}
      <p>Al acabar la temporada puedes negociar una sola mejora con cada equipo. El prestigio sube al ganar duelos y cumplir patrocinios. Las fábricas Imperio GP y Atlas Corse reciben solicitudes desde Moto3.</p>
      ${btn('phone-market',icon('phone',17)+'Contratos en el móvil','primary')}
    </section>
    ${s.deals.length?'<section class="panel">'+title('handshake','Contratos firmados')+s.deals.slice().reverse().map(d=>`<div class="record"><b>T${d.season}</b><div>${G.teams[d.team][0]} · ${G.classes[d.level]}<br><small>${G.packages[d.deal][0]} · ${money(G.terms(d.team,d.deal,d.level).pay)} por ronda</small></div></div>`).join('')+'</section>':''}
    <section class="panel ledger">${title('history','Movimientos')}
      ${s.payments.length?s.payments.slice().reverse().map(p=>`<div class="record"><small>T${p.season} · R${p.round+1}</small>${p.label}<strong class="${p.amount<0?'minus':'plus'}">${signed(p.amount)}</strong></div>`).join(''):'<p>Tu primera inversión y los ingresos de cada carrera aparecerán aquí.</p>'}
    </section>`
}
function option(action,label,detail,disabled=false){
  const inner=`<span><strong>${label}</strong><span class="effects">${detail}</span></span>${icon(disabled?'lock-keyhole':'chevron-right',17)}`
  return disabled?'<div class="choice unavailable">'+inner+'</div>':btn(action,inner,'choice')
}
let returnToPlay=false
const backToGame=()=>returnToPlay?btn('continue',icon('arrow-left',16)+'Volver a la ronda','secondary full'):btn('close','Cerrar','secondary full')
function budget(){
  const unit=G.factor(s)
  const can=G.openMarket(s)&&s.upgrade===null
  const contract=G.terms(s.team,s.deal,s.level)
  modal('Preparar la moto',`<p>Una inversión por ronda. ${s.upgrade===null?'No es obligatorio gastar.':'Ya has elegido '+G.upgrades[s.upgrade].name+'.'}</p>
    ${G.upgrades.map((u,i)=>option('upgrade-'+i,u.name+' · '+money(u.cost*unit),u.detail+(!can?' Inversión cerrada.':u.cost*unit>s.cash?' Saldo insuficiente.':' Saldo posterior · '+money(s.cash-u.cost*unit)),!can||u.cost*unit>s.cash)).join('')}
    <p class="note">Sueldo ${money(contract.pay)} por ronda y ${money(10*unit)} por punto. Prima de podio ${money(contract.bonus)}. Gastos ${money(300*unit)} o ${money(850*unit)} en caso de caída. Tu equipo cubre cualquier déficit.</p>
    ${backToGame()}`,'Presupuesto · '+money(s.cash),'pit')
}
function sponsors(){
  Phone.open('market')
}
const rating=n=>n.toLocaleString('es-ES',{maximumFractionDigits:1,minimumFractionDigits:1})
function reportCard(report){
  if(!report)return ''
  if(report.v22)return `<details class="telemetry"><summary>Informe del último tramo · ${report.sectorCount} parciales</summary>
    <div>Ritmo de partida<b>${rating(report.score)}</b></div>
    <div>Condición física<b>${rating(report.fitness)}</b></div>
    <div>Variación del día<b>${rating(report.day)}</b></div>
    <p class="note">Consulta los tiempos y la trazada en la telemetría del box.</p></details>`
  const rows={technique:'Habilidad en esta pista',bike:'Moto y contrato',prep:'Preparación',duel:'Duelo',fitness:'Energía y salud',focus:'Ánimo y equipo',category:'Límite de la categoría',practice:'Libres',grid:'Parrilla',tactic:'Maniobras',day:'Variación de carrera'}
  const result=report.score!==undefined
  return `<details class="telemetry"><summary>${result?'Informe de carrera':'Ritmo antes de salir'} · ${rating(result?report.score:report.total)}</summary>
    ${Object.entries(rows).filter(([k])=>report[k]!==undefined).map(([k,label])=>`<div>${label}<b>${report[k]>0&&k!=='technique'?'+':''}${rating(report[k])}</b></div>`).join('')}
    ${report.category?'<p class="note">Cerca del límite de tu categoría, cada mejora aporta algo menos de ritmo. Los reglajes y la trazada siguen marcando la diferencia.</p>':''}
    <p class="note">${result?'Ritmo del ganador · '+rating(report.leader):'Al ritmo base se suman tu estrategia y una variación de hasta ±6 puntos.'}</p></details>`
}
function rivalLine(){
  const last=s.history.filter(r=>r.duel?.name===G.rival(s)).slice(-2)
  const r=last.at(-1)
  if(!r)return 'Es vuestro primer encuentro. El cara a cara empieza de cero.'
  if(s.tension>=70)return 'Tu rival se ha tomado los desafíos como algo personal. Compartir datos puede rebajar la tensión para la próxima salida.'
  if(r.skip)return 'Tu última baja le dio ventaja en el duelo. El equipo quiere verte de vuelta en pista.'
  if(last.length===2&&last.every(x=>x.duel.won))return 'Llevas dos duelos seguidos por delante. El equipo de tu rival estudia tu última vuelta.'
  if(r.duel.stance===1)return 'Vuestros ingenieros han estado comparando las trazadas de la última carrera.'
  return r.duel.won?'Le ganaste en '+r.track+'. Hoy busca la revancha.':'En '+r.track+' te ganó la partida. Toca revisar las referencias de frenada.'
}

function rivalry(){
  const record=G.duelRecord(s)
  modal(G.rival(s),`<p>${rivalLine()}</p><p>${record.wins} duelos ganados · ${record.losses} perdidos. Ganas si terminas por delante. A partir de 70 de tensión, tu rival gana 2 de ritmo y tu riesgo aumenta 3 puntos.</p>
    ${stat('tension','flame','#ff7028')}
    ${G.stances.map(([name,detail],i)=>option('stance-'+i,name+(s.stance===i?' · Actual':''),detail,!G.openMarket(s))).join('')}
    <p class="note">La postura solo afecta a esta ronda. Ganar da 2 de prestigio o 4 si desafías. El balance se conserva cuando os volvéis a encontrar.</p>${backToGame()}`,'Duelo · '+category(),'fight')
}
function contracts(){
  const info=G.promotion(s),next=G.classes[G.nextLevel(s)]
  modal(info.up?'¡Plaza en '+next+'!':s.level===5&&info.pos===1?'¡Campeonato ganado!':'Continúas en '+next,`
    <p>${info.up?'Tu representante te pasa el teléfono.':s.level===5?'El jefe de equipo cierra la puerta.':'Tu representante abre la carpeta de ofertas.'}</p>
    <p>${info.up?Dubbing.mark('Representante','Hay sitio para ti en '+next+'. ¿Con quién quieres dar el salto?',G.age(s)):
      s.level===5?Dubbing.mark('Jefe de equipo','Hablemos de la próxima temporada antes de que llegue la prensa.',G.age(s)):
      Dubbing.mark('Representante','Tenemos otra temporada para conseguir la plaza. Miremos qué nos falta antes de firmar.',G.age(s))}</p>
    <p>${info.pos}.ª posición · ${info.pts} pts · Prestigio ${s.prestige} · Confianza ${s.rapport}</p>
    ${objectives()}
    <p>${!info.up&&s.level<5?'Faltó cumplir los objetivos sin marcar. ':''}${s.level===4&&!info.up?'En Moto2, una moto rápida y los test de telemetría ayudan a recortar la distancia con Moretti. ':''}Abre Contratos para comparar las ofertas y elegir tu próxima moto.</p>
    ${Gloria.contract()}${btn('phone-market',icon('phone',18)+'Negociar en el móvil','primary full')}`,'Mercado · Temporada '+(s.season+1),'deal')
}

const heading=(label,extra='')=>`<div class="heading"><div><div class="eyebrow">${'Temporada '+s.season} · ${category()}</div><h1>${label}</h1></div>${extra}</div>`
const position=r=>!r?'':r.crash?'Caída':r.skip?'Baja médica':r.pos+'.º puesto'
function pilot(){
  return heading('Mi piloto',btn('edit',icon('pencil',16)+'Personalizar','secondary'))+`
  ${picture('taller','<div class="age-caption"><span>'+G.age(s)+' años</span>En el taller con papá</div>','profile-photo')}
  <div class="grid profile">${status()}
   <section class="panel">${title('gauge','Pilotaje')}<h3>${html(s.name)} · #${s.number}</h3><p>${countries[s.country]} ${s.country} · ${G.age(s)} años · ${G.styles[s.style][0]}</p>
    ${stat('speed','zap','#ff752c')}${stat('corner','route','#ff752c')}${stat('control','gauge','#ff752c')}</section>
   <section class="panel">${title('wrench','Escudería')}${picture('pit','','story-scene')}<h3>${G.teams[s.team][0]}</h3><p>${G.teams[s.team][1]}</p>${stat('rapport','handshake','#66bcff')}</section>
  </div>${Paths.profile()}${personal()}<section class="panel">${title('message-circle','Vida fuera de pista')}${picture('family','','memory-photo')}
    <p>${s.family>=75?'Tu familia viaja contigo. Recuperas 6 de energía y 4 de ánimo extra entre rondas.':s.family<45?'Hay tensión en casa. Pierdes 9 de ánimo entre rondas.':'Mejora tu relación familiar hasta 75 para recibir apoyo entre rondas.'}</p>
    <p>${G.premium(s)&&s.history.length?'Estás en el radar de Vértice Motor.':'Para atraer a Vértice Motor, termina entre los tres primeros, alcanza 85 de confianza del equipo o consigue '+num(2000*[1,2,4,10,25,100][s.level])+' seguidores.'}</p>
    ${s.history.slice(-5).reverse().map(r=>`<div class="record"><b>T${r.season} · R${r.round+1}</b> ${r.decision} · ${position(r)}</div>`).join('')}
  </section>`
}
function calendar(){
  const results=G.seasonRaces(s)
  return heading('Calendario')+`<section class="panel list">${Gloria.dates().map((date,i)=>{
    const [name,where,skill,w,temp]=G.track({...s,round:i})
    return `<div class="record ${i===s.round?'focus':''}"><b>R${i+1}</b><div><h3>${name}</h3><small>${where} · ${date}</small></div><div>${w} · ${temp}°C<br><small>Clave · ${G.labels[skill]}</small></div>
      <strong>${results[i]?btn('g-record-'+(s.history.indexOf(results[i])+1),position(results[i])+' · '+results[i].points+' pts','link'):i===s.round?'En curso':'Pendiente'}</strong></div>`
  }).join('')}</section>`+road()
}
function table(){
  return heading('Clasificación general')+`<section class="panel">
  ${objectives()}<p>${G.seasonRaces(s).length} de ${Era.rounds(s)} rondas · ${s.level===5?'Objetivo · ganar el Mundial':'Cumple todos los objetivos en la misma temporada. Los marcados en verde reflejan la clasificación actual.'}</p>
  <p class="note">Pulsa un piloto para ver sus resultados por ronda.</p><div class="scroll general23"><table><thead><tr><th>Pos.</th><th>Piloto</th><th>Pts.</th>${Gloria.dates().map((_,i)=>"<th>R"+(i+1)+"</th>").join("")}</tr></thead><tbody>
  ${G.standings(s).map((p,i)=>`<tr class="${!p.id?'focus':''}"><td>${s.history.length&&p.results.length?i+1:'–'}</td><td>${btn('scores-'+i,html(p.name)+(!p.id?' (tú)':p.name===G.rival(s)?' · Rival':'')+icon('chevron-right',14),'scores23')}</td><td>${p.points}</td>${Gloria.dates().map((_,j)=>`<td>${p.results[j]==null?'–':p.results[j]===-1?'NC':p.results[j]+1+'º'}</td>`).join('')}</tr>`).join('')}
  </tbody></table></div><p>NC · Sin clasificar. Los empates se resuelven por victorias, segundos puestos y demás posiciones. Si persisten, se conserva el orden de inscripción.</p></section>`
}
function summary(){
  const l=G.legacy(s)
  return `<div class="totals">${[[s.history.length,'Rondas'],[l.wins,'Victorias'],[l.podiums,'Podios'],[l.titles.length,'Títulos'],[l.gp,'MotoGP']].map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join('')}</div>`
}
function tributes(){
  const l=G.legacy(s)
  const finished=s.history.filter(r=>r.pos)
  const goals=[
    ['Marc Márquez','Gana una carrera después de volver de una lesión.',s.history.some((r,i)=>r.crash&&s.history.slice(i+1).some(n=>n.pos===1))],
    ['Valentino Rossi','Sube al podio con tres equipos distintos.',new Set(finished.filter(r=>r.pos<=3).map(r=>r.team)).size>=3],
    ['Giacomo Agostini','Gana títulos en tres categorías distintas.',new Set(l.titles.map(r=>r.level)).size>=3],
    ['Mick Doohan','Encadena dos títulos de MotoGP.',l.titles.some((r,i)=>r.level===5&&l.titles[i-1]?.level===5&&l.titles[i-1].season===r.season-1)],
    ['Jorge Lorenzo','Suma cuatro podios en una temporada.',s.history.filter(r=>r.round===Era.rounds(s)-1).some(t=>finished.filter(r=>r.season===t.season&&r.pos<=3).length===4)],
    ['Ángel Nieto','Gana 12+1 carreras en tu trayectoria.',l.wins>=13]
  ]
  return '<section class="panel">'+title('medal','Desafíos de leyenda')+'<p>Seis homenajes con objetivos propios del juego. No son estadísticas oficiales.</p>'+goals.map(([name,goal,done])=>`<div class="record tribute"><b>${icon(done?'circle-check':'lock-keyhole',18)}</b><div><h3>${name}</h3><small>${goal}</small></div><strong>${done?'Logrado':'Pendiente'}</strong></div>`).join('')+'</section>'
}
function legacy(){
  const l=G.legacy(s)
  return heading('Legado',btn('download',icon('download',18)+'Historial TXT','secondary'))+`
    <section class="panel">${title('trophy',l.verdict)}${summary()}
    <p>Para ser Leyenda, termina con dos títulos de MotoGP o más, 100.000 seguidores, salud de 65 y al menos 60 en familia y ánimo.</p></section>
    ${Paths.library()}${Narrator.diary()+Prologue.library()+road()+tributes()}
    <section class="panel">${title('history','Historial')}
    ${s.history.length?s.history.slice().reverse().map(r=>`<div class="record"><b>T${r.season} · R${r.round+1}</b><div>${G.classes[r.level]} · ${r.track}<br><small>${G.teams[r.team][0]} · ${r.decision} · ${r.strategy}</small>${raceLog(r)}</div><strong>${position(r)} · ${r.points} pts</strong></div>`).join(''):'<p>Tu historia empieza en Valencia. Aquí se guardará el resultado de cada carrera.</p>'}
    </section>`
}
function render(){
  Atmosphere.score(s.beat?'event':s.phase)
  if(G.needsProfile(s))return Prologue.welcome()
  if(!s.world)Lives.init(s,0,[],true)
  if(!s.tour)Era.init(s,0,4,null,true)
  Director.init(s)
  Asfalto.init(s)
  Gloria.apply()
  Aventura.apply()
  Interfaz.renderShell()
  Partida.indicator()
}
const dialog=$('dialog')
Interfaz.bind()
function modal(name,body,sub=category()+' · Ronda '+(s.round+1),art=null){
  Cine22.stop()
  dialog.classList.remove('broadcast')
  dialog.classList.toggle('cinematic',!!art)
  if(art){
    const image=art===true?sessionArt():picture(art,'','cover')
    dialog.innerHTML=`<article class="chapter">${image}
      <div class="modal-head"><div class="eyebrow">${sub}</div>${art===true&&['practice','qualifying'].includes(s.phase)?Phone.shortcut():''}${audioButton()}${tool('close','x','Cerrar')}</div>
      <div class="chapter-body"><h2 id="modal-title">${name}</h2>${body}</div></article>`
  }else dialog.innerHTML=`<div class="modal-head"><div class="eyebrow">${sub}</div>${tool('close','x','Cerrar')}</div><h2 id="modal-title">${name}</h2>${body}`
  const chapter=dialog.querySelector('.chapter-body:has(.exchange):has(.choice)')
  if(chapter){
    const choices=document.createElement('div')
    const story=document.createElement('div')
    const first=chapter.querySelector('.notice,.turn-label,.choice')
    while(chapter.firstElementChild!==first)story.append(chapter.firstElementChild)
    choices.append(...chapter.children)
    chapter.replaceChildren(story,choices)
    chapter.classList.add('chapter-columns')
  }
  Interfaz.onModal()
  if(!dialog.open)dialog.showModal()
  Dubbing.scene(dialog)
  dialog.scrollTop=0
  const heading=dialog.querySelector('#modal-title')
  heading.tabIndex=-1;heading.focus({preventScroll:true})
}
const effects=d=>Object.entries(d).filter(([,v])=>v).map(([k,v])=>`<span class="${(k==='tension'?v<0:v>0)?'plus':'minus'}">${G.labels[k]} ${v>0?'+':''}${num(v)}</span>`).join('')||'Sin cambios'
const choice=(i,name,desc)=>btn('pick'+i,`<div><strong>${name}</strong><div class="effects">${desc}</div></div>${icon('chevron-right',18)}`,'choice')
const go=(text)=>btn('pick0',text+icon('chevrons-right'),'primary full')
function play(){
  if(s.beat)return Narrator.closeScene()
  if(s.live)return Live.start()
  if(Lives.pending(s))return Paths.scene()
  const incoming=Bonds.pending(s)
  if(incoming)return Calls.ring(incoming)
  if(s.phase==='talk')return Narrator.conversation()
  if(Vista22.intercept())return
  if(s.phase==='practice'&&Aventura.intercept())return
  if(weekendLabels[s.phase])return session()
  const [name,desc,...choices]=G.story(s)
  const [circuit,,skill,w]=G.track(s)
  const r=s.history.at(-1)
  if(s.phase==='life'){
    const [label,detail,...options]=G.relationship(s)
    return modal(label,`<p>${detail}</p>${Narrator.exchange(Dialogue.life(s))}${s.partner?stat('love','heart','#ff718b'):''}
      ${options.map(([caption,d,move],i)=>choice(i,caption,effects(G.changes(s,d))+(move==='home'?' · Convivencia +5 de energía entre rondas':move==='end'?' · Fin de la relación':s.partner&&s.love+(d.love||0)<20?' · Ruptura y −12 de ánimo':''))).join('')}`,'Vida personal · '+G.age(s)+' años','couple')
  }
  if(s.phase==='event')return modal(name,`${Narrator.chapterText(desc)}
   ${'<div class="turn-label">Tu decisión</div>'}
   ${choices.map(([label,delta],i)=>choice(i,label,effects(G.changes(s,delta)))).join('')}
   <p class="note">${s.health<65?'Necesitas 65 de salud para competir. Tienes '+s.health+'.':'El ritmo solo afecta a esta ronda. Los demás cambios se mantienen.'}</p>`,('Capítulo '+(s.history.length+1))+' · '+circuit,shot())
  if(s.phase==='result')return modal(position(r),`
    <p>${chronicle(r)}</p><div class="session-facts">${circuit}<span>+${r.points} pts</span><span>${r.rank}.º en ${category()}</span></div>
    <div class="effects">${effects(r.change)}</div>
    ${r.duel?`<p>Duelo ${r.duel.won?'ganado':'perdido'} · ${r.duel.name} terminó ${r.duel.other}.º<br>Balance de ronda · ${signed(r.net)} · Saldo ${money(r.cash)}
    ${r.teamMet===undefined?'':'<br>Objetivo de equipo '+(r.teamMet?'cumplido':'incumplido')}
    ${r.sponsorMet===undefined?'':'<br>Objetivo de patrocinio '+(r.sponsorMet?'cumplido':'incumplido')}</p>`:''}
    ${Cine22.after(r)}${Gloria.after(r)}${objectives()}${raceLog(r)}${Live.report(r)}${reportCard(r.report)}
    ${r.order.slice(0,3).map((id,i)=>`<div class="record"><b>${i+1}º</b>${html(G.standings(s).find(t=>t.id===id).name)}</div>`).join('')}
    ${go(Story.fork(s)?'Hablar con '+Story.fork(s).who.split(' · ')[0]:s.round<Era.rounds(s)-1?'Siguiente ronda':s.season>=Era.seasons(s)?'Terminar':'Revisar contratos')}`,'Resultado · Ronda '+(s.round+1),shot())
  if(s.phase==='contract')return contracts()
  Narrator.finale()
}
function edit(){
  const started=!!s.actions.length||s.upgrade!==null
  modal('Personalizar piloto',`<form id="edit">
    <div class="fields"><label>Nombre<input name="name" value="${html(s.name)}" maxlength="24" required pattern=".*\\S.*"></label><label>Dorsal<input name="number" type="number" value="${s.number}" min="1" max="99" required></label></div>
    <label>País<select name="country">${Object.keys(countries).map(c=>`<option ${c===s.country?'selected':''}>${c}</option>`).join('')}</select></label>
    ${started?'<p>El estilo se fija al invertir en preparación o tomar la primera decisión.</p>':`<label>Estilo de pilotaje<select name="style" id="style">${G.styles.map(([label],i)=>`<option value="${i}" ${i===s.style?'selected':''}>${label}</option>`).join('')}</select></label><p id="skills"></p>`}
    <button class="primary full" type="submit">Guardar cambios ${icon('check')}</button></form>`,'Mi carrera')
  if(!started){
    $('style').onchange=()=>$('skills').textContent=G.styles[+$('style').value][1].map((v,i)=>G.labels[G.stats[i]]+' '+v).join(' · ')
    $('style').onchange()
  }
  $('edit').onsubmit=e=>{
    e.preventDefault()
    Prologue.applyProfile(s,e.target,started)
    save();render();dialog.close();toast('Piloto actualizado')
  }
}
function help(){
  modal('Cómo jugar',`<p>Empiezas a los 12 años en MotoMini. Personaliza tu estilo antes de tomar tu primera decisión.</p>
    <p class="note">${Interfaz.hint()}</p>
    <h3>Tu siguiente paso</h3><p>En Historia, el botón de la escena retoma tu partida. Pista reúne el calendario, los resultados y la clasificación general. En Box tienes la moto y el presupuesto. Piloto reúne tu salud, relaciones y legado. Móvil guarda mensajes, contratos y actualidad.</p>
    <h3>Experiencia de juego</h3>
    <p>En Ajustes → Juego y ayuda, elige Narrativa para que el equipo compare las tandas, Inmersiva para tomar tus propias decisiones o Simulación para ver los reglajes y el desgaste en detalle. Puedes cambiar de modo sin reiniciar.</p>
    <p>Antes de salir, abre Mi preparación. Una vez en el box, rueda tres vueltas con la moto de serie, cuenta qué has sentido y prueba un ajuste. Pulsa una tanda para montarla. Puedes pedir al equipo que escoja la más rápida.</p>
    <p>En Piloto → Mi entorno verás a quién llegó cada confidencia. Cuando prometas volver, comprueba cuándo te esperan. En la Sala de cine puedes repasar tus duelos a cámara lenta y volver a la historia sin cambiar los resultados.</p>
    <h3>Vidas cruzadas</h3><p>Tu origen cambia el presupuesto, las relaciones y la primera charla. Puedes callar, dejar una escena pendiente o retomarla más tarde. En Mi piloto verás cómo evoluciona tu personalidad.</p>
    <p>En Pista → Mi generación puedes seguir a los rivales y en Mi círculo llamar o aceptar una invitación antes de la carrera. Mi historia monta un documental con lo que llevas vivido. En Ajustes puedes cambiar el aspecto del juego.</p>
    <h3>1 · Prepara la ronda</h3><p>Elige cómo pasar el tiempo fuera de pista. Una familia unida ayuda a recuperar fuerzas. La confianza del equipo y los seguidores abren contratos.</p>
    <h3>Equipo y contratos</h3><p>Desde el primer viernes, abre Mi móvil → Contratos para negociar un patrocinio antes de confirmar la clasificación. Al acabar la temporada negocia con las escuderías. Puedes enviar una contraoferta por entidad y consultar tu progreso en el móvil. Invierte en la moto o en recuperación y decide cómo tratar al rival. En la segunda ronda a partir de los 18 años también decides sobre tu vida sentimental.</p>
    <h3>Fin de semana</h3><p>El viernes pruebas el reglaje. El sábado eliges cuánto arriesgar en clasificación. Antes de clasificar aún puedes ajustar tu preparación. El domingo eliges el ritmo en tres momentos, en la salida, a mitad de carrera y en la última vuelta. También tendrás que reaccionar a lo que ocurra en pista. Tus maniobras afectan al tiempo, al riesgo y al agarre. Sin goma pierdes ritmo y sube el riesgo. La evolución de los sectores determina el orden. Puedes cambiar entre mapa y casco. Consulta Mi vida para revisar tu salud y el Museo para recuperar tus mejores momentos.</p>
    <h3>Carrera en directo</h3><p>El mapa indica los puestos de los doce pilotos. Tu marcador es naranja. Grupo ampliado separa las etiquetas para leer los puestos. Púlsalo para ver las distancias a escala real. Toca un nombre para seguirlo. La tabla muestra los segundos respecto al líder y las flechas señalan cambios de posición. Puedes pausar, cambiar la velocidad o saltar hasta el final del tramo. Abre la crónica para repasar los adelantamientos. Cerrar el mapa guarda el directo.</p>
    <h3>2 · Elige el ritmo</h3><p>La especialidad de cada pista pesa el triple. La forma física, el ánimo y la moto afectan al ritmo. Con lluvia o fatiga es más fácil caer. Por debajo de 65 de salud debes recuperarte antes de correr.</p>
    <h3>3 · Gánate el ascenso</h3><p>Cada temporada tiene ${Era.rounds(s)} pruebas. Consulta el objetivo en Clasificación. Los objetivos deben cumplirse a la vez. Desde Moto2 debes ganar el título y alcanzar los mínimos de puntos, podios, victorias y duelos indicados en Clasificación. Negocia el siguiente contrato al cerrar el calendario. Tu última campaña será la temporada ${Era.seasons(s)}.</p>
    <h3>4 · El móvil del piloto</h3><p>Abre el móvil en la cabecera o en una escena. Cada ronda puedes responder a una conversación y publicar en tu red simulada. Cada opción muestra sus efectos. Mientras compites solo puedes leer. Las noticias y las reacciones cambian con tus decisiones. Todo queda dentro de tu partida.</p>
    <h3>5 · Escribe tu historia</h3><p>Después de algunas carreras se abrirá una conversación. En Legado puedes consultar lo que prometiste y las cartas recibidas. Tus decisiones, vínculos y resultados abren nuevas opciones de vida al retirarte. Elige un camino y confirma para guardar tu epílogo.</p>
    <p class="note">Simulación independiente. Pilotos, equipos, calendarios, trazados y reglas de ascenso ficticios. El juego guarda la historia en este dispositivo. En Ajustes → Partidas locales puedes guardar una copia para llevarla contigo.</p>`,'Soy Leyenda')
}
function audioButton(){
  return tool('sound',Atmosphere.silent()?'muted':'audio',Atmosphere.silent()?'Activar sonido':'Silenciar sonido')
}
function preferences(){
  const av=Atmosphere.settings
  return `<div class="prefs"><div>Sonido ${audioButton()}</div>
    <label>Volumen general <input id="volume" type="range" min="0" max="100" step="1" value="${av.volume}"></label>
    <div>Diálogos automáticos ${btn('autoVoice',av.autoVoice?'Sí':'No','subtle')}</div>
    <label>Voces <input id="voices" type="range" min="0" max="100" step="1" value="${av.voices}"></label>
    <label>Música <input id="music" type="range" min="0" max="100" step="1" value="${av.music}"></label>
    <small>Batman · Historia y paddock<br>Rush · Entrenamientos y carrera</small>

    </div>`
}
function confirmRestart(){
  modal('¿Reiniciar el juego?',`
    <div class="reset-warning" role="alert">
      <strong>${icon('triangle-alert',19)} Perderás el progreso de la ranura ${Partida.slot}.</strong>
      <p>${html(s.name)} · #${s.number} · Temporada ${s.season} · ${G.age(s)} años</p>
      Se borrarán tus resultados, decisiones, contratos y recuerdos de este dispositivo. Esta acción no se puede deshacer.
    </div>
    <p>Volverás a la bienvenida para crear un piloto de 12 años. Se conservarán los ajustes y los archivos que hayas exportado.</p>
    <p id="reset-error" class="minus" role="alert"></p>
    ${btn('close','Cancelar y seguir jugando','secondary full')}${btn('export','Exportar copia JSON','secondary full')}
    <button class="primary full erase" id="restart-confirm">Borrar progreso y reiniciar</button>`,'Nueva carrera')
  const confirm=$('restart-confirm')
  const cancel=dialog.querySelector('.secondary')
  cancel.focus({preventScroll:true})
  confirm.onclick=async()=>{
    if(confirm.disabled)return
    const previous=s.seed%4
    let next=fresh()
    while(next.seed%4===previous)next=fresh()
    const block=e=>e.preventDefault()
    dialog.addEventListener('cancel',block)
    dialog.querySelectorAll('button').forEach(button=>button.disabled=true)
    confirm.textContent='Reiniciando…'
    try{
      Partida.replace(next)
      s=next
      navigate('home')
    }catch(error){
      $('reset-error').textContent='No se pudo guardar la nueva carrera en este dispositivo.'
      confirm.textContent='Borrar progreso y reiniciar'
      dialog.querySelectorAll('button').forEach(button=>button.disabled=false)
      cancel.focus()
    }finally{dialog.removeEventListener('cancel',block)}
  }
}
function showOptions(which){
  Interfaz.options(which)
  if(!$('voices'))return
  $('voices').oninput=e=>Atmosphere.change('voices',Number(e.target.value))
  $('music').oninput=e=>Atmosphere.change('music',Number(e.target.value))
  $('volume').oninput=e=>{
    Atmosphere.change('volume',Number(e.target.value))
    Atmosphere.change('sound',Number(e.target.value)>0)
    render()
    dialog.querySelector('[data-do=sound]').outerHTML=audioButton()
  }
  $('volume').onchange=()=>Atmosphere.cue('tap')
}
function news(){
  s.read=s.actions.length+1;save();render()
  modal('Resumen de la ronda',`<p>${s.phase==='end'?'Has terminado. Consulta el resumen.':s.phase==='event'?G.story(s)[1]:'Tu siguiente paso es '+Interfaz.action().toLowerCase()+'.'}</p>
    ${btn('continue',Interfaz.action()+icon('arrow-right',16),'primary full')}
    ${s.tour.news.slice(0,4).map(n=>'<p class="note">'+Gloria.day(n.n)+' · '+html(n.text)+'</p>').join('')}
    <p>${s.family>=75?'Tu familia te acompaña a las carreras.':s.family<45?'Hay tensión en casa. Tu ánimo se resiente.':'Puedes recuperar el apoyo familiar con tiempo en casa.'}</p>
    ${s.history.slice(-3).reverse().map(r=>`<div class="record">${r.track} · ${position(r)}</div>`).join('')}`,'Paddock')
}
function download(){
  const content=['SOY LEYENDA',s.name+' #'+s.number+' · '+s.country,G.legacy(s).verdict,
    num(s.fans)+' seguidores · Salud '+s.health+' · Familia '+s.family+' · Ánimo '+s.mood,
    ...Cine22.transcript(),...Paths.transcript(),...Narrator.transcript(),
    ...s.lifeLog.map(l=>'T'+l.season+' · '+l.label+(l.ended?' · Ruptura':'')),
    ...s.history.map(r=>['T'+r.season,'R'+(r.round+1),G.classes[r.level],G.teams[r.team][0],r.track,r.decision,r.strategy,position(r),r.points+' puntos',...(r.week?['Parrilla P'+r.week.start,...r.week.log.map(e=>'V'+e.lap+' '+e.name+' '+(e.crash?'NC':'P'+e.pos))]:[]),...(r.duel?[G.packages[r.deal][0],G.sponsors[r.sponsor]?.name||'Sin patrocinio',r.duel.name+(r.duel.won?' · Duelo ganado':' · Duelo perdido'),signed(r.net),'Saldo '+money(r.cash)]:[])].join(' · '))]
  Partida.download(content.join('\n'),'Soy-Leyenda.txt','text/plain')
}
function navigate(id){
  Dubbing.stop()
  page=id;dialog.close();render();window.scrollTo(0,0);$('main').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-do]')
  const a=target?.dataset.do
  if(!a)return
  Interfaz.before(a,target)
  dispatchAction(a)
})
function dispatchAction(a){
  if(Interfaz.handle(a))return
  if(a.startsWith('opt-'))return showOptions(a.slice(4))
  if(a==='options')return showOptions('')
  if(a.startsWith('r-'))return Vista22.handle(a)
  if(a.startsWith('v-'))return Aventura.handle(a)
  if(a.startsWith('g-'))return Gloria.handle(a)
  if(a.startsWith('path-'))return Paths.handle(a)
  if(a==='sound'||a==='motion'||a==='autoVoice'){
    Dubbing.stop()
    Atmosphere.change(a,!Atmosphere.settings[a])
    if(a==='sound'&&Atmosphere.silent())Mundo.stop()
    if(a==='sound'&&!Atmosphere.settings.volume)Atmosphere.change('volume',32)
    Atmosphere.cue('tap')
    render()
    if(dialog.querySelector('#volume,[data-do=motion]'))showOptions()
    else if(dialog.open&&dialog.querySelector('[data-do=sound]'))dialog.querySelector('[data-do=sound]').outerHTML=audioButton()
    return
  }
  if(!a.startsWith('pick'))Atmosphere.cue('tap')
  if(pages.includes(a))return navigate(a)
  const [cmd,id,n]=a.split('-')
  if(cmd==='call')return Calls.handle(+id,n)
  const panels={budget,sponsors,rival:rivalry}
  if(cmd==='during'||Object.hasOwn(panels,cmd)){
    returnToPlay=cmd==='during'
    return panels[returnToPlay?id:cmd]()
  }
  if(['upgrade','stance'].includes(cmd)){
    G.manage(s,cmd,+id)
    save();render()
    if(returnToPlay)play()
    else if(Interfaz.hasBack())Interfaz.back()
    else{dialog.close();toast({upgrade:'Inversión realizada',stance:'Postura actualizada'}[cmd])}
    return
  }
  if(cmd==='film')return Prologue.showFilm(id)
  if(cmd==='phone')return Phone.open(id)
  if(cmd==='future')return Narrator.confirm(id)
  if(cmd==='seal'){
    G.seal(s,id)
    Gloria.archive()
    save()
    render()
    Atmosphere.cue('end')
    return Aventura.finale()
  }
  if(a.startsWith('pick')){
    const phase=s.phase
    if(G.segments.includes(phase)&&Gloria.mode()!==2)return Live.start(Number(a.at(-1)))
    G.choose(s,Number(a.at(-1)))
    const last=s.history.at(-1)
    Atmosphere.cue(s.beat?'tap':s.phase==='race'?'grid':s.phase==='result'?(last.crash?'fall':last.pos===1?'win':'result'):s.phase)
    save();render()
    if((s.phase==='event'||s.phase==='life')&&phase!=='life'){
      navigate('home')
      play()
      if(phase==='contract')Prologue.birthday()
      return
    }else play()
    if(phase==='result'){
      if(s.phase==='talk'&&s.history.length===1)Prologue.auto('llave')
      if(s.phase==='end')Prologue.auto('despedida')
    }
    return
  }
  switch(a){
    case 'close':Dubbing.stop();dialog.close();break
    case 'continue':play();break
    case 'beat':{
      if(!s.beat)break
      const first=s.beat==='reply'&&!s.history.length
      G.resume(s)
      save();render();play()
      if(first)Prologue.auto('amanecer')
      break
    }
    case 'edit':edit();break
    case 'help':help();break
    case 'news':news();break
    case 'download':download();break
    case 'backups':Partida.panel();break
    case 'import':Partida.choose();break
    case 'export':Partida.exportGame();break

    case 'reset':confirmRestart();break
    case 'intro':Prologue.showFilm();break
  }
}
Boveda.start().then(()=>{
 s=Partida.load(fresh)
 render()
 Partida.start()
})
