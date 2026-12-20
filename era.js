// El calendario deportivo tiene su propio reloj. Las 52 escenas de la primera
// edición conservan su número de guion aunque cambie la distancia entre ellas.
const Era=(()=>{
 const M=typeof module==='undefined'?Motivos:require('./motivos.js')
 const seasons=s=>s.tour?.years||13, rounds=s=>s.tour?.rounds||4
 const age=(s,n)=>12+(n?Math.floor((n-1)/rounds(s)):s.season-1)*(rounds(s)===4?2:1)
 const now=s=>(s.season-1)*rounds(s)+s.round+1
 const total=s=>rounds(s)*seasons(s)
 const key=(s,c)=>{
   if(rounds(s)===4)return c
   let n=1+Math.round((c-1)*(total(s)-1)/51)
   if([1,6,18,27,35,46].includes(c)&&n%rounds(s)===0)n--
   return n
 }
 function core(s,n=now(s)){
   if(rounds(s)===4)return n
   const c=1+Math.round((n-1)*51/(total(s)-1))
   return key(s,c)===n?c:0
 }
 const clamp=x=>Math.min(100,Math.max(0,Math.round(x)))
 const rng=(s,k)=>{let x=(s.seed+Math.imul(k,2654435761)+Math.imul(now(s),34771))|0;x=Math.imul(x^x>>>16,0x45d9f3b);x=Math.imul(x^x>>>16,0x45d9f3b);return ((x^x>>>16)>>>0)/4294967296}
 const draw=(s,k,n)=>Math.floor(rng(s,k)*n)
 const mind=['Confianza','Miedo','Presión','Concentración','Motivación','Felicidad','Agotamiento','Obsesión']
 const parts=['Motor','Chasis','Frenos','Electrónica','Aerodinámica','Suspensión','Fiabilidad','Gestión de goma']
 const homes=['Dormitorio','Taller familiar','Furgoneta','Primer piso','Sala de trofeos','Casa con jardín','Colección','Familia','Escuela','Representante']
 const prices=[0,0,1800,6800,2500,48000,18000,0,12000,2200]
 const injuries=['Contusión','Fractura de clavícula','Lesión de muñeca','Lesión de rodilla','Lesión de hombro','Conmoción cerebral']
 const names=['Amir','Elsa','Daniel','Alex','Kai','Amalia','Gus','Bruno','Eli','Rafa','Nina','Teo','Sam','Alma','Martín','Olivia','Joel','Irene','Dani','Andrea']
 const last=['Marín','Vitali','Paz','Müller','Kim','Reis','Parker','Soto','Vicent','Serra','Neri','Green','Blanco','Silva','Navarro','Bosch','Vidal','Molina','Torres','Brown']
 const flags=['España','Italia','México','Alemania','Corea','Portugal','Australia','Argentina']
 const modes=['Historia rápida','Carrera profesional','Simulación completa']
 function init(s,mode=0,count=4,legacy=null,old=false){
   if(s.tour)return
   const t=s.tour={mode,years:[13,20,25][mode],rounds:count,legacy,from:old?now(s)+1:1,
    mind:[62,10,26,70,80,74,14,30],own:[0,1],wounds:[],arcs:[],rare:[],book:[],news:[],press:[],office:[],medals:[],family:[],tech:0,
    bikes:Array.from({length:5},(_,i)=>parts.map((_,j)=>46+draw(s,300+i*11+j,12))),
    pool:Array.from({length:96},(_,i)=>({id:i,name:names[i%20]+' '+last[(Math.floor(i/20)*3+i)%20],nation:flags[i%8],
    years:12+Math.floor(i/16)*3+draw(s,i,4),level:Math.floor(i/16),talent:40+draw(s,i+111,48),form:33+draw(s,i+215,41),
    style:i%6,temper:draw(s,i+378,4),team:i%5,until:1+draw(s,i+421,3),wins:0,titles:0,pts:0,hurt:0,friend:(i+1)%96,retire:31+draw(s,i+240,12)}))}
   if(legacy?.mode===2){s.fans+=300;t.mind[2]+=25}
   if(legacy?.factories)t.bikes=legacy.factories.map(row=>row.slice())
   if(legacy?.heirs)for(const [i,name,talent] of legacy.heirs){
     if(t.pool[i]){t.pool[i].name=name;t.pool[i].talent=talent;t.pool[i].dynasty=true}
   }
   if(legacy){
     const kin=legacy.child?'tu familia':'tu mentor'
     bulletin(s,legacy.mode===2?'«¿Qué se siente al correr a la sombra de '+legacy.name+'?» La pregunta sobre '+kin+' llega antes del debut.':legacy.name+' vuelve al paddock como leyenda retirada. Las fábricas conservan su última evolución.')
   }
   if(!old)plan(s)
 }
 const active=s=>!!s.tour&&now(s)>=s.tour.from
 const limit=(s,i,d)=>{s.tour.mind[i]=clamp(s.tour.mind[i]+d)}
 const shift=(s,v)=>v.forEach((d,i)=>limit(s,i,d))
 function bulletin(s,text){
   const t=s.tour
   t.news.unshift({n:now(s),text});t.news.length=Math.min(60,t.news.length)
 }
 function buy(s,i){
   const t=s.tour
   if(!homes[i]||t.own.includes(i)||s.cash<prices[i]||age(s)<(i===7?23:i===2?14:18)||i===7&&(!s.partner||s.love<65))return
   s.cash-=prices[i];s.payments.push({season:s.season,round:s.round,label:homes[i],amount:-prices[i]})
   t.own.push(i);limit(s,5,10);s.family=clamp(s.family+5)
   if(i===7)t.born=age(s)
   bulletin(s,['','','El taller te entrega las llaves de la furgoneta.','Primeras cajas en tu piso.','Abres la vitrina al público.','Primera noche en tu nueva casa.','Las motos vuelven del museo.','Un nuevo miembro llega a casa.','Abre la escuela. Hay lista de espera.','Tu representante empieza a negociar.'][i])
 }
 const special=['La huelga del transporte','Un casco en la subasta','El antiguo maestro','Un dorsal equivocado','Cierre del karting','El apagón del hotel','Un mecánico indispuesto','La visita sorpresa','El viaje en barco','Un día sin cámaras','El carné perdido','Dos pilotos sin furgoneta','La inundación del taller','Un alumno sin guantes','La grada vacía','Una fotografía robada','Pruebas a puerta cerrada','Una pancarta en braille','El camión retenido','La lluvia de ceniza','Cambio de director','Una fuga en el depósito','La llamada de otra fábrica','La protesta de los privados','Un pase falsificado','Una pieza prohibida','El relevo en el box','Los sueldos pendientes','Un contrato filtrado','El vecino del hospital']
 const rareText=['La moto se ha quedado en otra provincia.','El club necesita fondos para viajar.','El hombre que enseñó a papá viene a verte.','Otro piloto ocupa tu casilla.','El circuito donde aprendiste echa el cierre.','Mañana madrugas y se ha parado el ascensor.','Faltan manos para montar la carpa.','Tu familia espera sin acreditación.','El equipo tiene que cruzar de noche.','La organización ha suspendido la prensa.','El pase de tu acompañante no aparece.','Dos rivales se han quedado sin transporte.','El agua está entrando por debajo de la puerta.','Falta equipación para un debutante.','Se corre sin público por obras.','Una revista ha publicado el interior de tu casa.','Quieren grabar tus tandas desde fuera.','La afición prepara una bienvenida accesible.','Aduanas pide una factura que está en casa.','La organización retrasa los libres para limpiar.','El nuevo jefe no quiere compartir telemetría.','Un rival ha avisado del charco bajo tu moto.','Piden que pruebes de incógnito.','Los equipos pequeños se reúnen sin los oficiales.','Hay alguien en el box con tu nombre.','Un mecánico sospecha del nuevo carenado.','Tu ingeniero acaba de aceptar otra oferta.','El equipo lleva un mes sin cobrar.','Alguien ha publicado las cifras de tu sueldo.','Un aficionado te espera a la salida de la consulta.']
 const activities=['Cumpleaños','Vacaciones','Prueba privada','Viaje de madrugada','Reunión familiar','Presentación del equipo','Gala de premios','Navidad','Cena de patrocinadores','Entrenamiento']
 function plan(s){
   const t=s.tour,n=now(s)
   if(!t||n<t.from||t.day?.n===n)return
   t.day={n,orders:age(s)>=16&&rng(s,233)<.33}
   if(!s.round&&s.season>1){
     const y=age(s),milestone=y<16?'Mamá ha cambiado un turno para acompañarte.':y<21?'Inés empieza prácticas en la radio.':y<25?'Papá contrata a su primer ayudante.':y<30?'Tus amigos han empezado a traer niños al circuito.':y<34?'Papá cierra el taller por las tardes.':'En casa hablan de jubilarse.'
     const news=t.born&&y>t.born?'En casa, con '+(y-t.born)+' años, ya preguntan cuándo vuelves.':s.partner?'Tu pareja se plantea cambiar de ciudad por trabajo.':milestone
     t.family.push([y,news]);bulletin(s,news)
   }
   if(s.health<65||n===1||s.world?.now||core(s)&&rounds(s)>4)return
   if(rounds(s)===4&&core(s)&&[2,17,36,4,20,39,6,23,42,8,26,45,11,29,48,14,32,51].includes(n))return
   const rare=s.season>=2&&rng(s,730)<.16
   if(rare){
     const i=special.findIndex((_,j)=>!t.rare.includes(j)&&(j<20||age(s)>=18)&&rng(s,731+j)<.18)
     if(i!==-1){t.day.rare=i;return}
   }
   const eligible=M.arcs.map((_,i)=>i).filter(i=>{
     const done=t.arcs.filter(x=>x[0]===i)
     return done.length<5&&(!done.length||n-done.at(-1)[2]>=2)&&
      (i!==7||age(s)<18)&&(i!==29||t.wounds.length)&&
      (i<10||age(s)>=(i<20?14:i<30?18:i<35?22:27))&&
      (i<15||!((i*7)%8===0)||s.family<72||t.mind[3]>69)
   })
   const score=i=>rng(s,813+i)+.24*t.arcs.filter(x=>x[0]===i).length+(i===29&&t.wounds.length?3:0)+
      (i===8&&t.mind[1]>40||i===14&&s.family<50||i===22&&s.rapport<55?1:0)
   if(eligible.length&&(n%5!==0||rounds(s)===4)){
     const i=eligible.sort((a,b)=>score(b)-score(a))[0]
     t.day.arc=i;t.day.step=t.arcs.filter(x=>x[0]===i).length
   }
 }
 function scene(s){
   const t=s.tour,d=t.day||{}
   if(d.arc!=null){
     const [who,title,...text]=M.arcs[d.arc],stage=d.step,last=t.arcs.filter(a=>a[0]===d.arc).at(-1)
     const context=last?['La última vez dejaste lo demás para escuchar. Hoy te buscan antes de que suene el teléfono.','Aquella vez elegiste marcharte. Ahora cuesta un poco más empezar a hablar.','Aún está pendiente la solución que buscasteis juntos.'][last[1]]:''
     return {title,who,line:text[stage],context,options:[M.lines[d.arc][stage],...M.answers[stage].slice(1)],art:['Papá','Mamá','Inés'].includes(who)?'family':who==='Nico Weber'?'nico':'pit'}
   }
   if(d.rare!=null)return {title:special[d.rare],context:rareText[d.rare],options:['Pedir ayuda al equipo','Ocuparme personalmente','Dejarlo en manos de la organización'],art:'travel'}
   const k=!s.round?5:s.round===rounds(s)-1?7:(now(s)+s.season)%10
   return {title:activities[k],context:['La tarta se queda en casa si viajas hoy.','El lunes queda libre entre dos viajes.','Hay dos horas de pista disponibles.','Queda una plaza en la furgoneta.','Han puesto un plato más en la mesa.','El equipo prepara la foto del año.','El club te pide que entregues un trofeo.','En el taller hay paquetes junto al árbol.','El patrocinador ha reservado el comedor.','Cruz ha abierto el gimnasio antes del amanecer.'][k],options:['Reservar el día para casa','Prepararme con el equipo','Descansar a solas'],art:'travel'}
 }
 const deltas=[{family:4,mood:3,energy:-3},{setup:2,rapport:3,energy:-6},{energy:9,mood:1}]
 const extra=s=>active(s)&&!core(s)&&s.health>=65
 function event(s){
   const a=scene(s)
   return [a.title,a.context+' '+(a.line||''),...a.options.map((o,i)=>[o,deltas[i]])]
 }
 function answer(s,i){
   const t=s.tour,d=t.day
   if(!d||d.done||i<0||i>2)return
   d.done=true;d.answer=i
   if(d.arc!=null){
     t.arcs.push([d.arc,i,d.n])
     const p=s.world?.people[M.arcs[d.arc][0]]
     if(p)p[0]=clamp(p[0]+[5,-4,2][i])
     if(d.step===4){
       const close=t.arcs.filter(a=>a[0]===d.arc&&a[1]===0).length>=3
       bulletin(s,M.arcs[d.arc][1]+(close?' · Se cierra con una invitación a casa.':' · Queda una conversación pendiente.'))
       s.family=clamp(s.family+(close?5:-2))
     }
   }
   if(d.rare!=null){t.rare.push(d.rare);bulletin(s,special[d.rare]+' · '+scene(s).options[i])}
   shift(s,[[2,-3,-5,2,2,5,-4,-1],[1,1,3,4,0,-1,3,4],[0,-1,-1,1,0,1,-6,-2]][i])
 }
 function endings(s){
   const t=s.tour
   if(!t)return []
   const check=[t.own.includes(8),t.tech>8,t.press.length>=3,t.wounds.length&&t.mind[1]<40,s.family>82,t.tech>=20,t.born,t.arcs.some(x=>x[0]===35),s.prestige>=65,t.mind[4]>70,t.own.includes(3),t.press.length>7,t.own.includes(6),t.mind[5]>75,t.legacy]
   const why=['Has abierto tu escuela.','Trabajaste en el desarrollo de la moto.','Has dado la cara en la sala de prensa.','Recuperaste la confianza tras una lesión.','Cuidaste de los tuyos.','Participaste en veinte pruebas técnicas.','Formaste una familia.','Volviste al taller de papá.','Las fábricas conocen tu historial.','Conservas las ganas de aprender.','Tienes un piso al que volver.','Has aprendido a hablar ante las cámaras.','Conservas las motos de competición.','Te vas de las carreras con una sonrisa.','Tu historia empezó con otra generación.']
   return M.ends.flatMap((title,i)=>check[i]?[{id:'vida'+i,title,action:title,why:why[i],scene:'Al salir de la última gala, papá te devuelve la llave del taller. '+why[i],who:'Papá',line:'¿Y ahora qué vas a hacer con todo ese tiempo?',response:M.last[i],close:['En la puerta hay una fila de bicicletas.','Alguien enciende la luz antes que tú.','Inés ya tiene la grabadora preparada.'][i%3],art:['school','pit','press','family'][i%4]}]:[])
 }
 function guests(s){
   if(!s.tour||!s.world)return
   const t=s.tour
   t.invited=t.pool.filter(p=>!p.retired&&p.level===s.level&&!p.hurt)
      .sort((a,b)=>b.talent+b.form-a.talent-a.form).slice(0,2).map(p=>p.id)
   for(const id of t.invited)bulletin(s,t.pool[id].name+' entra en la parrilla de esta temporada.')
 }
 function guest(s,j){
   const id=s.tour?.invited?.[j-9]
   return id==null?null:s.tour.pool[id]
 }
 function universe(s,r){
   const t=s.tour,closing=s.round===rounds(s)-1
   const groups=Array.from({length:6},()=>[])
   for(const p of t.pool){
     if(p.retired)continue
     const invited=t.invited?.indexOf(p.id)??-1
     if(invited>=0){
       const place=r.order.indexOf(10+invited)
       p.pts+=[25,20,16,13,11,10,9,8,7,6,5,4][place]||0
       if(!place)p.wins++
       p.form=clamp(p.form+(place<4?2:place>8?-1:0))
       continue
     }
     if(p.hurt>0)p.hurt--
     else if(rng(s,1051+p.id)<.013){p.hurt=draw(s,1131+p.id,3)+1;p.injuries=(p.injuries||0)+1}
     else{
       p.speed=p.form*.55+p.talent*.45+t.bikes[p.team][p.style]*.2+draw(s,1313+p.id,22)+p.temper
       groups[p.level].push(p)
     }
   }
   for(const [level,group] of groups.entries()){
     group.sort((a,b)=>b.speed-a.speed)
     for(const [i,p] of group.entries()){
       p.pts+=[25,20,16,13,11,10,9,8,7,6,5,4,3,2,1][i]||0
       if(i===0)p.wins++
     }
     if(closing){
       const list=t.pool.filter(x=>x.level===level&&!x.retired).sort((a,b)=>b.pts-a.pts)
       const win=list[0]
       if(!win)continue
       win.titles++;t.medals.push([s.season,level,win.id,win.pts,win.name])
       if(level===5)bulletin(s,win.name+' gana la copa internacional de prototipos. '+win.pts+' puntos.')
       if(level<5&&win.years>=13+level*2)win.up=true
     }
   }
   if(closing){
     t.occupants=t.bikes.map((_,i)=>t.pool.filter(p=>!p.retired&&p.team===i).sort((a,b)=>b.pts-a.pts)[0]?.id??0)
     t.closed=t.occupants.map((id,i)=>i!==0&&t.pool[id].until>s.season&&t.pre!==i&&rng(s,3211+i)<.42)
     t.out=s.rapport<23&&t.pre==null&&s.team!==0&&!(t.bound>s.season)
     if(t.out)bulletin(s,"Tu director descarta renovarte. Horizonte ofrece pruebas o una plaza en la categoría inferior.")
   }
   if(s.world){
     const leader=r.order.find(id=>id>0)-1
     const x=guest(s,leader)||s.world.drivers[s.world.grid[leader]]
     if(x&&r.order[0]){x.points=(x.points||0)+25;if(closing&&r.rank!==1)bulletin(s,x.name+' cierra la temporada con una victoria.')}
   }
 }
 function winter(s,id){
   const t=s.tour
   if(!t)return
   if(t.bound&&t.bound>=s.season&&id!==s.team){
     const fee=Math.min(s.cash,t.fee);s.cash-=fee;s.payments.push({season:s.season,round:0,label:'Rescisión',amount:-fee})
   }
   if(t.two||id!==s.team||!(t.bound>=s.season)){t.bound=s.season+(t.two?1:0);t.fee=200*(s.level+1)}
   if(id===t.pre)s.rapport=clamp(s.rapport+9)
   delete t.pre;delete t.closed;delete t.out;t.two=false
   t.testYear=t.fallback==="test"?s.season+1:0;delete t.fallback
   for(const p of t.pool){
     if(p.retired)continue
     p.best=Math.max(p.best||0,p.pts);p.pts=0;p.years+=rounds(s)===4?2:1
     if(p.up){p.level++;delete p.up}
     if(p.years>=p.retire&&t.pool.filter(x=>!x.retired&&x.level===p.level).length>4){p.retired=s.season;continue}
     if(p.until<s.season){p.team=draw(s,281+p.id,5);p.until=s.season+draw(s,271+p.id,3)}
     p.form=clamp(p.form+(p.years>30?-4:p.form<p.talent?4:0)+draw(s,401+p.id,9)-4)
   }
   // Las plazas que deja libres el mercado se cubren con promociones juveniles.
   for(let level=0;level<6;level++){
     const active=t.pool.filter(x=>x.level===level&&!x.retired)
     while(active.length<7){
       const seed=t.pool.find(x=>x.retired)||t.pool.find(x=>!x.retired&&x.level!==level&&t.pool.filter(y=>!y.retired&&y.level===x.level).length>9)
       if(!seed)break
       t.alumni??=[]
       t.alumni.push([seed.id,seed.name,seed.titles,seed.wins,s.season])
       const v=seed.id+97*s.season
       Object.assign(seed,{name:names[(v+7)%20]+' '+last[(v*3+level)%20]+' '+s.season,years:12+level*3,level,form:35+level*6,talent:48+draw(s,2900+v,45),titles:0,wins:0,pts:0,hurt:0,injuries:0,best:0,until:s.season,retire:37})
       delete seed.retired;active.push(seed)
     }
   }
   t.bikes=t.bikes.map((b,k)=>b.map((v,j)=>clamp(v+draw(s,811+k*8+j,19)-9+(55-v)*.18)))
   shift(s,[1,-8,-10,5,4,5,-20,-3])
 }
 function lock(s,id){
   const t=s.tour
   if(!t||s.phase!=='contract'||id===0)return ''
   if(t.fallback)return 'Has reservado una alternativa en Horizonte.'
   if(id===s.team&&t.bound>s.season)return ''
   if(t.out&&id===s.team)return 'El equipo ha prescindido de ti.'
   if(t.closed?.[id])return t.pool[t.occupants[id]].name+' ha renovado. Plaza cubierta.'
   return ''
 }
 function result(s,r){
   if(!active(s))return
   const t=s.tour,good=r.pos&&r.pos<=3,head=t.mind
   if(r.crash){
     const type=draw(s,2234,6),same=t.wounds.some(x=>x.type===type)
     const off=[0,2,1,1,2,2][type]+Number(same)
     const w={n:now(s),type,track:r.track,off,same,operation:[1,4].includes(type),scar:same&&rng(s,2222)<.35}
     t.wounds.push(w);t.until=w.n+off
     r.injury=type
     const loss=[28,68,50,55,66,71][type]+(same?5:0)
     const before=s.health-(r.change.health||0)
     s.health=clamp(Math.min(before-loss,64));r.change.health=s.health-before
     bulletin(s,'Centro médico · '+injuries[type]+(same?' recurrente':'')+(off?' · '+off+' pruebas de baja.':' · Revisión antes de rodar.'))
   }
   if(r.reserve)bulletin(s,'Jornada de pruebas. Los datos se envían a fábrica y sumas experiencia en control.')
   if(r.skip&&t.until>=now(s))bulletin(s,'El piloto de pruebas ocupa tu box hasta que recibas el alta.')
   shift(s,[r.crash?-16:good?5:r.pos>8?-3:1,r.crash?28:r.skip?1:-3,good?3:r.skip?1:-1,s.energy<40?-5:2,good?4:head[6]>72?-4:1,s.family<50?-3:2,s.energy<45?5:1,r.pos===2?3:-1])
   if(r.rank===1&&s.round===rounds(s)-1)bulletin(s,"Campeonato ganado. En el box descorchan las botellas y te guardan la primera foto.")
   if(t.own.includes(2))s.energy=clamp(s.energy+3)
   if(t.own.includes(5))limit(s,6,-3)
   if(t.own.includes(8))s.fans+=45
   if(s.rapport<30&&rng(s,454)<.3){t.chief=1+(t.chief||0);bulletin(s,'La dirección cambia el responsable de desarrollo.'+(s.road?.mentor?' Berto sigue asesorando desde el taller.':' Berto sigue en pista.'))}
   universe(s,r)
   if(r.pos===1||r.crash||!r.round||r.week?.start===1||r.round===rounds(s)-1)t.book.push({n:now(s),pic:r.crash?8:r.pos===1?13:r.week?.start===1?4:2})
 }
 const reserve=s=>s.tour?.testYear===s.season&&s.round<Math.ceil(rounds(s)/2)
 const grounded=s=>active(s)&&s.tour.until>=now(s)
 const mental=s=>{
   if(!active(s))return 0
   const [c,f,p,k,m,h,b,o]=s.tour.mind
   const scars=s.tour.wounds.filter(x=>x.scar).length
   const penalty=s.road&&now(s)>=s.road.from?Math.min(5,Math.sqrt(scars)):scars
   return (c+k+m+h-f-p-b-170)/36+o/110-penalty
 }
 const setup=s=>active(s)?(s.tour.bikes[s.team].reduce((a,b)=>a+b)/8-51)*.17+mental(s):0
 function tuning(s,j){
   const t=s.tour
   if(!active(s)||s.phase!=='practice'||s.beat||t.day?.tune!=null||!parts[j]||s.energy<4||grounded(s))return
   t.day??={n:now(s)};t.day.tune=j;t.tech++
   const b=t.bikes[s.team];b[j]=clamp(b[j]+(s.control>=65?4:2));b[(j+3)%8]=clamp(b[(j+3)%8]-1)
   s.energy-=4;s.setup+=1
 }
 function valid(s){
   const t=s.tour
   if(t===undefined)return true
   const int=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n
   const vec=v=>Array.isArray(v)&&v.length===8&&v.every(x=>int(x,100))
   return !!t&&int(t.mode,2)&&[13,20,25][t.mode]===t.years&&int(t.rounds,[4,12,22][t.mode])&&t.rounds>=[4,8,12][t.mode]&&
     int(t.from,total(s)+1)&&vec(t.mind)&&Array.isArray(t.bikes)&&t.bikes.length===5&&t.bikes.every(vec)&&
     Array.isArray(t.pool)&&t.pool.length===96&&t.pool.every((p,i)=>p.id===i&&int(p.level,5)&&int(p.team,4)&&typeof p.name==='string')&&
     ['own','wounds','arcs','rare','book','news','press','office','medals','family'].every(k=>Array.isArray(t[k]))&&
     t.own.every(i=>int(i,9))&&t.wounds.every(x=>int(x.type,5))&&t.arcs.every(a=>int(a[0],39)&&int(a[1],2))&&
     (!t.invited||Array.isArray(t.invited)&&t.invited.length<=2&&t.invited.every(i=>int(i,95)))&&
     (!t.day||t.day.n===now(s)&&(t.day.arc==null||int(t.day.arc,39)&&int(t.day.step,4)))&&
     (!t.legacy||typeof t.legacy.name==='string'&&int(t.legacy.mode,2))
 }
 return {M,guest,guests,reserve,now,age,rounds,seasons,total,key,core,clamp,active,mind,parts,modes,homes,prices,injuries,init,plan,extra,event,scene,answer,deltas,shift,bulletin,buy,result,winter,lock,setup,tuning,grounded,mental,endings,valid,rng,draw,special}
})()
if(typeof module!=='undefined')module.exports=Era
