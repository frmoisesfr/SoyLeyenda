// Cinco momentos de una misma historia. Los recuerdos se guardan por índice.
const Motivos=(()=>{
const arcs=`Papá|La caja de galletas|Faltan cuarenta euros para la inscripción.|He encontrado un comprador para la radio del taller.|Tu madre sabe lo de la radio.|Hoy han traído una radio igual para reparar.|¿La ponemos donde estaba la nuestra?
Mamá|El asiento vacío|El domingo trabajo. ¿Me guardas tu entrada?|Una compañera me cambia el turno si hago dos noches.|Me dormí viendo el resumen. Perdona.|Esta vez me he pedido el día libre.|Al fin puedo verte desde la grada.
Inés|Una emisora de bolsillo|He grabado cómo suena el garaje de noche.|Mi profesor quiere escuchar la cinta.|Me piden que quite las discusiones.|En la radio local buscan una voz.|Hoy estreno programa. ¿Te quedas a escucharlo?
Cruz|El piano azul|No miras la salida. Miras el bordillo.|He pintado una línea para ti.|Han borrado la línea. Vamos a probar sin ella.|En el vídeo ya levantas la cabeza.|Ahora enséñame a mí dónde miras.
Nico Weber|Dos monedas|Te cambio mi bocadillo por una vuelta en tu bici.|He pinchado tu rueda. La pago yo.|En casa creen que me la prestaste para competir.|Me han regalado dos cubiertas.|¿Una última carrera en bici hasta la puerta?
Berto|La tuerca marcada|Esta raya la hizo tu padre con una lima.|La marca se está moviendo. Algo vibra.|No queda recambio en el camión.|En el taller han encontrado la pieza.|¿Guardamos la antigua para acordarnos?
Papá|Los domingos de pesca|Antes de las motos íbamos al río.|He renovado las licencias por si acaso.|La caña pequeña se te ha quedado corta.|Este domingo hay una carrera que podemos ver en diferido.|He preparado dos termos. Salimos al alba.
Mamá|La puerta del colegio|Han vuelto a preguntar por tus faltas.|Podemos estudiar en la furgoneta.|Te han enviado una carpeta con los ejercicios.|Tu clase quiere saber cómo viajas.|La profesora ha colgado tu redacción en el pasillo.
Cruz|Un minuto a solas|Te tiembla la mano al cerrar la cremallera.|Hoy deja el cronómetro en mi mesa.|¿Qué oyes cuando todo el mundo se calla?|Respira conmigo antes de entrar al box.|Ya puedes ponerte los guantes sin mirar el reloj.
Nico Weber|El recorte|En el periódico dicen que somos enemigos.|Nos quieren entrevistar por separado.|Han cortado la parte donde me defendías.|Tengo el audio entero en el teléfono.|¿Lo contamos juntos esta vez?
Berto|El banco de pruebas|Me queda media hora de banco. ¿Subimos tu motor?|La curva de potencia tiene un bache.|Si tocamos la entrega perderemos punta.|La moto responde mejor con menos gas.|Necesito tu firma para mandar los planos.
Cruz|Pizarra blanca|Alguien ha copiado nuestros tiempos.|He visto una foto de la pizarra en otro box.|Un mecánico se ha ofrecido a declarar.|Dirección nos pide discreción.|Ya han puesto mamparas. Ahora toca volver a confiar.
Marta|La gorra|La marca quiere que lleves su gorra hasta en casa.|Han enviado un fotógrafo sin avisar.|Quieren repetir la foto con tu familia.|He cambiado el contrato de imagen.|Tú decides qué foto se queda.
Papá|El aprendiz|Hay un chico esperando trabajo en el taller.|Ha desmontado el carburador sin hacer fotos.|Se ha quedado hasta las once para arreglarlo.|Me ha preguntado cuánto cuesta empezar a correr.|Hoy me ha traído su primer dorsal.
Inés|Mensajes sin abrir|El último audio que me mandaste era de ocho segundos.|He contado las veces que dices que luego llamas.|Se me ha olvidado qué quería contarte.|Si te llamo mañana, ¿vas a estar?|Te he guardado el final de la historia.
Mamá|Maletas|No sé si dejar tu cuarto como estaba.|Han traído las cajas del primer viaje.|Hay una foto nuestra dentro del casco.|He puesto una cama donde estaba el escritorio.|Aunque tengas llaves nuevas, esta sigue siendo tu casa.
Nico Weber|Una décima|He encontrado una frenada que no conoces.|Te dejo mi cámara si me pasas tus datos.|A mi jefe no le gusta que hablemos.|Han bloqueado el acceso a la carpeta.|La curva sigue ahí. Podemos ir andando.
Berto|La mano izquierda|El embrague se está poniendo duro.|Tu guante tiene una costura justo ahí.|Puedo retrasar la maneta dos milímetros.|Has soltado el manillar en plena recta.|Este molde es de tu mano. Lo guardaré.
Marta|Días prestados|Nos ofrecen un anuncio el único lunes libre.|Han doblado el presupuesto.|Quieren rodar también el martes.|Les he dicho que necesitas dormir.|He conseguido que respeten tus días libres.
Cruz|Sin público|Hoy entrenamos con las puertas cerradas.|Tu mejor vuelta ha sido sin nadie mirando.|Mañana abrirán la tribuna.|He pedido que quiten la pantalla de tiempos.|Ese silencio te lo llevas dentro del casco.
Mara|La portada|Quieren que el titular sea una frase tuya.|El director pide algo más duro.|He transcrito la entrevista palabra por palabra.|Puedo publicar también tus silencios.|Aquí está la página antes de cerrar edición.
Representante|Un asiento prestado|Nos ofrecen probar una moto sin colores.|El dueño quiere hablar sin tu equipo.|Han pedido una respuesta antes del domingo.|Otra persona está esperando ese asiento.|El contrato sigue encima de la mesa.
Jefe de equipo|Dos lados del box|Solo tenemos una evolución para dos motos.|Tu compañero dice que la necesita más.|Los ingenieros quieren comparar los datos.|La fábrica está preguntando quién manda aquí.|Han llegado dos piezas. Ahora quiero ver los tiempos.
Berto|La jubilación del maestro|Mi maestro ha dejado las herramientas.|Me ha enviado su libreta de reglajes.|Hay una página con tu apellido.|En el margen pone que escuche antes de tocar nada.|¿Le mandamos una vuelta grabada?
Papá|El préstamo|Cuando empezaste pedimos dinero a tu tío.|No quería que corrieras pensando en las cuotas.|Queda el último recibo.|Tu tío dice que quiere venir al circuito.|Ya podemos romper aquel papel.
Inés|La mudanza|Me han dado trabajo lejos de casa.|Mamá se ha quedado callada al saberlo.|La furgoneta del taller sigue sin pasar la revisión.|Solo me quedan los discos y las fotos.|La primera cena aquí la eliges tú.
Mamá|La revisión|Tu padre no quiere cambiar de gafas.|Ayer no vio el número de tu moto.|Le he pedido cita para el lunes.|Dice que con las nuevas ve hasta los tornillos.|Ahora te reconoce por la forma de frenar.
Nico Weber|El muro de enfrente|Mi mecánico quiere trabajar contigo.|Le han ofrecido más dinero del que tengo.|No quiero que elija por lealtad.|Me ha devuelto las llaves del camión.|Dile que todavía le debo una cena.
Mara|El mensaje anónimo|Ha llegado un correo sobre tu equipo.|El remitente conoce el taller por dentro.|Las fechas no coinciden con el calendario.|Encontré la foto original. Era de otra temporada.|Mañana sale la rectificación.
Cruz|La silla de plástico|En el pasillo del hospital siempre me siento aquí.|He visto volver a gente con mucho miedo.|No tienes que decir que estás bien.|Podemos recorrer la curva sin arrancar la moto.|La primera vuelta es tuya. Yo espero aquí.
Berto|Fuga de datos|Hay un portátil abierto en el camión.|Alguien ha descargado tus trazadas.|El registro señala mi contraseña.|Fui yo quien la dejó escrita en el banco.|He pedido que revisen el protocolo del equipo.
Marta|La fundación|Una escuela necesita cascos pequeños.|Han escrito treinta familias.|El patrocinador pide una foto de cada alumno.|Podemos cubrir las caras y enseñar solo los dorsales.|Ya ha salido la primera promoción.
Jefe de equipo|El sustituto|Hay un piloto de pruebas pidiendo más kilómetros.|Quiere rodar con tus reglajes.|En la fábrica le han abierto un box.|Su simulación de carrera ha sido muy buena.|¿Serías capaz de enseñarle lo que falta?
Mamá|Un domingo cualquiera|Hay otra manera de pasar los domingos.|Los vecinos han organizado una comida.|Nadie aquí te va a pedir una foto.|El pequeño de al lado quiere sentarse contigo.|Te han guardado sitio para el año que viene.
Inés|La película|Tengo las películas del primer campeonato.|La imagen tiembla cada vez que pasas.|Se oye a papá pedir que frenes.|He quitado la música del montaje.|Quiero que oigas cómo gritaban tu nombre.
Papá|El garaje cerrado|Cada día me cuesta más levantar la persiana.|Un vecino quiere comprar el local.|He pedido que nos deje un mes para vaciarlo.|Lo último que queda es el banco de madera.|¿Dónde ponemos el banco ahora?
Cruz|La sucesión|Hay una piloto joven que frena como tú.|Se sabe tus tiempos de memoria.|Me ha pedido que le enseñe tu trazada.|Hoy ha mejorado tu referencia de entrenamiento.|Está esperando que le digas algo.
Representante|El último invierno|Te ofrecen comentar carreras cuando lo dejes.|Podemos hacer una prueba sin cámaras.|Dicen que hablas muy bajo cuando hay una caída.|Quieren que cuentes por qué sigues corriendo.|Han dejado un micrófono con tu nombre.
Mara|Fuera de plano|Nunca me has dicho cuándo pensaste en dejarlo.|Hay un hueco de dos años en tu archivo.|He encontrado una entrevista que no se emitió.|En ella dices que te gustaría volver a empezar.|¿Seguimos grabando o apagamos aquí?
Papá|Dos termos|He vuelto a arreglar la minimoto.|El depósito todavía huele a aquel verano.|He encontrado tus guantes pequeños.|Te he dejado un sitio a mi lado en el garaje.|Ya me has demostrado todo lo que necesitaba saber, hijo.`.split('\n').map(row=>row.split('|'))
const answers=[
['Te escucho. Cuéntamelo desde el principio.','Me cuesta hablar de esto ahora.','¿Podemos hacerlo de otra manera?'],
['Voy contigo. Dame cinco minutos.','Necesito centrarme en el domingo.','Quiero pensarlo antes de contestar.'],
['Tendría que habértelo dicho antes.','No me pidas que elija ahora.','Vamos a buscar a alguien que nos ayude.'],
['Me quedo. Esta vez no tengo prisa.','Ya he tomado una decisión.','Vamos a probarlo juntos.'],
['Gracias por no rendirte conmigo.','Quiero seguir mi propio camino.','Quiero guardar un recuerdo de esto.']]
const radio=[
['Mara','¡Se apaga el semáforo! Ya están en marcha.'],['Berto','Mira cómo se cierra el grupo al final de recta.'],
['Mara','¡Lo intenta por dentro y gana la posición!'],['Berto','Ha dejado la frenada para el último metro.'],
['Mara','¡Le han ganado el interior!'],['Berto','Tiene que levantar la moto antes de abrir gas.'],
['Mara','¡Cambio de líder!'],['Berto','Si sigue a rueda podrá aprovechar el rebufo.'],
['Mara','¡Última vuelta!'],['Berto','Ahora hay que cuidar mucho el neumático.'],
['Mara','¡Bandera a cuadros!'],['Berto','Ojo con la línea seca. Fuera de ahí no hay agarre.'],
['Mara','¡Se ha ido al suelo!'],['Berto','Están entrando las asistencias.'],
['Mara','¡Victoria! ¡Qué manera de cerrar la carrera!'],['Berto','Una victoria que se ha trabajado desde el viernes.'],
['Mara','Bandera roja. Se detiene la carrera.'],['Berto','No se puede adelantar bajo bandera amarilla.']]
const ends=['Una escuela sin cuotas','La otra mitad del box','La rueda de prensa','Después del miedo','El domingo en casa','Los planos del mañana','El segundo apellido','Carta desde el taller','Una puerta en la fábrica','El pupitre del fondo','El sonido de las llaves','La voz de los domingos','La colección abierta','El vecino del campeón','La primera fila']
const last=['Nadie volverá a quedarse fuera por no tener casco.','Me quedaré al otro lado del muro, con las herramientas.','Voy a contar lo que pasó aquel domingo.','He vuelto a pasar por la curva. Esta vez a pie.','He vendido la furgoneta. Hoy ponemos la mesa juntos.','Me llevo los dibujos al departamento de diseño.','Este dorsal seguirá en casa una generación más.','He devuelto el banco de trabajo a su sitio.','Me han llamado para probar la moto del año que viene.','El lunes vuelvo a clase. Ya tengo los libros.','Voy a abrir el garaje todas las mañanas.','El próximo domingo me escucharéis desde la cabina.','Voy a exponer las motos con sus arañazos.','Ya nadie me pregunta por los resultados al comprar el pan.','Esta vez voy a aplaudir desde la grada.']
const lines=typeof module==='undefined'?Respuestas20:require('./respuestas20')
return {arcs,answers,radio,ends,last,lines}
})()
if(typeof module!=='undefined')module.exports=Motivos
