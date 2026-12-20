const Gloria=(()=>{
 const e=Era,m=Motivos
 const installable=location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'
 if(installable){
   const manifest=document.createElement('link')
   manifest.rel='manifest';manifest.href='juego.webmanifest';document.head.append(manifest)
 }
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('leyenda20-'+k))??f}catch{return f}}
 const write=(k,v)=>{try{localStorage.setItem('leyenda20-'+k,JSON.stringify(v));return true}catch{return false}}
 const prefs=read('prefs',{race:0})
 const mode=()=>prefs.race||0
 const apply=()=>{for(const k of ['cine','read','quiet'])document.body.classList.toggle('gl-'+k,!!prefs[k])}
 const day=n=>'T'+Math.ceil(n/e.rounds(s))+' · R'+((n-1)%e.rounds(s)+1)
 const dates=()=>e.rounds(s)===4?G.dates:Array.from({length:e.rounds(s)},(_,i)=>new Date(Date.UTC(2026,1,14+i*Math.floor(285/(e.rounds(s)-1)))).toLocaleDateString('es-ES',{dateStyle:'long',timeZone:'UTC'}).replace(' de 2026',''))
 const atlas=(i,cls='')=>`<div class="tile20 ${cls}" style="--gx:${i%4*100/3}%;--gy:${Math.floor(i/4)*100/3}%"></div>`
 const button=(a,label,cls='secondary full')=>btn('g-'+a,label,cls)
 const bar=(text,action='life')=>`<div class="gl-menu">${button(action,'‹ '+text,'link')}${button('apps','Aplicaciones','link')}</div>`
 const row=(text,value)=>`<div class="gl-row"><span>${text}</span><b>${value}</b></div>`
 const group=(a,items,sel)=>`<div class="gl-tabs">${items.map((label,i)=>`<button type="button" aria-pressed="${i===sel}" data-do="g-${a}-${i}">${label}</button>`).join('')}</div>`
 const card=(i,title,sub)=>`<div class="gl-photo">${atlas(i)}<div><small>${sub}</small><h3>${title}</h3></div></div>`
 const link=(a,ic,label)=>button(a,icon(ic,19)+label,'gl-link')
 const gallery=()=>read('legends',[])
 function begin(){
   const legends=gallery()
   return `<label>Duración de la carrera<select name="duration">${e.modes.map((v,i)=>`<option value="${i}">${v} · ${[13,20,25][i]} temporadas</option>`).join('')}</select></label>
    <label id="distance">Pruebas por temporada<select name="rounds"></select></label>
    ${legends.length?`<label>Universo deportivo<select name="past"><option value="">Nueva historia</option>${legends.map((p,i)=>`<option value="1-${i}">Mundo de ${html(p.name)}</option><option value="2-${i}">Dinastía de ${html(p.name)}</option>`).join('')}</select></label>`:''}
    <button type="button" class="link" data-do="g-slots">Partida ${Partida.slot} de 3 · Cambiar</button>`
 }
 function listen(form){
   const f=form.elements
   function change(){
     const i=+f.duration.value,lo=[4,8,12][i],hi=[4,12,22][i]
     f.rounds.innerHTML=Array.from({length:hi-lo+1},(_,j)=>`<option value="${lo+j}">${lo+j} pruebas · ${i?'1 año':'2 años'}</option>`).join('')
   }
   f.duration.onchange=change;change()
 }
 function start(form){
   const f=form.elements,[gen,id]=(f.past?.value||'').split('-')
   e.init(s,+f.duration.value,+f.rounds.value,gen?{...gallery()[id],mode:+gen}:null)
 }
 function archive(){
   const a=gallery(),l=G.legacy(s)
   const record={seed:s.seed,name:s.name.replace(/[<>"']/g,''),wins:l.wins,gp:l.gp,number:s.number,factories:s.tour.bikes,heirs:s.tour.pool.filter(p=>p.titles).map(p=>[p.id,p.name.split(" ")[0]+" Jr. "+p.name.split(" ").at(-1),Math.min(96,p.talent+2)]),ending:s.ending,child:!!s.tour.born}
   write('legends',[record,...a.filter(p=>p.seed!==s.seed)].slice(0,12))
 }
 function slots(){
   const body=[1,2,3].map(i=>{
     const x=Partida.inspect(i)
     const info=x?.damaged?'Revisar guardado':!x||G.needsProfile(x)?'Nueva historia':html(x.name)+' · T'+x.season+' · '+G.classes[x.level]
     return i===Partida.slot?row('Actual · '+i,info):button('slot-'+i,i+' · '+info)
   }).join('')
   modal('Tres carreras',body+'<p>Al cambiar de ranura se guarda la carrera actual y se vuelve a abrir el juego. Cada ranura tiene su propia copia de seguridad.</p><h3>Salón de la fama</h3>'+gallery().map(x=>row(html(x.name),x.wins+' victorias · '+x.gp+' MotoGP')).join('')+'<p>Al confirmar un final podrás iniciar una dinastía o volver a ese universo en otra ranura de este dispositivo.</p>','Historias locales')
 }
 function strip(){
   return `<div class="gl-strip">${link('life','heart','Mi vida')}${link('world','flag','Mundial')}${link('garage','wrench','Box')}${link('museum','trophy','Museo')}${link('apps','phone','Aplicaciones')}</div>`
 }
 function apps(){
   modal('Aplicaciones',`<div class="gl-apps">${[['messages','message-circle','Mensajes'],['circle','phone','Llamadas'],['social','users','Redes'],['news','bell','Noticias'],['market','handshake','Contratos']].map(([a,i,l])=>btn('phone-'+a,icon(i,23)+l,'gl-link')).join('')}${[['museum','trophy','Galería'],['bank','briefcase-business','Banco'],['agenda','calendar-days','Agenda'],['garage','wrench','Representante'],['health','heart','Salud'],['data','activity','Telemetría'],['slots','history','Partidas']].map(([a,i,l])=>link(a,i,l)).join('')}</div>`+s.tour.news.slice(0,4).map(n=>row(html(n.text),day(n.n))).join(''),'Mi móvil · #'+s.number)
 }
 function options(){
   return `<h3>Retransmisión</h3>${group('mode',['Completa','Momentos clave','Rápida'],mode())}
    <div class="gl-tabs">${Object.entries({helmet:'Dentro del casco',cine:'Cinematográfico',quiet:'Ocultar efectos',read:'Lectura',vibrate:'Vibración'}).map(([k,v])=>`<button aria-pressed="${!!prefs[k]}" data-do="g-pref-${k}">${v}</button>`).join('')}</div>
    ${installable&&'serviceWorker' in navigator?button('install','Preparar juego sin conexión')+'<p id="offline20" role="status"></p>':''}`
 }
 function story(){
   const a=e.scene(s)
   return '<p>'+a.context+'</p>'+(a.line?'<div class="exchange"><div class="speech"><b>'+a.who+'</b>'+Dubbing.mark(a.who,a.line,G.age(s))+'</div></div>':'')
 }
 function response(){return e.scene(s).line?Dubbing.mark('Yo',s.message,G.age(s)):'<p>'+html(s.message)+'</p>'}
 function side(){
   const t=s.tour,a=e.scene(s)
   modal(a.title,story()+a.options.map((o,i)=>button('answer-'+i,o)).join(''),'La víspera · '+day(e.now(s)),a.art)
 }
 function life(){
   const t=s.tour,b=t.mind,own=t.own
   const j=own.includes(5)?5:own.includes(3)?3:G.age(s)<16?0:1
   const message=t.wounds.some(w=>w.track===G.track(s)[0])&&b[1]>24?'Vuelves al circuito del accidente. Esta vez has decidido recorrerlo a pie antes de salir.':b[1]>45?'Te tiemblan las manos al cerrar los guantes.':b[6]>65?'Llevas tres noches despertándote antes de la alarma.':b[5]>75?'Hoy has desayunado sin mirar el móvil.':'Hay días en los que cuesta salir del box.'
   const leg=t.legacy
   modal('Mi vida',card(j,e.homes[j],G.age(s)+' años · '+day(e.now(s)))+
     (leg?'<p>'+html(leg.name)+' ganó '+leg.gp+' mundiales de MotoGP. '+(leg.mode===2?'En la escuela te preguntan por '+(leg.child?'tu familia':'tu mentor')+'. El dorsal '+leg.number+' pesa cada domingo.':'Sus motos siguen en la fábrica.')+'</p>':'')+
     '<p>'+message+'</p>'+group('view',['Salud','Patrimonio','Agenda','Recuerdos'],-1)+
     `<div class="gl-stats">${e.mind.map((l,i)=>`<div><small>${l}</small><b>${b[i]}</b><meter min="0" max="100" value="${b[i]}"></meter></div>`).join('')}</div>`+
     (t.family.length?'<p>'+html(t.family.at(-1)[1])+'</p>':'')+button('slots','Mis partidas y dinastías'),e.modes[t.mode])
 }
 function health(){
   const t=s.tour
   modal('Centro médico',bar('Mi vida')+card(G.age(s)>=18&&t.wounds.length?9:10,e.grounded(s)?'Baja médica':s.health<65?'En revisión':'Apto para competir','Salud '+s.health+' · Energía '+s.energy)+
     (e.grounded(s)?'<p>La autorización queda pendiente durante '+(t.until-e.now(s)+1)+' pruebas. Tu sustituto ya prepara la moto. La fisioterapia ayuda a recuperarte sin acortar la baja obligatoria.</p>':'')+
     t.wounds.slice().reverse().map(w=>row(day(w.n)+' · '+html(w.track),e.injuries[w.type]+(w.operation?' · Cirugía':' · Seguimiento')+(w.scar?' · Secuela':w.same?' · Recaída':'')+' · '+w.off+' bajas')).join('')+
     (G.openMarket(s)?button('physio','Ver fisioterapia y preparación'):'')+button('life','Volver a mi vida'),'Historial clínico ficticio')
 }
 function bank(){
   const t=s.tour
   modal('Patrimonio',bar('Mi vida')+row('Disponible',money(s.cash))+`<div class="gl-album">${e.homes.map((name,i)=>{
     const owned=t.own.includes(i),adult=G.age(s)>=(i===7?23:i===2?14:18),locked=owned||!adult||s.cash<e.prices[i]||!G.openMarket(s)||s.beat||s.world.now||i===7&&(!s.partner||s.love<65)
     return `<button data-do="g-buy-${i}" ${locked?'disabled':''}>${atlas([0,1,2,3,4,5,6,7,10,11][i])}<b>${name}</b><small>${owned?'En tu vida':i===7?'23 años · Pareja y vínculo 65':money(e.prices[i])}</small></button>`
   }).join('')}</div>`+'<p>Gestiona tus proyectos antes de cerrar la clasificación, al terminar las conversaciones. La furgoneta se puede adquirir a partir de los 14 años. Los demás proyectos se abren al cumplir 18.</p>'+s.payments.slice(-8).reverse().map(x=>row(html(x.label),signed(x.amount))).join(''),'Banco · '+day(e.now(s)))
 }
 const extraDay=()=>e.active(s)&&s.tour.day&&!s.tour.day.done&&(s.tour.day.arc!=null||s.tour.day.rare!=null)&&s.phase==='practice'&&!s.beat&&!s.scene?.recovery
 function agenda(){
    modal('Agenda',bar('Mi vida')+(extraDay()?button('side',e.scene(s).title,'primary full'):'')+dates().map((d,i)=>row(d,G.track({...s,round:i})[0]+(i===s.round?' · Hoy':''))).join('')+
     s.tour.family.slice().reverse().map(([age,text])=>row(age+' años',html(text))).join(''),'Temporada '+s.season)
 }
 function world(){
   const t=s.tour
   const champions=t.medals.slice(-6).map(([y,l,id,pts,name])=>row('T'+y+' · '+G.classes[l],html(name||t.pool[id].name)+' · '+pts+' pts')).join('')
   modal('El mundo del motor',bar('Mi vida')+button('grid','Tu generación · 24 rivales')+'<p>Además de tu parrilla, sigue las seis copas paralelas. Sus pilotos negocian con las mismas fábricas y pueden ocupar plazas del mercado.</p>'+champions+G.classes.map((c,i)=>`<details class="gl-details" ${i===s.level?'open':''}><summary>${c}</summary>${t.pool.filter(p=>p.level===i).sort((a,b)=>Number(!!a.retired)-Number(!!b.retired)||b.pts-a.pts).map(p=>row(html(p.name)+'<small>'+html(p.nation)+(t.invited?.includes(p.id)?' · Invitación a tu parrilla':'')+' · '+p.years+' años · '+G.teams[p.team][0]+' · '+Lives.specialties[p.style]+' · Contrato hasta T'+p.until+' · '+['Reservado','Analítico','Ambicioso','Impulsivo'][p.temper]+' · Afinidad con '+html(t.pool[p.friend]?.name||'el equipo')+'</small>',p.retired?'Retirada T'+p.retired:p.hurt?'Baja médica':p.pts+' pts · '+p.wins+' victorias')).join('')}</details>`).join('')+t.news.map(x=>row(html(x.text),day(x.n))).join(''),'120 pilotos · Temporada '+s.season)
 }
 function contract(){
   const t=s.tour
   return !t?'':(t.bound>s.season?'<p>Tienes contrato. Cambiar de equipo cuesta '+money(t.fee)+' como máximo.</p>':'')+
    (s.season+2<=e.seasons(s)?group('term',['Una temporada','Dos temporadas'],Number(!!t.two)):'')+
    (t.pre!=null?'<p>Preacuerdo con '+G.teams[t.pre][0]+'. Si firmas, empezarás con más confianza.</p>':'')+
    (t.out?'<p>Tu equipo te ha comunicado que prescinde de ti. Puedes buscar otro contrato, bajar una categoría o pasar media temporada probando para Horizonte antes de volver a la parrilla.</p>'+group('fallback',['Mercado','Categoría inferior','Piloto de pruebas'],['','lower','test'].indexOf(t.fallback||'')):'')
 }
 function garage(){
   const t=s.tour,available=G.openMarket(s)&&!s.beat&&!s.world.now
   modal('Desarrollo y mercado',bar('Mi vida')+card(11,G.teams[s.team][0],t.tech+' pruebas privadas')+'<p>Berto te enseña la última vuelta. ¿En qué parte de la moto te falta confianza?</p><p>Una tanda técnica cuesta 4 de energía y mejora el ritmo de esta prueba. Al optimizar un componente se sacrifica un punto en otro.</p>'+
    e.parts.map((p,j)=>row(p,t.bikes[s.team][j]+(s.phase==='practice'&&available&&t.day?.tune==null&&!e.grounded(s)&&e.active(s)&&s.energy>=4&&s.health>=65?button('tune-'+j,'Probar','link'):''))).join('')+
    '<h3>Próxima temporada</h3>'+G.teams.map(([name],i)=>row(name+'<small>Desarrollo medio · '+Math.round(t.bikes[i].reduce((a,b)=>a+b)/8)+'</small>',t.pre===i?'Preacuerdo':available&&s.round>=e.rounds(s)-2&&t.pre==null&&!G.teamLock(s,i)&&s.season<e.seasons(s)?button('pre-'+i,'Reservar plaza','link'):G.teamLock(s,i)||'En observación')).join('')+
    '<p>Puedes reservar una plaza elegible en las dos últimas rondas. Un representante mejora tus contraofertas.</p>'+btn('phone-market','Negociaciones','primary full')+button('back','Volver al fin de semana'),'Fábrica · '+day(e.now(s)))
 }
 function data(){
   const w=s.week?.log?.length?s.week:s.history.findLast(r=>r.week?.log[0]?.splits)?.week
   let htmlData=''
   if(w)for(const l of w.log)for(let i=0;i<(l.splits?.length||0);i+=3){
     const x=l.splits.slice(i,i+3)
     htmlData+=row('V'+(l.lap+i/3),x.map(ms=>Timing.seconds(ms)).join(' / ')+'<small>'+(x.length===3?chrono(x.reduce((a,b)=>a+b)):'Incompleta')+'</small>')
   }
   modal('Telemetría',bar('Mi vida')+'<p>Última salida registrada · Sectores 1, 2 y 3</p>'+ (htmlData||'Completa un tramo de carrera para registrar tiempos.')+button('back','Continuar'),'Cronometraje local')
 }
 const films=[
 ['Dos manos y una llave',[80,81,8],'Antes de tocar el suelo con los pies.|Papá suelta el manillar.|Ahora depende de mí.','engine'],
 ['El primer viaje',[1,82,83],'En la guantera hay un sobre con monedas.|El mapa termina en la frontera.|No había visto tantas motos juntas.','road'],
 ['Lejos de casa',[83,35,93],'La primera copa lejos de casa.|En el camión no cabe la maleta.|La llevo encima durante todo el viaje.','crowd'],
 ['El golpe',[42,88,24],'Una vibración en la muñeca.|De pronto el cielo.|El olor del hospital se queda en la ropa.','pulse'],
 ['Regresar',[89,90,40],'Han pasado muchas noches.|Toco el asfalto con la punta del guante.|La primera curva vuelve a ser una curva.','pulse'],
 ['Clase reina',[91,51,39],'La tinta aún está fresca.|Mis iniciales en el carenado.|La parrilla de MotoGP.','engine'],
 ['Dos versiones',[92,46,83],'La luz lleva horas encendida.|Dos versiones de la misma vuelta.|Es la última vez que cierro esta puerta.','rain'],
 ['El pasajero',[85,87,81],'En casa hay otra hora de levantarse.|Esta mano todavía cabe en mi guante.|Ahora entiendo a papá.','quiet'],
 ['El mundial',[39,93,84],'Una eternidad desde el último sector.|Campeón del mundo.|En la copa se refleja todo el taller.','crowd'],
 ['El último relevo',[92,9,95],'Alguien ha recogido sus herramientas.|Queda la marca de su llave.|En el taller siempre habrá sitio.','road'],
 ['La recta vacía',[76,94,95],'Una última mirada al muro.|No enciendo el motor.|Me esperan en casa.','quiet'],
 ['El salón de la fama',[86,84,94],'Cada moto conserva sus cicatrices.|Cada copa lleva muchos nombres.|Mañana abrirán las puertas.','crowd']]
 function unlock(){
   const t=s.tour,h=s.history,l=G.legacy(s)
   return [true,h.length>1,h.some(r=>r.level>=3&&r.pos===1),h.some(r=>r.crash),h.some((r,i)=>r.pos&&h.slice(0,i).some(x=>x.crash)),s.level===5,s.deals.some((d,i)=>d.team!==(s.deals[i-1]?.team??0)),t.born,l.gp,t.chief,s.phase==='end',s.ending]
 }
 function showFilm(i){
   if(!unlock()[i])return
   const [label,pics,caption,amb]=films[i]
   Reel.show(pics.map((n,j)=>[label,n===89&&G.age(s)<18?24:n,caption.split('|')[j],amb]))
 }
 const secrets=['Dos casas','La hora azul','El saludo de Nico','Los domingos de pesca','Llaves nuevas','El mecánico paciente','El hijo pródigo','La llamada perdida','A puerta cerrada','La segunda firma','Café sin azúcar','Dos generaciones','Primera fila','La escuela abierta','Adiós al miedo','La vuelta imposible','El aprendiz','Huellas de goma','Los dos cascos','Relevo','Volver del hospital','Con un punto','La remontada','Primera página','La maleta']
 function hidden(){
   const t=s.tour,h=s.history,l=G.legacy(s)
   return [t.own.includes(5),t.mind[6]>75,s.world.drivers[2].relation>=70,t.arcs.some(x=>x[0]===6),t.own.includes(3),t.tech>=5,s.family>=98,s.calls&&Object.values(s.calls).includes(2),t.rare.includes(16),s.deals.length>1,t.mind[3]>=95,t.legacy,h.some(x=>x.week?.start<=3),t.own.includes(8),t.wounds.length&&t.mind[1]<10,h.some(x=>x.week?.start>=8&&x.pos===1),t.arcs.some(a=>a[0]===13),t.own.includes(6),t.born,t.chief,h.some((x,i)=>x.pos&&h[i-1]?.skip),h.some(x=>x.winMargin===1),h.some(x=>x.pos&&x.week?.start-x.pos>=5),t.press.length,l.titles.length]
 }
 function museum(){
   const t=s.tour,u=unlock(),found=hidden()
   modal('Museo personal',bar('Mi vida')+card(4,'#'+s.number+' · '+html(s.name),G.legacy(s).verdict)+
    '<h3>Sala de proyección</h3><div class="gl-album">'+films.map(([title,pics],i)=>u[i]?button('film-'+i,atlas(pics.find(x=>x>=80)-80)+'<b>▶ '+title+'</b>',''):'').join('')+
    '</div><details class="gl-details"><summary>Objetos secretos · '+found.filter(Boolean).length+' de 25</summary><div class="gl-album">'+secrets.map((name,i)=>found[i]?button('relic-'+i,atlas(i%16)+'<b>'+name+'</b>',''):'<span>Por descubrir</span>').join('')+'</div></details>'+
    '<h3>Archivo de pista</h3>'+t.book.slice().reverse().map(x=>{const r=s.history[x.n-1];return r?button('record-'+x.n,day(x.n)+' · '+r.track+' · '+position(r)):''}).join('')+
    '<h3>Conversaciones</h3>'+t.arcs.slice().reverse().map(([i,a,n])=>row(day(n)+' · '+m.arcs[i][1],m.arcs[i][0])).join('')+button('slots','Salón de la fama'),'Legado · Galería')
 }
 function record(n){
   const r=s.history[n-1]
   if(!r)return
   const pic=r.crash?8:r.pos===1?13:r.skip?10:4
   modal(r.track,bar('Museo','museum')+card(pic,position(r),day(n))+
    row(G.classes[r.level],G.teams[r.team][0])+row('Dorsal '+s.number,r.points+' puntos')+
    '<p>'+html(r.decision)+' · '+html(r.strategy)+'</p>'+
    (r.week?.log||[]).map(l=>row('Vuelta '+l.lap+' · '+html(l.name),l.pos?'P'+l.pos:'Caída')).join('')+
    (r.duels||[]).map(([v,k,p,id])=>`<div class="gl-replay"><i></i><b></b>V${v} · Sector ${k} · Adelantamiento por P${p}</div>`).join('')+
    (r.week?.log?.at(-1)?.frames?Live.report(r):''),'La historia de este casco')
 }
 function tools(){
   if(!e.active(s))return ''
   const w=s.week,t=s.tour
   if(s.phase==='practice'&&e.reserve(s))return ''
   if(s.phase==='practice')return (extraDay()?button('side','Antes de entrar · '+e.scene(s).title):'')+
     (e.grounded(s)||s.health<65?button('health','Consultar diagnóstico'):button('garage',t.day?.tune==null?'Prueba privada y reglajes':'Prueba completada · '+e.parts[t.day.tune]))+
     (t.day?.orders&&t.day.order==null?'<p>La dirección quiere que compartas la evolución con tu compañero. Parte del box prefiere reservarla.</p>'+group('order',['Compartir','Reservar','Filtrar a la prensa'],-1):'')
   if(s.phase==='qualifying')return '<p>Q1 · Los ocho mejores disputan la Q2 con la misma estrategia.</p>'+(s.level===5?'<strong>Sprint · 12 vueltas</strong>'+group('sprint',['Conservar','Ritmo','Atacar'],t.day.sprint??1):'')
   if(!w?.forecast)return ''
   const f=w.forecast
   const swap=s.phase==='chase'&&s.level===5&&f.change
   return `<div class="gl-weather">${w.pit?'Salida desde boxes · ':''}Q1 P${w.q1} · ${w.q1<=8?'Q2 P'+w.start:'Fuera de Q2'} ${w.sprint?'· Sprint P'+(w.sprint.indexOf(0)+1)+' (+'+(Sectores.sprint[w.sprint.indexOf(0)]||0)+')':''}
   <p>${f.heat} °C en pista · Viento ${f.wind} km/h · ${f.change?(f.wet?'Se abre una línea seca':'Se aproxima la lluvia'):'Tiempo estable'} · ${Sectores.tyres[w.tyre]}</p>
   ${swap?'<p>Bandera blanca. Cambiar de moto cuesta 14,5 s y estrena neumáticos.</p>':''}
   ${s.phase==='race'||swap?group('tyre',Sectores.tyres,w.tyre):''}
   ${group('pace',['Directo','Momentos clave','Rápida'],mode())}</div>`
 }
 function after(r){
   if(!e.active(s))return ''
   const short=r.injury!=null?3:r.pos&&s.history.at(-2)?.skip?4:r.rank===1&&s.round===e.rounds(s)-1&&s.level===5?8:r.pos===1&&s.level>=3?2:s.history.length===2?1:null
   return (short!=null&&unlock()[short]?button('film-'+short,'▶ '+films[short][0]):'')+(r.injury!=null?button('health',e.injuries[r.injury]+' · Parte médico'):r.skip?(r.reserve?'Día de desarrollo en pista privada.':''):row('Sábado',r.week?.sprint?'Sprint +'+r.sprint+' puntos':'Q1 · P'+r.week?.q1)+
     (r.pos<=3?card(13,'P'+r.pos+' · Podio',r.winMargin?'Campeonato · '+r.winMargin+' puntos de margen':category()):'')+
     button('data','Comparar sectores')+
     (r.press==null?'<p>Rueda de prensa · ¿Qué te ha marcado hoy?</p>'+group('press',['El equipo','Mi pilotaje','Los problemas'],-1):'<p>'+html(r.press)+'</p>'))
 }
 function handle(a){
   const [,cmd,arg]=a.split('-'),i=+arg,t=s.tour
   if($('mobile')?.open)$('mobile').close()
   const pages={life,apps,slots,health,bank,agenda,world,garage,museum,data,side,physio:budget,grid:()=>Paths.handle('path-grid'),back:play}
   if(Object.hasOwn(pages,cmd))return pages[cmd]()
   const update=(fn=play)=>{save();render();fn()}
   switch(cmd){
     case 'view':return [health,bank,agenda,museum][i]()
     case 'slot':return Partida.switchTo(i)
     case 'install':return install()
     case 'pref':prefs[arg]=!prefs[arg];write('prefs',prefs);apply();return showOptions()
     case 'pace':case 'mode':prefs.race=i;write('prefs',prefs);return cmd==='mode'?showOptions():play()
     case 'record':return record(i)
     case 'film':return showFilm(i)
     case 'relic':return modal(secrets[i],card(i%16,secrets[i],'Recuerdo secreto · '+(i+1))+'<p>'+['Dos llaves en un bolsillo. En las dos puertas pone tu apellido.','No te acuerdas del último día en que apagaste el despertador.','La primera vez os mirasteis de lejos. Hoy Nico cruza el box para abrazarte.','Dos termos y una mañana sin cronómetro.','Una caja de herramientas es el primer mueble de tu casa.','Berto ha escrito tus iniciales junto al último reglaje.','Mamá ya no pregunta si te quedas a cenar. Pone tu plato.','El sobre del buzón todavía guarda una voz.','La foto sin espectadores es la única que pediste en papel.','En el segundo contrato ya supiste dónde mirar.','Hoy no necesitaste café antes de salir.','El apellido que se oye en las gradas ya se escuchaba antes de tu debut.','Desde delante solo se ve el semáforo.','El primer alumno llegó media hora antes.','Te descubriste cantando dentro del casco.','Del fondo de la parrilla al escalón más alto.','Un chico con un mono demasiado grande esperaba a papá.','Todas las motos guardan un poco de goma en el guardabarros.','Los guantes pequeños vuelven a casa.','Cambian las voces al otro lado del muro.','Una pulsera del hospital sigue en la furgoneta.','Un solo punto separa dos vidas enteras.','Contabas los puestos con los dedos de la mano.','Apagaron el micrófono pero no dejaron de tomar notas.','Guardaste la copa donde antes iban los bocadillos.'][i]+'</p>'+button('museum','Volver al museo'),'Legado')
     case 'buy':return modal(e.homes[i],'<p>¿Confirmas este proyecto? '+(e.prices[i]?'Se descontarán '+money(e.prices[i])+' de tu saldo.':'Esta decisión cambiará tu historia familiar.')+'</p>'+button('pay-'+i,'Confirmar','primary full')+button('bank','Cancelar'),'Mi vida')
     case 'pay':e.buy(s,i);return update(bank)
     case 'answer':
       if(!extraDay())return
       e.answer(s,i)
       for(const [k,v] of Object.entries(e.deltas[i]))s[k]=k==='setup'?s[k]+v:e.clamp(s[k]+v)
       return update(()=>modal(e.scene(s).title,'<div class="exchange">'+(e.scene(s).line?Dubbing.mark('Yo',e.scene(s).options[i],G.age(s)):e.scene(s).options[i])+'</div>'+button('back','Continuar','primary full'),'La víspera',e.scene(s).art))
     case 'fallback':t.fallback=['','lower','test'][i];return update()
     case 'term':t.two=!!i;return update()
     case 'pre':t.pre=i;return update(garage)
     case 'order':
       if(t.day.order!=null)return
       t.day.order=i;s.rapport=e.clamp(s.rapport+[7,-4,-12][i]);s.setup+=[0,2,0][i];s.fans+=i===2?200:0
       t.office.push([e.now(s),i]);e.bulletin(s,['La fábrica reparte la nueva pieza.','El otro lado del box acusa al equipo de favoritismo.','La prensa publica la orden interna.'][i]);return update()
     case 'tune':e.tuning(s,i);return update(()=>modal('El informe de Berto','<p>«'+['Falta empuje al salir de la curva.','Me cuesta cerrar la trazada.','La maneta se hunde al final de recta.','El control corta demasiado pronto.','El aire me levanta el casco.','La moto rebota al inclinar.','No me fío de ese ruido.','La goma se viene abajo en cinco vueltas.'][i]+'»</p><p>Berto anota tu observación. El equipo trabaja en '+e.parts[i].toLowerCase()+' y sacrifica un punto en '+e.parts[(i+3)%8].toLowerCase()+'.</p>'+button('back','Volver al box','primary full'),'Prueba privada','pit'))
     case 'tyre':s.week.tyre=i;return update()
     case 'sprint':t.day.sprint=i;return update()
     case 'press':{
       const r=s.history.at(-1)
       if(r.press!=null)return
       r.press=['El equipo ha encontrado algo en la moto.','Hoy he llevado la moto a mi manera.','Necesitamos resolver los problemas del box.'][i]
       t.press.push([e.now(s),i]);s.rapport=e.clamp(s.rapport+[3,0,-4][i]);s.fans+=[30,70,120][i]
       e.bulletin(s,r.press);return update()
     }
   }
 }
 function visor(signal,run){
   const el=dialog.querySelector('.track-window')
   const panel=document.createElement('div')
   panel.className='visor20'
   panel.innerHTML='<canvas width="840" height="420" aria-label="Vista desde el casco"></canvas><div class="instrument"></div>'
   el.append(panel)
   const canvas=panel.firstChild,c=canvas.getContext('2d')
   const switcher=$('helmet20')
   function change(){
     el.classList.toggle('helmet',!!prefs.helmet)
     switcher.textContent=prefs.helmet?'Ver mapa':'Casco'
     Dubbing.stop()
   }
   change()
   switcher.onclick=()=>{prefs.helmet=!prefs.helmet;write('prefs',prefs);change()}
   let lastVoice=-20,lastPos,gear=1
   const {ctx,bus}=Atmosphere.output()
   const oscillators=[]
   if(ctx)for(const type of ['sawtooth','triangle','sine','triangle']){
     const o=ctx.createOscillator(),v=ctx.createGain(),f=ctx.createBiquadFilter()
     f.frequency.value=type==='sawtooth'?750:450
     o.type=type;v.gain.value=0;o.connect(f).connect(v).connect(bus);o.start()
     oscillators.push([o,v])
   }
   signal.addEventListener('abort',()=>{Dubbing.stop();for(const [o,v] of oscillators){o.stop();v.disconnect()}})
   function draw(x){
     const u=x.at*3,turn=Math.sin((u+G.trackId(s))*Math.PI*2)*.7+Math.sin(u*3.13)*.3
     const speed=Math.floor((119+37*s.level)*(1-.59*Math.abs(turn)))
     const rpm=4600+speed%43*176
     const shift=Math.min(6,1+Math.floor(speed/43))
     const ahead=x.order[x.pos-2],dist=ahead===undefined?9999:x.gaps[0]-x.gaps[ahead]
     const vol=prefs.helmet&&!x.done&&!x.paused&&!document.hidden&&!Atmosphere.silent()&&!$('film')
     for(const [j,[o,v]] of oscillators.entries()){
       o.frequency.setTargetAtTime([rpm/54,86+speed/3,54,164+Math.sin(u*3)*12][j],ctx.currentTime,.065)
       const pulse=Math.max(0,Math.sin(x.at*69))**10
       const gain=[shift!==gear?.012:.059,.022+.016*Math.sin(u*5),pulse*(dist<450?.11:.045),Math.max(0,1-dist/600)*.065][j]
       v.gain.setTargetAtTime(vol?gain:0,ctx.currentTime,.045)
     }
     if(lastPos&&x.pos&&x.pos!==lastPos&&prefs.vibrate)navigator.vibrate?.(27)
     lastPos=x.pos;gear=shift
     if(!prefs.helmet)return
     const wet=x.wet,scroll=x.reduced?0:x.at*900
     c.fillStyle=wet?'#485668':'#e7ab68';c.fillRect(0,0,840,420)
     c.save();c.translate(420,210);c.rotate(x.reduced?0:turn*.22);c.translate(-420,-210)
     const sky=c.createLinearGradient(0,0,0,144);sky.addColorStop(0,wet?'#202838':'#475a86');sky.addColorStop(1,wet?'#9ca8b1':'#ffdba2')
     c.fillStyle=sky;c.fillRect(-120,-170,1080,330)
     for(let i=-100;i<950;i+=4){c.fillStyle='#252f3d';c.fillRect(i,132+8*Math.sin(i/50+turn)-18*Math.cos(i/92),5,66)}
     // Bandas contiguas en perspectiva. La pintura solo toca los arcenes.
     const edge=(z,k)=>[420+turn*201*(1-z/320)**2+k*(19+2.32*z),160+z]
     const mark=(a,b,k,l,color)=>{
       c.fillStyle=color;c.beginPath();c.moveTo(...edge(a,k));c.lineTo(...edge(b,k))
       c.lineTo(...edge(b,l));c.lineTo(...edge(a,l));c.closePath();c.fill()
     }
     c.fillStyle=wet?'#364843':'#868746';c.fillRect(-180,160,1220,470)
     for(let j=0;j<390;j+=4){
       mark(j,j+5,-1,1,wet?'#505b68':'#3e424b')
       const stripe=((3000/(j+10)+scroll/8)%14)<7
       for(const side of [-1,1]){
         mark(j,j+5,side*.996,side*1.089,stripe?'#e46542':'#ece6d8')
         mark(j,j+5,side*.98,side*.996,'#f5eddc')
         mark(j,j+5,side*.61,side*.7,'#0c172316')
         if(wet)mark(j,j+5,side*.17,side*.38,'#c0cfdb15')
       }
     }
     for(const side of [-1,1])for(let i=0;i<16;i++){
       const z=3500/(9+(i*9+144-scroll/14%144)%144)
       const [p,y]=edge(z,side*1.34)
       c.fillStyle='#192837';c.fillRect(p,y-z*.35,side*z*.53,z*.35)
       c.fillStyle='#c8c9bd';c.fillRect(p,y-z*.33,side*z*.53,z*.09)
     }
     if(dist<2200&&x.pos){
       const z=1/(1+dist/405),p=edge(13+132*z,0)[0]+Math.sin(u)*65
       c.translate(p,173+132*z);c.scale(z,z);c.rotate(-turn*.49)
       const oval=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
       oval(0,0,65,10,'#0b111880')
       for(const k of [-1,1]){
         oval(30*k,-54,18,29,'#142234');oval(39*k,-47,11,16,'#e25329')
         oval(26*k,-23,10,9,'#0c151c');oval(26*k,-23,7,7,'#9295a4');oval(26*k,-23,4,4,'#101722')
       }
       oval(0,-24,14,30,'#0c1015');oval(0,-24,9,29,'#202732')
       oval(0,-73,37,29,'#e65d23');oval(0,-75,18,26,'#182633')
       oval(0,-58,30,11,'#ebebeb');oval(0,-52,24,7,'#151921')
       oval(0,-107,19,20,'#131d30');oval(1,-112,17,14,'#dc602c');oval(1,-117,11,7,'#f6cfaa')
       c.fillStyle='#ff3030';c.fillRect(-15,-53,30,5)
     }
     c.restore()
     c.fillStyle='#121722';c.beginPath();c.moveTo(0,320);c.lineTo(211,386);c.lineTo(291,349);c.lineTo(544,349);c.lineTo(629,386);c.lineTo(840,320);c.lineTo(840,420);c.lineTo(0,420);c.fill()
     for(const x of [234,606]){c.beginPath();c.fillStyle='#a5afbe';c.arc(x,389,24,0,Math.PI*2);c.fill();c.fillStyle='#3b4152';c.beginPath();c.arc(x,389,16,0,Math.PI*2);c.fill()}
     if(wet)for(let i=0;i<82;i++){c.fillStyle='#def1fa70';c.beginPath();c.ellipse((i*73)%840,(i*133+scroll*.14)%420,1+i%3,3+i%5,.3,0,Math.PI*2);c.fill()}
     const shade=c.createRadialGradient(420,193,172,420,189,451);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#06070cff')
     c.fillStyle=shade;c.fillRect(0,0,840,420)
     panel.lastChild.textContent=x.done?'FIN DEL TRAMO':'P'+x.pos+'   /   '+speed+' km/h   ·   '+gear+'ª   ·   '+(wet?'LLUVIA':'SECO')
   }
   function talk(v){
     if(prefs.helmet||s.live?.paused||v.at-lastVoice<.65&&!['Meta','Caída'].includes(v.kind))return
     let i=v.kind==='Caída'?12:v.kind==='Meta'?run.entry.pos===1?14:10:v.kind==='Adelantas'?2:v.kind==='Te superan'?4:v.kind==='Nuevo líder'?6:v.kind==='Dirección de carrera'?v.text.includes('roja')?16:v.text.includes('amarilla')?17:null:v.at===0?0:v.lap===run.total?8:null
     if(i==null)return
     lastVoice=v.at
     const root=$('tv20')
     root.innerHTML=m.radio.slice(i,i+([8,10,16,17].includes(i)?1:2)).map(([who,line])=>Dubbing.mark(who,line,30)).join('')
     Dubbing.auto(root)
   }
   return {draw,talk}
 }
 async function install(){
   const status=$('offline20')
   if(!status)return
   status.textContent='Preparando los archivos de esta instalación…'
   try{
     await navigator.serviceWorker.register('./sw.js')
     const reg=await navigator.serviceWorker.ready
     const pipe=new MessageChannel()
     pipe.port1.onmessage=x=>status.textContent=x.data
     reg.active.postMessage('precargar',[pipe.port2])
   }catch{status.textContent='El navegador no permite la instalación. Usa el paquete descargable.'}
 }
 return {mode,apply,day,dates,atlas,begin,listen,start,archive,strip,options,story,response,tools,contract,after,handle,visor}
})()
