// Cada capítulo conserva solo la respuesta. El texto se reconstruye con el pasado
// que conocía el interlocutor entonces, nunca con el estado actual del piloto.
const Bonds=(()=>{
  const story=typeof module==='undefined'?Story:require('./story.js')
  const dad='Papá',sis='Inés',coach='Cruz',rival='Nico Weber',tech='Berto',agent='Marta'
  const axes=['Amistad','Confianza','Respeto','Rivalidad','Resentimiento']
  const people={
    [dad]:['Tu padre','Protector. Le cuesta dejarte correr sin saber si estás bien.',[75,72,48,0,0],'cuidar','family'],
    [sis]:['Tu hermana','Irónica y muy leal. Quiere tener una historia propia.',[72,66,44,8,2],'escuchar','family'],
    [coach]:['Entrenadora','Exigente. Prefiere un error admitido a una excusa perfecta.',[28,45,56,4,0],'pacto','rapport'],
    [rival]:['Rival','Competitivo. Le encanta ganarte y detesta que le regales nada.',[24,32,49,65,10],'reto','tension'],
    [tech]:['Mecánico','Metódico. Necesita que escuches a quien se mancha las manos.',[43,50,53,0,0],'escuchar','rapport'],
    [agent]:['Coordinadora','Ambiciosa. Valora que defiendas un acuerdo incluso bajo presión.',[29,48,48,6,0],'pacto','rapport']
  }
  const deck=[]
  function call(n,who,title,prompts,a,b,note){
    const previous=deck.filter(x=>x.who===who).at(-1)?.n
    deck.push({n,who,title,prompts,answers:[a,b],note,previous})
  }
  // Las dos primeras entradas de cada cadena distinguen contexto y resultado.
  call(2,dad,'El teléfono de la cocina',[
    'Me quedé al lado del teléfono hasta que llegaste. ¿Podrías llamarme al bajar de la moto?',
    '¡Qué susto me has dado! La próxima vez, ¿me llamas tú antes de que me entere por otros?'],
    ['cuidar','Te lo prometo. Tú serás mi primera llamada.','Gracias, hijo. Así podré volver a respirar.'],
    ['limite','Papá, necesito un rato a solas al terminar.','Ya… Supongo que tendré que aprender a esperar.'],
    'Soy papá. Cuando puedas, dame un toque. Con oírte me basta.')
  call(4,sis,'La cara B',[
    '¡He encontrado una grabadora! ¿Hacemos un programa de radio de camino a casa?',
    'Voy a grabar los ruidos de la furgoneta. ¿Me ayudas a hacer una canción?'],
    ['escuchar','¡Vale! Tú diriges y yo hago los ruidos.','¡Tenemos artista! A ver cómo te sale el limpiaparabrisas.'],
    ['limite','Ahora quiero dormir. Grábalo tú.','Qué raro. Para hablar de motos nunca tienes sueño.'],
    'Escucha… Ese ronquido es de papá. Lo voy a usar de sintonía.')
  call(6,coach,'La libreta roja',[
    'Tengo dos libretas. En la roja apuntamos los errores. ¿Te atreves a leerla en voz alta?',
    'Hoy no vamos a mirar tiempos. ¿Me cuentas dónde has pasado miedo?'],
    ['pacto','En la curva tres cierro los ojos un instante.','Bien. Mañana la caminamos. Llévate las zapatillas.'],
    ['reto','Dame otra tanda y te lo enseño en pista.','No me sirve que tapes el miedo con el gas.'],
    'Te he dejado la libreta roja en la mochila. La primera página la escribí yo.')
  call(8,rival,'Dos monedas',[
    '¡Me quedan dos monedas para las recreativas! ¿Echamos una carrera?',
    'Han arreglado la máquina del bar. ¿A que no me quitas el récord?'],
    ['reto','¡Prepárate! Voy a borrar tus iniciales.','¡Eso quiero verlo! La moto azul es mía.'],
    ['cuidar','¿Y si jugamos los dos contra la máquina?','¿En el mismo equipo? Ni se te ocurra contarlo en clase.'],
    'He metido una moneda de más. Te queda una partida si vienes.')
  call(11,tech,'El ruido',[
    'Oigo un golpecito en la moto. El jefe dice que son manías mías. ¿Vienes a escuchar?',
    'Hay algo suelto. Solo suena cuando te bajas. ¿Te pasas por el taller?'],
    ['escuchar','Voy para allá. Lo buscamos juntos.','¡Era la hebilla de mi reloj! Anda, ríete.'],
    ['corte','Habla con el jefe. Yo ya he terminado.','Entendido. La próxima vez también se lo contaré a él.'],
    'Era el reloj, golpeaba el depósito. Puedes dormir tranquilo.')
  call(14,agent,'El precio del domingo',[
    'Quieren una sesión de fotos el domingo. ¿Les pido que paguen también al equipo?',
    'Hay una portada en juego. ¿Negocio un hueco para los mecánicos?'],
    ['pacto','O salimos todos o se quedan sin foto.','¡Eso es negociar! Voy a llamar antes de que se enfríe.'],
    ['limite','El domingo es mío. Cancela la sesión.','Llevo tres días preparando esa reunión. Tres.'],
    'La revista cierra esta noche. He dicho que esta vez pasamos.')
  call(17,dad,'Después de la bandera',[
    'Me prometiste la primera llamada. Hoy casi me da miedo coger el teléfono. ¿Te pasa a ti también?',
    'Me pediste un rato a solas. Han pasado años y sigo sin saber cuánto dura ese rato.',
    'Aún tengo tu número pegado en la nevera. ¿Cuándo podemos hablar sin mirar el reloj?'],
    ['escuchar','Esta noche. Quiero que me cuentes cómo lo vives tú.','Pues… a veces veo las carreras desde el pasillo.'],
    ['limite','Prefiero hablar de otra cosa cuando vuelvo a casa.','De acuerdo. Te preguntaré por el viaje.'],
    'Hoy vi la carrera desde el pasillo. A veces todavía me cuesta mirar.')
  call(20,sis,'Dale al botón rojo',[
    '¡Ha aparecido la cinta del limpiaparabrisas! ¿Me dejas ponerla en la radio del barrio?',
    'Mientras dormías grabé un programa entero. Ahora la radio quiere emitirlo. ¿Te importa?',
    'La radio quiere emitir una cinta de cuando éramos pequeños. ¿Me das permiso?'],
    ['cuidar','Claro. Y di tu nombre bien alto al empezar.','¿Sabes qué? Por fin me han dado un programa propio.'],
    ['limite','Prefiero que se quede en casa.','Vale. Grabaré algo nuevo, sin vosotros.'],
    '¡Me han dado un programa de madrugada! Ya te mandaré el horario.')
  call(23,coach,'Los ojos abiertos',[
    'Otro chico cierra los ojos en la tres. ¿Puedo contarle lo que me confesaste?',
    'Antes lo resolvías todo dando otra vuelta. Tengo un alumno igual. ¿Qué le digo?',
    'Un alumno se bloquea en la tres. ¿Le cuentas cómo se trabaja el miedo?'],
    ['pacto','Llevaré las zapatillas. La caminaremos juntos.','Eso quería oír. Mañana te toca enseñar.'],
    ['corte','Es tu alumno. No quiero meterme.','Qué pronto se olvida lo que cuesta pedir ayuda.'],
    'He llevado al chico a caminar por la pista. Dice que ahora la curva parece más ancha.')
  call(26,rival,'La moto azul',[
    '¡Siguen ahí nuestras iniciales! Van a cerrar el bar. ¿Desempatamos?',
    '¿Recuerdas cuando jugamos juntos? Van a cerrar el bar. ¿Volvemos a hacer equipo?',
    'Cierran el bar de las recreativas. ¿Te apuntas a una última partida?'],
    ['reto','Una partida. Quien pierda se lleva la máquina a casa.','¡Trato hecho! Voy a medir la puerta del salón.'],
    ['escuchar','Paso a buscarte. Necesito hablar con alguien que entienda esto.','Voy solo. Y dejo el móvil en el coche.'],
    'Ya han bajado la persiana. Me guardé dos monedas de recuerdo.')
  call(29,tech,'Sin reloj',[
    '¿Te acuerdas del ruido de mi reloj? Hoy me he dejado hasta las gafas. ¿Me cubres un rato?',
    'La última vez me mandaste al jefe. Hoy necesito que me cubras tú. ¿Puedes?',
    'Llevo dos noches sin pegar ojo. ¿Me cubres mientras descanso?'],
    ['cuidar','Ve a dormir. Yo les explico lo que falta.','Gracias. Me costaba mucho pedirte esto.'],
    ['pacto','Vamos a pedir un relevo para todos.','Si vienes conmigo, se lo digo ahora mismo.'],
    'He pedido un relevo. Hoy casi monto una pieza al revés.')
  call(32,agent,'La letra pequeña',[
    'Aquella foto de todo el equipo ha vuelto a circular. Quieren comprarla. ¿Repartimos los derechos?',
    '¿Recuerdas el domingo que te reservaste? Ahora quieren comprar tus domingos de todo un año.',
    'Una marca quiere rodar en tus días libres. Tengo que cerrar la agenda hoy.'],
    ['pacto','Que paguen al equipo y respeten mis descansos.','Voy a ponerlo por escrito. Esta vez, en la primera página.'],
    ['corte','Borra mi nombre de la propuesta. Se acabó.','¡Podías habérmelo dicho antes de entrar a negociar!'],
    'No he firmado nada. Ya hablaremos cuando tengas un minuto.')
  call(36,dad,'El pasillo',[
    'Ya no veo las carreras desde el pasillo. ¿Sabes qué me ayudó? Aquella noche que me escuchaste.',
    'Siempre pregunto por el viaje, como me pediste. Hoy quiero preguntarte si eres feliz.',
    'Me he pasado media vida pendiente del teléfono. ¿Tú has sido feliz con todo esto?'],
    ['cuidar','Contigo, sí. Ven a ver la próxima desde el box.','¡Voy a sacar la camisa buena! Que se entere tu madre.'],
    ['escuchar','No lo sé, papá. Me cuesta imaginar otra vida.','A mí también. Vamos a imaginarla juntos.'],
    'Solo quería decirte que me gusta verte correr. Hasta los días malos.')
  call(39,sis,'En antena',[
    'Dijiste que pronunciara mi nombre bien alto. Hoy quiero que presentes tú mi último programa.',
    'Aquella cinta se quedó en casa. Hoy termina mi programa. ¿Vendrías sin micrófonos?',
    'Esta noche termina mi programa. ¿Puedes venir a la emisora?'],
    ['escuchar','Voy. Esta vez quiero escucharte desde la primera fila.','¡He reservado dos sillas! Una para ti y otra para el casco.'],
    ['limite','Hoy no llego. ¿Me mandas la grabación?','Siempre acabamos volviendo a las grabaciones.'],
    'Se apagó la luz roja. Qué raro se hace el silencio después de tantos años.')
  call(42,coach,'La primera página',[
    'El chico con el que caminaste la pista ya enseña a otros. ¿Le damos tu libreta?',
    'Me dijiste que era mi alumno. Ahora es entrenador y pregunta por tu libreta.',
    'Un entrenador joven me ha pedido tu libreta roja. ¿Qué hago con ella?'],
    ['pacto','Dásela. Que empiece por mis peores días.','Sabía que algún día entenderías para qué la guardé.'],
    ['limite','Me la quedo. Aún tengo cosas que apuntar.','Bien. Entonces te espero mañana con un lápiz.'],
    'Te guardo la libreta. Aún quedan páginas en blanco.')
  call(45,rival,'El desempate',[
    'Cada vez que veo la máquina me acuerdo de aquella apuesta. ¿Echamos otra?',
    'Aquel día dejé el móvil en el coche por ti. Hoy necesito que hagas lo mismo por mí.',
    'Tengo dos monedas en el bolsillo y un nudo en la garganta. ¿Nos vemos?'],
    ['escuchar','Voy de camino. Hoy no hace falta competir.','Menos mal. No tenía fuerzas para hacerme el gracioso.'],
    ['reto','Te espero en la pista. Allí nos entendemos mejor.','¡Como cuando éramos críos! Llevo la azul.'],
    'Hoy me habría venido bien tenerte cerca. Mañana lo intento otra vez.')
  call(48,tech,'Cambio de turno',[
    'Me cubriste cuando no podía más. Hoy quiero devolverte el favor. ¿Me dejas preparar la moto solo?',
    'Desde que pedimos relevos duermo de maravilla. ¿Me dejas probar a dirigir el turno?',
    'Hay gente nueva en el taller. ¿Me dejas enseñarles a preparar tu moto?'],
    ['escuchar','Toda tuya. Mañana me cuentas lo que habéis descubierto.','¡Por fin! Hoy mando yo en este garaje.'],
    ['pacto','Me quedo hasta que hagamos el primer arranque.','Bien. Pero esta vez el café lo haces tú.'],
    'Todo en orden. He dejado el reloj en casa, por si acaso.')
  call(51,agent,'El último hueco',[
    'Te guardé los días libres por contrato. Solo queda uno. ¿A quién se lo dedicas?',
    'Quité tu nombre del papel como pediste. Hoy me toca preguntarte qué quieres hacer tú.',
    'Me queda un hueco en tu agenda. ¿Qué quieres hacer con él?'],
    ['cuidar','Ven a comer con nosotros. Sin papeles.','¿Yo? Nunca me habían invitado a quedarme después de firmar.'],
    ['pacto','Reservémoslo para quien venga detrás. Quiero ayudarle a empezar.','¡Tengo una lista de nombres! Y esta vez invito yo.'],
    'Te he dejado el día en blanco. Creo que te lo has ganado.')
  function lines(){
    return deck.flatMap(({n,who,prompts,answers,note})=>[
      ...[...prompts,note].map(line=>[n,who,line]),
      ...answers.flatMap(([,a,b])=>[[n,'Yo',a],[n,who,b]])])
  }
  // Tres posibles intenciones de apertura y dos reacciones por llamada.
  // El índice de apertura procede de la misma decisión que selecciona el texto.
  const cues={
    2:[['preocupación','nervios'],'alegría','decepción'],
    4:[['alegría','alegría'],'alegría','decepción'],
    6:[['calma','preocupación'],'calma','enfado'],
    8:[['alegría','alegría'],'alegría','nervios'],
    11:[['preocupación','nervios'],'alegría','decepción'],
    14:[['nervios','alegría'],'alegría','enfado'],
    17:[['preocupación','decepción','preocupación'],'nervios','decepción'],
    20:[['alegría','nervios','nervios'],'alegría','decepción'],
    23:[['preocupación','calma','preocupación'],'alegría','decepción'],
    26:[['alegría','alegría','decepción'],'alegría','preocupación'],
    29:[['nervios','preocupación','preocupación'],'calma','nervios'],
    32:[['nervios','enfado','nervios'],'calma','enfado'],
    36:[['alegría','preocupación','preocupación'],'alegría','calma'],
    39:[['alegría','nervios','nervios'],'alegría','decepción'],
    42:[['alegría','calma','calma'],'alegría','calma'],
    45:[['alegría','preocupación','nervios'],'decepción','alegría'],
    48:[['calma','alegría','nervios'],'alegría','alegría'],
    51:[['calma','nervios','calma'],'nervios','alegría']
  }
  const shifts={
    cuidar:[9,7,2,-4,-7],escuchar:[6,10,4,-3,-9],pacto:[1,6,9,1,-3],
    reto:[0,-2,7,12,2],limite:[-3,-4,4,0,5],corte:[-8,-10,-4,5,12],ausente:[-2,-3,0,0,3]
  }
  function change(who,style){
    const shift=shifts[style].slice()
    if(people[who][3]===style){shift[0]+=4;shift[1]+=6;shift[4]-=5}
    if(who===rival&&style==='reto')shift[2]+=5
    return shift
  }
  function memories(s,who){
    const entries=[]
    for(const c of deck){
      if(c.who!==who)continue
      const choice=s.calls?.[c.n]
      if(![0,1,2].includes(choice))continue
      const answer=c.answers[choice]
      entries.push({n:c.n,title:c.title,style:answer?.[0]||'ausente',say:answer?.[1],
        line:answer?.[2]||c.note,opening:opening(s,c),call:true,mood:direction(s,c),
        delivery:answer?.[0]==='corte'?'enfado':undefined,response:cues[c.n][choice+1]})
    }
    for(const t of story.threads){
      if(t.who.split(' · ')[0]!==who)continue
      const reply=s.history[story.E.key(s,t.from)-1]?.reply,path=t.paths[reply]
      if(!path)continue
      const style=t.from===46?'pacto':reply===0?'escuchar':t.from===6?'reto':'limite'
      entries.push({n:t.from,title:t.title,style,say:path.say,line:path.answer})
    }
    return entries.sort((a,b)=>a.n-b.n)
  }
  function profile(s,who){
    const values=people[who][2].slice(),log=memories(s,who)
    for(const entry of log){
      const delta=change(who,entry.style)
      entry.diff=values.map((v,i)=>Math.min(100,Math.max(0,v+delta[i]))-v)
      entry.diff.forEach((v,i)=>values[i]+=v)
    }
    const person=s.world?.people[who]
    if(person){
      values[0]=person[1];values[1]=person[0];values[2]=person[2];values[4]=person[3]
    }
    const [friend,trust,respect,competition,hurt]=values
    const state=hurt>=18?'Hay cuentas pendientes':trust>=80?'Confianza plena':competition>=75?'Duelo personal':
      friend>=65?'Muy cerca de ti':respect>=67?'Respeto ganado':trust>=50?'En sintonía':'Con reservas'
    return {log,values,state}
  }
  function branch(s,c){
    if(c.previous)return s.calls?.[c.previous]??2
    const last=s.history[story.E.key(s,c.n)-2]
    const alternate=c.n===2?last?.crash:((Math.imul(s.seed,2654435761)>>>c.n)&1)
    return alternate?1:0
  }
  const opening=(s,c)=>c.prompts[branch(s,c)]
  const direction=(s,c)=>cues[c.n][0][branch(s,c)]
  function pending(s){
    if(s.beat||s.phase!=='event')return
    const n=story.number(s)
    if(s.history.length!==n-1||s.calls?.[story.E.core(s)]!==undefined)return
    return deck.find(c=>c.n===story.E.core(s))
  }
  function resolve(s,n,i,changes){
    const c=pending(s)
    if(!c||c.n!==n||![0,1,2].includes(i))throw Error('Llamada no disponible')
    const who=c.who,style=c.answers[i]?.[0]||'ausente'
    const [,,,preference,key]=people[who]
    const [,trust,,,hurt]=profile(s,who).values
    const delta={cuidar:{mood:3,energy:-2},escuchar:{mood:2,energy:-1},pacto:{rapport:2,energy:-2},
      reto:{mood:3,tension:3},limite:{energy:4},corte:{energy:3,mood:-2},ausente:{}}[style]
    const bonus=style===preference?4:['cuidar','escuchar','pacto'].includes(style)?2:style==='corte'?-4:0
    if(bonus)delta[key]=(delta[key]||0)+(key==='tension'?-1:1)*bonus
    if(bonus>0&&trust>=70)delta.mood=(delta.mood||0)+2
    if(hurt>=12&&['limite','corte'].includes(style))delta.mood=(delta.mood||0)-3
    const applied=changes(s,delta)
    if(s.world){
      const p=s.world.people[who],d=change(who,style)
      for(const [k,v] of [d[1],d[0],d[2],d[4]].entries())p[k]=Math.min(100,Math.max(0,p[k]+v))
      if(who===rival)s.world.drivers[2].relation=p[0]
    }
    ;(s.calls??={})[n]=i
    for(const k in applied)s[k]+=applied[k]
    return applied
  }
  function valid(s){
    if(s.calls===undefined)return true
    if(!s.calls||typeof s.calls!=='object'||Array.isArray(s.calls))return false
    const now=story.number(s)
    return Object.entries(s.calls).every(([k,i])=>[0,1,2].includes(i)&&
      deck.some(c=>String(c.n)===k&&story.E.key(s,c.n)<=now&&story.E.key(s,c.n)<=s.history.length+1&&
        (story.E.key(s,c.n)<now||!(s.beat==='personal'||s.beat==='answer'||s.phase==='life'))))
  }
  return {deck,lines,people,axes,profile,pending,opening,direction,resolve,valid}
})()
if(typeof module!=='undefined')module.exports=Bonds
