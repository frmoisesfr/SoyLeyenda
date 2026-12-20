// Las historias solo consumen tiempo los jueves. El director no cambia el guion deportivo.
const Director=(()=>{
 const E=typeof module==='undefined'?Era:require('./era')
 const L=typeof module==='undefined'?Libreto:require('./libreto')
 const {now,clamp,age,rounds}=E
 const intense=[3,8,35,58]
 const rare=`Un gorrión se ha colado en la sala de cronometraje.|Una niña sorda pide ver la salida desde el muro con su intérprete.|El club busca cascos viejos para enseñar a los voluntarios.|Un aguacero ha borrado la pintura de la zona infantil.|El autobús de la escuela se queda sin batería.|Una abuela espera fuera con una foto de la primera parrilla.|Una emisora escolar busca una voz para la salida.|Un visitante devuelve el dorsal que encontró junto al río.|Se ha perdido una maleta con los monos de una escuela.|Un mecánico jubilado trae una moto de madera para los niños.
El reloj del pueblo marca la hora de la primera carrera.|Un vecino ha encontrado una entrada de hace treinta años bajo las gradas.|En la taquilla aparece una libreta de reglajes sin nombre.|Una familia ha cruzado el país para ver los entrenamientos desde la valla.|Un equipo de ciclismo adaptado pide conocer la pista.|Un aprendiz se ha quedado encerrado fuera del camión.|Una fotógrafa ha revelado un carrete del primer gran premio local.|La mascota del club se ha escapado hacia la cafetería.|Aparece una pancarta firmada por todo un colegio.|Un grupo de músicos trae una canción sobre el circuito.
Un trueno deja el comedor a oscuras.|Un piloto novel no entiende las instrucciones del altavoz.|El museo busca identificar una moto en una foto en blanco y negro.|El vigilante cumple cuarenta temporadas en su puesto.|Un relojero ofrece reparar el cronómetro del club.|El reparto de desayunos ha llegado a la puerta equivocada.|Falta un voluntario para acompañar a una visita de mayores.|Una peña ha tejido una bufanda del largo de la parrilla.|Un taller de formación necesita una rueda para las prácticas.|La lluvia amenaza la exposición de dibujos del barrio.
Dos hermanos traen una réplica del trazado hecha de cartón.|La biblioteca local busca historias de viajes.|Una cámara antigua aparece entre las cajas del box.|Un piloto visitante ha olvidado su diccionario de señas.|El personal de limpieza encuentra una medalla con una fecha grabada.|La asociación del barrio quiere medir el ruido desde las viviendas.|Han traído un simulador para un niño que no puede viajar en moto.|La banda municipal quiere aprender cómo suena un motor en la salida.|Un visitante quiere traducir los carteles para los extranjeros.|El cocinero ha preparado una tarta con la forma del circuito.
Un jubilado busca al compañero con el que pintó la primera línea de meta.|La escuela celebra una vuelta simbólica a pie.|Un ingeniero trae la primera centralita que fabricó en casa.|El locutor ha perdido la voz antes de la visita al museo.|Los niños han montado un mercadillo de piezas de juguete.|La persona que abre el circuito cada mañana se despide hoy.|Una peña rival quiere organizar un partido benéfico.|La cafetería busca fotos de clientes para su último día.|El karting local estrenará una curva dedicada al voluntariado.|Han instalado un buzón para enviar cartas al futuro.`.split(/[|\n]/)
 const tasks=[
  ['Desayunar con el equipo',1,{energy:3,rapport:2}],['Recorrer la pista',2,{energy:-4,setup:1}],['Estudiar telemetría',3,{energy:-6,setup:2}],
  ['Hablar con la prensa',2,{fans:55,mood:-2}],['Entrenar',3,{energy:-9,control:1}],['Visitar a los aficionados',2,{fans:40,mood:2}],
  ['Llamar a casa',1,{family:3,mood:2}],['Llamar a tu pareja',1,{love:3,mood:2}],['Cenar con el equipo',2,{rapport:4}],['Descansar',3,{energy:8,mood:2}]
 ]
 function init(s,fresh=false){
  if(!s.tour||s.visor)return
  const lineage=s.tour.legacy?.lineage||[]
  s.visor={from:fresh?1:now(s)+1,rep:Array(10).fill(50),threads:[],mem:[],secrets:[],rare:[],public:Array(7).fill(50),media:Array(6).fill(50),posts:[],covers:[],lineage}
  if(fresh&&lineage.length){
    const l=lineage.at(-1),r=s.tour.pool[0]
    r.name=l.rival.split(' ').at(-1)+' Jr.';r.dynasty=true
    const id=lineage.length%5
    s.tour.bikes[id]=s.tour.bikes[id].map(x=>clamp(x+(lineage.length%2?-4:4)))
    E.bulletin(s,l.name+' dirige la escuela. '+r.name+' lleva el apellido de su rival. '+(lineage.length%2?'Se retira un fabricante de motores.':'Regresa el fabricante que abandonó el campeonato.'))
  }
 }
 function day(s){
  const v=s.visor
  if(v.day?.n!==now(s))v.day={n:now(s),left:6,used:[]}
  return v.day
 }
 const free=s=>s.visor&&!s.world?.now&&['life','practice','event'].includes(s.phase)&&!s.beat&&!s.live
 function task(s,i){
  if(!free(s)||!tasks[i]||now(s)<s.visor.from)return
  const d=day(s),[,hours,delta]=tasks[i]
  if(d.used.includes(i)||hours>d.left||i===7&&!s.partner||i===4&&s.health<65||d.done)return
  d.left-=hours;d.used.push(i)
  for(const [k,x] of Object.entries(delta))s[k]=k==='fans'||k==='setup'?s[k]+x:clamp(s[k]+x)
  E.shift(s,i===9?[0,-3,-4,3,0,1,-5]:[1,0,1,1])
 }
 function available(s,soft=false){
  if(!free(s))return []
  const v=s.visor,n=now(s),a=age(s)
  if(n<s.visor.from||day(s).talked||day(s).done||n%7===0||n===1)return []
  const open=v.threads.filter(t=>t.picks.length<5&&(L.scripts[t.id].group!==4||t.person===s.partner))
  const list=L.scripts.filter(p=>{
   const t=v.threads.find(t=>t.id===p.id)
   if(s.road&&n>=s.road.from&&!t&&(p.id===46||p.id===31&&s.road.mentor||p.group===6&&s.road.independent))return false
   if(soft&&intense.includes(p.id)||p.group===4&&(!s.partner||a<18||t&&t.person!==s.partner))return false
   if(p.group===2&&a>=19||p.group===6&&a<18||p.group===8&&a<29||p.group===9&&p.id>=56&&a<28)return false
   if(t)return t.picks.length<5&&n>=t.next
   return open.filter(x=>x.next+rounds(s)>n).length<4&&!open.some(x=>Math.floor(x.id/6)===p.group)
  })
  const weight=p=>E.draw(s,200+p.id,300)+(open.some(t=>t.id===p.id)?400:0)
  return list.sort((a,b)=>weight(b)-weight(a)).slice(0,3)
 }
 function surprise(s){
  const v=s.visor
  if(!free(s)||now(s)<s.visor.from||day(s).done||now(s)<3||day(s).talked||E.draw(s,5555,9)!==0||v.rare.length===50)return -1
  let i=E.draw(s,5554,50)
  while(v.rare.includes(i))i=(i+1)%50
  return i
 }
 function role(s,p){return p.group===4?s.partner:p.who}
 function scene(s,id){
  const v=s.visor,p=L.scripts[id],t=v.threads.find(x=>x.id===id),j=t?.picks.length||0
  const actor=role(s,p),others=(p.group<4?['Inés','Mamá','Papá']:p.group===6?['Alma','Cruz']:['Berto','Cruz','Alma']).filter(a=>a!==actor)
  const special=id<50&&(j===1||j===3)
  const group=special&&p.group!==4
  const people=group?[actor,...others.slice(0,2)]:[actor]
  const opts=[0,1,2,3,4].filter(i=>!(i===3&&s.tour.mind[2]>85||i===1&&s.tour.mind[1]>75))
  const promise=t?.picks[0]===2&&j===1
  const last=v.mem.findLast(m=>m.id===id)
  const reaction=last?.shared?'La confidencia llegó a '+last.shared+'. Antes de hablar, mira si alguien os escucha.':promise?'Recuerda tu promesa de volver a hablar.':t?.picks.at(-1)===3?'Tu última excusa sigue entre los dos.':v.rep[p.group]<40?'Mantiene las distancias.':v.rep[p.group]>60?'Esta vez te recibe con una sonrisa.':''
  return {actor,j,people,special,opts,p,reaction,group,promise}
 }
 function choose(s,id,i,soft=false){
  const v=s.visor
  if(!available(s,soft).some(p=>p.id===id))return
  const c=scene(s,id),{p,actor,j,people,promise}=c
  if(!c.opts.includes(i))return
  const t=v.threads.find(x=>x.id===id)||{id,person:actor,picks:[]}
  if(!j)v.threads.push(t)
  const n=now(s),delta=[4,-2,3,-6,-1][i]+(promise?4:0)
  t.next=n+Math.max(1,Math.floor(rounds(s)*(p.group===2?.25:.6)))
  t.picks.push(i);day(s).talked=true
  v.rep[p.group]=clamp(v.rep[p.group]+delta)
  if(j===2&&id<40)v.secrets.push(id)
  const axis=p.group<3?'family':p.group===4?'love':p.group===7?'tension':'rapport'
  s[axis]=clamp(s[axis]+(axis==='tension'?-1:1)*Math.sign(delta)*2)
  E.shift(s,[i===3?-2:1,0,i===3?4:-2,0,0,i===0?3:-1])
  const m={n,id,j,i,text22:!!s.road&&n>=s.road.from,special:c.special,age:age(s),people,delta,promise,absent:p.group===0&&!people.includes('Mamá')?'Mamá':'',mood:s.mood,weight:1+(j===4?4:j===2?3:0)}
  if(i===1&&j===2&&id<40){
    m.shared=p.group<3?'Inés':'Cruz'
    E.bulletin(s,actor+' ha sabido que hablaste con '+m.shared+' sobre «'+p.title+'».')
    v.rep[p.group]=clamp(v.rep[p.group]-3)
  }
  if(c.special&&j===3&&p.group===4){
    s.love=clamp(s.love+(i===0||i===2?3:-3))
    m.private=true
  }
  v.mem.push(m)
  return m
 }
 function race(s,r){
  const v=s.visor
  if(!v)return
  const risk=r.week?.log.some(x=>x.choice===2||x.flash?.pick===0)
  if(risk)v.rep=v.rep.map((x,i)=>clamp(x+[2,-3,1,1,-2,-3,2,3,1,-1][i]))
  if(r.crash)v.rep[1]=clamp(v.rep[1]-3)
  r.risk21=!!risk
  r.observers=[s.family>=60?0:1,5,7,...(s.partner&&s.love>60?[4]:[])]
  if(r.pos===1&&s.family>=60&&v.mem.some(m=>m.promise)&&!v.invite){v.invite=now(s);E.bulletin(s,'Papá guarda dos entradas para la próxima carrera. Mamá ha dicho que sí.')}
  if(v.invite===now(s)-1&&!r.observers.includes(1))r.observers.push(1)
  r.feeling=s.mood
  r.absent=[0,1,4,5,7].filter(i=>!r.observers.includes(i)&&(i!==4||s.partner))
  r.importance=r.pos===1||r.crash?5:r.pos&&r.pos<=3?4:1
  if(v.lineage.length&&r.pos===1&&s.history.filter(x=>x.pos===1).length===Math.max(...v.lineage.map(l=>l.wins))+1)E.bulletin(s,'Has batido el récord de victorias de tu universo.')
 }
 const ends=[
  ['La persiana','Reabrir el taller con papá','Tu padre deja las llaves sobre el banco. Esta vez viene a aprender de ti.'],
  ['La silla de mamá','Volver a casa los domingos','La mesa está puesta antes de que suene el teléfono. Esta vez comes el arroz caliente.'],
  ['Dos dorsales','Dirigir la escuela de Leo','Los dos ponéis las motos a punto. Leo sale primero.'],
  ['El banco de siempre','Cruzar el país con Ari','No habéis reservado hotel. Basta con ponerse de acuerdo en la siguiente parada.'],
  ['El viaje pendiente','Empezar una vida en pareja','Compráis dos billetes sin fecha de vuelta. El móvil sigue en el cajón.'],
  ['El oído del taller','Fabricar una moto con Berto','Al cortar gas reconoces el pequeño golpe de siempre. Berto ya tiene la llave en la mano.'],
  ['Otra forma de negociar','Representar a jóvenes pilotos','En cada contrato reservas un día para volver a casa.'],
  ['En paralelo','Comentar carreras con Nico','Entráis juntos en la cabina. Discutís otra vez sobre quién tenía el interior.'],
  ['Un puesto libre','Apadrinar a tu relevo','En la primera pizarra solo escribes dos palabras. Disfruta hoy.'],
  ['Vuelta a pie','Entrenar con Cruz','Dejáis el cronómetro en la cocina y salís a caminar por la pista.'],
  ['Cartas sin sello','Escribir a los que dejaste atrás','Llenas una caja de sobres. Esta vez sales al buzón.'],
  ['Micrófono abierto','Crear una emisora independiente','Dejas que el último clasificado cuente su carrera entera.'],
  ['Manos limpias','Fundar una asociación solidaria','En el patio esperan seis minimotos y doce pares de guantes.'],
  ['El cuaderno cerrado','Guardar los secretos del paddock','El editor recibe un manuscrito con cuarenta páginas en blanco.'],
  ['La curva de casa','Crear un circuito para tu pueblo','Bajo el cartel de la primera curva aparece el apellido que llevabas en el mono.']
 ]
 function endings(s){
  const v=s.visor
  if(!v)return []
  return ends.flatMap(([title,action,close],i)=>{
   const ok=i<10?v.rep[i]>=55&&v.threads.some(t=>Math.floor(t.id/6)===i&&t.picks.length===5&&(i!==4||t.person===s.partner)):
    [v.mem.filter(x=>x.i===3||x.i===4).length>=3,v.covers.length>=4,v.posts.filter(x=>x[1]===7).length>=2,v.secrets.length>=2&&!v.mem.some(m=>m.shared),v.lineage.length&&s.history.some(r=>r.pos===1)][i-10]
   return ok?[{id:'visor'+i,action,close,title,scene:'La minimoto espera bajo una sábana. En el depósito hay una foto del primer día.',why:i<10?'Terminaste una historia con '+(i===4?s.partner:L.cast[i])+' y conservaste su confianza.':['Los silencios pendientes','Tu relación con los medios','Tu compromiso solidario','Has guardado sus confidencias','Has ganado en un universo heredado'][i-10],who:'Papá',line:L.farewell,response:L.replies[4][0],art:'sunset'}]:[]
  })
 }
 return {init,day,tasks,task,free,available,scene,choose,race,surprise,rare,endings,ends}
})()
if(typeof module!=='undefined')module.exports=Director
