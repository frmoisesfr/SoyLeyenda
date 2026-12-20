const G = Game
const $ = id => document.getElementById(id)
const html = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num = n=> n.toLocaleString('es-ES')
const today = ()=>new Date().toISOString().slice(0,10)
const fresh = ()=>G.create(crypto.getRandomValues(new Uint32Array(1))[0])
let local=true, page='home', daily=false, timer
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('leyenda1-'+key))||fallback}
  catch{local=false;return fallback}
}
let career=Cloud.hosted?fresh():G.restore(read('career',fresh()))
let challenge=Cloud.hosted?null:read('daily',null)
if(challenge)challenge=G.restore(challenge)
let s=career
function save(){
  if(Cloud.hosted)return Cloud.change()
  try{localStorage.setItem('leyenda1-'+(daily?'daily':'career'),JSON.stringify(s))}
  catch{local=false}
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
const nav=[['home','house','Inicio'],['pilot','user-round','Mi piloto'],['paddock','briefcase-business','Paddock'],['calendar','calendar-days','Calendario'],['table','chart-no-axes-column-increasing','Clasificación'],['legacy','trophy','Legado']]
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
  return `<section class="panel next">${title('checkered',done?'Última carrera':'Próxima carrera',`<b class="tag">R0${s.round+1}</b>`)}
   ${trackArt()}<h3>${name}</h3><div class="line">${icon('map-pin',16)}${where}</div>
   <div class="line">${icon('calendar-days',16)}${G.dates[s.round]}<i></i>${icon(weather(),17)}${G.track(s)[3]}</div>
   ${btn('calendar','Ver calendario '+icon('arrow-right',17),'link')}</section>`
}
const actions={talk:'Responder',practice:'Ir a libres',qualifying:'Clasificar',chase:'Volver a pista',finale:'Última vuelta',life:'Vida personal',event:'Tomar decisión',race:'Elegir estrategia',result:'Ver resultado',contract:'Ver ofertas',end:'Ver resumen'}
// Los antecedentes de otras tramas se consultan en Legado.
function chapter(desc){
  if(daily)return desc
  const last=s.history.at(-1),first=html(s.name.split(/\s+/)[0])
  if(!last&&s.health<65)return desc
  if(!last&&Episodes.pick(s))return `${first}, dorsal ${s.number}. `+desc
  if(!last)return `«${first}, sujeta este lado». Papá alisa el dorsal ${s.number} con el pulgar. Queda una tarde antes de debutar en Valencia. Puedes quedarte a ajustar la moto con él, ir al circuito con tus amigos o guardar fuerzas para mañana.`
  return desc
}
function storyCard(){
  const [name,desc]=G.story(s)
  const r=s.history.at(-1)
  const incoming=Bonds.pending(s)
  const beat=s.beat&&Narrator.beatInfo()
  const copy=beat?[beat.time,beat.title,'Retoma la escena donde la dejaste.']:!daily&&weekendLabels[s.phase]?[weekendLabels[s.phase],sessionTitle(),s.week?.pos?'Vas en P'+s.week.pos+' · Neumático '+s.week.grip+' %':s.phase==='practice'?'Prepara la moto y elige qué quieres probar en la pista.':'Marca tu tiempo para la parrilla de salida.']:{
    talk:['Después de la meta',Story.fork(s)?.title,Story.fork(s)?.lines[0]],
    life:['Vida personal',...(s.phase==='life'?G.relationship(s).slice(0,2):[])],
    event:['Capítulo '+(s.history.length+1),name,chapter(desc)],
    race:['Estrategia pendiente',s.message,s.health<65?'Sin alta médica. Deja pasar esta ronda para recuperarte.':'Tu equipo espera la estrategia para la salida.'],
    result:['Fin de carrera',position(r),r?'Has sumado '+r.points+' puntos en '+r.track+'.':''],
    contract:['Fin de temporada','Tu próximo equipo','Revisa tus ofertas para la próxima temporada.'],
    end:[daily?'Reto completado':'Retirada',daily?'Tu resultado':G.legacy(s).verdict,'Repasa los momentos decisivos de tu trayectoria.']
  }[s.phase]
  if(s.phase==='end'&&!daily)copy.splice(0,3,'Retirada',s.ending?G.endings(s).find(e=>e.id===s.ending)?.title:'El lunes siguiente',s.ending?'Tu epílogo está guardado en Legado.':'Elige qué hacer después de la última carrera.')
  if(incoming)copy.splice(0,3,'Llamada entrante',incoming.who,'Puedes contestar o dejar que salte el buzón de voz.')
  if(s.live)copy.splice(0,3,'Carrera en curso','Volver al directo','Tu estrategia está guardada. Sigue la carrera desde el punto en que la dejaste.')
  return `<section class="panel story">${title('split',copy[0],'<span class="dot"></span>')}
    ${picture(shot(),'','story-scene')}
    <h3>${html(copy[1])}</h3><p>${copy[2]}</p>${btn('continue',(incoming?'Ver llamada':s.live?'Ver carrera':beat?'Retomar escena':actions[s.phase])+' '+icon('arrow-right',17),'link')}</section>`
}
function road(){
  return `<section class="panel road">${title('route','Camino a MotoGP',btn('legacy','Ver legado '+icon('chevron-right',16),'subtle'))}
    ${objectives()}<div class="steps">${G.classes.map((c,i)=>`<div class="${i===s.level?'current':i<s.level?'past':''}"><span>${icon(i<s.level?'check':i===s.level?'motorbike':'lock-keyhole',i===s.level?23:16)}</span>${c}</div>`).join('')}</div></section>`
}
function hero(){
  return `<section class="hero"><div class="drift"></div>${Atmosphere.sparks(25)}<div class="hero-info">
    <div class="eyebrow"><span class="dash"></span>${daily?'Reto diario':'Temporada '+s.season} <b>/</b> <span>Ronda ${s.round+1} de 4</span></div>
    <h1 class="${s.name.length>15?'long':''}">${html(s.name)} <em>#${s.number}</em></h1>
    <div class="identity"><span class="country">${countries[s.country]}</span>${s.country}<i></i>${G.age(s)} años<i></i>${icon('motorbike',21)}${category()}</div>
    <div class="buttons">${btn('continue',(s.phase==='end'&&!daily?(s.ending?'Releer epílogo':'Elegir mi futuro'):daily?'Continuar reto':'Continuar carrera')+icon('chevrons-right',21),'primary')}
    ${!daily&&!s.actions.length&&s.upgrade===null?btn('edit',icon('pencil',16)+'Personalizar','secondary'):btn(daily?'switch':'pilot',icon(daily?'arrow-left':'user-round',17)+(daily?'Mi carrera':'Ver perfil'),'secondary')}</div>
    </div>${daily?'':trail()}</section>`
}
const money=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'}).format(n)
const signed=n=>(n>0?'+':'')+money(n)
function managementBar(){
  if(daily)return ''
  const target=G.sponsorProgress(s)
  const record=G.duelRecord(s)
  const item=(id,ic,label,value,color)=>btn(id,icon(ic,21)+'<span><small>'+label+'</small><strong>'+value+'</strong></span>'+icon('chevron-right',16),'quick '+color)
  return `<div class="strip">
    ${item('budget','wallet','Presupuesto',money(s.cash),'mint')}
    ${item('sponsors','handshake','Contratos',s.phase==='contract'?'Ver equipos':target?target.name+' · '+target.n+'/'+target.need:G.brandWindow(s)?'Ver ofertas':'Sin contrato','amber')}
    ${item('rival','flame','Rival · '+record.wins+'–'+record.losses,G.rival(s),'orange')}
    ${item('paddock','wrench','Escudería',G.teams[s.team][0],'blue')}</div>`
}
function objectives(){
  if(daily)return ''
  const info=G.promotion(s)
  const remaining=4-G.seasonRaces(s).length
  const lastYear=G.age(s)===36
  const to=lastYear?'Última temporada · '+category():s.level===5?'Título de MotoGP':'Ascenso a '+G.classes[s.level+1]
  const impossible=info.requirements.some(r=>r.label!=='Puesto'&&r.value+remaining*(r.label==='Puntos'?25:1)<r.target)
  const hint=lastYear?'Al terminar esta temporada te retiras.':remaining&&impossible?'Ya no es posible ascender esta temporada. Aún puedes ganar prestigio y mejorar tu próximo contrato.':''
  return `<div class="goals"><b>${to}</b><div>${info.requirements.map(({label,value,target,met})=>
    `<span class="${met?'met':''}">${icon(met?'circle-check':'circle-dot',15)}${label==='Puesto'?(target===1?'Campeón':'Top '+target)+(remaining<4?' · '+value+'.º':''):label+' '+value+'/'+target}</span>`).join('')}</div>${hint?'<small>'+hint+'</small>':''}</div>`
}
function summaryDeal(){
  const goal=G.teamProgress(s)
  const {pay,bonus,pace}=G.terms(s.team,s.deal,s.level)
  return `<p>${G.teams[s.team][1]}</p>
    ${goal?'<p>Objetivo · '+goal.goal+' · '+goal.n+'/'+goal.need+' · Prima '+money(goal.prize)+'</p>':''}<div class="finance"><span>Sueldo por ronda <b>${money(pay)}</b></span><span>Prima por podio <b>${money(bonus)}</b></span><span>Ritmo de la moto <b>+${num(pace)}</b></span></div>`
}
function personal(){
  if(daily||G.age(s)<18)return ''
  return `<section class="panel">${title('heart','Vida personal')}
    ${s.partner?`${picture('couple','','memory-photo')}<h3>${s.partner} · ${s.cohabit?'Viviendo juntos':'En pareja'}</h3>
      <p>${s.cohabit?'La convivencia te da 5 de energía entre rondas. ':''}El vínculo baja 3 por ronda. A partir de 65 ganas 5 de ánimo. Por debajo de 40 pierdes 5.</p>
      ${stat('love','heart','#ff718b')}`:'<p>Sin pareja. En la segunda ronda de cada temporada puedes conocer a alguien o seguir por tu cuenta.</p>'}
    ${s.lifeLog.slice(-4).reverse().map(l=>`<div class="record"><b>T${l.season}</b>${l.label}${l.ended?' · Fin de la relación':''}</div>`).join('')}</section>`
}
function paddock(){
  const target=G.sponsorProgress(s),record=G.duelRecord(s)
  return heading('Paddock',btn('continue',actions[s.phase]+icon('chevrons-right',18),'primary'))+
    `<div class="grid paddock">
    <section class="panel">${title('wallet','Presupuesto')}<h3 class="bigmoney">${money(s.cash)}</h3>
      <p>${s.upgrade!==null?'Preparación · '+G.upgrades[s.upgrade].name:'Una inversión opcional por ronda. Los costes y los premios suben con la categoría.'}</p>
      ${btn('budget','Preparación y costes '+icon('arrow-right',16),'link')}</section>
    <section class="panel">${title('handshake','Patrocinio')}<h3>${target?target.name:'Sin patrocinador'}</h3>
      <p>${target?target.goal+' · '+target.n+'/'+target.need+'<br>Prima de temporada · '+money(target.bonus*G.factor(s)):'Las marcas envían ofertas al llegar al circuito el primer viernes de la temporada.'}</p>
      ${btn('sponsors','Consultar patrocinio '+icon('arrow-right',16),'link')}</section>
    <section class="panel">${title('flame','Rivalidad')}<h3>${G.rival(s)} · ${record.wins}–${record.losses}</h3>
      <p>${G.stances[s.stance][0]} · Tensión ${s.tension}/100</p>
      ${btn('rival','Ver duelo '+icon('arrow-right',16),'link')}</section></div>
    <section class="panel">${title('motorbike',G.teams[s.team][0],'<b class="tag">'+G.packages[s.deal][0]+'</b>')}
      ${summaryDeal()}${stat('prestige','star','#ffbb48')}${objectives()}
      <p>Al acabar la temporada puedes negociar una sola mejora con cada equipo. El prestigio sube al ganar duelos y cumplir patrocinios. Las fábricas Imperio GP y Atlas Corse reciben solicitudes desde Moto3.</p>
      ${btn('phone-market',icon('phone',17)+'Contratos en el móvil','primary')}
    </section>${personal()}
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
    ${G.upgrades.map((u,i)=>option('upgrade-'+i,u.name+' · '+money(u.cost*unit),u.detail+((u.cost*unit>s.cash)?' Saldo insuficiente.':''),!can||u.cost*unit>s.cash)).join('')}
    <p class="note">Sueldo ${money(contract.pay)} por ronda y ${money(10*unit)} por punto. Prima de podio ${money(contract.bonus)}. Gastos ${money(300*unit)} o ${money(850*unit)} en caso de caída. Tu equipo cubre cualquier déficit.</p>
    ${backToGame()}`,'Presupuesto · '+money(s.cash),'pit')
}
function sponsors(){
  Phone.open('market')
}
const rating=n=>n.toLocaleString('es-ES',{maximumFractionDigits:1,minimumFractionDigits:1})
function reportCard(report){
  if(!report)return ''
  const rows={technique:'Habilidad en esta pista',bike:'Moto y contrato',prep:'Preparación',duel:'Duelo',fitness:'Energía y salud',focus:'Ánimo y equipo',practice:'Libres',grid:'Parrilla',tactic:'Maniobras',day:'Variación de carrera'}
  const result=report.score!==undefined
  return `<details class="telemetry"><summary>${result?'Informe de carrera':'Ritmo antes de salir'} · ${rating(result?report.score:report.total)}</summary>
    ${Object.entries(rows).filter(([k])=>report[k]!==undefined).map(([k,label])=>`<div>${label}<b>${report[k]>0&&k!=='technique'?'+':''}${rating(report[k])}</b></div>`).join('')}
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
    ${btn('phone-market',icon('phone',18)+'Negociar en el móvil','primary full')}`,'Mercado · Temporada '+(s.season+1),'deal')
}

function home(){
  return hero()+Phone.preview()+managementBar()+`<div class="grid">${status()}${nextCard()}${storyCard()}</div>`+(daily?dailyCard():road())
}
const heading=(label,extra='')=>`<div class="heading"><div><div class="eyebrow">${daily?'Reto diario':'Temporada '+s.season} · ${category()}</div><h1>${label}</h1></div>${extra}</div>`
const position=r=>!r?'':r.crash?'Caída':r.skip?'Baja médica':r.pos+'.º puesto'
function pilot(){
  return heading('Mi piloto',!daily?btn('edit',icon('pencil',16)+'Personalizar','secondary'):'')+`
  ${daily?'':picture('taller','<div class="age-caption"><span>'+G.age(s)+' años</span>En el taller con papá</div>','profile-photo')}
  <div class="grid profile">${status()}
   <section class="panel">${title('gauge','Pilotaje')}<h3>${html(s.name)} · #${s.number}</h3><p>${countries[s.country]} ${s.country} · ${G.age(s)} años · ${G.styles[s.style][0]}</p>
    ${stat('speed','zap','#ff752c')}${stat('corner','route','#ff752c')}${stat('control','gauge','#ff752c')}</section>
   <section class="panel">${title('wrench','Escudería')}${picture('pit','','story-scene')}<h3>${G.teams[s.team][0]}</h3><p>${G.teams[s.team][1]}</p>${stat('rapport','handshake','#66bcff')}</section>
  </div>${personal()}<section class="panel">${title('message-circle','Vida fuera de pista')}${picture('family','','memory-photo')}
    <p>${s.family>=75?'Tu familia viaja contigo. Recuperas 6 de energía y 4 de ánimo extra entre rondas.':s.family<45?'Hay tensión en casa. Pierdes 9 de ánimo entre rondas.':'Mejora tu relación familiar hasta 75 para recibir apoyo entre rondas.'}</p>
    <p>${G.premium(s)&&s.history.length?'Estás en el radar de Vértice Motor.':'Para atraer a Vértice Motor, termina entre los tres primeros, alcanza 85 de confianza del equipo o consigue '+num(2000*[1,2,4,10,25,100][s.level])+' seguidores.'}</p>
    ${s.history.slice(-5).reverse().map(r=>`<div class="record"><b>T${r.season} · R${r.round+1}</b> ${r.decision} · ${position(r)}</div>`).join('')}
  </section>`
}
function calendar(){
  const results=G.seasonRaces(s)
  return heading('Calendario')+`<section class="panel list">${G.dates.map((date,i)=>{
    const [name,where,skill,w,temp]=G.track({...s,round:i})
    return `<div class="record ${i===s.round?'focus':''}"><b>R0${i+1}</b><div><h3>${name}</h3><small>${where} · ${date}</small></div><div>${w} · ${temp}°C<br><small>Clave · ${G.labels[skill]}</small></div>
      <strong>${results[i]?position(results[i])+' · '+results[i].points+' pts':i===s.round?btn('continue','Continuar '+icon('arrow-right',16),'subtle'):'Pendiente'}</strong></div>`
  }).join('')}</section>`+(daily?dailyCard():road())
}
function table(){
  return heading('Clasificación',btn('world',icon('globe',18)+'Online','secondary'))+`<section class="panel">
  ${objectives()}<p>${G.seasonRaces(s).length} de 4 rondas · ${daily?'Suma el máximo de puntos.':s.level===5?'Objetivo · ganar el Mundial':'Cumple todos los objetivos en la misma temporada. Los marcados en verde reflejan la clasificación actual.'}</p>
  <div class="scroll"><table><thead><tr><th>Pos.</th><th>Piloto</th><th>R1</th><th>R2</th><th>R3</th><th>R4</th><th>Pts.</th></tr></thead><tbody>
  ${G.standings(s).map((p,i)=>`<tr class="${!p.id?'focus':''}"><td>${s.history.length&&p.results.length?i+1:'–'}</td><td>${html(p.name)}${!p.id?' (tú)':!daily&&p.name===G.rival(s)?' · Rival':''}</td>${G.dates.map((_,j)=>`<td>${p.results[j]==null?'–':p.results[j]===-1?'NC':p.results[j]+1+'º'}</td>`).join('')}<td>${p.points}</td></tr>`).join('')}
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
    ['Jorge Lorenzo','Suma cuatro podios en una temporada.',s.history.filter(r=>r.round===3).some(t=>finished.filter(r=>r.season===t.season&&r.pos<=3).length===4)],
    ['Ángel Nieto','Gana 12+1 carreras en tu trayectoria.',l.wins>=13]
  ]
  return '<section class="panel">'+title('medal','Desafíos de leyenda')+'<p>Seis homenajes con objetivos propios del juego. No son estadísticas oficiales.</p>'+goals.map(([name,goal,done])=>`<div class="record tribute"><b>${icon(done?'circle-check':'lock-keyhole',18)}</b><div><h3>${name}</h3><small>${goal}</small></div><strong>${done?'Logrado':'Pendiente'}</strong></div>`).join('')+'</section>'
}
function legacy(){
  const l=G.legacy(s)
  return heading('Legado',btn('download',icon('download',18)+'Historial','secondary'))+`
    <section class="panel">${title('trophy',l.verdict)}${summary()}
    <p>Para ser Leyenda, termina con dos títulos de MotoGP o más, 100.000 seguidores, salud de 65 y al menos 60 en familia y ánimo.</p></section>
    ${daily?dailyCard():Narrator.diary()+Prologue.library()+road()+tributes()}
    <section class="panel">${title('history','Historial')}
    ${s.history.length?s.history.slice().reverse().map(r=>`<div class="record"><b>T${r.season} · R${r.round+1}</b><div>${G.classes[r.level]} · ${r.track}<br><small>${G.teams[r.team][0]} · ${r.decision} · ${r.strategy}</small>${raceLog(r)}</div><strong>${position(r)} · ${r.points} pts</strong></div>`).join(''):'<p>Tu historia empieza en Valencia. Aquí se guardará el resultado de cada carrera.</p>'}
    </section>`
}
function dailyCard(){
  return `<section class="panel">${title('globe','Reto diario')}<p>${s.daily} · Cuatro carreras con el mismo piloto y las mismas condiciones para todos.</p>${btn('daily','Ver reto '+icon('arrow-right',16),'subtle')}</section>`
}
function render(){
  Atmosphere.score(s.beat?'event':s.phase)
  if(G.needsProfile(s))return Prologue.welcome()
  $('head').innerHTML=`<div class="wrap">${btn('home','<img src="marca.svg" alt=""> <span>Soy <em>Leyenda</em></span>','logo')}
    <nav>${nav.filter(([id])=>!daily||id!=='paddock').map(([id,i,t])=>btn(id,icon(i,18)+(['table','calendar'].includes(id)?`<span class="nav-long">${t}</span><span class="nav-short">${id==='table'?'Tabla':'Fechas'}</span>`:t),page===id?'active':'')).join('')}</nav>
    <div class="tools">${audioButton()}${daily?tool('news','bell','Notificaciones',s.read<=s.actions.length?'unread':''):Phone.shortcut()}${tool('options','settings','Ajustes')}<span></span>${btn('pilot','<span class="portrait-'+Story.stage(G.age(s))+'" aria-label="Perfil del piloto"></span>','avatar')}</div></div>`
  $('main').innerHTML=Cloud.header()+(daily?`<div class="daily">Reto diario · ${s.daily}${btn('switch','Volver a mi carrera '+icon('arrow-right',16),'subtle')}</div>`:'')+({home,pilot,paddock,calendar,table,legacy})[page]()
  $('footer').innerHTML=`<span>${icon(local?'circle-check':'triangle-alert',16)}<b data-cloud-status>${local?Cloud.status():'Sin guardado local'}</b> · v0.17</span>${daily?'':btn('news',icon('bell',16)+'Resumen')}${btn('daily',icon('globe',16)+'Reto diario')}${btn('help',icon('circle-help',16)+'Cómo jugar')}${daily?'':btn('reset',icon('history',16)+'Reiniciar juego')}`
  Cloud.update()
}
const dialog=$('dialog')
function modal(name,body,sub=category()+' · Ronda '+(s.round+1),art=null){
  dialog.classList.remove('broadcast')
  dialog.classList.toggle('cinematic',!!art)
  if(art){
    const image=art===true?sessionArt():picture(art,'','cover')
    dialog.innerHTML=`<article class="chapter">${image}
      <div class="modal-head"><div class="eyebrow">${sub}</div>${!daily&&art===true&&['practice','qualifying'].includes(s.phase)?Phone.shortcut():''}${audioButton()}${tool('close','x','Cerrar')}</div>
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
  if(!dialog.open)dialog.showModal()
  Dubbing.scene(dialog)
  dialog.scrollTop=0
  dialog.querySelector('[data-do=close]')?.focus({preventScroll:true})
}
const effects=d=>Object.entries(d).filter(([,v])=>v).map(([k,v])=>`<span class="${(k==='tension'?v<0:v>0)?'plus':'minus'}">${G.labels[k]} ${v>0?'+':''}${num(v)}</span>`).join('')||'Sin cambios'
const choice=(i,name,desc)=>btn('pick'+i,`<div><strong>${name}</strong><div class="effects">${desc}</div></div>${icon('chevron-right',18)}`,'choice')
const go=(text)=>btn('pick0',text+icon('chevrons-right'),'primary full')
function play(){
  if(s.beat)return Narrator.closeScene()
  if(s.live)return Live.start()
  const incoming=Bonds.pending(s)
  if(incoming)return Calls.ring(incoming)
  if(s.phase==='talk')return Narrator.conversation()
  if(!daily&&weekendLabels[s.phase])return session()
  const [name,desc,...choices]=G.story(s)
  const [circuit,,skill,w]=G.track(s)
  const r=s.history.at(-1)
  if(s.phase==='life'){
    const [label,detail,...options]=G.relationship(s)
    return modal(label,`<p>${detail}</p>${Narrator.exchange(Dialogue.life(s))}${s.partner?stat('love','heart','#ff718b'):''}
      ${options.map(([caption,d,move],i)=>choice(i,caption,effects(G.changes(s,d))+(move==='home'?' · Convivencia +5 de energía entre rondas':move==='end'?' · Fin de la relación':s.partner&&s.love+(d.love||0)<20?' · Ruptura y −12 de ánimo':''))).join('')}`,'Vida personal · '+G.age(s)+' años','couple')
  }
  if(s.phase==='event')return modal(name,`${Narrator.chapterText(desc)}
   ${daily?'':'<div class="turn-label">Tu decisión</div>'}
   ${choices.map(([label,delta],i)=>choice(i,label,effects(G.changes(s,delta)))).join('')}
   <p class="note">${s.health<65?'Necesitas 65 de salud para competir. Tienes '+s.health+'.':'El ritmo solo afecta a esta ronda. Los demás cambios se mantienen.'}</p>`,(daily?'Decisión':'Capítulo '+(s.history.length+1))+' · '+circuit,shot())
  if(s.phase==='race')return modal(circuit,`
    <p>${s.message}</p><div class="effects">${effects(s.effect)}</div>
    ${s.health<65?'<p>Salud '+s.health+'/100. Necesitas 65 para tener el alta. Descansa esta ronda para recuperar 40 de salud.</p>'+go('Recuperarme'):
    `<p>${w} · Clave de pista · ${G.labels[skill]} ${s[skill]}<br>Energía ${s.energy} · Salud ${s.health} · Ánimo ${s.mood}</p>
      ${G.tactics.map(([label,detail,pace,cost],i)=>choice(i,label+' · '+G.risk(s,i)+'% de caída',
      `${detail} · Ritmo ${pace>0?'+':''}${pace} · Energía −${cost}${i===2?' · Salud −6':''}`)).join('')}`}`,'Estrategia · Ronda '+(s.round+1))
  if(s.phase==='result')return modal(position(r),`
    <p>${chronicle(r)}</p><div class="session-facts">${circuit}<span>+${r.points} pts</span><span>${r.rank}.º en ${category()}</span></div>
    <div class="effects">${effects(r.change)}</div>
    ${r.duel?`<p>Duelo ${r.duel.won?'ganado':'perdido'} · ${r.duel.name} terminó ${r.duel.other}.º<br>Balance de ronda · ${signed(r.net)} · Saldo ${money(r.cash)}
    ${r.teamMet===undefined?'':'<br>Objetivo de equipo '+(r.teamMet?'cumplido':'incumplido')}
    ${r.sponsorMet===undefined?'':'<br>Objetivo de patrocinio '+(r.sponsorMet?'cumplido':'incumplido')}</p>`:''}
    ${objectives()}${raceLog(r)}${Live.report(r)}${reportCard(r.report)}
    ${r.order.slice(0,3).map((id,i)=>`<div class="record"><b>${i+1}º</b>${html(G.standings(s).find(t=>t.id===id).name)}</div>`).join('')}
    ${go(!daily&&Story.fork(s)?'Hablar con '+Story.fork(s).who.split(' · ')[0]:s.round<3?'Siguiente ronda':daily||G.age(s)>=36?'Terminar':'Revisar contratos')}`,'Resultado · Ronda '+(s.round+1),shot())
  if(s.phase==='contract')return contracts()
  if(daily)return showDaily()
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
    <h3>1 · Prepara la ronda</h3><p>Elige cómo pasar el tiempo fuera de pista. Una familia unida ayuda a recuperar fuerzas. La confianza del equipo y los seguidores abren contratos.</p>
    <h3>Paddock</h3><p>Desde el primer viernes, abre Mi móvil → Contratos para negociar un patrocinio antes de confirmar la clasificación. Al acabar la temporada negocia con las escuderías. Puedes enviar una contraoferta por entidad y consultar tu progreso en el móvil. Invierte en la moto o en recuperación y decide cómo tratar al rival. En la segunda ronda a partir de los 18 años también decides sobre tu vida sentimental. El reto diario mantiene sus reglas independientes.</p>
    <h3>Fin de semana</h3><p>El viernes pruebas el reglaje. El sábado eliges cuánto arriesgar en clasificación. Antes de clasificar aún puedes ajustar tu preparación. El domingo tomas tres decisiones, en la salida, a mitad de carrera y en la última vuelta. Cada una modifica la posición, la energía y el agarre. Sin goma pierdes ritmo y sube el riesgo. La ventaja de la parrilla disminuye con cada tramo.</p>
    <h3>Carrera en directo</h3><p>El mapa indica los puestos de los doce pilotos. Tu marcador es naranja. Grupo ampliado separa las etiquetas para leer los puestos. Púlsalo para ver las distancias a escala real. Toca un nombre para seguirlo. La tabla muestra los segundos respecto al líder y las flechas señalan cambios de posición. Puedes pausar, cambiar la velocidad o saltar hasta el final del tramo. Abre la crónica para repasar los adelantamientos. Cerrar el mapa guarda el directo.</p>
    <h3>2 · Elige el ritmo</h3><p>La especialidad de cada pista pesa el triple. La forma física, el ánimo y la moto afectan al ritmo. Con lluvia o fatiga es más fácil caer. Por debajo de 65 de salud debes recuperarte antes de correr.</p>
    <h3>3 · Gánate el ascenso</h3><p>Las cuatro rondas representan dos años. Consulta el objetivo en Clasificación. Los objetivos deben cumplirse a la vez. Desde Moto2 debes ser campeón con 85 puntos, 3 podios, 2 victorias y 3 duelos ganados. Negocia el contrato del año siguiente al terminar la cuarta ronda. A los 36 años se mide tu legado.</p>
    <h3>4 · El móvil del piloto</h3><p>Abre el móvil en la cabecera o en una escena. Cada ronda puedes responder a una conversación y publicar en tu red simulada. Cada opción muestra sus efectos. Mientras compites solo puedes leer. Las noticias y las reacciones cambian con tus decisiones. Todo queda dentro de tu partida.</p>
    <h3>5 · Escribe tu historia</h3><p>Después de algunas carreras se abrirá una conversación. En Legado puedes consultar lo que prometiste y las cartas recibidas. Tus decisiones, vínculos y resultados abren nuevas opciones de vida al retirarte. Elige un camino y confirma para guardar tu epílogo.</p>
    <p class="note">Simulación independiente. Pilotos, equipos, calendarios, trazados y reglas de ascenso ficticios. Como invitado, el progreso se guarda en este navegador. En modo online, la cuenta guarda tus partidas en la nube.</p>`,'Soy Leyenda')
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
    <div>Movimiento ${btn('motion',av.motion?'Activado':'Reducido','subtle')}</div>
    ${Atmosphere.reduce.matches?'<small>Tu sistema ha solicitado reducir el movimiento.</small>':''}</div>`
}
function confirmRestart(){
  if(daily)return
  modal('¿Reiniciar el juego?',`
    <div class="reset-warning" role="alert">
      <strong>${icon('triangle-alert',19)} Perderás todo el progreso de esta carrera.</strong>
      <p>${html(career.name)} · #${career.number} · Temporada ${career.season} · ${G.age(career)} años</p>
      Se borrarán tus resultados, decisiones, contratos y recuerdos ${Cloud.hosted?'de la nube en todos tus dispositivos':'de este navegador'}. Esta acción no se puede deshacer.
    </div>
    <p>Volverás a la bienvenida para crear un piloto de 12 años. Se conservan el reto diario${Cloud.hosted?', los ajustes, la cuenta y los puntos publicados':' y los ajustes'}.</p>
    <p id="reset-error" class="minus" role="alert"></p>
    ${btn('close','Cancelar y seguir jugando','secondary full')}
    <button class="primary full erase" id="restart-confirm">Borrar progreso y reiniciar</button>`,'Nueva carrera')
  const confirm=$('restart-confirm')
  const cancel=dialog.querySelector('.secondary')
  cancel.focus({preventScroll:true})
  confirm.onclick=async()=>{
    if(confirm.disabled)return
    const previous=career.seed%4
    let next=fresh()
    while(next.seed%4===previous)next=fresh()
    const block=e=>e.preventDefault()
    dialog.addEventListener('cancel',block)
    dialog.querySelectorAll('button').forEach(button=>button.disabled=true)
    confirm.textContent='Reiniciando…'
    try{
      if(Cloud.hosted)await Cloud.restart(next)
      else localStorage.setItem('leyenda1-career',JSON.stringify(next))
      s=career=next
      navigate('home')
    }catch(error){
      $('reset-error').textContent=Cloud.hosted?error.message:'No se pudo guardar la nueva carrera en este navegador.'
      confirm.textContent='Borrar progreso y reiniciar'
      dialog.querySelectorAll('button').forEach(button=>button.disabled=false)
      cancel.focus()
    }finally{dialog.removeEventListener('cancel',block)}
  }
}
function showOptions(){
  modal('Ajustes',`<p>${Cloud.hosted?'Tu cuenta sincroniza el progreso entre dispositivos.':local?'El progreso se guarda automáticamente en este navegador.':'No se puede guardar en este navegador. Descarga el historial antes de salir.'}</p>
      ${preferences()}${btn('intro','Ver introducción','secondary full')}${btn('account','Cuenta online','secondary full')}${btn('help','Cómo jugar','secondary full')}${btn('download','Descargar historial','secondary full')}
      ${daily?btn('switch','Volver a mi carrera','secondary full'):btn('reset',icon('triangle-alert',17)+'Reiniciar juego','secondary full restart')}`,'Soy Leyenda')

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
  modal('Notificaciones',`<p>${s.phase==='end'?'Has terminado. Consulta el resumen.':s.phase==='event'?G.story(s)[1]:'Tu siguiente paso es '+actions[s.phase].toLowerCase()+'.'}</p>
    ${btn('continue',actions[s.phase]+icon('arrow-right',16),'primary full')}
    <p>${s.family>=75?'Tu familia te acompaña a las carreras.':s.family<45?'Hay tensión en casa. Tu ánimo se resiente.':'Puedes recuperar el apoyo familiar con tiempo en casa.'}</p>
    ${s.history.slice(-3).reverse().map(r=>`<div class="record">${r.track} · ${position(r)}</div>`).join('')}`,'Paddock')
}
function download(){
  const content=['SOY LEYENDA',s.name+' #'+s.number+' · '+s.country,G.legacy(s).verdict,
    num(s.fans)+' seguidores · Salud '+s.health+' · Familia '+s.family+' · Ánimo '+s.mood,
    ...(daily?[]:Narrator.transcript()),
    ...s.lifeLog.map(l=>'T'+l.season+' · '+l.label+(l.ended?' · Ruptura':'')),
    ...s.history.map(r=>['T'+r.season,'R'+(r.round+1),G.classes[r.level],G.teams[r.team][0],r.track,r.decision,r.strategy,position(r),r.points+' puntos',...(r.week?['Parrilla P'+r.week.start,...r.week.log.map(e=>'V'+e.lap+' '+e.name+' '+(e.crash?'NC':'P'+e.pos))]:[]),...(r.duel?[G.packages[r.deal][0],G.sponsors[r.sponsor]?.name||'Sin patrocinio',r.duel.name+(r.duel.won?' · Duelo ganado':' · Duelo perdido'),signed(r.net),'Saldo '+money(r.cash)]:[])].join(' · '))]
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content.join('\n')],{type:'text/plain;charset=utf-8'}))
  a.download='Soy-Leyenda.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function showDaily(){
  const valid=challenge?.daily===today(),finished=valid&&challenge.phase==='end'
  const result=finished?G.replay(today(),challenge.actions.join('')):null
  modal('Reto diario',`<p>Una temporada de MotoMini, el mismo piloto y cuatro rondas para todos. Tu carrera se guarda aparte. El reto cambia a las 00:00 UTC.</p>
    ${result?`<h3>${result.points} puntos · ${result.wins} ${result.wins===1?'victoria':'victorias'}</h3><p>Equilibrio personal · ${result.balance}/300</p>`:
      btn('enter',(valid?'Seguir reto':'Jugar reto')+icon('arrow-right',16),'primary full')}
    ${daily?btn('switch','Volver a mi carrera','secondary full'):''}
    ${Cloud.dailyActions(finished)}`,'Desafío · '+today())
}
function navigate(id){
  Dubbing.stop()
  page=id;dialog.close();render();window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-do]')?.dataset.do
  if(!a)return
  if(Cloud.handle(a))return
  if(a==='sound'||a==='motion'||a==='autoVoice'){
    Dubbing.stop()
    Atmosphere.change(a,!Atmosphere.settings[a])
    if(a==='sound'&&!Atmosphere.settings.volume)Atmosphere.change('volume',32)
    Atmosphere.cue('tap')
    render()
    if(dialog.querySelector('#volume'))showOptions()
    else if(dialog.open&&dialog.querySelector('[data-do=sound]'))dialog.querySelector('[data-do=sound]').outerHTML=audioButton()
    return
  }
  if(!a.startsWith('pick'))Atmosphere.cue('tap')
  if(nav.some(([id])=>a===id))return navigate(a)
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
    else{dialog.close();toast({upgrade:'Inversión realizada',stance:'Postura actualizada'}[cmd])}
    return
  }
  if(cmd==='film')return Prologue.showFilm(id)
  if(cmd==='phone')return Phone.open(id)
  if(cmd==='future')return Narrator.confirm(id)
  if(cmd==='seal'){
    G.seal(s,id)
    save()
    if(Cloud.hosted)Cloud.flush()
    render()
    Atmosphere.cue('end')
    return Narrator.finale()
  }
  if(a.startsWith('pick')){
    const phase=s.phase
    if(!daily&&G.segments.includes(phase))return Live.start(Number(a.at(-1)))
    G.choose(s,Number(a.at(-1)))
    const last=s.history.at(-1)
    Atmosphere.cue(s.beat?'tap':s.phase==='race'?'grid':s.phase==='result'?(last.crash?'fall':last.pos===1?'win':'result'):s.phase)
    save();render()
    if((s.phase==='event'||s.phase==='life')&&phase!=='life'){
      navigate('home')
      if(!daily){play();if(phase==='contract')Prologue.birthday();return}
      toast(phase==='contract'?'Contrato firmado · '+category():'Ronda '+(s.round+1)+' · '+G.track(s)[0])
    }else play()
    if(!daily&&phase==='result'){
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
    case 'daily':showDaily();break
    case 'enter':
      if(challenge?.daily!==today())challenge=G.challenge(today())
      daily=true;s=challenge;save();navigate('home');break
    case 'switch':daily=false;s=career;navigate('home');break
    case 'options':showOptions();break
    case 'reset':confirmRestart();break
    case 'intro':Prologue.showFilm();break
  }
})
Cloud.init()
