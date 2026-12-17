// Cada escena contiene interlocutor, dos intervenciones, réplica del piloto
// y las tres reacciones posibles. La numeración coincide con la campaña.
const Dialogue=(()=>{
  const script=typeof module==='undefined'?Story:require('./story.js')
  const dad='Papá',sis='Inés · Tu hermana',tech='Berto · Mecánico',press='Alma · Periodista',coach='Cruz · Entrenadora',nico='Nico Weber',engineer='Mara · Ingeniera'
  const scenes=[
    [dad,'Sujeta el dorsal por esa esquina. ¿Te tiembla la mano?', '¿Y si mañana todos son más rápidos que yo?', 'Pues mañana sabremos por dónde empezar. ¿Qué hacemos con esta tarde?',
      'Toma la llave del diez. La primera vuelta de la tuerca la das tú.','Diles que te esperen en la curva dos. Allí se aprende a mirar lejos.','Te despertaré cuando huela a tostadas. Ahora deja el casco en la silla.'],
    [sis,'La gente del equipo quiere grabar la cocina. Hasta han escrito lo que tengo que decir.', '¿Qué pone en el papel?', 'Que siempre supe que ibas a ganar. Ayer te gané yo en bici.',
      'Saldré si me dejan contar lo de la bici.','Perfecto. Pongo tu vuelta en el proyector del cole.','Hoy hacemos tortitas sin público.'],
    [coach,'Mira ese charco. En seco ni siquiera sabes que ahí hay un bache.', '¿Quieres que pase por encima?', 'Quiero que decidas cuánto necesitas saber antes del domingo.',
      'Suelta los hombros y sigue mi rueda.','Pon la curva del gas encima de la de ayer. Ahí lo tienes.','Mañana miraremos el asfalto a pie.'],
    [sis,'Si miras a la izquierda del escenario me verás entrar disfrazada de árbol.', 'Pensaba que te habían dado una frase.', 'Tres. Y llevo un mes diciéndoselas al espejo.',
      'Te he guardado el asiento donde mejor se ven las ramas.','Te mandaré el vídeo. La próxima vez avísame antes de que guarde sitio.','Aplaude fuerte. Con la cabeza de árbol casi no oigo.'],
    [dad,'He cosido tu nombre en la bolsa. Dentro tienes dinero para el autobús de vuelta.', '¿Y si quiero volver el primer día?', 'Me llamas. Eso también es parte del trato.',
      'Escríbeme cuando llegues. Aunque sea tarde.','He hablado con el dueño de la pista. Nos abre antes del desayuno.','Los viernes te recojo yo. Tú intenta dormir en el coche.'],
    [nico,'En la foto parece que me echas de la pista.', 'Tú ya estabas frenando antes de que yo girara.', 'En la foto tampoco se ve eso. Ahora todo el colegio cree que nos odiamos.',
      'Vamos a verla juntos, fotograma a fotograma.','Han empezado a insultarme. Espero que sepas cómo parar esto.','Cuando lo enciendas, llámame.'],
    ['Mamá','Si calculas cuánto tarda la moto en hacer una vuelta, ya tienes el primer ejercicio.', 'Berto me ha dicho que el carenado nuevo cambia el tiempo.', 'Entonces vas a tener que hacer el ejercicio dos veces.',
      'Mañana me enseñas cómo se calcula el rebufo.','Voy a guardar los libros en la furgoneta.','Pásame el lápiz. Tú dicta y yo apunto.'],
    ['Ari · Compañera','Te gano en la entrada y tú me sacas cuatro metros al salir.', '¿Quieres intercambiar mapas?', 'Quiero que el año que viene volvamos a tener dos motos en este box.',
      'Mira la línea azul. Aquí es donde empiezo a abrir gas.','Entiendo. Pondré la pantalla del otro lado.','Dos vueltas detrás de ti y dos detrás de mí.'],
    [dad,'El dueño de la tienda ha puesto un cartel enorme en la puerta.', '¿De verdad tengo que sonreír así?', 'También puedes pedirle otro trato. Ha venido a hablar contigo.',
      'Léelo despacio antes de firmar.','Seis tardes libres. Eso también vale dinero.','Nos queda gasolina para el fin de semana. Ya veremos el lunes.'],
    ['Leo · Tu hermano','La raya azul la he pintado con el pincel de los deberes.', 'Me van a pedir que la tape con una pegatina.', '¿Y si me dejas ver el casco antes de que lo decidan?',
      '¡Se ve desde la grada!','Guardamos el dibujo para cuando puedas elegir.','Déjame el gris. Podemos hacer que la raya rodee el logo.'],
    [coach,'Hay una niña que viene a mirar desde la verja todos los miércoles.', '¿No tiene moto?', 'No sabe si la dejarían entrar. A ti también te costó preguntar.',
      'Le he dicho que traiga guantes. Los de repuesto son tuyos.','Lo pondremos antes de la clase.','Entiendo. Hoy las primeras vueltas las daré yo con ella.'],
    [tech,'Hay un hombre con acreditación del Mundial en la grada de enfrente.', '¿Crees que está mirando mis tiempos?', 'Ahora mismo está comiendo un bocadillo. A mí me preocupa tu última marcha.',
      'Bien. Pero vigila el corte al final de recta.','Así sabremos si lo de ayer fue casualidad.','Yo vigilo al del bocadillo. Tú despeja la cabeza.'],
    [dad,'Han dejado dos cajas delante de tu habitación.', 'Creía que te haría ilusión recuperar el espacio.', 'No encuentro el rollo de cinta. Llevo media hora fingiendo que lo busco.',
      'Tienes una llave de casa dentro de la bolsa.','Voy a volver a poner las cajas en el trastero.','Escribe tu nombre en los yogures. Hazme caso.'],
    [press,'Tu equipo dice que la moto es perfecta. Tú llevas dos carreras entrando con los antebrazos duros.', '¿Lo estás grabando?', 'Todavía no. Si quieres hablar, empezamos cuando tú digas.',
      'Lo dejo como declaración oficial.','Mañana te van a preguntar por cada palabra.','Apago esto. La puerta de ingeniería está al fondo.'],
    [tech,'La horquilla vuelve demasiado deprisa. La rueda casi se despega del suelo.', '¿Puedes arreglarlo antes de salir?', 'Puedo cambiarla. Arreglarlo lo sabremos después.',
      'Te espero dentro de tres vueltas.','Vuelvo a las medidas de la libreta.','Te guardo la moto con los calentadores puestos.'],
    [sis,'Nadie ha dicho nada de una fiesta. Yo solo he llamado para saber si te gusta la tarta de limón.', '¿Cuánta gente hay escuchando?', 'Unas veinte personas que acaban de dejar de hablar.',
      'Pues ven deprisa, que ya se derriten las velas.','Voy a congelarte un trozo. Otra vez.','Te ponemos en la punta de la mesa. Usa los auriculares.'],
    ['Ari · Piloto','Nos han dado cinco minutos para hablar del asfalto en la salida de boxes.', '¿Cinco minutos para todos?', 'Y la mitad la van a gastar explicándonos por qué ha costado tanto conseguir la reunión.',
      'Empieza por la junta de cemento. Nosotros te apoyamos.','Imprime las gráficas grandes.','Descansa. Esta vez voy a hablar yo.'],
    [press,'La productora quiere empezar la película antes de que suene el despertador.', '¿Quién les ha dicho que pueden entrar en casa?', 'Aún nadie. Por eso he venido sin cámara.',
      'Antes de rodar, necesito hablar con tu familia.','Quedamos en la puerta del garaje.','Les diré que hay cosas que no se venden.'],
    [coach,'He arrancado la minimoto a la tercera. Todavía huele a aceite dulce.', 'Me acuerdo de que no llegaba al suelo.', 'Ahora el problema va a ser dónde metes las rodillas.',
      'Te dejo el casco de entonces para la foto.','Me llevo el caballete a la pista grande.','Voy a abrir la verja. Hay gente esperando desde las ocho.'],
    ['Ari · Compañera','Han pedido que me lleves a rueda. No quería que te enteraras por la pizarra.', '¿En qué curva pierdes el tiempo?', 'En la primera. Después pienso en ella durante toda la vuelta.',
      'Ponte delante. Prometo no meter la rueda.','Voy a salir unas vueltas más tarde.','Señálame la referencia cuando pases andando.'],
    [tech,'La nueva tiene cuatro caballos más. La vieja lleva tu postura marcada en el asiento.', '¿Con cuál te quedarías tú?', 'A mí me pagan por quitar tornillos. Lo difícil es decidir a qué moto se los ponemos.',
      'Dame una noche para conocerla.','Ya sé qué tornillo tocar primero.','Deja las llaves de las dos en la mesa.'],
    ['Ari · Compañera','Dentro de diez minutos va a llover. Mi mecánico todavía tiene la rueda en la mano.', 'Solo hay una moto a temperatura.', 'Sí. Y casualmente lleva tu número en el depósito.',
      'Gracias. Te traeré la presión exacta.','Corre. Por lo menos que uno vuelva con datos.','Vamos a tener gomas para mañana.'],
    [tech,'Mi hijo ha visto el vídeo del box. Me ha preguntado por qué se ríen todos de mí.', 'Pensaba que te hacía gracia.', 'Cuando lo vimos aquí, sí. En el patio del colegio es otra cosa.',
      'Me basta con que él vea que has dado la cara.','Voy a pedir que lo quiten. Ven conmigo.','Hoy prefiero que me dejes trabajar en silencio.'],
    [dad,'La silla plegable la tienes en la furgoneta. Este domingo me quedo en casa.', '¿He hecho algo?', 'Llevamos meses hablando solo de tiempos. ¿Sabes que he aprendido a hacer pan?',
      'Trae harina. La otra vez se me quemó la corteza.','Esta vez me siento donde no se ve el crono.','Si algún día te sobra una tarde, ya sabes dónde estoy.'],
    [engineer,'En la gráfica hay un escalón cada vez que sueltas el freno.', 'Llevo media vida haciendo eso.', 'Mejor. Tendremos media vida de datos para comparar.',
      'Vamos al simulador. Hoy no mires el tiempo.','Guardaré las gráficas por si cambias de idea.','Una tanda cada uno. Después me cuentas qué sientes.'],
    [sis,'¿En qué ciudad estás?', 'Espera, que tengo la tarjeta del hotel en el bolsillo.', 'Te lo pregunto porque llevas tres días mandando la misma foto del aeropuerto.',
      'Pon el móvil en silencio. Yo aviso a mamá.','Por lo menos enseña algo que no sea la puerta de embarque.','Te paso con papá. Está haciendo pan otra vez.'],
    ['Lía · Piloto de MotoMini','Me he escrito las curvas en el guante. Pero cuando agarro el manillar no las veo.', 'Yo me las repetía dentro del casco.', '¿Y si se me olvida el orden al salir?',
      '¿Puedo caminar la pista contigo?','Te mando el vídeo. Mi padre lo grabó desde la grada.','Voy a probar lo del casco.'],
    [tech,'Hemos tenido que usar la impresora de contratos para los mensajes de la grada.', '¿Quién ha escrito en la esquina?', 'Un chaval que ha gastado todo el papel dibujando tu casco.',
      'Tienes sobres en el segundo cajón.','Déjame apartar los que llevan palabrotas.','Cierro la puerta. Nadie entra hasta la salida.'],
    [coach,'El karting cierra el lunes. Ya se han llevado las máquinas de refrescos.', '¿Qué van a hacer con la pista?', 'Si reunimos dinero, al menos podremos pagar el alquiler hasta diciembre.',
      'Todavía tengo el teléfono de todos los que corrieron aquí.','Lo ponemos en la subasta al final de la noche.','Te guardaré un trozo del piano.'],
    [nico,'Estás buscando el vértice un metro antes de donde está.', '¿Desde cuándo regalas décimas?', 'Desde que me aburre verte cometer el mismo error.',
      'Dos vueltas. Después vuelvo a ser tu rival.','Prueba una marcha más larga, entonces.','No te preocupes. La curva va a seguir ahí.'],
    [sis,'La revista ha traído una mesa de comedor para la foto.', 'En casa siempre cenábamos en la cocina.', 'Se lo he dicho. Dicen que la cocina de verdad es demasiado pequeña.',
      'Por lo menos voy a elegir la ropa.','Me llevo a papá a la cafetería.','He traído las cartas. Papá quiere revancha.'],
    [engineer,'La mitad del box quiere un desarrollo largo. La otra ha empezado a desmontar la rueda.', '¿Tú en qué mitad estás?', 'En la que va a tener que explicar el resultado el lunes.',
      'Voy a buscar una pizarra.','De acuerdo. Escribe las medidas y fírmalo.','Que decida el cronómetro mientras duermes.'],
    [coach,'Antes saltabas de la cama. Ahora esperas a que se caliente el suelo.', 'Me duelen músculos que no sabía que tenía.', 'Entonces vamos a cambiar el invierno antes de que el invierno te cambie a ti.',
      'Mañana sin alarma. Es una orden.','Quitaremos kilómetros y repetiremos gestos.','Te mando el material a casa.'],
    [press,'Tienes tres minutos de prueba. Imagina que se ha caído el favorito.', '¿Y si se me escapa una palabrota?', 'Tenemos siete segundos de retraso. Lo que no tenemos es a alguien que entienda esa caída.',
      'Cuando se encienda la luz roja, mira la pista.','Te guardo la grabación.','Tendré que explicar yo lo que hace el tren delantero.'],
    [sis,'He encontrado el calendario de aquel verano. Habías rodeado agosto entero.', 'Pensaba que lo habías tirado.', 'Lo uso de marcapáginas. Cada vez que leo, vuelves a prometerlo.',
      'Voy a comprar billetes sin seguro de cancelación.','Dime qué mitad. Esta vez lo escribes tú.','Guárdate el calendario. Yo ya me lo sé de memoria.'],
    [nico,'En la foto de nuestra primera parrilla sales con los ojos cerrados.', 'Tú llevas el casco al revés.', 'Me retiro este año. Si vienes a cenar te cuento por qué.',
      'Pido una mesa lejos de los fotógrafos.','Voy a colgarlo junto a aquella foto.','No cambias. Acuérdate de abrir los ojos esta vez.'],
    [engineer,'Quieren que enseñes el circuito a quien puede ocupar tu asiento.', '¿Sabe que me lo han pedido?', 'Está fuera. Lleva diez minutos intentando decidir si llama a la puerta.',
      'Pasa. Hemos dejado un sitio en la mesa.','Le prepararé un archivo con las vueltas.','Entendido. Hoy saldréis en tandas distintas.'],
    [tech,'Los de naranja se han hecho ochocientos kilómetros en autobús.', '¿Cuánto tiempo tenemos antes de salir?', 'El suficiente para que se te enfríen los neumáticos si les firmas a todos.',
      'Quito la cuerda. Tú vigila que no toquen el escape.','Les digo que esperen a la bandera.','Te han visto. Escucha cómo gritan.'],
    [dad,'En el tablón de vuelos pone que aterrizas a unos pocos kilómetros de aquí.', 'Solo es una escala.', 'Yo solo te decía que hemos hecho comida de sobra.',
      'No toques el timbre. Entra por el taller.','Te guardo tu parte.','Voy a buscar el vídeo de la última vez que corriste allí.'],
    [dad,'Dicen que van a poner la moto detrás de un cristal.', '¿Te da pena que se la lleven?', 'Me da pena que alguien la mire y no sepa lo que costaba arrancarla.',
      'Entonces que pongan una grabación del motor.','Puedo hacer sitio junto a la ventana.','Haremos grupos pequeños. Aquí no caben más de seis.'],
    [engineer,'Los nuevos acaban de inventar una manera muy rara de frenar.', 'Eso decía mi primer mecánico de mí.', 'Por eso te he traído una moto sin reglajes guardados.',
      'Hoy tú preguntas y ellos enseñan.','Voy a mezclar las dos curvas de presión.','Vamos a ver cuánto aguanta tu vieja referencia.'],
    [coach,'El ayuntamiento cede el terreno. No hay valla, ni garaje, ni luz.', '¿Y qué hay?', 'Una recta de ciento veinte metros. El doble de lo que tuvimos tú y yo.',
      'Trae papel cuadriculado. Empieza por el primer viraje.','Dile a tu padre que necesitamos su cinta métrica.','Pediré que nos guarden la parcela.'],
    [tech,'No te he llamado para que vengas. Necesito saber si el ruido venía de la izquierda.', '¿Qué hora es allí?', 'Las tres. Creo que se ha roto la cafetera antes que la moto.',
      'Vale. Entra por la puerta de carga.','Por favor, que esta vez haya algo caliente.','Cuando despiertes tendrás un mensaje.'],
    [coach,'Te has quitado el guante con los dientes.', 'La cremallera se atasca.', 'Ya. Y ayer se atascó la botella de agua. ¿Qué hacemos con la próxima tanda?',
      'Hoy paramos a la primera señal.','Le pediré a Mara que mida el ángulo de la muñeca.','Voy a quedarme en el muro. Si levantas la mano, se acaba.'],
    [sis,'Siete días en blanco. He hecho una captura por si desaparecen.', '¿De verdad se ha cancelado la gira?', 'De verdad. Y todavía no se lo he dicho a nadie.',
      'Elige playa o montaña antes de que llame mamá.','Te consigo un local. Esta vez cabremos todos.','Si preguntan, no sé dónde estás.'],
    [tech,'El lunes devuelvo mi pase. Hay que elegir quién se queda con el carro de herramientas.', 'Pensaba que te lo llevarías a casa.', 'En casa tengo otro. Este es para quien tenga que escucharte después de una caída.',
      'Enséñale a mirar los guantes antes que la moto.','Le mandaré una lista de tus manías.','Tu padre todavía me debe una llave del diez.'],
    [sis,'Llevo un minuto al teléfono y lo único que oigo es viento.', 'Es que estoy viendo cómo se hace de noche.', 'Si quieres nos quedamos así otro rato.',
      'Buenas noches. Mañana me cuentas de qué color era el cielo.','Voy a abrir la ventana para que oigas el de aquí.','Te dejo ver las vueltas. No te acuestes tarde.'],
    [engineer,'Han reservado la pista para el lunes. Es el último invierno que vamos a trabajar juntos.', 'No lo había contado así.', 'A mí me ha pasado al pedir las piezas para el año que viene.',
      'Haré que traigan una sola moto.','Pásame tus medidas antes del domingo.','Ya sé qué configuración darte.'],
    [press,'Me han llegado tres fechas para tu retirada. Una es el día de mi cumpleaños.', 'Todavía no se lo he dicho a todo el equipo.', 'Dime cómo quieres que se enteren. Puedo esperar.',
      'Voy a reservar la primera fila para ellos.','Ensayamos una vez y luego grabamos.','Guardaré la pregunta para el domingo.'],
    [dad,'La primera página de la libreta tiene una mancha de aceite.', 'Pensé que la habíamos perdido en Valencia.', 'Debajo de la mancha pone que un día ibas a aprender a frenar.',
      'Pasa la hoja. La segunda tiene la misma mancha.','Deja mi letra tal como está.','A ver si el ordenador entiende mis dibujos.'],
    [engineer,'El año que viene este motor seguirá aquí. Tú no.', '¿Quieres que lo pruebe de todas formas?', 'Quiero que la próxima persona no tenga que aprender lo que a ti te costó una temporada.',
      'Voy a llamarla para que te vea rodar.','De acuerdo. Hoy trabajamos para ti.','Toda la fábrica te espera junto a la puerta.'],
    [dad,'¿Te tiembla la mano?', 'Eso me lo preguntaste antes de mi primera carrera.', 'Entonces me preocupaba que se torciera el dorsal. Ahora quiero saber si te apetece salir.',
      'Ven aquí. La moto puede esperar un minuto.','Escucha. Se saben tu nombre desde la primera fila hasta la última.','Cuando abras los ojos, estaré en el muro.']
  ]
  const recovery=['Cruz · Entrenadora','Tienes el casco puesto y ni siquiera has pasado por la revisión.', 'Si me lo quito, siento que ya he perdido.', 'Déjalo aquí. Yo te lo guardo hasta que te den el alta.',
    'Empezamos con el equipo de recuperación.','He llamado a casa. Vienen a por ti.','Berto te ha dejado un sitio tranquilo en el box.']
  function scene(s){
    const recovering=s.phase==='event'?s.health<65:!!s.scene?.recovery
    const episodes=typeof module==='undefined'?Episodes:require('./episodes.js')
    const chapter=episodes.pick(s,recovering)
    if(chapter)return chapter.lines
    if(recovering)return recovery
    const n=script.number(s)
    const base=scenes[n-1]
    if(n===36&&s.history[5]?.reply===0)return [nico,'Cuando hicimos el pacto te di el teléfono de mi madre. Aún lo tiene apuntado en la nevera.', '¿Sigue viendo las carreras?', 'Todas. Me retiro este año y quiere que vengas a cenar.',...base.slice(4)]
    if(n===36&&s.history[5]?.reply===1)return [nico,'Nos hemos pasado la vida contando versiones distintas de la misma curva.', 'Nunca te pregunté si te hice daño.', 'Solo en el orgullo. Me retiro este año. ¿Cenamos sin cámaras?',...base.slice(4)]
    if(n===16&&s.history[3]?.decision==='Estar en primera fila')return [sis,'¿Recuerdas cuando aplaudiste de pie al árbol de la función?', 'Nadie más tenía tres frases y tantas ramas.', 'Esta vez somos veinte esperando para aplaudirte. ¿Vendrás?',...base.slice(4)]
    if(n===16&&s.history[3]?.decision==='Buscar la vuelta perfecta')return [sis,'Esta vez no he reservado sitio. Aquella butaca vacía me dio una rabia…','Me sé tus tres frases de memoria. Vi la función en el autobús.', 'Pues hoy hay tarta en casa. Me gustaría verte al otro lado de la mesa.',...base.slice(4)]
    if(n===35&&s.history[15]?.decision==='Acudir a la cena')return [sis,'Todavía tengo un trozo de tarta en el congelador.','¿La de limón? ¿De hace tantos años?','Sí. Ese día me prometiste un agosto entero contigo.',...base.slice(4)]
    if(n===47&&script.echo(s)){
      const live=s.history[34].reply===1
      return [sis,live?'He probado el sonido tres veces. Me falta tu voz.':'Papá se ha puesto corbata. Está junto a tu butaca.',
        live?'¿Y si se corta la llamada en mitad de la escena?':'No creía que te fueras a acordar del número.',
        live?'Seguimos sin ti. Pero necesito saber si vas a intentarlo.':'Fila tres, asiento siete. Lo escribí el día que me dijiste que vendrías.',
        base[4],'Gracias por decírmelo. Nos queda otra función el sábado.','Te esperé hasta que se apagaron las luces.']
    }
    if(n===49&&script.missedShow(s))return [sis,'¿De verdad quieres que me entere de tu retirada por la tele?', 'Inés, lo del estreno… No supe cómo decirte que no iba a ir.', 'Un mensaje habría bastado. Esta vez dime si quieres que esté contigo.',
      'Voy a ir. Y después vas a ver la obra entera, aunque tengamos que hacerla en el salón.','Lo veré cuando esté preparada.','Avísame tú cuando acabe.']
    if(n===49&&s.history[46]?.scene?.recovery&&s.history[34]?.reply!==undefined)return [sis,'Papá te grabó la función entera desde la tercera fila.', 'Ojalá me hubieran dejado salir de la clínica.', 'Esta vez voy yo a verte. Dime cómo quieres despedirte.',
      'Nos vemos en primera fila.','Llevaré la cámara de entonces.','Te espero en el muro.']
    if(n===50&&s.history[0]?.scene?.intent==='Aprender con papá'){
      const memory=['','la tiza de la primera curva','el sonido del motor','las manetas que ajustamos'][s.seed%4]
      return [dad,'Mira lo que apuntaste en Valencia. ¿Te acuerdas de '+memory+'?', 'Me acuerdo de tus manos. Y de que te temblaban un poco.', 'Era la primera vez que te veía salir a pista con un dorsal.',...base.slice(4)]
    }
    if(n===50&&script.intent(s.history[0])==='Aprender con papá')return [dad,'¿Te acuerdas de la llave del diez?', 'Me dejaste dar la primera vuelta de la tuerca.', 'Y en la libreta escribiste que algún día me ibas a enseñar tú a mí.',...base.slice(4)]
    if(n===40&&!s.history.some(r=>r.pos&&r.pos<=3))return [dad,'Quieren tu primera moto para el museo.', '¿Incluso sin podios?', 'Dicen que hay que enseñar cuánto cuesta llegar a una parrilla.',...base.slice(4)]
    return base
  }
  function life(s){
    const game=typeof module==='undefined'?Game:require('./engine.js')
    const [label,,option]=game.relationship(s)
    const p=s.partner||option[2]
    const lines={
      'La foto que falta':['Tengo trescientas fotos tuyas y ninguna en la que salgamos los dos.','¿Le pedimos a alguien que nos haga una?','¿Y si después guardamos la cámara un rato?'],
      'Una noche sin cobertura':['He comprobado que allí no hay ni una raya de cobertura.','Berto va a pensar que me he perdido.','¿Podríamos perdernos juntos hasta el lunes?'],
      'Un dorsal para dos':['He apuntado a dos personas a la carrera del barrio.','¿Te acuerdas de que tengo reunión?','Sí. También me acuerdo de que me prometiste llegar a mi ritmo.'],
      'Después de la carrera':['Has mirado el reloj cuatro veces desde que nos sentamos.','Me suelen dar veinte minutos para cenar.','¿Y si mañana cenas sin cronómetro?'],
      'Una conversación pendiente':['Necesito que me digas si todavía te apetece volver a casa.','Claro que sí. ¿Por qué lo preguntas?','Porque sé cuándo cambias de neumáticos y no cuándo vuelves.'],
      'Dos juegos de llaves':['He visto un piso con garaje para dos motos.','Solo tenemos una.','Ya. Quería preguntarte si me enseñas.'],
      'Vacaciones en duda':['Pedí la semana que habíamos marcado.','Acaban de confirmar un test.','Lo sé. Me ha avisado el calendario del circuito antes que tú.'],
      'Bajo los focos':['En el contrato nos piden que nos besemos delante de la moto.','Podemos decir que no.','Poder, podemos. Te estoy preguntando qué quieres hacer.'],
      'Una oportunidad lejos':['Me han dado el trabajo. Empiezo en septiembre.','¿A cuántas horas queda de aquí?','A las mismas que hay desde allí hasta el circuito.']
    }
    return [p,...lines[label]]
  }
  return {scene,life,scenes}
})()
if(typeof module!=='undefined')module.exports=Dialogue
