// Cada carta nace al cerrar una carrera. Los capítulos se numeran desde 1.
// Una respuesta solo existe si el jugador llegó a darla, también al migrar.
const Story=(()=>{
  const threads=[
    {from:1,to:9,who:'Papá',art:'taller',title:'La llave de latón',
      lines:['Iba a vender el banco de trabajo para pagar los viajes. Esta mañana vino un comprador.',
        '¿Y dónde vamos a arreglar la moto?','Si te quedas los sábados, puedo aceptar encargos. Si prefieres entrenar, lo vendo.'],
      paths:[
        {say:'Guarda el banco. Los sábados abro yo.',now:{family:5,energy:-5},answer:'Te haré una copia de la llave. La puerta se atasca, tira hacia ti.',
          later:'Los sábados de taller',letter:'Con lo que ganamos arreglando motos pagamos la inscripción. Hoy un cliente quiere patrocinarte.',gift:{rapport:5,family:4},
          offer:['Llevar el nombre del taller en la moto',{fans:310,family:8,energy:-7}],after:'Tu padre pasa el pulgar por el adhesivo. Esta vez lo has pegado tú.'},
        {say:'Véndelo. Quiero aprovechar cada hora de pista.',now:{family:-5,energy:6},answer:'De acuerdo. Pero esta llave me la quedo.',
          later:'Se vende un recuerdo',letter:'He visto nuestro banco en el escaparate de la tienda que quiere contratarte. Todavía tiene tus marcas de altura.',gift:{mood:-5,control:1},
          offer:['Renunciar al anuncio y recuperar el banco',{family:14,mood:6,fans:-90}],after:'El vendedor te ayuda a cargarlo. Dentro del cajón sigue tu primer guante.'}
      ]},
    {from:6,to:20,who:'Nico Weber',art:'nico',title:'Fuera de cámara',
      lines:['Han recortado la pelea en la curva. En el vídeo hasta parece que querías tirarme.',
        '¿Quieres que enseñemos la vuelta entera?','Quiero que la próxima vez me llames antes de hablar con la prensa. Yo haré lo mismo.'],
      paths:[
        {say:'Trato hecho. Tú y yo antes que las cámaras.',now:{rapport:5,fans:-50},answer:'Apunta. Es el número de mi madre, todavía no tengo móvil.',
          later:'El pacto de Nico',letter:'Me pediste que te llamara antes. Tu compañero pierde tiempo frenando y el equipo quiere culparte. Tengo las dos vueltas.',gift:{rapport:5,mood:4},
          offer:['Compartir las dos vueltas con el box',{rapport:12,control:2,energy:-7}],after:'Nico espera a que le confirmes que lo habéis arreglado antes de colgar.'},
        {say:'Cada uno defenderá su versión.',now:{fans:150,mood:-4},answer:'Entonces guarda bien la tuya. Las cámaras no graban todo.',
          later:'La otra mitad del vídeo',letter:'Aún tengo aquella grabación. Hoy tu equipo recorta la vuelta de otro piloto para pedirte que le ayudes. ¿Te suena?',gift:{rapport:-6,fans:100},
          offer:['Exigir que se publiquen las vueltas completas',{fans:600,rapport:-8,control:1}],after:'El vídeo completo dura dos minutos. Las disculpas de Nico, siete segundos.'}
      ]},
    {from:18,to:31,who:'Inés · Tu hermana',art:'family',title:'El derecho a cortar',
      lines:['La productora quiere mis cintas. En una estás llorando en el coche después de una carrera.',
        'Me acuerdo. Mamá se quedó conmigo hasta que se hizo de noche.','Yo también estaba ahí, detrás de la cámara. ¿Quién decide qué se enseña?'],
      paths:[
        {say:'Tú tendrás la última palabra sobre las cintas.',now:{family:8,fans:-100},answer:'Entonces te voy a enseñar la parte en que mamá nos hace reír.',
          later:'El montaje de Inés',letter:'He terminado la película. Nadie en casa ha tenido que esconderse de la cámara. Una revista quiere estrenar el tráiler.',gift:{family:6,mood:4},
          offer:['Estrenar el corto en el barrio con Inés',{family:8,fans:500,energy:-9}],after:'Inés deja los dos últimos asientos vacíos. Os quedáis de pie, mirando al público.'},
        {say:'Voy a contar mi versión con imágenes propias.',now:{fans:300,energy:-6},answer:'De acuerdo. Mañana te devuelvo la cámara. Las cintas se quedan aquí.',
          later:'La pregunta en directo',letter:'He visto tu documental. En la entrevista de hoy van a preguntarte por qué no salgo. Prefiero que no contestes por mí.',gift:{fans:200,family:-5},
          offer:['Pedir una entrevista en directo y sin guion',{fans:900,energy:-10,mood:-3}],after:'Se enciende la luz roja. Por primera vez no tienes a nadie escribiéndote las respuestas.'}
      ]},
    {from:27,to:42,who:'Lía · Piloto de MotoMini',art:'school',title:'Dos vueltas más',
      lines:['Todos dicen que freno tarde. Nadie me ha preguntado por qué.',
        'Te escucho.','Mi padre solo puede pagar dos tandas. Si voy despacio, a lo mejor no vuelvo. ¿Me ayudas a cambiar eso?'],
      paths:[
        {say:'Montaremos una beca. Yo buscaré tiempo para ti.',now:{energy:-9,mood:6},answer:'Entonces apunta a mi amiga también. Es más rápida que yo.',
          later:'Las primeras becadas',letter:'Las dos terminamos la escuela. Ahora somos instructoras. Si consigues la pista, nosotras ponemos las horas.',gift:{prestige:4,mood:6},
          offer:['Abrir una escuela gratuita con Lía',{fans:600,energy:-12,family:5}],after:'Lía tacha «prueba de selección» del formulario. Aquí todo el mundo tiene una segunda tanda.'},
        {say:'Te presentaré a una fábrica. Necesitan probar motos.',now:{rapport:6,mood:-3},answer:'Les enseñaré la libreta de mi padre. Tiene anotada cada frenada.',
          later:'La ingeniera de pruebas',letter:'Me contrataron por la libreta. Hemos construido una minimoto regulable para quienes todavía no llegan al suelo.',gift:{control:1,rapport:5},
          offer:['Montar un laboratorio de pruebas con Lía',{control:2,rapport:10,energy:-10}],after:'La primera prueba la hace una niña. Al parar apoya los dos pies en el asfalto y se ríe.'}
      ]},
    {from:35,to:47,who:'Inés · Tu hermana',art:'family',title:'Una fecha en el calendario',
      lines:['Estoy escribiendo mi primera obra. Quiero hacer el papel de mamá.',
        '¿Vas a contar aquella tarde en el coche?','Sí. Cuando por fin la estrene, ¿te guardo la butaca de al lado de papá? Puedo aceptar un no.'],
      paths:[
        {say:'Resérvala. Bloquearé la fecha ahora mismo.',now:{family:6,rapport:-4},answer:'Fila tres, asiento siete. Te lo dejo escrito en la primera página.',
          later:'Fila tres, asiento siete',letter:'Es esta noche. Me prometiste que vendrías. Papá ya ha preguntado tres veces si llevas la entrada.',gift:{mood:5},
          offer:['Llegar al estreno y cumplir la promesa',{family:15,mood:8,energy:-10}],after:'Cuando baja el telón, Inés sigue en personaje hasta que te ve de pie en la tercera fila.'},
        {say:'No puedo prometerlo. Grabaré la voz de mamá contigo.',now:{mood:5,energy:-4},answer:'Tráete aquel micrófono que usabas para grabar el sonido de las motos.',
          later:'La voz del patio de butacas',letter:'Se ha roto la pista de sonido. Tu grabación es la única copia. ¿Puedes entrar en directo desde el hotel?',gift:{family:4},
          offer:['Narrar la escena por teléfono',{family:10,fans:400,energy:-6}],after:'Se corta la llamada y de pronto oyes el aplauso en el mensaje que acaba de enviarte papá.'}
      ]},
    {from:46,to:51,who:'Berto · Mecánico',art:'pit',title:'El cajón de abajo',
      lines:['Al devolver las herramientas encontré las hojas de las piezas que fallaron. Están todas firmadas.',
        'También las de mis caídas.','Sí. La fábrica quiere comprarlas. Las escuelas también las han pedido, pero no pueden pagar.'],
      paths:[
        {say:'Que las escuelas puedan leerlas.',now:{rapport:-6,mood:6},answer:'Voy a borrar los nombres. Los fallos se quedan.',
          later:'Lo que aprendimos al caer',letter:'Llevamos meses estudiando tus hojas. Un grupo de estudiantes cree que puede corregir la vibración del prototipo.',gift:{prestige:4},
          offer:['Invitar al alumnado al último test',{control:2,fans:600,energy:-9}],after:'Berto le deja la llave del armario a la más joven. Ya sabe dónde mirar.'},
        {say:'Negociemos un puesto para tu aprendiz en la fábrica.',now:{rapport:6,energy:-4},answer:'Le he dicho que guarde la primera nómina. Yo todavía tengo la mía.',
          later:'El nombre en el carenado',letter:'Mi aprendiz ha terminado su primera moto. En el prototipo hay una pieza con tu dorsal grabado por dentro.',gift:{rapport:6},
          offer:['Validar el prototipo de la nueva generación',{setup:3,rapport:10,energy:-11}],after:'En el informe hay dos firmas. La primera es la de quien hizo la pieza.'}
      ]}
  ]
  const intent=r=>r?.scene?.intent??r?.decision
  // Las fotografías y películas conservan la edad del acontecimiento al releerlo.
  const E=typeof module==='undefined'?Era:require('./era')
  const calendar=s=>E.rounds(s)===4?threads:threads.map(t=>({...t,original:t.from,from:E.key(s,t.from),to:E.key(s,t.to)}))
  const ageAt=chapter=>12+2*Math.floor((chapter-1)/4)
  const stage=years=>years<16?0:years<22?1:years<30?2:3
  const birthdays={16:'dieciseis',22:'veintidos',30:'treinta'}
  function filmFile(s,id){
    if(id!=='podio')return id
    const podium=s.history.find(r=>r.pos>0&&r.pos<=3)
    const season=podium?.season??s.season
    return id+(stage(E.age({...s,season}))||'')
  }
  const number=E.now
  const fork=s=>calendar(s).find(x=>x.from===number(s))
  const path=(s,thread)=>thread.paths[s.history[thread.from-1]?.reply]
  function echo(s){
    const thread=calendar(s).find(x=>x.to===number(s))
    const route=thread&&path(s,thread)
    if(route)return {thread,route,alternatives:returns[thread.original||thread.from][thread.paths.indexOf(route)]}
  }
  // Cada respuesta lleva su propia continuación. Los costes de las dos alternativas
  // proceden de la misma ronda para conservar el equilibrio deportivo.
  const returns={
    1:[
      ['Pedir un adhesivo pequeño para el carenado','Me cabe justo al lado del dorsal.','Pasar el día ayudando en el taller','Dejo un mono limpio junto a la puerta.'],
      ['Pedir que saquen el banco del anuncio','Han aceptado. Guardaré una foto para casa.','Ir con papá a despedirme del banco','Lleva un metro. Quiero ver cuánto has crecido.']],
    6:[
      ['Pedir una sesión a solas con el ingeniero','Te mando las dos vueltas por privado.','Revisar con mi compañero dónde pierde tiempo','Ha pedido dos sillas delante del monitor.'],
      ['Negarme a apoyar al equipo con ese vídeo','Entendido. Voy a guardar una copia por si acaso.','Comparar la grabación con el otro piloto','Os dejo la tarjeta con la vuelta entera.']],
    18:[
      ['Pedir que el tráiler muestre solo las carreras','La revista tendrá treinta segundos de motor y ni un salón.','Ver el corto en casa antes de estrenarlo','Entonces el primer pase será en el sofá.'],
      ['Pactar que solo hablaremos del rodaje en pista','Gracias. Me quedo tranquila.','Cancelar la entrevista y llamar a Inés','Dame un minuto. Me voy a sentar en la terraza.']],
    27:[
      ['Buscar apoyos para las becas en familia','Tu hermana ya ha conseguido dos cascos.','Aplazar la escuela hasta mi retirada','Te guardamos las llaves de la pista.'],
      ['Presentar la minimoto en el taller de casa','¿Le avisamos a tu padre? Le va a encantar el asiento.','Guardar el prototipo hasta mi retirada','Para entonces ya tendremos la segunda versión.']],
    35:[
      ['Avisar a Inés y pedirle otra fecha','Gracias por decírmelo. Nos queda otra función el sábado.','Apagar el móvil y entrenar sin avisar','Te esperé hasta que se apagaron las luces.'],
      ['Avisar a Inés y pedirle otra fecha','Hoy leeré yo el texto. El sábado probamos tu voz.','Apagar el móvil y entrenar sin avisar','Al final leí el texto con el teléfono en la mano.']],
    46:[
      ['Reservar la moto para mi último entrenamiento','Avisaré al alumnado. Hoy os toca a la moto y a ti.','Enviar mis notas y dejarles el banco libre','Tu carpeta ya está en la mesa del laboratorio.'],
      ['Dejar la prueba en manos de su diseñador','Se ha puesto el casco antes de que terminara la frase.','Ir al taller a felicitar al aprendiz','Ha puesto la pieza bajo una lámpara para enseñártela.']]
  }
  function rewrite(s,event){
    const letter=echo(s)
    if(!letter)return event
    const {route,thread,alternatives:a}=letter
    const costs=(thread.original||thread.from)===35?[{family:-3,mood:-4,energy:10},{family:-14,mood:-7,setup:4,corner:1}]:[event[3][1],event[4][1]]
    return [route.later,route.letter,route.offer,[a[0],costs[0]],[a[2],costs[1]]]
  }
  function journal(s){
    return calendar(s).flatMap(thread=>{
      const route=path(s,thread)
      if(!route)return []
      const waiting=number(s)===thread.to&&(s.phase==='life'||s.beat==='personal')
      const receipt=waiting?undefined:s.history[thread.from-1].receipt
      const result=s.history[thread.to-1]
      const decision=result?.decision||(number(s)===thread.to?s.message:'')
      return [{thread,route,receipt,decision,fulfilled:decision===route.offer[0]}]
    })
  }
  // Las salidas se calculan con decisiones confirmadas. Nunca se presupone una
  // respuesta al abrir una partida anterior a la versión que añadió las cartas.
  function missedShow(s){
    return s.history[E.key(s,47)-1]?.decision==='Apagar el móvil y entrenar sin avisar'
  }
  function endings(s,legacy,catalogue=false){
    const did=(...choices)=>s.history.some(r=>choices.includes(r.decision))
    const pair=(from,i)=>{
      const thread=threads.find(t=>t.from===from)
      return s.history[E.key(s,from)-1]?.reply===i&&s.history[E.key(s,thread.to)-1]?.scene?.offer===true
    }
    const home=pair(1,0)||pair(1,1)||pair(35,0)||pair(35,1)||did('Cumplir mi palabra','Releerla con papá','Repetir aquel ritual')
    const last=s.history.at(-1),first=s.name.split(/\s+/)[0]
    const offers=[
      ['school','La segunda tanda','Abrir la escuela con Lía','school',
        pair(27,0)||did('Fundar la escuela juntos')||did('Dar una clase','Ser su mentor')&&did('Diseñar la escuela','Invitar al alumnado al último test'),
        'Has unido la enseñanza y el acceso a la pista.',
        'Lía vacía una caja de cascos sobre el banco. Un niño mira el reloj y pregunta cuánto cuesta otra tanda.',
        'Lía','Díselo tú. A mí todavía me cuesta creerlo.','Hoy puedes rodar hasta que te canses.',
        'Cuelgas el cronómetro en la pared, de cara al ladrillo. Primero hay que aprender a disfrutar.'],
      ['team','Dos motos iguales','Fundar una escudería con Nico','nico',
        pair(6,0)&&did('Brindar por los dos','Escuchar a todos','Enseñarle mis secretos')||pair(6,1)&&did('Brindar por los dos'),
        'Tú y Nico aprendisteis a compartir la verdad de una vuelta.',
        'Nico llega con dos carenados sin pintar y un contrato. Has leído la letra pequeña tres veces.',
        'Nico Weber','¿Qué falta ahora?','Una cláusula. Los dos pilotos tendrán exactamente la misma moto.',
        'Nico te tiende el rotulador. Es la primera vez que firmáis en el mismo lado de la hoja.'],
      ['factory','El otro lado del muro','Dirigir el desarrollo de una moto','pit',
        pair(27,1)||pair(46,1)||s.rapport>=75&&did('Formar a su aprendiz','Probar una nueva horquilla','Ayudar al próximo piloto'),
        'La fábrica ha visto cómo trabajas junto al equipo.',
        'El lunes te entregan una acreditación nueva. Te acercas al muro sin casco. La primera moto entra antes de tiempo.',
        'Berto','¿Le decimos qué ha hecho mal?','Primero pregúntale qué ha sentido en las manos.',
        'En tu mesa hay una libreta limpia. Escribes el nombre de quien conduce antes que el tiempo por vuelta.'],
      ['broadcast','A micrófono abierto','Contar el Mundial desde la cabina','press',
        did('Hacer la prueba')&&(s.fans>=10000||pair(18,1))||pair(35,1)&&pair(18,1),
        'Tu voz ha encontrado una audiencia fuera de la pista.',
        'Desde arriba apenas se distinguen los dorsales. El productor cuenta hacia atrás con los dedos.',
        'Inés','¿Vas a contar quién ha hecho la pole?','Espera. Mira la última fila. Ayer esa familia vendió su furgoneta para llegar aquí.',
        'En la curva uno, todo el mundo sigue a la cabeza. Tú consigues que una cámara se quede atrás.'],
      ['home','Los domingos de vuelta','Volver al taller de la familia','taller',
        home&&s.family>=60&&(!missedShow(s)||did('Anunciarlo con mi familia')),
        'Has hecho sitio para tu familia y conservas su confianza.',
        pair(1,1)?'El banco que recuperaste a los dieciséis sigue en su sitio. Apoyas la mano sobre la muesca que marca tu altura cuando lo vendisteis.':pair(1,0)?'Conservas la llave de latón. Veinticinco años después, la puerta sigue atascada. Tiras hacia ti.':'El domingo te despiertas antes que el despertador. En vez del mono de cuero, te pones el del taller.',
        'Papá','¿A qué hora sale el avión?','He venido andando. Y esta tarde vuelvo a pie.',
        'Inés entra con una radio bajo el brazo. Hay carrera. Los tres discutís cada adelantamiento hasta que se enfría el café.'],
      ['champion','La curva de tu nombre','Dedicar una curva en Valencia','cup',
        legacy.gp>=1,
        'Has conquistado el campeonato de MotoGP.',
        'El circuito ha tapado una placa con una sábana. Te piden que elijas a alguien para descubrirla.',
        'Papá','¿Y si se me engancha en los tornillos?','Tira hacia ti, como la puerta del taller.',
        'Debajo de tu nombre y del dorsal '+s.number+' hay una frase que pediste grabar en pequeño. «Aquí también me caí».'],
      ['rebuild','El día que volví','Acompañar a pilotos en recuperación','recovery',
        s.history.some(r=>r.skip)||s.history.filter(r=>r.crash).length>=2,
        'Conoces el tiempo que cuesta volver después de una lesión.',
        'Una piloto espera en el pasillo con el casco en las rodillas. Lleva dos meses sin atreverse a entrar al box.',
        'Piloto','¿Y si tengo miedo al llegar a la curva?','Podemos ir a verla andando. La moto se queda aquí.',
        'Al regresar deja el casco en el banco. Mañana habéis quedado otra vez.'],
      ['road','Kilómetro cero','Salir de viaje sin calendario','sunset',
        true,'Esta vez el destino lo eliges tú.',
        'Al amanecer, paras en una gasolinera. Nadie ha puesto una pizarra en el arcén. No sabes cuántos kilómetros llevas.',
        'Papá','¿Dónde estás, '+first+'?','No lo sé. Hay mar. Voy a quedarme un rato.',
        last?.crash?'Te costó meses regresar a la moto después de la caída. Hoy no tienes que demostrarle nada a nadie.':'Guardas el móvil. Después de tantos años, dejas pasar a la primera moto que te alcanza.'],
      ['club','La llave del circuito','Hacerte cargo del karting del barrio','school',
        true,'El barrio busca a alguien que mantenga abierta la pista.',
        'El viejo karting vuelve a abrir con tres vecinos, un compresor prestado y tu primer dorsal en la entrada.',
        'Inés','¿Y cómo vas a conseguir que venga gente?','Escucha.',
        'Del otro lado de la verja llegan las ruedas de una bicicleta. Luego otra. Abres veinte minutos antes de hora.']
    ]
    return offers.filter(row=>catalogue||row[4]).map(([id,title,action,art,,why,scene,who,line,response,close])=>
      ({id,title,action,art,why,scene,who,line,response,close}))
  }
  function coda(s){
    const start=s.history[0]?.decision
    const memory=start==='Aprender con papá'?'En el bolsillo llevas la primera hoja de reglajes de papá.':
      start==='Rodar con mis amigos'?'Tus amigos han vuelto a dibujar con tiza la frenada de la curva dos.':'En la funda del casco guardas la foto de la primera parrilla de Valencia.'
    const personal=s.partner&&s.love>=60?s.partner+' te aprieta la mano. Por fin podéis elegir juntos el próximo domingo.':
      s.partner?'Le has pedido a '+s.partner+' una tarde para hablar de lo que quedó pendiente.':
      s.breakups?'Por la noche escribes una carta a quien tantas veces esperó tu vuelta. La guardas sin enviar.':
      s.family<40?'En el teléfono hay una llamada de casa. Esta vez devuelves la llamada.':'Al anochecer llega una foto de familia al grupo del taller.'
    return memory+' '+personal
  }
  return {E,calendar,intent,ageAt,stage,birthdays,filmFile,threads,number,fork,path,echo,rewrite,journal,missedShow,endings,coda}
})()
if(typeof module!=='undefined')module.exports=Story
