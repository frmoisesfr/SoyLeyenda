// Navegación local. Ninguna ruta se serializa con la carrera.
const Interfaz=(()=>{
 const sections=[['home','book-open','Historia'],['track','flag','Pista'],['box','wrench','Box'],['rider','user-round','Piloto'],['phone','phone','Móvil']]
 const owners={calendar:'track',table:'track',results:'track',legacy:'rider',pilot:'rider',paddock:'box'}
 const section=()=>owners[page]||page
 const label=id=>sections.find(a=>a[0]===id)?.[2]||'Historia'
 const link=(a,i,t,d='')=>btn(a,icon(i,23)+'<span><strong>'+t+'</strong>'+(d?'<small>'+d+'</small>':'')+'</span>'+icon('chevron-right',17),'route23')
 const list=rows=>'<div class="routes23">'+rows.map(r=>link(...r)).join('')+'</div>'
 const group=(t,rows)=>'<h2 class="group23">'+t+'</h2>'+list(rows)
 const hint=()=>({
  home:'Historia · '+action()+'. Cerrar conserva la escena. El botón principal te permite retomarla.',
  track:'Pista · Toca un nombre en la clasificación general para consultar todas sus rondas.',
  box:'Box · En Puesta a punto comparas tandas. En Desarrollo y mercado mejoras la moto del equipo.',
  rider:'Piloto · En Relaciones encontrarás el historial de cada persona y podrás llamarla desde Mi círculo.'
 })[section()]
 const plan=()=>s.visor&&Era.now(s)>=s.visor.from&&s.phase==='practice'&&!Director.day(s).done&&s.health>=65
 function action(){
  if(s.beat)return s.beat==='office'?(s.sponsor===null?'Hablar con Marta':'Ver acuerdo firmado'):'Seguir conversación'
  if(s.live)return 'Reanudar carrera'
  if(Lives.pending(s))return s.history.length?'Seguir conversación':'Continuar historia'
  if(Bonds.pending(s))return 'Ver llamada'
  if(s.phase==='end')return s.ending?'Releer epílogo':'Elegir mi futuro'
  if(s.phase==='practice'&&s.health<65)return 'Consultar el alta'
  return ({event:'Continuar historia',life:'Seguir mi historia',practice:'Preparar los libres',qualifying:'Clasificar para la salida',race:'Preparar la salida',chase:'Volver a pista',finale:'Última vuelta',result:'Ver resultado',talk:'Responder',contract:'Negociar con equipos'})[s.phase]||'Continuar historia'
 }
 function timeline(){
  const office=s.beat==='office',stage=office?1:({practice:plan()?2:3,qualifying:4,race:5,chase:5,finale:5,result:6,talk:6,contract:7,end:7})[s.phase]??0
  const steps=[['Historia','Capítulo '+Math.min(Era.total(s),s.history.length+1)],
    [s.round?'Llegada al circuito':'Acreditaciones',s.sponsor!==null?G.sponsors[s.sponsor].name+' · Firmado':!s.round&&stage<5?'Patrocinio opcional':'Equipo y piloto'],
    ['Mi día',stage>2?'Preparación completada':Director.day(s).left+' h disponibles'],
    ['Entrenamientos libres','Viernes · 10:00'],['Clasificación de salida','Sábado · 14:15'],
    ['Carrera',s.live?'En directo':'Domingo · 14:00'],['Resultado',position(s.history.at(-1))||'Después de meta'],
    [s.phase==='end'?'Legado':'Fin de temporada',s.phase==='end'?'Tu futuro':'Contrato de equipo']]
  const first=Math.min(4,Math.max(0,stage-1))
  return '<aside class="panel weekend23"><div><div class="eyebrow">Ronda '+(s.round+1)+' de '+Era.rounds(s)+'</div><h2>'+G.track(s)[0]+'</h2></div><ol>'+
    steps.slice(first,first+4).map(([name,note],j)=>'<li '+(first+j===stage?'aria-current="step"':'')+'><i>'+(first+j<stage?icon('check',16):String(first+j+1).padStart(2,'0'))+'</i><div>'+name+'<small>'+note+'</small></div></li>').join('')+
    '</ol><div class="who23">'+Aventura.face('Yo',G.age(s),'calma')+'<div>#'+s.number+' · '+html(s.name)+'<small>Salud '+s.health+'　 Energía '+s.energy+'</small></div></div></aside>'
 }
 function home(){
  const d=Director.day(s)
  const day=Director.free(s)&&!d.done&&s.health>=65&&Era.now(s)>=s.visor.from&&!Lives.pending(s)&&!Bonds.pending(s)
  return '<div class="front23">'+(Aventura.pref.gestion?hero():Aventura.home())+timeline()+'</div>'+
    '<div class="quick23">'+(day?btn('v-day',icon('clock-3',18)+'Mi día · '+d.left+' h','link'):'')+btn('news',icon('notebook-text',18)+'Resumen','link')+'</div>'+
    (Aventura.pref.gestion?'<div class="grid">'+status()+nextCard()+economy()+'</div>'+road():'')
 }
 function economy(){
  return '<section class="panel">'+title('wallet','Saldo disponible')+'<h3 class="bigmoney">'+money(s.cash)+'</h3><p>Una inversión opcional por ronda.</p>'+btn('budget','Ver presupuesto','link')+'</section>'
 }
 function track(){
  const last=s.history.at(-1)
  return heading('Pista')+'<div class="race23"><section class="panel">'+title('flag',G.track(s)[0])+trackArt()+
    '<p>'+Gloria.dates()[s.round]+' · '+G.track(s)[3]+' · '+category()+'</p>'+btn('continue',action()+icon('chevrons-right'),'primary full')+'</section><div>'+
    list([['calendar','calendar-days','Calendario','Ronda '+(s.round+1)+' de '+Era.rounds(s)],['table','trophy','Clasificación general','Puntos y ascenso'],
     ['r-circuit','route','Circuito','Curvas, estrategia y rivales'],['results','history','Resultados',last?last.track+' · '+position(last):'Después del debut'],
     ['g-data','activity','Telemetría','Comparar sectores'],['rival','flame','Duelo con '+G.rival(s),'Postura y tensión']])+
    group('El campeonato',[['g-world','globe','Mundial','Categorías y campeones'],['path-grid','users','Mi generación','Rivales y trayectorias']])+'</div></div>'
 }
 function box(){
  const brand=G.sponsorProgress(s)
  return heading('Box')+list([['r-lab','wrench','Puesta a punto','Reglajes y tandas'],['v-berto','message-circle','Berto','Consejo del taller'],
   ['g-garage','motorbike','Desarrollo y mercado','Piezas y preacuerdos'],['budget','wallet','Presupuesto',money(s.cash)+' · Preparación y costes'],
   ['paddock','briefcase-business','Mi equipo',G.teams[s.team][0]+' · Movimientos'],['phone-market','handshake','Contratos',s.phase==='contract'?'Ofertas de equipo':brand?brand.name+' · '+brand.n+'/'+brand.need:G.brandWindow(s)?'Revisar patrocinios':'Equipo y patrocinio']])+
   '<section class="panel objective23">'+title('target','Objetivos de temporada')+objectives()+'</section>'
 }
 function rider(){
  return heading('Piloto')+list([['pilot','user-round','Perfil y estado',html(s.name)+' · '+G.age(s)+' años'],['g-health','heart-pulse','Salud','Salud '+s.health+' · Energía '+s.energy],
   ['r-pilot','dumbbell','Mi preparación','Entrenar y recuperar'],['g-life','heart','Mi vida','Bienestar y agenda'],['r-life','message-circle','Mi entorno','Conversaciones y promesas'],['path-people','users','Relaciones','Vínculos, llamadas y recuerdos'],
   ['g-bank','wallet','Patrimonio','Hogar y proyectos'],['g-agenda','calendar-days','Agenda','Fechas y vida familiar']])+
   group('Tu historia',[['legacy','trophy','Legado','Diario, hitos e historial'],['g-museum','award','Museo','Trofeos y recuerdos'],['r-cinema','history','Sala de cine','Documentales y repeticiones'],['v-book','book-open','Mi libro','Autobiografía y PDF']])
 }
 function results(){
  return heading('Resultados')+(s.history.length?s.history.map((r,j)=>'<details class="panel result23"><summary>T'+r.season+' · R'+(r.round+1)+'　'+r.track+' · '+position(r)+' · '+r.points+' pts</summary><p>'+html(r.decision)+' · '+html(r.strategy)+'</p>'+btn('g-record-'+(j+1),'Informe de carrera','secondary')+(r.reels?.length?btn('r-cinema-race-'+(j+1)+'-0','Ver repetición','secondary'):'')+'</details>').reverse().join(''):'<p>Tu primer resultado aparecerá al terminar la carrera.</p>')
 }
 function renderShell(){
  const total=Mobile.unread(s).all
  $('head').innerHTML='<div class="wrap"><div class="logo"><img src="marca.svg" alt=""><span>Soy <em>Leyenda</em></span></div><nav aria-label="Secciones">'+
    sections.map(([id,i,t])=>'<button data-do="'+id+'" '+(section()===id?'class="active" aria-current="page"':'')+'>'+icon(i)+'<span>'+t+'</span>'+(id==='phone'&&total?'<b class="phone-count">'+total+'</b>':'')+'</button>').join('')+
    '</nav><div class="tools">'+audioButton()+tool('options','settings','Ajustes')+'</div></div>'
  $('main').innerHTML=(owners[page]?btn(section(),icon('arrow-left',17)+label(section()),'link return23'):'')+({home,track,box,rider,pilot,paddock,calendar,table,legacy,results})[page]()
  $('footer').innerHTML=btn('backups','<span data-save></span>','save-access')+'<small>v0.23</small>'+btn('help',icon('circle-help',16)+'Cómo jugar')
 }
 const panels={
   game:'Juego y ayuda',screen:'Imagen y accesibilidad',race:'Retransmisión',audio:'Sonido y voces'
 }
 let settings='',origin='',trail=[],current='',returning=false
 const safe=/^(options|opt-(game|screen|race|audio)|help|backups|v-(copies|track|people|book|press|feed|radio|berto|day)|g-(garage|physio|health|life|museum|world|bank|data|agenda|slots|record-\d+)|r-(pilot|circuit|life|lab|cinema(-library-\d+)?)|path-(grid|people)|budget|rival|news)$/
 function options(which){
  const scroll=dialog.scrollTop,focus=dialog.querySelector(':focus')?.dataset.do
  if(which!==undefined)settings=which
  const items={game:()=>Vista22.options()+Aventura.options('game')+btn('intro','Ver introducción','secondary full')+btn('help','Cómo jugar','secondary full'),
   race:()=>Gloria.options('race'),audio:()=>preferences()+Aventura.options('audio'),
   screen:()=>Paths.themes()+Aventura.options('screen')+Gloria.options('screen')+btn('motion','Movimiento · '+(Atmosphere.settings.motion?'Activado':'Reducido'),'secondary full')+(Atmosphere.reduce.matches?'<p>Movimiento reducido por el sistema.</p>':'')}
  const content=settings?items[settings]():list([['backups','download','Partidas locales','Ranura '+Partida.slot+' · Copias y archivos'],['opt-game','book-open','Juego y ayuda','Experiencia y rutina'],['opt-race','flag','Retransmisión','Cámara y duración'],['opt-screen','sun','Imagen y accesibilidad','Temas, lectura y movimiento'],['opt-audio','audio','Sonido y voces','Volumen y diálogos']])
  modal(panels[settings]||'Ajustes',content,'Soy Leyenda')
  if(which===undefined){
    dialog.scrollTop=scroll
    if(focus)dialog.querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:true})
  }
 }
 function restore(){
  const el=document.querySelector('#main [data-do="'+origin+'"],#head [data-do="'+origin+'"],#footer [data-do="'+origin+'"]')
  el?.focus({preventScroll:true})
 }
 function back(){
  const entry=trail.pop()
  if(!entry){dialog.close();return}
  returning=true
  try{
   if(entry.action==='continue')play()
   else if(entry.action==='mobile'){
    dialog.close()
    Phone.open(entry.tab)
    const pane=$('mobile').querySelector('.phone-scroll')
    pane.scrollTop=entry.top
    pane.querySelector('[data-do="'+entry.focus+'"]')?.focus({preventScroll:true})
    return
   }else dispatchAction(entry.action)
   current=entry.action
   dialog.scrollTop=entry.top
   dialog.querySelector('[data-do="'+entry.focus+'"]')?.focus({preventScroll:true})
  }finally{returning=false}
 }
 function before(a,target){
  if(returning)return
  const mobile=target.closest('#mobile')
  if(!dialog.open&&!mobile){origin=a;trail=[];current=''}
  if(mobile&&safe.test(a)){
   trail.push({action:'mobile',tab:mobile.querySelector('[aria-pressed=true][data-phone]')?.dataset.phone||'messages',top:mobile.querySelector('.phone-scroll').scrollTop,focus:a})
   current=a
   return
  }
  if(a==='ui-back')return
  if(a==='g-physio')returnToPlay=false
  if(a==='continue'||a==='beat'||a.startsWith('pick')||a.startsWith('call-')||a.startsWith('path-answer')||a==='g-back'||a.startsWith('r-say')||a==='v-finish'||a==='v-auto'){
   trail=[];current='continue';return
  }
  if(safe.test(a)||['reset','edit'].includes(a)||a.startsWith('g-buy-')||a.startsWith('r-cinema-')){
   if(dialog.open&&current!==a&&(safe.test(current)||current==='continue')){
    const found=trail.findIndex(v=>v.action===a)
    if(found>=0)trail.length=found
    else trail.push({action:current,top:dialog.scrollTop,focus:target.dataset.do})
   }
   current=a
  }
 }
 function onModal(){
  if(trail.length){
   const el=dialog.querySelector('.modal-head')
   el?.prepend(Object.assign(document.createElement('span'),{innerHTML:btn('ui-back',icon('arrow-left',17)+'Atrás','link back23')}))
  }
 }
 function handle(a){
  if(a==='ui-back'){back();return true}
  if(a.startsWith('scores-')){
   const p=G.standings(s)[Number(a.split('-')[1])]
   if(p)modal(html(p.name),'<p>'+p.points+' puntos · Temporada '+s.season+'</p>'+Gloria.dates().map((date,i)=>{
    const score=p.results[i]
    return '<div class="gl-row"><span>R'+(i+1)+' · '+G.track({...s,round:i})[0]+'<small>'+date+'</small></span><b>'+(score==null?'Pendiente':score===-1?'NC':(score+1)+'º')+'</b></div>'
   }).join(''),'Clasificación general')
   return true
  }
  if(a.startsWith('contact23-')){
   const name=Object.keys(s.world.people)[Number(a.split('-')[1])]
   Phone.open('circle')
   if($('person')&&name)$('person').value=name
   return true
  }
  if(['track','box','rider','results'].includes(a)){navigate(a);return true}
  return false
 }
 function bind(){
  dialog.addEventListener('close',()=>{if(!dialog.open){if(!$('mobile')?.open)restore();trail=[];current=''}})
 }
 return {action,renderShell,options,before,onModal,bind,handle,restore,hint,back,hasBack:()=>trail.length>0,route:()=>current}
})()
