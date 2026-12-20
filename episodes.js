// Cada ficha reúne la situación, las voces, las opciones con efecto y su réplica.
// Las escenas con una promesa o un desenlace asociado conservan su lugar.
const Episodes=(()=>{
  const dad='Papá',crew='Berto · Mecánico',coach='Cruz · Entrenadora',sis='Inés · Tu hermana'
  function card(art,title,place,who,a,b,c,...options){
    return {art,event:[title,place,...options.map(([label,delta])=>[label,delta])],
      lines:[who,a,b,c,...options.map(o=>o[2])]}
  }
  const openings=[
    null,
    card('taller','La marca de tiza','Faltan unas horas para el debut en Valencia. En el suelo del taller, papá ha dibujado la curva de entrada a meta.',dad,
      'A ver, ¿dónde soltarías el freno?','Ahí, donde has dejado el bote de pintura.','Ese bote es tu rival. ¿Y ahora?',
      ['Dibujar otra trazada con papá',{family:9,control:2,setup:2},'Te guardo la tiza. Mañana me dibujas la de verdad.'],
      ['Probarla con la pandilla',{mood:9,corner:3,energy:-12,family:-5},'Que alguien haga de bote. Y luego cambiad los papeles.'],
      ['Dejar la curva para mañana',{health:7,energy:18},'Cierro yo. Mañana la verás con otros ojos.']),
    card('notes','El cuaderno de tapas rojas','La noche antes de Valencia encuentras el viejo cuaderno de reglajes de papá. La última hoja lleva tu nombre.',dad,
      'A mí se me olvidaba todo al quitarme el casco. ¿Y a ti?','Yo me acuerdo del ruido. ¿Eso sirve?','Claro. ¿Qué ponemos en tu primera página?',
      ['Anotar juntos cómo suena el motor',{family:9,control:2,setup:2},'Pon también lo que notas en las manos. Yo te dicto las presiones.'],
      ['Salir a rodar con mis amigos y comparar notas',{mood:9,corner:3,energy:-12,family:-5},'Pregúntales qué oyen ellos al entrar en la curva.'],
      ['Dejar el cuaderno en la mesilla y dormir',{health:7,energy:18},'Te he dejado un lápiz por si sueñas con la salida.']),
    card('family','El último viaje de la furgoneta','La furgoneta arranca al tercer intento. Mañana debutas en Valencia y todavía queda una tarde de luz.',dad,
      '¿Sabes qué le pasa cada vez que vamos a correr?','¿También se pone nerviosa?','Eso digo yo. Nos da tiempo a una cosa más antes de cargar la moto.',
      ['Ajustar las manetas con papá',{family:9,control:2,setup:2},'Ahí está. Ahora puedes frenar sin estirar tanto los dedos.'],
      ['Hacer una tanda con los amigos',{mood:9,corner:3,energy:-12,family:-5},'Os espero al final de la recta con el cronómetro.'],
      ['Preparar la bolsa y acostarme pronto',{health:7,energy:18},'Mañana te despierto yo. La furgoneta ya se ha dormido.'])
  ]
  const second=card('social','El micrófono prestado','La reportera del circuito te presta el micrófono para contar cómo preparas una carrera.',sis,
    'Oye, ¿se va a ver nuestra casa?','Puedo elegir dónde empiezan a grabar.','¿Y dónde vas a cortar?',
    ['Presentar al equipo en el garaje',{fans:280,rapport:8,energy:-12,family:-6},'Vale. Dile a Berto que se quite el bocadillo del bolsillo.'],
    ['Narrar mi vuelta rápida sobre las imágenes',{fans:100,control:1},'Te ha cambiado la voz al llegar a la recta.'],
    ['Devolver el micro y pasar la tarde con Inés',{family:9,mood:6,energy:10},'Tengo dos helados. Corre, que uno ya se está derritiendo.'])
  const rehab=[
    null,
    card('recovery','El casco en la taquilla','En el centro de recuperación te piden que elijas a alguien para acompañarte hoy.',coach,
      '¿A quién quieres aquí?','A alguien que no me pregunte cuándo vuelvo.','Eso lo deciden en la revisión. Hoy tú eliges la compañía.',
      ['Completar la sesión con Cruz',{health:38,energy:-14},'Mira lo que has avanzado desde el lunes.'],
      ['Pedir a mi familia que venga',{health:24,family:12,mood:8},'Han traído una baraja. Dicen que hoy te ganan.'],
      ['Ver la tanda con el equipo y descansar',{health:28,rapport:8,energy:15},'Berto ha preparado la pantalla grande.']),
    card('recovery','Cinco minutos sin mirar el reloj','Falta el alta médica. El ruido de las motos llega hasta la sala de espera.',dad,
      '¿Quieres que cierre la ventana?','Puedo reconocer cada moto por el sonido.','¿Y qué hacemos mientras llega tu turno?',
      ['Volver a la sala de rehabilitación',{health:38,energy:-14},'Dejo tus cosas en la taquilla. Voy contigo.'],
      ['Salir al patio con papá',{health:24,family:12,mood:8},'Te he traído una foto del primer día en el karting.'],
      ['Pedir al box un rincón tranquilo',{health:28,rapport:8,energy:15},'Ya tienes un sofá detrás del camión.'])
  ]
  const deck=[
    card('pit','La llave prestada','En el garaje vecino han roto la única llave que ajusta el eje. La tuya está en uso.',crew,
      'Si se la dejo, igual salimos tarde.','¿Cuánto tardamos en terminar?','Lo que tardes tú en decidir.',
      ['Ayudar a los vecinos a terminar',{rapport:8,control:2,energy:-9},'Nos han devuelto la llave y un termo de café.'],
      ['Cerrar primero nuestro ajuste',{setup:4,mood:-4},'Moto lista. Ellos aún siguen esperando.'],
      ['Buscar otra en los camiones',{energy:-12,mood:8,corner:1},'Has vuelto con tres. ¿Qué les has contado?']),
    card('pov','A ciegas','La pantalla del manillar se apaga a mitad de una vuelta de prueba.',coach,
      '¿En qué marcha has entrado en la horquilla?','En tercera. O eso creo.','¿Y si hoy aprendemos a oírla?',
      ['Practicar los cambios de oído',{control:3,energy:-12},'Has clavado el mismo cambio cuatro veces.'],
      ['Pedir el panel de repuesto',{setup:4,rapport:-4},'Funciona. Guarda bien el viejo para el informe.'],
      ['Estudiar la grabación en el box',{corner:2,rapport:4},'Mira dónde cae la aguja. Ibas en segunda.']),
    card('travel','La habitación de al lado','Un grupo de aficionados ensaya cánticos bajo la ventana del hotel.',sis,
      'Te han hecho una canción.','Sí. Ya me sé las doce estrofas.','¿Bajamos a decirles que mañana sales a pista?',
      ['Cantar con ellos una vez',{fans:380,mood:7,energy:-12},'En la última estrofa desafinas hasta tú.'],
      ['Cambiar de habitación',{energy:20,health:5},'Te guardo el desayuno. Duerme.'],
      ['Invitar a Inés a pasear',{family:10,mood:6},'Hacía tiempo que no me contabas nada sin mirar la hora.']),
    card('notes','Dos décimas de papel','El ordenador falla. Solo quedan dos hojas impresas con parciales diferentes.',crew,
      'Una es tuya. La otra es de tu compañero.','¿Has tapado los nombres a propósito?','Quiero saber cuál elegirías sin verlos.',
      ['Quedarme con la mejor frenada',{corner:3,energy:-9},'Era la suya. Vamos a preguntarle cómo lo hace.'],
      ['Buscar el mejor final de recta',{speed:2,setup:2,energy:-8},'Esa es tuya. Aún hay margen en sexta.'],
      ['Superponer las hojas a contraluz',{control:2,rapport:7},'Ahora se ve el sitio exacto donde perdemos tiempo.']),
    card('family','Las botas pequeñas','Papá encuentra tus primeras botas en una caja. En una de ellas hay una entrada de karting sin usar.',dad,
      '¿Te acuerdas de por qué nos fuimos antes de tiempo?','Me daba miedo la bajada.','A mí también. ¿Qué hacemos con la entrada?',
      ['Volver juntos a la pista',{family:10,corner:2,energy:-12},'Esta vez voy detrás de ti.'],
      ['Regalársela a quien empieza',{fans:220,mood:10},'Su padre me acaba de mandar un vídeo.'],
      ['Guardar la entrada en el casco',{setup:3,mood:4},'Ya tienes algo que mirar antes de salir.']),
    card('rain','Las líneas blancas','En el aparcamiento mojado, Cruz señala un paso de peatones. Hay dos huellas de neumático.',coach,
      '¿Por qué una huella termina justo en la pintura?','Porque ahí ha empezado a patinar.','En el circuito hay seis cambios de asfalto. ¿Cómo los vas a recordar?',
      ['Recorrer la pista a pie con Cruz',{control:3,setup:2,energy:-15},'Ya distingues los seis hasta con los ojos cerrados.'],
      ['Marcarlos en el plano',{corner:2,rapport:4},'Hazme una copia para el muro.'],
      ['Repasar solo el más difícil y descansar',{health:6,energy:15},'Nos vemos en la primera frenada.']),
    card('social','Una foto borrosa','Un aficionado te envía una foto de tu primera carrera. Al fondo se ve a papá en mitad de un salto.',dad,
      'Yo juraría que no me moví del sitio.','Tienes los dos pies en el aire.','¿Y vas a enseñársela a todo el mundo?',
      ['Pedirle permiso para publicarla',{fans:480,energy:-8,mood:4},'Vale, pero que se vea también la moto.'],
      ['Enmarcarla para el taller',{family:12,mood:6},'La pongo al lado del calendario.'],
      ['Ampliar la imagen para estudiar mi postura',{control:2,setup:2},'Hasta en una foto de familia encuentras un reglaje.']),
    card('crew','Una voz en el muro','La pizarra nueva solo admite una línea grande. Berto espera con las letras en la mano.',crew,
      'Cuando pases a toda velocidad, ¿qué quieres leer?','¿Cuánto cabe ahí?','Una cifra o una palabra. El resto tendrás que sentirlo.',
      ['La distancia al de delante',{speed:2,energy:-10,setup:2},'Pues no pierdas de vista el decimal.'],
      ['Mi tiempo por sector',{corner:2,control:1,energy:-9},'El segundo sector nos dirá si funciona.'],
      ['La palabra «respira»',{mood:9,energy:10},'Hecho. También me sirve a mí.']),
    card('sunset','El circuito vacío','Cuando el último camión apaga las luces aún tienes las llaves de la puerta del paddock.',sis,
      'Nunca había oído un circuito en silencio.','Parece otro sitio.','¿Me enseñas dónde empieza una vuelta?',
      ['Caminar hasta la línea con Inés',{family:9,corner:1,mood:4},'Desde aquí la primera curva parece muy lejos.'],
      ['Grabar una guía para los seguidores',{fans:540,energy:-12,control:1},'Me quedo de cámara, pero tú haces el montaje.'],
      ['Volver antes de que cierren el hotel',{energy:19,health:4},'La próxima vez traigo una linterna.']),
    card('fight','El hueco imposible','Un rival deja una nota en tu asiento. Quiere enseñarte cómo pasa por dentro en la última curva.',coach,
      '¿Y qué te pide a cambio?','Que le enseñe mi salida.','Buena moneda. ¿Cuánto vale para ti?',
      ['Intercambiar una tanda de datos',{corner:3,rapport:-4,energy:-7},'Ya sé por qué abre gas antes.'],
      ['Trabajar nuestra propia alternativa',{setup:4,energy:-11},'Deja el cono ahí. Esa será tu referencia.'],
      ['Invitar a ambos equipos a la sesión',{rapport:10,control:2},'Mira cuánta gente ha venido con libreta.']),
    card('press','El minuto sin guion','La emisora del circuito te cede el micrófono durante un minuto antes de abrir la pista.',crew,
      'La luz roja se enciende en diez segundos.','¿Qué digo?','Algo que no salga en la clasificación.',
      ['Contar el trabajo de los mecánicos',{rapport:11,fans:180},'Se ha oído el aplauso desde la otra punta del box.'],
      ['Responder a los oyentes',{fans:650,energy:-12},'Tienes una llamada de alguien que dice ser tu padre.'],
      ['Dedicar el minuto a mi familia',{family:11,mood:6},'Te han grabado. Tu madre ya lo ha escuchado tres veces.']),
    card('fast','El último litro','Queda combustible para una vuelta rápida o dos ensayos de salida antes de cerrar el test.',coach,
      'La primera salida te ha quedado redonda.','La segunda habría sido mejor.','Eso nunca lo sabrás si te gastas la gasolina en una vuelta.',
      ['Repetir las dos salidas',{speed:3,energy:-12},'Te has quitado media moto de encima.'],
      ['Ir a por el sector que me falta',{setup:4,corner:1,energy:-14},'Has recuperado el tiempo justo en el cambio de dirección.'],
      ['Terminar el test y conservar fuerzas',{energy:17,health:7},'Guardamos el registro de la primera.']),
    card('school','La pregunta del fondo','En una visita al circuito, una niña levanta la mano cuando ya te estás yendo.',coach,
      'Te ha preguntado qué haces cuando quedas en último lugar.','No me ha preguntado nadie eso en una rueda de prensa.','Aún te está esperando.',
      ['Contarle mi peor día',{mood:9,fans:320,energy:-7},'Ha vuelto a levantar la mano. Esta vez quiere pilotar.'],
      ['Dibujar con ella la vuelta siguiente',{control:2,corner:1,energy:-8},'Te ha corregido una curva. Tiene razón.'],
      ['Pedir a Cruz que cuente cómo lo trabajamos',{rapport:8,energy:7},'Yo empiezo. Quédate por si pregunta otra vez.']),
    card('deal','El dorsal en miniatura','Un fabricante de juguetes trae el prototipo de tu moto en una caja de zapatos.',sis,
      'Han puesto el dorsal del revés.','¿Cómo te has dado cuenta tan rápido?','Llevo media vida pintándotelo. ¿Les pedimos otro?',
      ['Corregir los detalles con Inés',{family:9,control:1},'Ahora sí. Hasta la maneta está un poco torcida.'],
      ['Sortear el ejemplar único',{fans:610,energy:-10},'Guarda la caja. También la van a querer firmada.'],
      ['Pedir una réplica para cada mecánico',{rapport:10,mood:5},'Berto quiere desmontar la suya.']),
    card('notes','El error del cronómetro','Tu mejor tiempo del test aparece dos veces. El segundo registro lleva el nombre de otro piloto.',crew,
      'Si firmamos ahora, te quedas con la vuelta.','¿Y si la buena es suya?','Hay una cámara al final de recta. Revisarla nos llevará un rato.',
      ['Revisar el vídeo fotograma a fotograma',{control:2,rapport:8,energy:-9},'La vuelta era tuya. Ya nadie podrá discutirlo.'],
      ['Repetir la tanda para despejar dudas',{speed:2,setup:3,energy:-16},'Ahora sí tenemos un tiempo limpio.'],
      ['Descartar la vuelta y cerrar el día',{energy:14,mood:-3,health:6},'Mañana empezamos con el reloj a cero.']),
    card('pit','La cinta amarilla','Una tira de cinta en el depósito marca dónde apoyas el pecho al abrir gas.',coach,
      'Hoy la cinta ha quedado intacta.','Me he pasado la mañana pensando en la rueda de atrás.','¿Qué te haría volver a confiar en ella?',
      ['Repetir el gesto con la moto parada',{control:2,energy:5},'Ahora sí. Mira dónde está la cremallera.'],
      ['Cambiar la posición del asiento',{setup:4,rapport:-5},'He pedido que guarden la espuma anterior.'],
      ['Comparar posturas en el simulador',{corner:3,energy:-11},'Dos centímetros. Eso era todo.']),
    card('grid','La vuelta sin motor','La organización abre la pista para recorrerla en bici antes de las verificaciones.',dad,
      'Tengo una bici de sobra.','¿Tú también vas a dar la vuelta?','Hasta la cuesta. Luego ya veremos.',
      ['Subir la cuesta al ritmo de papá',{family:10,mood:6,energy:-5},'Desde aquí se ve nuestra furgoneta.'],
      ['Estudiar los peraltes en solitario',{corner:3,setup:2,energy:-16},'Te he visto parar en cada curva.'],
      ['Esperarlo preparando la merienda',{family:6,energy:14},'Me habría venido bien ese bocadillo en la cuesta.']),
    card('crew','Una silla en la reunión','Hay una silla vacía en la reunión técnica. Tres personas esperan en la puerta.',crew,
      'Solo podemos invitar a una.','¿Y las demás?','Tendrán que fiarse de lo que les contemos luego.',
      ['Invitar a quien montó el motor',{speed:2,rapport:5,energy:-8},'Ha señalado una vibración que no salía en los gráficos.'],
      ['Escuchar a la especialista en neumáticos',{setup:3,control:1,energy:-8},'Nos llevamos un juego de presiones para probar.'],
      ['Ceder mi silla y leer el acta después',{rapport:9,energy:9},'Al final han entrado dos. Gracias por hacer sitio.'])
  ]
  const slots=[3,5,7,8,10,12,13,14,17,19,21,22,25,26,28,29,30,33,38,39,41,43,44,45,48]
  // Secuencia local, aislada de las tiradas deportivas. Una ficha por hueco, sin reposición.
  const schedules=new Map()
  function schedule(seed){
    if(schedules.has(seed))return schedules.get(seed)
    let x=seed>>>0
    function draw(n){
      x=(Math.imul(x,1664525)+1013904223)>>>0
      return Math.floor(x/4294967296*n)
    }
    const available=slots.slice()
    const plan={1:openings[seed%openings.length],2:Math.floor(seed/4)%2?second:null}
    const remaining=deck.slice()
    for(let i=0;i<13;i++){
      const n=available.splice(draw(available.length),1)[0]
      plan[n]=remaining.splice(draw(remaining.length),1)[0]
    }
    if(schedules.size>=32)schedules.clear()
    schedules.set(seed,plan)
    return plan
  }
  function pick(s,recovering=s.health<65){
    const n=(typeof module==='undefined'?Era:require('./era')).core(s)
    if(!s.narrativeFrom||n<s.narrativeFrom)return null
    if(recovering)return rehab[(s.seed+n)%rehab.length]
    return schedule(s.seed)[n]||null
  }
  return {pick,...(typeof module==='undefined'?{}:{openings,second,rehab,deck})}
})()
if(typeof module!=='undefined')module.exports=Episodes
