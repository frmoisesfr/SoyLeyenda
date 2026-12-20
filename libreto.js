const Libreto=(()=>{
const extras=typeof module==='undefined'?Hilos:require('./hilos')
const cast=['Papá','Mamá','Leo','Ari','Pareja','Berto','Representante','Nico Weber','Piloto','Cruz']
const partners=['Dani','Alexis','Vega','Noa']
const scripts=`La llave del diez|¿Te enseño dónde guardo las herramientas buenas?|Tu abuelo me hizo comprar mi propia llave.|Se está borrando la marca del mango.|La caja lleva tus iniciales por dentro.|Ya puedes abrir el taller sin mí.|¿Me dejas probar sin ayuda?
La furgoneta|Hay que empujarla otra vez.|El taller pide más de lo que vale.|Vendí mi moto para pagar el arreglo.|Quieren ponerla en una exposición.|He guardado el asiento donde te dormías.|¿Cuánto te costó llevarme a correr?
Turno de noche|No me esperes despierto.|Llevo tres semanas doblando turno.|Me dormí en el autobús y pasé de largo.|Han ofrecido cambiarme el horario.|Esta noche ceno en casa.|¿Puedo ir a buscarte a la salida?
La libreta roja|Apunto aquí hasta los cafés.|Nos falta para el próximo viaje.|Mamá sabe lo del préstamo desde ayer.|El banco nos da un mes más.|Hoy he tachado la última cuota.|¿Por qué nunca me enseñas las cuentas?
El copiloto|Me han quitado el pase de pista.|Veo las salidas desde la valla.|A veces echo de menos que me preguntes.|Hoy me dejan entrar diez minutos.|He aprendido a aplaudir desde lejos.|¿Te molesta que decida yo?
El relevo|Quieren comprar el taller.|La oferta caduca el viernes.|Me da miedo no saber qué hacer después.|La aprendiz quiere seguir aquí.|Mañana abrirá ella la persiana.|¿Y si enseñamos a otros?
El ruido del teléfono|Me asusta que suene cuando estás fuera.|He pedido que me avisen al salir.|Anoche llamé al circuito a escondidas.|Ya distingo tu motor por la tele.|Hoy he podido ver la salida entera.|¿Te llamo antes de ponerme el casco?
El mantel|Hay un sitio vacío cada domingo.|Te guardé arroz en el congelador.|He invitado a comer a los vecinos.|Me han preguntado qué te gusta ahora.|He vuelto a poner tu plato favorito.|¿Me enseñas a cocinarlo?
La bata azul|Mañana me hacen unas pruebas.|No hace falta que vengas al hospital.|Me acompañó tu tía. Tenía mucho miedo.|Ya tengo los resultados. Podemos respirar.|Hoy vuelvo a trabajar media jornada.|¿Quieres que me quede contigo?
El casco en el armario|A veces quisiera esconderte el casco.|He hablado con tu entrenadora.|No soporto pensar en una caída.|He visitado el centro médico del circuito.|Hoy te he preparado yo la bolsa.|¿Qué tendría que pasar para que confiaras?
La caja de fotos|He encontrado fotos de cuando empezabas.|El fotógrafo pide permiso para copiarlas.|Hay una que nunca he enseñado.|Sale tu padre llorando detrás del camión.|Esa se queda en nuestro álbum.|¿Las vemos juntos esta noche?
Su propia curva|Me he apuntado a clases de dibujo.|La primera exposición coincide con una carrera.|Pinté el garaje cuando todos dormíais.|Queda un cuadro sin vender.|Lo he colgado en tu habitación.|¿Por qué no firmas con tu nombre?
Dos dorsales|Yo también quiero probar la pequeña.|Me quedan grandes tus botas.|He ahorrado para una tanda.|En la primera curva he cerrado los ojos.|Prefiero seguir practicando los sábados.|¿Te presto mis rodilleras?
El podio de cartón|He hecho tres escalones con cajas.|Tú siempre te quedas el más alto.|Hoy he ganado yo en el patio.|Se han reído de mi trofeo.|Voy a llevarlo igual al colegio.|¿Subimos los dos al primer escalón?
El apodo|En clase me llaman tu hermano.|Se saben hasta tus tiempos.|No vinieron a verme jugar.|He escrito mi nombre sobre tu pegatina.|Hoy han coreado mi nombre.|¿Quieres que vaya sin el mono?
La grada pequeña|Desde aquí solo veo espaldas.|Papá dice que no puedo subir al muro.|Encontré un hueco debajo del cartel.|Ya sé dónde ponerme para que me veas.|Agitaré el pañuelo amarillo.|¿Hacemos una señal al pasar?
El coche de cuerda|He desmontado mi coche de carreras.|Me sobra una rueda y dos tornillos.|Usé una pieza de tu caja sin pedirla.|Berto me ha dibujado un plano.|¡Mira, ya gira a los dos lados!|¿Lo montamos antes de dormir?
La radio de casa|Voy a contar tus vueltas con un micro.|Se escucha hasta la cocina.|Se me olvidó apagarlo después de cenar.|Me han pedido otra carrera en directo.|Ahora también cuento las del barrio.|¿Me reservas la primera entrevista?
El banco del parque|Han pintado encima de nuestras marcas.|Quieren quitar el banco del fondo.|Guardé una tabla antes de que llegaran.|He vuelto a grabar los tiempos de la bici.|La pondré en la puerta de mi casa.|¿Volvemos a medir aquella cuesta?
La contraseña|Han entrado en nuestra cuenta de fotos.|Hay una copia dando vueltas por clase.|Fui yo quien dejó el móvil abierto.|He pedido que quiten la publicación.|He recuperado el álbum. Tú decides.|¿Sabes quién se quedó con la copia?
La postal|No pongas solo el nombre del circuito.|Ya van cuatro postales sin una palabra.|Escribí las respuestas pero nunca las envié.|Tengo el buzón lleno otra vez.|Esta la he escrito para los dos.|¿Qué te gustaría leer de mí?
El ensayo|Mi grupo ensaya en una nave.|El dueño nos pide que nos vayamos.|Se me ocurrió preguntar por vuestro garaje.|Tocamos con las puertas abiertas.|Ha venido todo el barrio.|¿Quieres que ayude con los cables?
Un asiento libre|Me sobra una entrada para el cine.|La sesión empieza justo después del viaje.|Iba a ir con otra persona.|Me dejó esperando en la puerta.|Al final he elegido una comedia.|¿Te apetece contármelo de camino?
Kilómetro cero|Me han ofrecido trabajo lejos de aquí.|Me piden que empiece el lunes.|Llevo meses buscando sin decir nada.|He embalado hasta las medallas de la bici.|La próxima visita te toca a ti.|¿Seguiremos quedando al volver?
Dos cepillos|Has dejado otro cepillo en mi casa.|Tu maleta lleva una semana en el pasillo.|Me gusta oírte preparar café.|El piso de arriba se queda libre.|Tengo una segunda llave en el bolsillo.|¿Te imaginas viviendo juntos?
Modo avión|Ayer me quedé hablando con una pantalla negra.|Habíamos quedado a las nueve.|No sé ni en qué país vas a dormir.|Me ofrecen unos días de vacaciones.|He reservado un domingo sin teléfonos.|¿Qué día podemos guardar para nosotros?
La foto cortada|Han recortado mi cara en la foto.|Me piden una entrevista sobre ti.|Rechacé dinero por contar cómo discutimos.|Han vuelto a llamar desde otra revista.|Quiero que el álbum sea solo nuestro.|¿Te incomoda que sepan lo nuestro?
Otras metas|Voy a presentarme al examen.|La fecha coincide con tus entrenamientos.|Suspendí la última vez que viajé contigo.|Esta vez me quedo a estudiar.|Ya tengo el título en las manos.|¿Puedo ayudarte a repasar?
La puerta del box|Me cuesta entrar cuando estás en pista.|Me siento en el suelo del pasillo.|Una vez tuve que salir a respirar.|Me enseñaron dónde esperar sin cámaras.|Hoy he visto tu vuelta desde dentro.|¿Quieres que acordemos una señal?
Un verano entero|Quiero conocer el mar sin mirar el reloj.|Tenemos tres días entre viajes.|He mirado billetes de vuelta por separado.|Me han cambiado los turnos otra vez.|Por fin tenemos una tarde para caminar.|¿Qué elegirías si pudiéramos parar?
El tornillo marcado|He pintado una raya en cada tornillo.|Uno se mueve al calentarse.|Fui yo quien cambió el material.|La fábrica pide que repitamos la prueba.|Ya no se mueve ni en caliente.|¿Me enseñas a revisar el apriete?
La silla vacía|Falta una persona para el próximo viaje.|Han recortado las dietas del taller.|Me han ofrecido otro garaje.|Quieren respuesta antes de desmontar.|Hoy he venido a hablar de mi futuro.|¿Te gustaría seguir a mi lado?
El oído|Cierra los ojos y escucha el ralentí.|Oigo un golpecito al cortar gas.|No sale en ninguna gráfica.|Abrimos el motor y apareció la marca.|Guardo la pieza para enseñarla en clase.|¿Dónde empieza ese ruido?
La aprendiz|Nos mandan ayuda para el fin de semana.|No la dejan tocar la moto.|A mí tampoco me dejaban al empezar.|Ha encontrado el fallo del sensor.|Hoy firma ella la hoja de salida.|¿Le dejamos explicar su idea?
El último café|Han cambiado la máquina del camión.|Ya no acepta nuestras monedas.|Guardé dos vasos de la primera carrera.|Se me rompió uno al frenar.|Te toca quedarte con el bueno.|¿Me cuentas cómo era tu primer equipo?
Las manos|Me cuesta soltar esta tuerca.|El médico quiere que baje el ritmo.|He estado cambiando de mano para disimular.|Voy a formar a quien me sustituya.|Seguiré al otro lado de la pizarra.|¿Por qué no lo dijiste antes?
La letra pequeña|Quieren tu imagen durante diez años.|Han añadido una cláusula de exclusividad.|Mi comisión sube si firmas hoy.|Podemos tachar ese último párrafo.|Ya tienes la copia corregida.|¿Para quién trabajas en este trato?
El asiento prestado|Un equipo pregunta por tu disponibilidad.|Buscan alguien para una sola prueba.|También han llamado a tu rival.|El titular vuelve antes de lo previsto.|Han guardado tu número para el invierno.|¿Cuánto arriesgo si digo que sí?
Sin intermediarios|La prensa tiene mi número privado.|Alguien ha reenviado el contrato.|Me equivoqué al elegir el destinatario.|Van a publicar solo una parte.|He entregado el registro de mensajes.|¿Quién más sabe lo que firmamos?
La cena de gala|Nos sientan junto a los inversores.|Quieren que hables en el postre.|Te he preparado un discurso sin avisarte.|Han cambiado el orden de las mesas.|Al final te van a dejar improvisar.|¿Puedo hablar de los que faltan?
La prima|Hay un incentivo por cambiar de colores.|Prefieren que no se entere el taller.|La oferta incluye mi renovación.|He pedido separar las dos decisiones.|Tu firma es la única que falta.|¿Cuánto se queda el equipo?
El despacho nuevo|Voy a abrir mi propia agencia.|Necesito una primera figura.|Me llevo a dos personas del despacho.|Tu contrato puede quedarse donde está.|Nos veremos en lados distintos de la mesa.|¿Y si cada uno sigue su camino?
El hueco|En esa curva solo cabe una moto.|Tú frenas cuando yo ya estoy girando.|Ayer miré tu trazada desde la valla.|He encontrado un hueco por fuera.|Un día nos saldrá en paralelo.|¿Hasta dónde confiarías en mí?
El guante izquierdo|Me falta un guante para salir.|El de repuesto tiene la costura abierta.|Mi equipo no sabe que perdí el otro.|Lo han encontrado en el camión vecino.|Te debo una por esperar.|¿Quieres probarte el mío?
Las dos pizarras|Tu equipo apunta mis tiempos.|El mío hace exactamente lo mismo.|Les he pasado una referencia vieja.|Se han dado cuenta al ver el vídeo.|Voy a borrar las dos pizarras.|¿Y si compartimos una tanda?
Sin fotógrafos|Quieren que discutamos ante las cámaras.|Han escrito hasta los insultos.|A mí me pagan por empezar.|La entrevista es dentro de cinco minutos.|He dejado el guion en la papelera.|¿Qué te parece si contamos la verdad?
La vuelta lenta|Hoy voy a rodar despacio.|Estoy probando otra forma de entrar.|Me da miedo volver a perder el tren delantero.|He vuelto a soltar el freno donde antes.|Gracias por darme espacio.|¿Quieres que te marque la entrada?
El intercambio|Cuando acabe esto quiero tu dorsal firmado.|He guardado todas las clasificaciones.|Hasta las que terminé por detrás.|Mi padre ha enmarcado nuestra primera foto.|Hoy he traído una copia para ti.|¿Seguiremos viéndonos cuando paremos?
El sustituto|Me han pedido que pruebe tu moto.|Me queda lejos la maneta.|Pregunté si tu asiento quedaría libre.|Me han dado una tanda más.|Ya sé lo que cuesta estar aquí.|¿Quieres que te ayude con la postura?
La sombra|En mi escuela estudian tus salidas.|Todos quieren que copie tu gesto.|No sé ni cómo me gusta frenar.|He probado otra posición en la moto.|Por fin reconozco mi propia trazada.|¿Qué harías si nadie te mirase?
La primera nómina|Me han pagado por correr.|He comprado un juego de neumáticos.|No me queda para volver a casa.|Me han adelantado las dietas.|Esta vez he guardado el billete primero.|¿Te explico cómo organizo los viajes?
El examen|Mañana me evalúan a puerta cerrada.|No dejan entrar a mi familia.|Llevo dos noches sin pegar ojo.|Me dejan elegir una persona en el muro.|He terminado la prueba sin mirar el crono.|¿Te gustaría que estuviese allí?
El vídeo vertical|Subí un vídeo del entrenamiento.|Se ve tu pantalla al fondo.|Me han ofrecido dinero por el original.|Ya he quitado la publicación.|Voy a entregar la tarjeta al equipo.|¿Me dejas ver lo que grabaste?
La despedida del curso|Me han elegido para cerrar el curso.|Tengo que hablar de mi referente.|Iba a decir tu nombre.|Voy a contar también nuestras diferencias.|Los pequeños siguen preguntando por ti.|¿Qué aprendiste cuando discutimos?
La primera moto|¿Recuerdas el olor de la gasolina en el garaje?|He encontrado el depósito pequeño.|Tu padre me pidió que guardara la moto.|La hemos puesto sobre un caballete.|Todavía arranca a la segunda.|¿Podemos verla antes de irnos?
La escuela vacía|Nos quedan tres alumnos.|El alquiler sube en invierno.|Pensé en cerrar sin despedirme.|Los padres han organizado una colecta.|Hoy ha llegado la primera nueva inscripción.|¿Puedo dar una clase contigo?
El lunes siguiente|¿Qué harás el día después de parar?|No me digas que dormir hasta tarde.|A mí me costó un año quitar la alarma.|He apuntado tres cosas que te gustan.|La primera no tiene ruedas.|¿Cómo supiste que era el momento?
El cronómetro parado|Se ha agotado la pila del crono.|Voy a dejarlo así unos días.|A veces medía hasta mis paseos.|Te he visto rodar sin mirar el muro.|Hacía tiempo que no sonreías así.|¿Podemos entrenar sin medir nada?
La grada sin él|Mi primer entrenador ya no está.|Ayer volvimos a su curva favorita.|Dejó su cuaderno en la escuela.|Hay una página con tu nombre.|Quiero que la leas cuando puedas.|¿Cómo te gustaría recordarlo?
Otra oportunidad|Podrías probar un invierno más.|El cuerpo tarda más en recuperarse.|He rechazado una oferta para poder acompañarte.|Esta decisión no me corresponde.|Si decides parar vendré a buscarte.|¿Vendrías aunque fuera mi última vuelta?`.split('\n').map((r,id)=>{
 const [title,...lines]=r.split('|'),question=lines.pop(),group=Math.floor(id/6)
 return {title,lines,question,group,who:cast[group],id}
})
const replies=[
 ['Gracias por contármelo.','Me cuesta hablar de esto.','Te prometo que volveré a preguntar.','No me pasa nada. De verdad.'],
 ['Voy a buscar un rato para nosotros.','Esta vez necesito espacio.','Perdona por no haberte llamado antes.','No se lo he dicho a nadie.'],
 ['Se queda entre nosotros.','Necesito contárselo a alguien.','He cambiado de opinión. Cuenta conmigo.','Ya lo sabía.'],
 ['Vamos a hacerlo juntos.','Prefiero que decidas tú.','Te debo una disculpa.','No he tenido ni un minuto libre.'],
 ['Gracias por seguir aquí.','Dejemos que pase un poco de tiempo.','Me equivoqué. Quiero arreglarlo.','Ni siquiera me acordaba.']
]
const close=[
 ['Me basta con que estés aquí.','Está bien. No voy a insistir.','Entonces volvemos a hablar.','No te creo cuando pones esa cara.','Tómate tu tiempo.'],
 ['Tenía ganas de oír eso.','Avísame cuando tengas un rato.','Todavía estamos a tiempo.','Espero que sea verdad.','A veces se entiende mejor así.'],
 ['Confío en ti.','Dime primero a quién.','Eso cambia las cosas.','¿Y por qué no dijiste nada?','No hace falta que contestes ahora.'],
 ['Así es mucho más fácil.','De acuerdo. Lo haré a mi manera.','Gracias por reconocerlo.','Para otras cosas sí tienes tiempo.','Te dejo pensarlo.'],
 ['Me alegro de haberlo hablado.','Quizá sea lo mejor.','Vamos a intentarlo otra vez.','Pues para mí era importante.','Un día entenderé ese silencio.']
]

const aside=['¿Puedo decir algo antes de que sigáis?','Un momento. Creo que falta una parte.','Yo pensaba que ya lo habíais hablado.','Esperad, dejad que termine.','¿Y ahora qué hacemos?']
const radio=[
 ['Hoy hablamos de la primera salida.','En mi debut apenas podía abrocharme el casco.','¿Y al apagarse el semáforo?','Entonces solo escuchaba mi motor.'],
 ['Victoria en la carrera de hoy.','Fíjate en cómo ha cuidado la goma.','¿Qué recordarás de este domingo?','La cara del equipo al cruzar la meta.'],
 ['Nos llega el parte del centro médico.','Ahora importa recuperarse sin mirar el calendario.','¿Costará volver a confiar?','La primera frenada suele ser la más difícil.'],
 ['Hoy se celebra un podio en el garaje.','Hay días en los que vale tanto como ganar.','¿Qué faltó para llegar delante?','Habrá que mirar los parciales con calma.'],
 ['Hoy tocó mirar el podio desde abajo.','La clasificación cuenta solo una parte.','¿Qué se aprende en días así?','A escuchar a la gente del taller.'],
 ['Se cierra una carrera deportiva.','Mañana va a costar acostumbrarse al silencio.','¿Y qué queda cuando se apagan los motores?','Los que siguen a tu lado al salir del circuito.']
]
const anchor=i=>i%2?'Cruz':'Alma'
const farewell='Vamos, hijo. Ponte el casco. Hoy empieza todo.'
function catalogue(record){
 for(const [id,p] of scripts.entries()){
  const ages=[0,1,2,3,5,7].includes(p.group)||id===54||id===55?[12,24]:[24]
  for(const age of ages){
   record('Yo',p.question,age);record('Yo',extras[id][1],age)
   for(const a of p.who==='Pareja'?partners:[p.who]){
    for(const line of [...p.lines,extras[id][0],...close.flat()])record(a,line,age)
   }
  }
 }
 for(const age of [12,24])for(const line of replies.flat())record('Yo',line,age)
 for(const a of ['Papá','Mamá','Inés','Berto','Cruz','Alma'])for(const line of aside)for(const age of [12,24])record(a,line,age)
 for(const program of radio)program.forEach((line,i)=>record(anchor(i),line,28))
 record('Papá',farewell,12)
}
return {scripts,cast,partners,replies,close,aside,radio,anchor,farewell,catalogue}
})()
if(typeof module!=='undefined')module.exports=Libreto
