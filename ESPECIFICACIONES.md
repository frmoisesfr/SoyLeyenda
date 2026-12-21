# Soy Leyenda · 0.23 · El siguiente paso

Campaña individual de motociclismo en español. Edición exclusivamente web para navegadores de ordenador y móvil. Este apartado sustituye las reglas de las ediciones anteriores cuando difieren. El resto del documento conserva el historial de diseño.

[Jugar](https://frmoisesfr.github.io/SoyLeyenda/) · [Descargar la web para jugar sin red](https://github.com/frmoisesfr/SoyLeyenda/releases/tag/v0.23) · [Instrucciones](README.md)

## 0.23 · El siguiente paso

La campaña sigue siendo individual y exclusivamente web. Esta revisión cambia la navegación y la presentación. Mantiene el motor deportivo, el contenido de la historia, las diez ranuras, los cinco temas y el formato de los guardados de la 0.22. Las secciones anteriores de diseño se conservan como historial de sus respectivas versiones.

### 1 · Continuidad narrativa

- Tras la introducción, la bienvenida divide la creación en piloto, origen y estilo, duración y experiencia, y resumen. Se puede retroceder y revisar los datos antes de crear la carrera. Importar y volver a ver el vídeo siguen disponibles.
- Historia continúa en la escena pendiente. En una decisión se ofrecen las respuestas del diálogo activo. Las acciones de consulta se presentan fuera del dibujo. Cerrar una escena permite reanudarla desde Historia.
- Las marcas se presentan en la oficina. Se puede volver con Marta sin firmar o seguir sin patrocinio hasta confirmar la clasificación de la primera ronda. En el mercado se mantienen los requisitos, el objetivo, el riesgo de contraofertar y la confirmación de exclusividad.
- Después de firmar desde la oficina, el recibo incluye **Continuar historia** fuera de la zona desplazable. La acción recupera la intervención de Marta y dirige el foco a **Preparar los libres**. El contrato se registra una sola vez. La X conserva la función de cerrar. La firma aplazada ofrece volver al juego o a la escena de origen. El acuerdo de equipo mantiene su propia transición de temporada.
- El rótulo de la oficina indica el momento relativo a los libres. Si queda tiempo personal, se revisa el plan de la víspera antes de la sesión. La hora de la reunión y las horas asignables a la preparación son conceptos distintos. Las fechas de chat se calculan con el número de rondas elegido.

### 2 · Estructura de la interfaz

| Sección | Recorridos |
|---|---|
| Historia | Escena, acción de continuidad, resumen, agenda cuando está disponible y próximos hitos. La vista Gestión conserva el panel de estado, carrera, presupuesto y ascenso. |
| Pista | Circuito y rivales, carrera, resultados, informes, telemetría, calendario, clasificación general, duelo, Mundial y generación. |
| Box | Berto, tandas y reglajes, desarrollo, preacuerdos, presupuesto, escudería, movimientos, objetivos y acceso al mismo mercado del móvil. |
| Piloto | Perfil, preparación, centro médico, vida personal, entorno, relaciones, confidencias, patrimonio, agenda, legado, museo, cine y autobiografía. |
| Móvil | Mensajes, Mi círculo, llamadas, voces, contratos, redes, comunidad, prensa y radio. Los avisos del móvil resumen las novedades de los canales. |

La barra principal se sitúa arriba en escritorio y abajo en pantallas de hasta 850 píxeles de ancho. En escenas y carreras tienen prioridad los controles del diálogo. El engranaje permite abrir Ajustes y el altavoz controla el sonido. Los enlaces contextuales deben llevar a la misma función que su destino principal. Atrás recupera la vista anterior en consultas encadenadas, con su desplazamiento y foco cuando el control sigue disponible. El avance narrativo descarta las rutas anteriores.

### 3 · Opciones y protección de la partida

- Ajustes distribuye sus controles entre Partidas locales, Juego y ayuda, Retransmisión, Imagen y accesibilidad y Sonido y voces. Cada tema identifica su selección. Las preferencias de juego y la duración de la retransmisión son independientes.
- La ficha de una relación permite abrir Mi círculo y seleccionar al contacto si se puede llamar. Vínculos y confidencias cuelgan de Relaciones. La compra de una mejora o un proyecto muestra el saldo posterior cuando corresponde.
- El calendario permite consultar informes terminados. En la tabla general se ven puesto, piloto y puntos. En pantallas estrechas los resultados por ronda se consultan tocando el piloto. Durante el directo, **Ver** contiene cámara, seguimiento, escala y velocidad. Pausa y avance permanecen en la barra de carrera.
- **Ajustes → Partidas locales** incluye la ranura activa, las copias disponibles, el archivo JSON, la preparación sin conexión donde sea compatible y el reinicio. Borrar exige una confirmación con la ranura y el piloto. Se ofrece exportar antes de confirmar. El TXT de Legado y el PDF del libro son archivos de lectura.
- Cambiar de carpeta o de origen web puede cambiar el almacén que ofrece el navegador. Exportar las ranuras desde el origen anterior y comprobar la importación en el destino antes de retirar una versión antigua.

### 4 · Distribución y pruebas

El código de navegación está en [interfaz.js](interfaz.js) y [interfaz.css](interfaz.css). El inventario para el uso sin conexión se genera con `node tools/cache.cjs`. La actualización puede reutilizar voces de las cachés completas conocidas de la 0.21 y la 0.22. La caché anterior sigue disponible durante una descarga interrumpida. Las partidas se guardan por separado.

El [empaquetador web](tools/local.cjs) admite el argumento opcional `--reutilizar=/ruta/a/la/edicion/anterior`. Compara el contenido de las voces y solicita al sistema de archivos una copia con bloques compartidos para archivos idénticos. En sistemas sin esa capacidad se copian de forma ordinaria. La edición resultante es independiente y no necesita la carpeta de origen.

Para probar la interfaz con Playwright y Chrome instalados, ejecutar `node tools/interfaz23.cjs /ruta/a/la/carpeta/web`. El segundo argumento opcional indica dónde guardar capturas. No requiere la partida de ningún usuario. La prueba cubre la bienvenida, las secciones, ajustes, temas, lectura de fichas, regreso al móvil, firma y recarga. Comprobar también carrera en directo, decisiones, repetición, importación de guardados anteriores y recuperación sin red. Los tamaños móviles se han simulado en el navegador. La verificación en teléfonos físicos queda pendiente.

## 0.22 · Alcance y experiencias

Edición estática individual para ordenador y móvil. La portada, el motor, los rivales, la música, los vídeos, la voz, los reglajes, el teléfono y los guardados funcionan en el navegador. GitHub Pages es el punto de distribución y el ZIP se abre desde disco. No hay cuentas, clasificación remota, analítica, servicios de IA en ejecución ni servidor de partidas. Las clasificaciones corresponden a los participantes simulados de la carrera.

En la bienvenida y en **Ajustes** se elige una experiencia para cada piloto. Es independiente del aspecto, la vista Aventura o Gestión y la duración del calendario. La selección viaja en el JSON. Si el tramo ya está en directo se conserva su decisión pendiente hasta terminarlo.

| Experiencia | Preparación | Directo |
|---|---|---|
| Narrativa | Completa las tareas del día y delega la comparación. El equipo explica su elección y la diferencia de tiempo | Menos interrupciones y prioridad a los duelos decisivos |
| Inmersiva, inicial | Ofrece la rutina, entrenamiento y tandas con opción de delegar | Muestra la zona, el estado del carril y el agarre de cada rueda |
| Simulación | Abre el ajuste fino, muestra componentes y tiempos detallados | Indica agua, desgaste de flancos, temperaturas y más oportunidades contextuales |

### Fase 1 · Leer la pista

[Asfalto](asfalto.js) define tres referencias de frenada, paso por curva o aceleración para cada uno de los 22 trazados. Cada zona tiene nombre, lado, geometría, desnivel, anchura útil, irregularidad, drenaje y desgaste. Son trazados y parciales ficticios. El tiempo puede cambiar de forma escalonada entre sectores. El carril de paso se limpia antes que los extremos.

[Curvas](curvas.js) evalúa a doce participantes y mantiene el orden y las diferencias en milisegundos. Para cada moto sigue goma delantera, trasera, temperaturas y cuatro flancos. El compuesto, el material, el ritmo, el apoyo, la trazada, los errores y la lluvia afectan al paso. Se conservan las tres decisiones estratégicas de salida, mitad y última vuelta. Una bandera amarilla impide ganar puestos y una roja reagrupa. En MotoGP se mantiene el cambio de moto por variación del tiempo.

- En cada tramo puede surgir una decisión adicional de ataque, defensa, agua, goma, avería, cansancio o miedo. La oportunidad se calcula a la entrada. Para atacar debe existir un rival inmediatamente delante dentro del margen de esa curva. Para defenderlo debe haber otro piloto cerca por detrás. Una situación sin decisión puede transcurrir en silencio.
- Hay cuatro respuestas por incidente, de mayor a menor riesgo. Se ponderan el hueco, la defensa rival, los datos de las gomas, el agua, el reglaje y la propia maniobra. [Pistas](pistas.js) conserva el sistema previo en rondas antiguas. La elección se guarda una sola vez. Saltar un tramo respeta la pausa de decisión y el cronómetro opcional.
- Los pilotos pueden destacar en lluvia, frenada, presión, aceleración, conservación o exterior. La lectura del interior y el cruce se guarda por piloto y curva durante tres temporadas. Un sustituto tiene su propia identidad. Compartir pista con Nico le enseña la frenada y permite al protagonista aprender su salida.
- Los puntos de entrada, vértice y salida alimentan el [cronometraje](timing.js), los adelantamientos, la narración y la cámara. Una caída termina la simulación del piloto en su sector y registra vuelta, causa y curva. La revisión de la maniobra comienza en la decisión, sin recalcular el pasado con otra tirada.

### Fase 2 · Aprender a pilotar

[Mi preparación y Mi box](garaje22.js) se integran entre las conversaciones y el fin de semana. En las primeras edades se trabaja con la referencia de tiza de papá. La formación júnior enseña a interpretar sensaciones. Desde MotoJunior se pueden comparar horquilla, basculante y cambio de prueba. Berto mantiene el contacto desde el taller si ya se retiró.

1. Antes de rodar cabe una actividad de antebrazos, cuello y tronco, sueño, movilidad o visualización. La fuerza y estabilidad se entrenan con un coste inmediato. Las cargas, el viaje y las caídas afectan al descanso. El miedo se conserva en la curva concreta y disminuye con tiempo, rodaje y trabajo mental. La baja médica se respeta.
2. La tanda A fija tres vueltas de serie. El jugador describe el problema. Acertar suma afinidad y preparación. Puede probar hasta tres configuraciones más de tres vueltas cada una, a dos de energía por prueba manual adicional, con excepciones por colaboración de fábrica. Los cuatro ajustes van de −2 a +2. Los extremos introducen compromisos en otros sectores.
3. La comparación enseña vueltas y diferencias por sector. El jugador puede montar cualquiera de sus tandas. Al delegar se compara la referencia con una alternativa si hace falta y se elige la mejor vuelta. El reglaje queda fijado para clasificación y carrera. La última tanda de libres conserva las estrategias de velocidad, duración y suspensión.
4. Agresivo, Técnico, Calculador, Espectacular y Especialista en lluvia se construyen con el pilotaje. Los puntos anteriores pierden un 20 % de peso en invierno. El ritmo tiene rendimiento decreciente cerca del límite de cada categoría. No depende de la posición actual. Las secuelas recurrentes tienen un efecto acumulado limitado en el rendimiento mental.

Se mantienen los requisitos de promoción. Para MotoGP hay que cumplir edad, campeonato de Moto2, puntos, victorias, podios y duelos en la misma temporada. En 22 rondas se exigen 468 puntos, 17 podios, 11 victorias y 17 duelos, además del título y la edad mínima. La carrera más larga suma 25 temporadas y 550 rondas.

### Fase 3 · Elegir las palabras

[Tramas](tramas.js) y [Crónicas](cronicas.js) añaden doce historias. Cada una tiene dos decisiones binarias, una segunda conversación que depende de la primera y cuatro cierres. Cada cierre tiene su propia consecuencia escrita. Pueden transcurrir varias rondas entre actos. La fecha, edad, pareja, alta, resultados, presencia del rival y elecciones condicionan la aparición. Una sola campaña puede dejar historias sin abrir. Hay además doce escenas cotidianas sin pregunta.

| Historia | Qué recuerda la partida |
|---|---|
| Dos sacos de dormir | Turnos de papá, viaje compartido y ahorro familiar antes de Moto3 |
| La firma que faltaba | Intermediación, revisión de ofertas, dinero y prestigio |
| Dos vueltas | Rodaje con Nico, confidencia, entrevista con Alma y cita para recuperar la confianza |
| La marca en el asfalto | Retorno a la curva de la caída y trabajo con Cruz |
| Un casco en la cuna | Nacimiento, intimidad, actos de patrocinio y vida en pareja |
| El domingo sin ruido | Agotamiento, amistad con Ari y motivación |
| Dos cajas, una pieza | Reparto de material, tandas y desarrollo técnico |
| Dos llaves y un mapa | Traslado, viajes, descanso y relación a distancia |
| La última llave de Berto | Relevo en el box, clases y asesoramiento desde el taller |
| Ocho segundos | Contexto de una entrevista, confianza y audiencia |
| El otro dorsal | Mentoría, tiempos de prueba, prestigio y escuela |
| La última caja | Anuncio público o privado y despedida tras la última prueba |

**Mi entorno** registra por separado los mensajes privados, los hechos públicos y las personas que conocen una confidencia. Las decisiones del entorno llegan aunque el piloto no abra el móvil. Una ruptura pone en pausa los diálogos de esa pareja. Una disculpa a Nico solo reabre la relación si se acude a la cita. La opción de drama reducido aparta los conflictos intensos. La escena familiar, la prensa y las negociaciones tienen pantallas y momentos distintos.

Las 60 conversaciones de Aventura usan [réplicas](replicas.js), [respuestas adicionales](ecos22.js) y [preguntas personales](hilos.js). Suman 1.200 respuestas propias, cuatro por etapa en cinco etapas, más la opción de silencio. Las ya elegidas en las versiones anteriores conservan sus palabras en los recuerdos y el libro.

### Fase 4 · Volver a la curva

[Cámara](camara.js), [directo](live.js) y [sonido](atmosphere.js) comparten el estado de carrera. La representación WebGL anima piloto, moto, rivales, asfalto y entorno, con visor, vibración, lluvia, reflejos y cuatro condiciones de luz. La alternativa en lienzo permite continuar sin WebGL. El motor cambia con categoría y marcha. La proximidad modula rival estéreo, grada, respiración y música. Los diálogos tienen pausa, timbre según edad, emoción y tomas alternativas. El archivo de [arte y sonido](ARTE.md) detalla las dos láminas y el catálogo de 8.592 voces sintéticas locales.

[La sala de cine](cine22.js) conserva hasta cuatro instantes por carrera disputada con las reglas nuevas. Reconstruye pasos, adelantamientos, caídas o llegada con los nombres y los datos de ese día. Son reconstrucciones, no grabaciones de vídeo. Se puede pausar, arrastrar, cambiar entre 0,5×, 1× y 2×, pasar de escena y salir. La vuelta al mismo circuito, el duelo con Nico o la mentoría pueden ofrecer una repetición opcional. Verla no cambia el resultado.

El documental de temporada y el de trayectoria ordenan fotografías, mensajes, declaraciones, decisiones y carreras de la partida. Se abren al final o desde el archivo, incluso con una campaña incompleta. Los grandes premios anteriores a la 0.22 aportan resultados e imágenes al relato. Los datos finos de telemetría se mantienen para la última carrera disputada. Las anteriores conservan sus resúmenes e instantes.

### Compatibilidad, distribución y verificación de la 0.22

[Partida](local.js) mantiene las diez ranuras, los respaldos de la bóveda y el JSON portátil. Las partidas anteriores se inicializan al abrirlas y activan la nueva simulación en la siguiente ronda. Si la historia ya acabó, se respeta el final. Cambiar de navegador, perfil, dispositivo, carpeta o dirección puede separar los almacenes. Conviene exportar cada partida antes y comprobar la importación antes de borrar nada.

El [paquete local](tools/local.cjs) incluye fuentes y voces para abrir `index.html` desde disco. En la web, **Preparar juego sin conexión** crea una copia voluntaria del [inventario](archivos.js). La marca de disponibilidad se escribe al terminar. Si falla la descarga puede reanudarse. Se probó la recuperación de una caché anterior con una interrupción provocada en el entorno de pruebas. El navegador puede liberar espacio y borrar recursos locales. El ZIP y el JSON permiten mantener copias independientes.

**Pruebas reproducibles.** `node --test` incluye [las pruebas de esta edición](asfalto.test.js). `node tools/auditar22.cjs 8` ejecuta ocho semillas por calendario y estrategia. Las cuatro estrategias en 4, 9 y 22 rondas sumaron 96 campañas y 25.024 fines de semana. Alcanzaron MotoGP las siguientes campañas de cada ocho.

| Estrategia de prueba | 4 rondas | 9 rondas | 22 rondas |
|---|---:|---:|---:|
| Base | 0 | 1 | 0 |
| Gestión de box con ataques | 0 | 0 | 0 |
| Preparación y ritmo adaptados | 2 | 8 | 8 |
| Atacar siempre | 0 | 0 | 0 |

Son estrategias fijas de prueba. Estos resultados no predicen la probabilidad de ascenso de una persona. En otra tanda de ocho campañas de 550 rondas se contrastaron 9.161 decisiones y sus 36.644 variantes. La segunda respuesta produjo 363 diferencias distintas en el sector. Ningún ataque apuntó a un rival inexistente y las decisiones respetaron los parciales previos. En 221 casos la elección cambió si el piloto acababa cayéndose en ese tramo.

Se comprobaron 53 guardados de prueba de 0.21, tres directos pausados con idéntico tramo, tres historias terminadas y 50 transiciones al nuevo motor. Se verificaron también la recuperación de una copia dañada, el PDF, el reinicio, la dinastía, los cinco temas, Chrome a 320, 390, 844 y 1.440 px y WebKit a 390 px. Las pantallas móviles se emularon en el Mac. Los 8.592 MP3 se decodificaron y compararon con sus copias empaquetadas. El ZIP pasó la comprobación de integridad.

## 0.21 · Vivir la historia

[Aventura](aventura.js) es la presentación inicial. Gestión mantiene el tablero anterior. El cambio en Ajustes conserva el piloto y las decisiones pendientes. El escenario depende de la fase, edad, vivienda, dinero, viaje, resultado y salud. Las zonas activas llevan al móvil, al paddock, a la estrategia, al box, a Berto y a la siguiente sesión. En casa se muestran la agenda y los vínculos. La luz, la lluvia, el movimiento, las partículas y los sonidos ambientales responden a la escena y a las preferencias. Ahorro, Media, Alta y Ultra regulan el lienzo y los efectos. Se respeta la reducción de movimiento.

- Una ronda concede seis horas de libre disposición. El reloj dramatiza el día de 07:30 a 23:00. Cada actividad se puede realizar una sola vez. Entrenar requiere salud 65. Llamar a la pareja requiere tener una relación. Descansar, entrenar, caminar, analizar, hablar, cenar y atender a la prensa modifican energía, preparación, ánimo, relaciones o seguidores.
- La rutina se puede cerrar a mano o resolver automáticamente, priorizando recuperación y preparación. Convalecencias y escenas en curso tienen prioridad. Los pensamientos usan los rasgos, el miedo, el cansancio, los resultados y la memoria del trazado.
- Los ajustes de sonido, calidad, cronómetro y presentación pertenecen al navegador. No viajan dentro del JSON del piloto.

## 0.21 · Personas y memoria

[Director](director.js), [Libreto](libreto.js) e [Hilos](hilos.js) seleccionan las conversaciones por semilla, fecha, edad, personaje y estado de la relación. Hay tres propuestas como máximo, una conversación por ronda y una pausa cada siete rondas. Se favorece el retorno de historias pendientes. La primera ronda se reserva a la presentación. El modo suave aparta cuatro historias nuevas de especial intensidad.

| Contenido añadido | Regla de producción |
|---|---|
| 350 situaciones | 60 historias de cinco etapas y 50 sucesos poco frecuentes sin reposición |
| 100 encuentros especiales | Segunda y cuarta etapas de 50 historias, con interrupciones de grupo o encuentros privados de pareja |
| 40 confidencias | Se revelan en la tercera etapa de las primeras 40 historias. Compartirlas deja memoria |
| 15 epílogos adicionales | Diez ligados a personas y cinco a la conducta, el mundo heredado y el compromiso social |
| 151 ilustraciones | 29 fondos y 122 retratos por etapas, empaquetados en cuatro láminas |
| 25 secuencias | Montajes de tres planos con texto y transiciones en navegador. Se desbloquean por hitos |
| 1.751 tomas nuevas | 5.764 MP3 en total, con registros jóvenes e interpretaciones alternativas |

Se pueden iniciar preguntas, callar, disculparse, mentir, prometer y rectificar. La confianza varía por persona. Un ataque en carrera despierta diferentes reacciones en casa, el box y los rivales. Se guardan etapa, interlocutores, edad, ánimo, ausencias, promesa, respuesta, relevancia y posible divulgación. La biografía relaciona esos datos con cada gran premio. La memoria deportiva conserva además resultados, incidentes, bajas y lesiones.

El epílogo de la minimoto utiliza la situación familiar, las promesas cumplidas, el mensaje del padre y el futuro elegido. El archivo visual y las limitaciones de las expresiones se detallan en [dirección de arte](ARTE.md).

## 0.21 · Competición

- [Pistas](pistas.js) amplía el conjunto a 22 trazados ficticios. El modo rápido conserva su calendario de cuatro citas. Los modos largos rotan sedes y admiten hasta 22 en una temporada. La ronda en curso al migrar mantiene su trazado. Se modelan longitud, curvas, desnivel, superficie, clima, adelantamiento y desgaste. Las dimensiones son parámetros de juego.
- [Cámaras](camara.js) toma muestras de la misma curva SVG que el mapa. WebGL dibuja la pista y las motos en perspectiva con un modelo geométrico simplificado. Canvas ofrece una alternativa en ahorro o sin WebGL. Hay mapa, casco, trasera, onboard, televisión, aérea, boxes y selección automática con repetición breve. Boxes se representa mediante una escena ilustrada. Las cámaras no alteran la física.
- [Sectores](sectores.js) conserva los tres tramos estratégicos y puede plantear hasta una decisión imprevista en cada uno durante el directo. Hay diez tipos y cuatro respuestas por incidente. El cronómetro opcional concede 15 segundos visibles y al agotarse elige la prudente. Saltar el tramo respeta la decisión. Quedan guardados el sector y el efecto en tiempo, agarre y, en su caso, relación. Resolver rápido omite la interacción en directo.
- El muro recalcula la clasificación con el mismo sistema de puntos, Sprint y desempate que el resultado. En la última prueba simula los puestos necesarios para ser campeón con ese orden provisional de rivales.
- La pantalla de datos compara tiempos de sector entre vueltas y con la otra moto del equipo o un rival de referencia. Los siete gráficos estiman velocidad, freno, gas, inclinación, marcha, temperatura y desgaste a partir del modelo de trazado y los parciales. Son estimaciones visuales. Berto identifica el sector que cede más tiempo y permite ir a la prueba de componentes.

## 0.21 · El mundo que recuerda

Seis medios y sus periodistas interpretan resultados y trayectoria. Se puede conceder o declinar una entrevista por ronda. La comunidad registra nueve acciones y siete grupos de opinión. Los programas de Radio Motor encadenan cuatro fragmentos entre Alma y Cruz según debut, victoria, recuperación, podio, resultado o despedida. Se pueden detener y se silencian al ocultar el juego.

[Mi libro](mundo.js) ordena capítulos por ronda con fotografías, cartas, entrevistas, mensajes, decisiones, lesiones y estadísticas. El PDF se genera en el dispositivo con páginas de texto rasterizado. El álbum ilustrado se consulta dentro del juego. El salón guarda hasta doce carreras y el linaje transmite hasta treinta generaciones, las fábricas, los herederos y los récords. Los antiguos protagonistas pueden aparecer como directores o comentaristas. Valencia dedica una curva al predecesor y la relación con un rival influye en el acceso al equipo de fábrica.

## 0.21 · Persistencia, distribución y pruebas

[Bóveda](boveda.js) utiliza IndexedDB con diez ranuras, cuatro copias anteriores por ranura, transacciones con revisión y un diario de cierre en el almacenamiento local cuando hay espacio. El primer arranque recoge los guardados previos del mismo origen. Se conserva el formato JSON 1. Si IndexedDB no está disponible se usa el almacenamiento local con una copia anterior. Un reinicio o una importación confirmada sustituye la ranura seleccionada. Cambiar de origen, usar navegación privada o borrar datos del navegador puede dejar una historia inaccesible. Exportar antes de esos cambios.

GitHub Pages sirve recursos estáticos. El ZIP abre desde archivo local e incorpora las fuentes y las voces. La instalación web opcional guarda los recursos de la compilación, incluidos los vídeos y las tomas de voz. La política de conexión del documento bloquea las peticiones de datos. No hay cuentas, clasificación remota, llamadas a IA ni descargas de voz bajo demanda desde terceros.

| Revisión | Alcance | Verificaciones |
|---|---|---|
| 0.23 | El siguiente paso. Cinco secciones, bienvenida guiada, patrocinio, retorno, directo y protección de partidas | 131 pruebas, 34 estados de 0.22, Chrome en seis tamaños, WebKit en dos, firma de equipo y cambio de temporada, caché interrumpida y reanudada, recuperación de copia y dinastía. |
| 0.22 | La memoria del asfalto. Carrera por zonas, puesta a punto, vida del piloto, historias y cine local | 131 pruebas, 48 cierres, 96 campañas de equilibrio, 36.644 variantes en directo, 53 guardados de 0.21, 8.592 MP3, Chrome, WebKit, instalación interrumpida y ZIP verificado |
| 0.21 | Aventura, personas, competición y memoria local | 115 pruebas de Node, lectura de 738 estados de prueba de 0.19, migración de guardados de 0.20, copia dañada y recuperación, simulación de 550 rondas, PDF de 12 páginas, reinicio y dinastía, Chrome sin conexión a 320, 390 y 1.366 px, instalación web y verificación de ZIP |

Las comprobaciones de móvil se hicieron mediante emulación en Chrome. No se verificaron teléfonos físicos. Los paquetes nativos descritos en el historial corresponden a versiones anteriores.


## El precio de la gloria · 0.20

Las reglas de este apartado sustituyen a las históricas cuando difieren. [Mi vida](vida-0.20.jpg) · [Dentro del casco](casco-0.20.jpg) · [Aplicaciones](movil-0.20.jpg).

### 1 · Vida y calendario

[Era](era.js) distingue el número de gran premio del capítulo de guion. Los 52 hitos se reparten por la carrera, con las conversaciones anteriores al cierre de un contrato. Las llamadas, las cartas y sus respuestas consultan el mismo calendario. El paso del tiempo depende de las decisiones.

| Modalidad al crear | Temporadas | Rondas por temporada | Edad inicial y final |
|---|---:|---:|---|
| Historia rápida | 13 | 4 | 12 a 36, de dos en dos |
| Carrera profesional | 20 | 8 a 12 | 12 a 31, de año en año |
| Simulación completa | 25 | 12 a 22 | 12 a 36, de año en año |

El jugador fija la distancia al crear la partida. Se rotan ocho trazados, que pueden reaparecer en la misma temporada. Los mínimos de ascenso de puntos, podios, victorias y duelos se multiplican por el número de rondas dividido entre cuatro y se redondean hacia arriba. Se mantiene la exigencia de puesto, edad y título de Moto2. La modalidad rápida es la de las partidas antiguas.

**Mi vida** separa confianza, miedo, presión, concentración, motivación, felicidad, agotamiento y obsesión de los ocho rasgos de personalidad de Vidas cruzadas. Todos intervienen en el rendimiento. La concentración afecta a los errores y el miedo al riesgo. Hay compromisos familiares, prensa, entrenamiento, galas y viajes. En Patrimonio se puede comprar una furgoneta, un piso, una vitrina, una casa o una colección, financiar una escuela o contratar representación. Formar una familia exige pareja, vínculo de 65 y al menos 23 años. El saldo y la edad limitan los proyectos.

**Centro médico** distingue contusión, fractura de clavícula, muñeca, rodilla, hombro y conmoción. El parte recoge circuito, cirugía simulada si procede, baja inicial de cero a dos pruebas y un turno extra por reincidencia. En recaídas pueden quedar secuelas que restan rendimiento. La fisioterapia no elimina la baja obligatoria. La recuperación continúa entre rondas, con alta desde 65 de salud cuando ha terminado la baja. El sustituto aparece en el relato. El titular no recibe puntos de domingo durante la ausencia.

### 2 · Campeonato y mercado

Los 24 pilotos de la generación conviven con 96 fichas en seis copas paralelas. El motor calcula estas copas por resultados de ronda. En la parrilla del protagonista se simulan doce motos por sectores. A partir de la segunda temporada se pueden invitar hasta dos pilotos de las copas. Compiten en lugar de dos plazas rotativas y sus resultados cuentan en su clasificación. La parrilla es estable durante el campeonato. Las incorporaciones juveniles cubren vacantes tras ascensos y retiradas. La sección Mundial muestra las clasificaciones, títulos, equipos, bajas y relaciones.

Cinco equipos desarrollan motor, chasis, frenos, electrónica, aerodinámica, suspensión, fiabilidad y gestión de goma. Una prueba técnica por ronda cuesta cuatro de energía, eleva el ritmo y mejora la pieza elegida a costa de otra. Las fábricas evolucionan entre temporadas. Desde los 16 años pueden llegar órdenes internas. Es posible compartir la pieza, reservarla o filtrar la decisión.

En las dos últimas rondas se puede reservar una plaza elegible desde Box. El preacuerdo protege de la ocupación de la plaza y da confianza si se cumple. Las temporadas dobles permiten exigir una rescisión al cambiar de equipo. Una renovación de otro piloto puede cerrar una oferta. Si la confianza es baja puede haber despido. En ese caso cabe negociar, bajar de categoría o aceptar media temporada de pruebas en Horizonte. El representante mejora en diez puntos la probabilidad de contraoferta antes de aplicar los límites.

### 3 · Competición y retransmisión

[Los sectores](sectores.js) calculan primero los tiempos y después las posiciones. Q1 ordena a doce pilotos. Los ocho primeros disputan la Q2 automáticamente con la estrategia elegida. Puede haber salida desde boxes. MotoGP añade un Sprint de doce vueltas simulado el sábado, con estrategia independiente y 12, 9, 7, 6, 5, 4, 3, 2 y 1 puntos. La tabla suma Sprint y domingo.

El domingo conserva tres pausas de decisión y de 8 a 24 vueltas. Cada vuelta completa tiene tres sectores. La semilla, la posición previa, la moto, la goma, el rebufo, la defensa, la fatiga, el viento, el calor y los errores modifican los tiempos relativos. Una avería puede hacer perder tiempo. Hay amarillas sin adelantamiento, rojas con reagrupamiento y reinicio, e investigación con sanción de vuelta larga representada por tres segundos. Los formatos y la puntuación son reglas propias de esta simulación.

Se elige blando, medio, duro o lluvia. Si el pronóstico anuncia un cambio, a mitad de carrera puede llover o secarse la pista. En MotoGP, con bandera blanca, cambiar la moto cuesta 14,5 segundos y renueva la goma. La crónica conserva los incidentes y la telemetría muestra parciales y tiempos de vuelta. Al pasar de ronda se conservan los parciales y un máximo de seis adelantamientos destacados. Los fotogramas de la carrera anterior se descartan para reducir el guardado.

**Directo** ofrece el mapa y la tabla. **Momentos clave** acelera hasta 4× y baja a 1× cerca de los acontecimientos destacados. **Rápida** calcula los mismos sectores al instante. **Casco** alterna con el mapa y representa en perspectiva la moto de delante, la inclinación, la lluvia y los instrumentos. Velocidad, marchas y paisaje son indicaciones gráficas aproximadas. El sonido se sintetiza localmente. La retransmisión usa las voces de Mara y Berto en momentos seleccionados. La rueda de prensa afecta a la confianza y a la audiencia.

### 4 · Historia, teléfono y legado

[El guion](motivos.js) incorpora 40 historias de cinco intervenciones, con [200 respuestas específicas](respuestas20.js) además de alternativas de carácter. El director elige por edad, lesión, familia, relación con el equipo y conversaciones previas. Una historia no avanza dos rondas seguidas. La modalidad rápida ofrece encuentros opcionales antes de libres. En las campañas largas ocupan también rondas intermedias. Hay 30 sucesos excepcionales y 25 objetos secretos. Las cifras son del catálogo conjunto. La partida muestra la selección que corresponde a su trayectoria.

**Aplicaciones** conecta el teléfono, la agenda, el banco, el representante, la galería, la salud y la telemetría. El Museo conserva hitos, relatos, resultados, proyecciones y adelantamientos. Se añaden doce secuencias de tres planos con ilustraciones, subtítulos y ambiente, compuestas en tiempo real para horizontal y vertical. Se mantienen los vídeos y cortos anteriores. Hay 700 tomas sintéticas nuevas y 4.013 en total. Los títulos dinámicos, avisos y parte de la narración se leen en pantalla.

Quince opciones de futuro se suman a las veinte anteriores. Se desbloquean por patrimonio, desarrollo, lesiones, familia, prensa, estado mental y procedencia. Al sellar un epílogo, el salón local recuerda las últimas doce leyendas. Una nueva carrera puede heredar la evolución técnica y sucesores de campeones. En Dinastía hay además una conexión familiar o de mentoría, 300 seguidores extra y más presión. Los campeonatos de la nueva generación empiezan desde cero.

**Ajustes** conserva los cinco temas. Añade el encuadre cinematográfico, lectura ampliada, ocultación de efectos numéricos, vibración opcional cuando el dispositivo la soporta, modo casco y velocidad de retransmisión.

### Guardados, distribución y pruebas

- La ranura 1 conserva la clave de la 0.19. Las ranuras 2 y 3 tienen claves y respaldos independientes. La ronda en curso de la 0.19 termina con sus reglas originales. El nuevo simulador entra en la siguiente. No se asignan lesiones ni compras retroactivas. Cambiar de modalidad requiere otra historia.
- Los guardados extensos se comprimen en el dispositivo. El JSON de intercambio sigue siendo legible y se valida antes de confirmar la sustitución. Es individual por ranura. El salón, la caché y las preferencias de este dispositivo no viajan en la copia. Cambiar de navegador, ruta o aplicación requiere exportar antes e importar después.
- La web puede preparar la caché completa desde Ajustes. El [trabajador de servicio](sw.js) descarga únicamente los archivos estáticos del mismo origen por petición del usuario. Admite rangos de vídeo. El navegador puede liberar espacio y eliminar la caché. Los paquetes permiten arrancar desconectado desde el primer uso. La edición Ligera reduce el lado largo del vídeo a 640 píxeles. La distribución principal conserva el vídeo original. No hay telemetría externa, servidor de juego, cuenta ni sincronización.
- Se cargaron y volvieron a guardar 738 estados de una carrera generada con la versión publicada 0.19. Se probaron diálogos, mercado, tramos en directo y retirada. Las campañas de 52, 160, 300 y 550 rondas completaron el ciclo de guardado y lectura. Se probó Chrome en escritorio, móvil emulado y sin red, incluida la recarga desde caché.
- El APK tiene el mismo certificado que en la 0.19. El proyecto de iOS se compiló para ARM64 sin firma. Las pruebas de navegador y compilación no cubren la instalación física. No se escuchó individualmente cada voz.

### Simulación de equilibrio

Resultados de 400 semillas por estrategia en Historia rápida. Cada estrategia usa las mismas semillas. El ensayo compara automatismos, por lo que las cifras no predicen la probabilidad de éxito de un jugador.

| Estrategia | Llegan a MotoGP | Ganan MotoGP | Leyendas |
|---|---:|---:|---:|
| Conservar | 0 | 0 | 0 |
| Constante | 1 | 0 | 0 |
| Al límite | 0 | 0 | 0 |
| Gestión | 253 | 129 | 58 |
| Adaptativa | 226 | 112 | 27 |

Para repetirlo, ejecuta `node -e 'for(let i=0;i<5;i++) console.log(require("./balance").simulate(i,400))'`. La agresividad permanente acumula caídas. Invertir en preparación y cuidar el estado del piloto tiene un peso considerable.


## Vidas cruzadas · 0.19

### Fase 1 · Origen y decisiones

En [la bienvenida](welcome.js) se puede elegir un contexto familiar o delegar en la semilla de la campaña con **Sorpréndeme**. La selección se fija al empezar. Los cambios se aplican una sola vez. Las campañas anteriores mantienen el presupuesto y la parrilla de su temporada y entran en la nueva programación a partir del capítulo siguiente.

| Origen | Dificultad | Saldo inicial | Diferencia de partida |
|---|---|---:|---|
| El hijo del mecánico | Media | 1.200 € | Control +3 y confianza del equipo +4 |
| El último sacrificio | Muy alta | 250 € | Familia +6 y energía −8 |
| Sangre de campeón | Media | 1.200 € | Prestigio +10, seguidores +80 y ánimo −12 |
| Talento descubierto | Alta | 650 € | Trazada +4 y confianza −8 |
| La familia acomodada | Normal | 2.900 € | Confianza −15 y prestigio −5 |
| Contra todos | Extrema | 500 € | Familia −48 y ánimo −8 |
| El hermano pequeño | Alta | 850 € | Tensión +25 y velocidad +2 |
| Segunda oportunidad | Extrema | 750 € | Salud −28, energía −12 y control +3 |

[El director narrativo](lives.js) elige una situación elegible al cambiar de ronda. Evita las llamadas programadas y las cartas de la historia principal. Espera al cierre de los diálogos personales. Los pesos consideran edad, categoría, últimos resultados, lesiones, presupuesto, familia, pareja, confianza, tensión, seguidores, carácter y contactos recientes. Algunas rondas quedan libres. La selección se guarda antes de mostrarla.

[El catálogo](chapters.js) ofrece 100 situaciones de apertura y 100 posibles reencuentros. Hay 15 situaciones secretas dentro de las 100. Una campaña de 52 capítulos muestra un subconjunto. Ninguna situación inicial se repite en ella. Se penalizan los últimos 45 identificadores vistos en el dispositivo. Este historial independiente no incluye nombres, elecciones ni resultados.

La primera intervención admite dos respuestas o silencio. El segundo intercambio cambia según la respuesta, el recuerdo y el resentimiento. A partir de 62 de lealtad, 64 de carácter o 60 de fortaleza mental aparece otra réplica. La resolución se aplica una sola vez. Un reencuentro puede entrar en la cola después de 4 a 12 capítulos. Puede quedar fuera si termina la carrera antes de presentarse. No se asigna al silencio una frase que el piloto no haya pronunciado.

### Fase 2 · Personas y generación de pilotos

El perfil del protagonista combina ambición, valentía, humildad, lealtad, disciplina, carácter, sociabilidad y fortaleza mental. Los rasgos y los resultados generan un apodo. Las llamadas, mensajes, promesas y conversaciones cambian el trato de los personajes. Diez contactos mantienen valores de confianza, cariño, respeto, resentimiento, lealtad y ambición. Las noticias personales evolucionan aunque el piloto no llame.

Las 24 fichas deportivas guardan especialidad, equipo, categoría, forma, victorias, relación, bajas y retiradas. Nico también pertenece al círculo personal. Once contrincantes salen a pista cada temporada. Tres plazas estables preservan la continuidad de los duelos anteriores y ocho provienen del resto de la generación. La parrilla se fija para las cuatro rondas. Se conserva la correspondencia de rivales en cada resultado. Los atributos afectan al ritmo y a la competitividad bajo lluvia. Los fichajes y ascensos se pueden consultar en **Generación**.

### Fase 3 · El móvil, el sonido y los cortos

**Mi círculo** está en la portada y en Mensajes. Una llamada saliente por ronda cuesta 2 de energía y mejora el ánimo en 2. Es una videollamada simulada con retrato animado y voz del personaje. Las notas y fotos recuperan el tema de conversaciones anteriores. Una invitación puede aceptarse o rechazarse y caduca al avanzar de ronda. Se simulan mensajes eliminados, rumores y filtraciones. No se usa la cámara, la agenda, el micrófono ni ninguna cuenta.

La ampliación contiene 1.526 textos de diálogo distintos, contando respuestas alternativas y variantes construidas alrededor de cada recuerdo. Hay 2.048 nuevas tomas sintéticas con variantes de edad. Las voces se generan y mezclan antes de distribuir el juego. El lector local usa el catálogo de 3.313 archivos. No requiere instalar el sintetizador.

Los 20 montajes nuevos de [cinematics.js](cinematics.js) se componen dentro del juego con tres planos cada uno, títulos, subtítulos, grano fotográfico, partículas y ambientes sintetizados de lluvia, carretera, motor, público, pulso, hospital o silencio. Se suman a los 24 archivos MP4 existentes. El montaje se reencuadra en vertical y horizontal, se puede detener, avanzar o saltar. Con movimiento reducido se omite su arranque automático y sigue disponible en Legado.

### Fase 4 · Documental, finales y conservación

**Mi historia** produce nueve capítulos a partir del piloto, el debut, la familia, las bajas, los rivales, los resultados y los recuerdos. Tras la retirada incorpora el final confirmado. Hay once desenlaces nuevos junto a los nueve originales. Los requisitos son independientes y se evalúan antes de confirmar.

| Desenlace nuevo | Condición |
|---|---|
| La casa sin visitas | Título de MotoGP y familia por debajo de 60 o lealtad por debajo de 38 |
| Siempre a una curva | Al menos un subcampeonato |
| El sueño de papá | Familia desde 75 |
| Punto y aparte | Ánimo inferior a 55 o tensión desde 60 |
| Al otro lado del muro | Relación con Nico desde 60 y una escena nueva con él |
| En lo más alto | Victoria en el último campeonato |
| La vida que elegí | Pareja y vínculo desde 60 |
| La voz de la afición | Al menos 5.000 seguidores |
| Metros de película | Confianza de Inés desde 75 |
| Un mapa del agua | Participación en una tercera ronda y valentía inferior a 60 |
| El box de todos | Confianza del equipo desde 75 |

El objeto opcional `world` se guarda junto al piloto. Incluye la escena en curso, la lista de recuerdos, el reparto, la parrilla, las llamadas e invitaciones y los cortos descubiertos. El importador comprueba el estado antes de sustituir la historia local. El historial descargable incluye las situaciones nuevas. La tabla de campeonatos conserva los criterios deportivos anteriores.

### Aspecto y accesibilidad

La bienvenida y **Ajustes → Aspecto del juego** permiten cambiar entre Oscuro, Claro, Moderno, Vintage y Neón sin recargar. [La hoja de temas](themes.css) separa las superficies de lectura de la fotografía. Cada tema tiene acento, fondo, contraste y tratamiento de bordes propios. Moderno cambia la tipografía, Vintage utiliza serif y un matiz cálido, y Neón resalta títulos y paneles. Las películas y los mapas mantienen su contraste. El dispositivo guarda la preferencia en `leyenda-theme`, fuera del piloto y del archivo exportado.

### Campaña local · Versión 0.18

El juego empieza con el prólogo y la ficha del piloto. Las siguientes sesiones recuperan la carrera activa. Todos los rivales y personajes pertenecen a la simulación. La clasificación de temporada decide ascensos y títulos. Se han retirado el acceso online, las cuentas, el guardado remoto, los retos diarios y la clasificación entre jugadores.

- **Autonomía.** La distribución incluye el motor, las fuentes, las ilustraciones, 24 vídeos, 4.013 tomas de voz y dos canciones. La política de contenido prohíbe conexiones por script con `connect-src 'none'`. El APK carece de permiso de Internet y bloquea la carga de red. El proyecto de iOS abre la carpeta local del paquete y limita la navegación a archivos.
- **Guardado.** [El gestor de la partida](local.js) conserva la primera de las tres ranuras de cada perfil y ubicación en `leyenda1-career`. Guarda al confirmar decisiones, al ocultar el juego y periódicamente durante el directo. El indicador al pie muestra el estado. Los ajustes audiovisuales se conservan aparte en `leyenda-av`.
- **Recuperación.** En los guardados ordinarios se intenta conservar el estado anterior en `leyenda1-career-previous`. Si falla la lectura se intenta recuperar ese estado. Si ambos son ilegibles, se avisa y se evita sobrescribir la partida automáticamente. Si otra ventana ha cambiado la carrera o falla el almacenamiento, se muestra un aviso y se puede exportar.
- **Copias.** En **Ajustes → Mi partida** se exporta un archivo JSON legible sin cifrar. El formato `soy-leyenda`, versión 1, contiene la campaña y excluye las preferencias. Se acepta también el estado local de las versiones 0.17 y 0.18 en JSON. Se comprueban tamaño, versión, estructura, fase, historial, móvil, llamadas y final. La importación muestra una ficha y pide confirmación antes de reemplazar la partida. Se puede importar desde la bienvenida. El informe de Legado en texto sirve para leer la historia y no restaura el progreso.
- **Límites.** El navegador separa los datos por perfil y ubicación. Mover archivos, cambiar de aplicación, desinstalar o borrar datos puede dejar la partida inaccesible. Antes de hacerlo, exporta la carrera. La edición local no accede al progreso almacenado en otros sitios.

**Personalizar** permite cambiar nombre, dorsal, país y, antes de tomar la primera decisión o invertir, estilo. **Continuar carrera** abre la siguiente elección pendiente. **Mi piloto** detalla atributos y relaciones. **Paddock** reúne inversiones, patrocinio, rivalidades, equipo, pareja y movimientos económicos. **Calendario** muestra las pistas y la especialidad de cada una. **Clasificación** permite consultar el objetivo de ascenso. **Legado** contiene los homenajes y el historial de resultados. En **Ajustes** se puede iniciar otra carrera con confirmación previa.

### Personajes vivos · Versión 0.17

El primer teléfono suena tras la primera carrera, una vez cerrada la conversación de la llave de latón. En **Mi móvil → Mensajes → Personas y voces** se puede volver a escuchar lo que ocurrió y consultar cómo está la relación. [Ver llamada](llamada-0.17.jpg) · [Ver recuerdos](recuerdos-0.17.jpg)

| Interlocutor | Qué valora | Capítulos de llamada | Hilo conductor |
| --- | --- | --- | --- |
| Papá | Cuidar a la familia | 2, 17 y 36 | La espera junto al teléfono |
| Inés | Que la escuches | 4, 20 y 39 | Una grabadora y su propio programa de radio |
| Cruz | Cumplir lo acordado | 6, 23 y 42 | La libreta roja y el miedo en la curva tres |
| Nico Weber | Competir de igual a igual | 8, 26 y 45 | Dos monedas y una moto azul |
| Berto | Que escuches a los mecánicos | 11, 29 y 48 | Un ruido en el taller y los relevos |
| Marta | Defender lo pactado | 14, 32 y 51 | Poner precio al tiempo libre |

1. **Memoria.** Cada personaje recupera la respuesta que recibió en su llamada anterior. También se recuerdan las decisiones de las conversaciones de los capítulos 1, 6, 18, 35 y 46. La ficha conserva la fecha, la edad del piloto y las réplicas originales. Una partida antigua empieza a recibir llamadas desde el capítulo disponible y usa un texto alternativo cuando falta el antecedente.
2. **Personalidad y vínculos.** Amistad, confianza, respeto, rivalidad y resentimiento se calculan entre 0 y 100 a partir de los recuerdos. Una respuesta afín al personaje suma cuatro puntos extra de amistad y seis de confianza y reduce el resentimiento en cinco. La confianza previa de al menos 70 refuerza el ánimo en dos puntos ante respuestas favorables. Con 12 o más de resentimiento, marcar distancias o cortar la conversación resta tres puntos más de ánimo. Según el contacto cambian familia, equipo o tensión. La pantalla de cierre muestra los efectos reales tras aplicar los límites.
3. **Doblaje emocional.** Las 138 tomas nuevas usan las voces sintéticas del reparto. Las aperturas y reacciones de cada llamada tienen indicaciones de interpretación. Las demás intervenciones reciben una intención a partir del texto. El reproductor combina edad, ritmo, pausas, graves y presencia para transmitir calma, alegría, preocupación, enfado, decepción o nervios. El filtro telefónico se aplica al interlocutor remoto con Web Audio.
4. **Diálogo ilustrado.** Los 20 personajes tienen retrato. Las 28 variantes de personaje y edad disponen de cuatro expresiones cada una. La mirada, el marco y el foco visual acompañan a quien habla. El modo de movimiento reducido desactiva las transiciones y el pulso del teléfono.
5. **Acontecimientos.** Se intercalan 18 escenas en los 52 capítulos. La primera llamada de papá depende de si hubo caída. La semilla de la campaña varía las demás aperturas iniciales. Las siguientes utilizan la respuesta anterior o la ausencia de respuesta. Las llamadas esperan a que termine el cierre de la escena y se presentan antes de la decisión del capítulo. No consumen una ronda.
6. **Llamadas y buzón.** Contestar abre dos respuestas. Pasar al buzón guarda una nota de voz. Cerrar la ventana sin decidir deja la llamada pendiente. En los capítulos 11, 29 y 32 se puede activar un límite de 20 segundos antes de contestar. La cuenta se pausa durante el doblaje, con la pestaña oculta o al abrir una película o el móvil. Al agotarse el tiempo, se guarda la nota.

El progreso privado añade el campo opcional `calls`. Las claves son los capítulos y los valores son 0 o 1 para las respuestas y 2 para el buzón. El motor impide resolver dos veces una llamada. El lector de partidas comprueba el capítulo y los valores. Una campaña nueva empieza sin recuerdos.

### Doblaje de personajes

[Escuchar la primera y la última previa del piloto con papá](doblaje-0.16.mp3) · [Misma escena en 0.15](doblaje-0.15.mp3)

Las conversaciones se reproducen por turnos en español. Se ilumina la intervención que está sonando. La lectura se puede detener o repetir completa y cada frase tiene su propio altavoz. Las opciones de decisión permanecen en silencio hasta elegir una. El jugador puede seguir avanzando sin esperar al audio.

- **Reparto**. Hay 20 voces sintéticas con perfiles fijos. Hay registros infantiles del piloto, Inés, Leo, Nico Weber, Ari y Lía. Leo solo interviene de niño. El nombre y el equipo elegidos no cambian la identidad de la voz. Los personajes con dos cargos, como Ari, mantienen la voz al cambiar de función.
- **Edad**. El calendario de la campaña marca los 12 a 36 años y el epílogo transcurre a los 37. Para el reparto se usa una diferencia de edad fija respecto al protagonista. A los 24 del piloto, Lía tiene 10 en el doblaje. El motor calcula la afinación, la velocidad y los graves para cada intervención. Los personajes con grabación infantil pasan a la voz adulta al cumplir 16.
- **Conversación**. Las 298 opciones que antes se leían como etiquetas tienen una réplica en primera persona. Tras elegir **Aprender con papá**, la voz y el texto dicen «Me quedo contigo, papá. ¿Me enseñas?». El historial del motor conserva **Aprender con papá** para que las consecuencias y las partidas antiguas funcionen igual.
- **Ritmo**. La pausa prevista entre turnos es de 170 a 220 ms tras una pregunta o exclamación, de 245 a 325 ms para las demás frases y de 435 ms en momentos de duda o disculpa. La decodificación local puede alargarla. Las versiones infantiles se generan con una referencia propia. Los ajustes por cumpleaños durante la reproducción se mantienen dentro del 3,5 % de la velocidad de cada toma.
- **Memoria**. Al recibir una carta se recupera la voz de la respuesta original y después se escucha al remitente con su edad en la fecha de entrega. El diario conserva ambas fechas al releerlo, incluso después de la retirada.
- **Cobertura**. Se doblan las conversaciones de los 52 capítulos y sus variantes, las decisiones confirmadas, las respuestas, las conversaciones personales y de recuperación, las cartas y los veinte epílogos. También hay intervenciones en la bienvenida, la oficina, el box y la negociación de temporada. Los textos descriptivos, los chats escritos, las noticias y los rótulos siguen siendo de lectura. El nombre personalizado se conserva en pantalla y se omite en la toma de voz.
- **Controles**. Los diálogos automáticos empiezan activados. El nivel inicial de voces es el 90 % del volumen general. El control de música es independiente y la pista baja al 21 % de su nivel mientras se habla. El silencio general tiene prioridad. Las preferencias se guardan en este navegador. Los vídeos conservan su propio audio y las conversaciones empiezan al terminar o saltar la escena. El móvil del piloto, un cambio de pantalla o esconder la pestaña interrumpen la reproducción.
- **Distribución**. Las 4.013 tomas MP3 se generan antes de publicar en mono a 24 kHz y 80 kb/s. Se pide la frase visible y como máximo la siguiente. La clave depende del personaje, el texto del guion y la variante de edad. El juego no necesita un servicio de síntesis durante la partida. Si falta audio se mantiene el texto y se puede reintentar con el altavoz. Los paquetes locales encapsulan cada toma en un archivo de JavaScript para que Web Audio aplique los filtros de voz al abrir el juego desde el disco. El directorio fuente reproduce los MP3 directamente.
- **Compatibilidad**. Se admiten las partidas anteriores sin el registro de llamadas. Se mantienen las reglas de puntuación. La elección de voz se obtiene al presentar cada escena. Los ajustes del dispositivo se guardan aparte de la carrera.

La [guía de producción](ARTE.md#voces-de-la-campaña--016) recoge la generación de las tomas y las pruebas de cobertura.

### Reiniciar juego · Versión 0.14

En la campaña, **Reiniciar juego** aparece al pie de página y en **Ajustes**. El [aviso](reinicio-0.14.jpg) identifica al piloto por nombre, dorsal, temporada y edad. Indica que se perderá el progreso del dispositivo. El foco inicial está en **Cancelar y seguir jugando**. Cerrar el diálogo, cancelar o pulsar Escape conserva la carrera.

**Borrar progreso y reiniciar** sustituye el piloto por una ficha nueva de 12 años en MotoMini. Se eliminan los resultados, atributos adquiridos, decisiones, móvil, objetivos, historial, contratos, recuerdos desbloqueados y epílogo de esa campaña. El juego vuelve a la bienvenida con una apertura diferente. Se conservan las preferencias del dispositivo y las copias exportadas.

Reiniciar o importar sustituye el guardado activo y descarta el respaldo anterior tras escribir el nuevo. Si falla la escritura se muestra un aviso.

### Edades y recuerdos

La edad se calcula a partir de la temporada. Cambia cada temporada aunque el piloto permanezca en su categoría. Las [40 viñetas de personajes](ARTE.md#el-paso-de-los-años--014) se distribuyen en diez láminas. Los cambios se ven en el avatar, **Mi piloto**, las escenas, el móvil, el diario y los vídeos. Los planos de circuito con casco y las imágenes de objetos se comparten entre etapas.

| Temporadas | Edad del piloto | Transición | Vídeo vertical | Vídeo horizontal |
|---|---|---|---|---|
| 1–2 | 12–14 | [El primer dorsal](piloto-12-0.14.jpg) | [9:16](assets/intro-vertical.mp4) | [16:9](assets/intro.mp4) |
| 3–5 | 16–20 | Escuchar al rival | [9:16](assets/dieciseis-vertical.mp4) | [16:9](assets/dieciseis.mp4) |
| 6–9 | 22–28 | Las horas del box | [9:16](assets/veintidos-vertical.mp4) | [16:9](assets/veintidos.mp4) |
| 10–13 | 30–36 | [Sin decir nada](piloto-36-0.14.jpg) | [9:16](assets/treinta-vertical.mp4) | [16:9](assets/treinta.mp4) |

Al cerrar la firma de equipo que abre una etapa, aparece un corto antes de la nueva decisión. La pareja tiene cuatro etapas adultas a partir de los 18, 22, 26 y 32 años. La despedida muestra al veterano con su padre mayor. El epílogo conserva la última etapa visual.

El diario muestra las edades de la conversación y de la carta por separado. Las noticias y las fotos de la red social usan la ronda original. El primer podio utiliza la primera clasificación de carrera entre los tres primeros, sin contar caídas ni bajas. Al volver a verlo desde Legado conserva aquel montaje. Los nombres de archivo para cada etapa son `podio`, `podio1`, `podio2` y `podio3`, con sufijo `-vertical` en móvil vertical. Se aprovecha el historial de las partidas anteriores sin migrar la base de datos.

### Secuencia de escenas y cortos

En la víspera de Valencia, el piloto conversa con su padre. Cada una de las cuatro aperturas ofrece tres decisiones. La pantalla de cierre muestra la elección, la respuesta del interlocutor y el efecto aplicado. Al pulsar **Llegar al circuito** pasa la noche y se abre la oficina el viernes a las 09:00. Marta, la coordinadora, presenta las propuestas de las marcas. El jugador puede revisarlas en el móvil o ir directamente al box para los libres de las 10:00.

[Diálogo](dialogo-0.13.jpg) · [Respuesta](respuesta-0.13.jpg) · [Oficina](oficina-0.13.jpg)

El motor bloquea la firma y las contraofertas de marca hasta completar la previa de la primera ronda. Brújula espera a ese momento para escribir. La visita a la oficina es opcional, se omite si ya hay firma o si la previa es médica y tiene en cuenta el contrato anterior. Firmar por una escudería al final de la temporada deja pendiente el capítulo de la temporada siguiente.

Los cierres de conversación, la vida personal y la respuesta a cada carta tienen su propio espacio. En cada ruta de carta se elige entre la propuesta y dos alternativas relacionadas. Con baja médica, primero se lee la carta y después se decide cómo afrontar la recuperación. El acceso directo al móvil en el diálogo deportivo está disponible en libres y clasificación. Al cerrar el diálogo puedes consultar el móvil desde Inicio.

| Corto | Cuándo aparece | Vertical | Panorámico |
|---|---|---|---|
| La víspera de Valencia | Tras la respuesta de papá y antes de las acreditaciones | [9:16](assets/amanecer-vertical.mp4) | [16:9](assets/amanecer.mp4) |
| El primer semáforo | Al elegir la primera maniobra de salida. El mapa espera a que acabe el vídeo o se salte. | [9:16](assets/parrilla-vertical.mp4) | [16:9](assets/parrilla.mp4) |
| La llave de latón | Al dejar el primer resultado y antes de hablar del banco de trabajo | [9:16](assets/llave-vertical.mp4) | [16:9](assets/llave.mp4) |
| El primer podio | Al terminar por primera vez entre los tres primeros. Enlaces al montaje infantil | [9:16](assets/podio-vertical.mp4) | [16:9](assets/podio.mp4) |
| El último domingo | Entre el resultado de la ronda 52 y el lunes de la retirada | [9:16](assets/despedida-vertical.mp4) | [16:9](assets/despedida.mp4) |

Cada corto dura seis segundos en MP4 H.264 a 24 fps con sonido AAC. Utiliza la misma selección de encuadre que la introducción. Se respeta el sonido del juego, se pausa la banda sonora y se puede saltar la escena. El vídeo se activa al alcanzar el momento de la historia. Cerrar y volver a abrir la partida conserva la decisión. En **Legado → Escenas de mi carrera** se pueden repetir los cortos desbloqueados, incluso si se ha desactivado la reproducción automática con movimiento reducido.

### Bienvenida y continuidad de la historia

Al empezar una campaña nueva se reproduce **El primer dorsal**. Los dos montajes duran 14 segundos y comparten la pista de audio. Ambos se incluyen en MP4 con vídeo H.264 a 30 fotogramas por segundo y sonido AAC.

- El [montaje vertical](assets/intro-vertical.mp4) mide 720 × 1280. Se selecciona en orientación vertical con una ventana de hasta 900 píxeles de ancho o un dispositivo con puntero principal de baja precisión, como una pantalla táctil. Entre las proporciones 3:7 y 9:16 el vídeo llena la pantalla. Fuera de ese intervalo se mantiene el encuadre completo.
- El [montaje panorámico](assets/intro.mp4) mide 1280 × 720. Se usa en horizontal, en escritorios grandes y como alternativa si el archivo vertical no se carga.
- El reproductor solo solicita el formato elegido. Si cambia la orientación durante la reproducción, cambia de archivo y conserva el instante, la pausa y el estado del sonido. Esta regla se aplica al inicio y al repetir la introducción.

El vídeo intenta comenzar con sonido desde el primer fotograma, salvo que el jugador haya desactivado el sonido o dejado el volumen a cero. Si el navegador bloquea el inicio, aparece [Reproducir con sonido](audio-0.14.jpg) y la película espera el gesto del jugador. Permite silenciar, pausar, reanudar, salir con Escape o saltar la presentación. Ante un fallo de carga se puede seguir jugando. Si se reduce el movimiento, la reproducción es manual. Se puede volver a ver desde la bienvenida y los ajustes.

La ficha pide nombre o apodo de hasta 24 caracteres, dorsal del 1 al 99, país y uno de cuatro estilos. La vista previa muestra las tres habilidades iniciales. Al confirmar se guarda el piloto y se abre la primera decisión. Las fichas de ejemplo intactas de las versiones anteriores pasan por la bienvenida. Las partidas personalizadas o con decisiones o inversiones mantienen su estado.

La historia enlaza hasta 52 capítulos. El primer entrenamiento y la primera llegada a meta recuerdan la tarde previa al debut. La narración recoge ascensos, lesiones, energía y vínculos familiares. Al completar la ronda, la siguiente escena se abre directamente. Cerrar el diálogo da acceso a los paneles sin tomar una decisión. La despedida refleja el camino elegido al retirarse.

[Bienvenida en escritorio](bienvenida-0.7.jpg) · [Bienvenida en móvil](bienvenida-movil-0.7.jpg)

## Música, narrativa variable y pantallas · Versión 0.11

[Escena en escritorio](historia-0.11.jpg) · [Escena en móvil](historia-movil-0.11.jpg) · [Carrera en horizontal](carrera-horizontal-0.11.jpg)

### Banda sonora

| Pista proporcionada | Duración aproximada | Escenas |
|---|---:|---|
| [Batman](assets/batman.m4a) | 4 min 06 s | Bienvenida, vida privada, previa, resultado, conversaciones, negociación y retirada |
| [Rush](assets/rush.m4a) | 6 min 17 s | Libres, clasificación, parrilla y tramos de carrera |

Los dos archivos se conservan completos, en AAC dentro de M4A. Las pistas se incluyen en el dispositivo. Se carga cada pista al necesitarla. La fase del piloto determina la música, incluso al consultar el móvil durante una sesión deportiva.

La reproducción se activa con la primera interacción compatible del jugador en el juego. La introducción conserva su propio sonido. Ver el vídeo, ocultar la pestaña o silenciar el juego pausa la música. Cada pista se repite y conserva su posición durante la sesión. Al cambiar de fase se selecciona la pista correspondiente. En **Ajustes**, el volumen general controla voces, música y efectos. **Música** empieza al 65 % del nivel general y se puede bajar a cero manteniendo los efectos. Las preferencias se guardan por navegador.

### Cómo se eligen las historias

- Hay cuatro debuts posibles y dos versiones de la segunda previa. Al borrar una campaña desde Ajustes, el nuevo debut se elige entre los tres restantes. Cada inicio conserva la conexión con papá y los amigos. La respuesta concreta permanece en el historial.
- Para cada carrera profesional se eligen 13 de 18 situaciones nuevas y se reparten sin repetir en 13 de las 25 rondas que admiten sustitución. Cada situación incluye imagen, diálogo, tres decisiones, consecuencias y tres réplicas. Las otras rondas conservan los acontecimientos del guion. Se mantienen los seis compromisos posteriores a la carrera, sus cartas y los requisitos de los nueve finales originales.
- La recuperación tiene prioridad cuando la salud está por debajo de 65. Hay tres escenas posibles y la réplica corresponde a la elección tomada aunque se recupere el alta. Una baja puede desplazar una situación prevista.
- La vida sentimental adulta incorpora otro encuentro y dos dilemas de pareja. Nueve temas del móvil incorporan una segunda pareja de respuestas con sus réplicas. Los mensajes enviados conservan la variante elegida.
- La selección depende de la semilla de la campaña y la ronda. Se calcula por separado de las tiradas deportivas. Cambiar de pantalla, abrir el móvil o recargar conserva la propuesta. Las elecciones sí alteran los atributos y los resultados posteriores.
- La propiedad `narrativeFrom` indica el primer capítulo que admite variantes. Las campañas anteriores a 0.11 conservan la decisión en curso y reciben variaciones desde la siguiente ronda. El intervalo va del 1 al 53. Las dos primeras escenas guardan también la intención de la decisión cuando cambia su redacción.

### Adaptación de pantalla

Los diálogos con decisiones ocupan dos columnas a partir de 780 píxeles de ancho y en pantallas bajas de al menos 620 píxeles de ancho. En vertical se conserva el orden de lectura, con las opciones bajo el diálogo. El móvil aprovecha la altura visible del navegador y amplía los controles táctiles. En horizontal, desde 600 píxeles de ancho y hasta 540 de alto, la clasificación se desplaza por separado del circuito y de los controles del directo.

La verificación en Chrome incluyó 13 tamaños entre 320 × 568 y 1920 × 1080, nombres largos, presupuestos de ocho cifras, giro del circuito, pausa de música, reproducción del vídeo, continuidad de la escena, partida local y recuperación. Se usaron ventanas emuladas en un ordenador.

## Contratos en el móvil · Versión 0.10

En **Mi móvil → Contratos** puedes comparar ofertas y consultar los compromisos de la temporada. También puedes entrar desde **Contratos** en Inicio, el Paddock, las conversaciones con marcas y equipos o las escenas de preparación y cierre. Abrir la aplicación no avanza el tiempo. Al cerrarla vuelves a la escena pendiente. La firma de equipo inicia la temporada siguiente.

[Ofertas de marcas](marcas-0.10.jpg) · [Negociación](negociacion-0.10.jpg) · [Escuderías](equipos-0.10.jpg) · [Seguimiento](objetivos-0.10.jpg)

### Del primer mensaje a la firma

1. **Comparar**. Al cerrar la previa de la primera ronda puedes elegir una marca hasta confirmar la clasificación, incluido el momento previo a una baja médica. Si corres sin firmar, la próxima oportunidad llega en la temporada siguiente. Tras cerrar la cuarta ronda, salvo en la retirada, debes elegir una escudería. Los importes de equipo corresponden a la categoría de destino. Las ofertas bloqueadas indican los requisitos pendientes.
2. **Negociar**. Puedes firmar las condiciones iniciales o enviar una contraoferta por entidad y temporada. Antes de enviarla ves la probabilidad de aceptación, el cambio económico y el compromiso deportivo. Cada respuesta se guarda en el chat y en la ficha de la oferta. La negociación no consume la respuesta personal ni la publicación de la ronda.
3. **Decidir**. Si aceptan, las nuevas condiciones sustituyen a las iniciales en esa oferta. Si rechazan, conservas la oferta base y pierdes 2 de ánimo por marca o 5 por equipo. Puedes seguir comparando. Las condiciones de acceso se comprueban de nuevo al firmar. **Revisar y firmar** muestra el compromiso y **Confirmar firma** lo hace efectivo. Solo puede haber una marca y un equipo por temporada.
4. **Cumplir**. El móvil muestra el progreso en las cuatro pruebas. El equipo y la marca escriben después de cada una. La liquidación de ambas cláusulas se produce una vez al cerrar la cuarta carrera, aunque el objetivo se haya alcanzado antes. El resultado, el saldo y los movimientos del Paddock reflejan el cierre. Los objetivos contractuales no sustituyen los requisitos de ascenso.

### Contraofertas a las marcas

El mínimo de seguidores y el contrato inicial de cada marca figuran en la tabla de [Economía](#economía). Los importes modificados se redondean al euro base antes de aplicar el multiplicador de categoría. Las mejoras son alternativas.

| Condición elegida | Fijo por salida | Prima al cumplir | Brújula | Apex Wear | Voltia |
|---|---:|---:|---|---|---|
| Base | 100 % | 100 % | Terminar 3 | Ganar 2 duelos | Lograr 2 podios |
| Más fijo | 140 % | 50 % | Terminar 3 | Ganar 2 duelos | Lograr 2 podios |
| Prima por rendimiento | 75 % | 175 % | Terminar 4 | Ganar 3 duelos | Lograr 3 podios |

En MotoMini, Brújula ofrece 260 € por salida y 520 € de prima. Con **Más fijo** pasa a 364 € y 260 €. Con **Prima por rendimiento** paga 195 € y 910 €, pero exige acabar las cuatro carreras. Una caída cuenta como salida y deja sin completar esa carrera. Una baja médica tampoco suma una llegada y no paga fijo. Cumplir da 6 de prestigio y fallar resta 4.

La marca parte de 32 puntos porcentuales. Suma el 45 % del prestigio y hasta 25 puntos por alcance, calculado como seguidores divididos entre 40 y el multiplicador de categoría. Apex Wear descuenta 6 puntos y Voltia 12. Pedir la prima por rendimiento suma 14. El porcentaje se redondea y se limita entre 10 y 95. La semilla, la temporada y la entidad determinan la tirada. Recargar no concede otro intento.

### Cláusulas de las escuderías

Cada nueva firma añade un objetivo de temporada. **Más sueldo** y **Prioridad técnica** mantienen los cambios de sueldo, prima por podio y ritmo descritos en [Mercado](#mercado). Si la escudería acepta, cualquiera de las dos mejoras exige un resultado válido más y eleva la prima de objetivo en 200 € base. Solo cuentan pruebas terminadas.

| Equipo | Resultado válido | Base | Con mejora | Prima base |
|---|---|---:|---:|---:|
| Horizonte Racing | Llegar a meta | 3 | 4 | 250 € |
| Vértice Motor | Top 5 | 2 | 3 | 480 € |
| Norte Academy | Ganar el duelo | 2 | 3 | 350 € |
| Imperio GP | Podio | 2 | 3 | 750 € |
| Atlas Corse | Top 6 | 3 | 4 | 550 € |

Cumplir suma 7 de confianza y 3 de prestigio, además de la prima escalada. Incumplir resta 8 de confianza y 3 de prestigio. Los indicadores están limitados a 0–100. El balance se aplica antes de evaluar las ofertas siguientes, así que puede abrir o cerrar el acceso a una fábrica y modificar la probabilidad de aceptación.

### Continuidad y competición

La moto inicial y los contratos de equipo ya firmados en partidas anteriores mantienen sus condiciones sin objetivos retroactivos. Los patrocinios anteriores conservan la modalidad base. Las respuestas pendientes de escuderías se respetan. El progreso guarda ofertas, decisiones, condiciones y resultados en el dispositivo.

## El móvil del piloto · Versión 0.9

El móvil forma parte de la campaña individual desde que se confirma la ficha del piloto. Se abre desde el icono del teléfono en la cabecera, los accesos **Mi móvil**, **Redes** y **Noticias** de Inicio y el icono de las escenas de decisión. Cerrar con la cruz o Escape devuelve al jugador al punto de partida. El resumen de notificaciones anterior sigue accesible al pie de página.

[Conversaciones](movil-0.9.jpg) · [Respuesta a papá](chat-0.9.jpg) · [Red social](redes-0.9.jpg) · [Prensa](noticias-0.9.jpg)

### Uso y tiempo narrativo

- La barra superior indica temporada y ronda. El rayo representa la energía del piloto. El contenido avanza con las decisiones y las sesiones de la carrera. No depende del reloj del dispositivo.
- Por ronda se puede elegir una respuesta privada y una publicación propia. Son opcionales y tienen límites independientes. Cambiar de aplicación, cerrar una escena o recargar conserva las elecciones. Al pasar a la siguiente ronda se renuevan las dos oportunidades.
- Mientras se lee un cierre, el móvil queda en modo de consulta. Se puede responder y publicar durante la previa, la vida personal, los libres, la preparación de la clasificación, el resultado, la conversación posterior y la negociación de contratos. Al confirmar la clasificación se bloquean las acciones que alteran atributos hasta que termina la carrera. El directo conserva sus controles propios. Una vez retirada la persona, el contenido sigue disponible para lectura.
- El contador suma los mensajes recibidos y los elementos nuevos de Redes y Noticias de la ronda actual. Abrir una conversación marca esa conversación como leída. **Marcar como leídas** limpia los avisos de todos los chats. Abrir Redes o Noticias marca la sección correspondiente. Lo anterior se conserva en el historial sin acumular avisos de temporadas pasadas.
- La interfaz se adapta al escritorio y a la pantalla táctil. Los sonidos respetan el volumen y silencio del juego, y las transiciones respetan el movimiento reducido.

### Mensajes y memoria

| Interlocutor | Qué cambia en el teléfono |
|---|---|
| Papá e Inés | Reaccionan al taller, las visitas, el festival, la privacidad, la salud, el estreno y el anuncio de retirada. La decisión de acudir al estreno o entrenar sin avisar cambia el mensaje recibido. |
| La curva dos | La pandilla comenta el debut, la referencia de frenada, las remontadas, los podios y los retos que el piloto lanza a la grada. |
| Cruz, Berto, Lía y Nico | Reaccionan a lesiones, trato al equipo, mentoría y rivalidad. Publicar la cámara a bordo genera una respuesta distinta de hablar con Nico en privado. |
| Escuderías | Hay un hilo por equipo. Se notifican el fichaje o la renovación, la siguiente pista, los tiempos de libres, la posición de salida y el uso de la vuelta de reserva. Al cambiar de equipo se conserva el historial del anterior. |
| Patrocinadores | Brújula presenta la primera propuesta. La marca firmada informa de su objetivo, el avance después de cada prueba y el resultado final. Las primas se liquidan en el motor deportivo. Abrir un mensaje nunca paga una segunda prima. |

Los seis intercambios posteriores a la meta y sus cartas se reflejan en el móvil. Las elecciones principales siguen realizándose en la escena narrativa. Responder en el teléfono no sustituye una decisión del Diario. En conversaciones activas se muestran dos respuestas y sus efectos netos. El interlocutor puede contestar al instante y retomar el asunto en otra ronda. La aplicación conserva el texto que correspondía al momento de responder.

### Redes, afición y prensa

La red simulada reúne publicaciones de la grada, amigos, medios, equipos y marcas. Cada entrada contiene autor, ronda, ilustración, reacciones y un comentario. Los «me gusta» del jugador se pueden retirar y no conceden atributos ni puntos. Los textos propios se eligen entre tres propuestas adaptadas a la siguiente cita o al resultado obtenido. Se previsualizan el texto y sus efectos antes de publicar.

| Publicación | Efectos base |
|---|---|
| Dar las gracias | +30 seguidores, +2 de ánimo y −2 de energía. |
| Compartir el trabajo del box | +22 seguidores, +3 de confianza del equipo y −3 de energía. |
| Lanzar un reto | +80 seguidores, −3 de confianza del equipo y −4 de energía. El equipo reacciona en privado y la prensa contrasta el reto con el resultado. |

Los seguidores se multiplican por el factor de la categoría. El resto de los indicadores respeta los límites del motor. El texto y las reacciones de las entradas ya publicadas se conservan al avanzar de categoría. Las decisiones públicas, como emitir un documental o pedir disculpas al mecánico, generan cobertura propia. Las conversaciones privadas se mantienen en el chat.

**Noticias** reúne artículos desplegables sobre debut, fichajes, ascensos, acuerdos comerciales, clasificación, resultado, título, accidente, baja médica, repercusión de las publicaciones y retirada. Los puntos, puestos y vueltas provienen de la simulación. El archivo presenta primero lo reciente y permite recuperar entradas anteriores por bloques.

### Persistencia y alcance

[El modelo del móvil](mobile.js) reconstruye la cronología a partir de las rondas, la sesión en curso, las decisiones, el historial personal y el epílogo. [La interfaz](phone.js) y [sus estilos](phone.css) comparten los datos de la campaña local.

La partida guarda `mobile.rounds` con las respuestas, publicaciones y sus efectos, `mobile.seen` con los últimos elementos leídos y `mobile.likes` con las reacciones activas. El lector local valida los contactos, opciones, tipos y límites de la copia. En una partida anterior el archivo se genera con los datos disponibles, sin inventar respuestas del jugador ni aplicar efectos retroactivos.

Los chats, las noticias y las redes son ficción privada. No se conectan con redes externas ni contactan con terceros.

## Las promesas del box · Versión 0.8

El hilo central es la relación del piloto con quienes hicieron posible su debut. La pregunta de papá sobre el pulso del piloto en el taller vuelve antes de la última salida. El palmarés mide lo conseguido en competición. Al retirarse, el jugador también elige qué hará con lo aprendido.

### Cómo se juega una escena

1. **Previa.** Cada uno de los 52 hitos tiene un diálogo escrito. Las intervenciones muestran el nombre de quien habla. La voz del jugador lleva el nombre personalizado y una marca turquesa. En caso de lesión, la conversación de recuperación tiene prioridad.
2. **Decisión.** Las tres opciones muestran el cambio neto de atributos tras aplicar límites y escala de seguidores. La reacción aparece en el cierre de la misma escena, antes de los libres. La decisión queda guardada aunque el jugador cierre la escena.
3. **Resultado y conversación.** Después de seis resultados concretos, incluso tras caída o baja, el botón de avance abre una conversación adicional con dos respuestas. Puedes cerrar la ventana y retomarla desde Inicio. Confirmar una respuesta aplica el efecto inmediato y avanza a la ronda siguiente. Antes del capítulo siguiente se lee la contestación del interlocutor.
4. **Carta.** Años después, al preparar la ronda indicada, se aplica una sola vez el efecto diferido. La carta muestra la frase original, el mensaje actual y el cambio neto. Si hay alta médica, la primera de las tres opciones pasa a ser una propuesta específica de ese camino. Puede aceptarse o rechazarse. Con salud inferior a 65 se mantiene la carta, pero la decisión se dedica a la recuperación.
5. **Diario.** En **Legado → Diario del piloto** se pueden desplegar las conversaciones desde la más reciente. Cada entrada muestra el interlocutor, la respuesta, la edad de reaparición y, cuando llega, la carta con la decisión tomada. El historial descargable incluye las conversaciones, los resultados y el epílogo confirmado. El reto diario conserva su formato y su clasificación originales.

[Diálogo inicial](dialogo-0.8.jpg) · [Primera conversación tras la meta](promesa-0.8.jpg)

### Personajes y continuidad

Papá guarda los recuerdos del taller. Inés, la hermana del piloto, quiere decidir cómo se cuenta la historia familiar. Nico Weber recuerda el conflicto por una maniobra que circuló en redes. Lía pasa de debutante en MotoMini a instructora o ingeniera según el apoyo recibido. Berto representa al equipo y se enfrenta a su propia jubilación. Cruz, Mara, Ari, Alma, Leo y mamá intervienen en el entrenamiento, los reglajes, la convivencia en el box, la prensa y las decisiones de casa.

Los diálogos también reaccionan a elecciones fuera de las seis conversaciones. Por ejemplo, la asistencia a la función escolar de Inés modifica su invitación de cumpleaños. Las decisiones sentimentales de la etapa adulta tienen conversaciones propias. La pareja, el vínculo, las rupturas y la relación familiar influyen en las últimas líneas de la despedida.

<details>
<summary>Contenido de diseño con revelaciones sobre las doce ramas y los nueve finales originales</summary>

### Calendario de las cartas

Cada fila incluye dos rutas excluyentes. Las edades corresponden al calendario de campaña. Cada equipo puede cambiar entre ambos momentos. Los efectos inmediatos y diferidos completos se definen en [story.js](story.js). Los atributos se limitan como en el resto del motor.

| Conversación | Carta | Primera respuesta | Segunda respuesta |
|---|---|---|---|
| 1 · 12 años · Papá | 9 · 16 años | Trabajar los sábados permite lucir el nombre del taller en la moto. | Vender el banco permite recuperarlo renunciando a un anuncio. |
| 6 · 14 años · Nico | 20 · 20 años | Acordar hablar en privado permite compartir dos vueltas con el box. | Defender versiones enfrentadas permite exigir la publicación de ambas vueltas. |
| 18 · 20 años · Inés | 31 · 26 años | Cederle el montaje permite estrenar el corto en el barrio. | Rodar por cuenta propia abre una entrevista sin guion. |
| 27 · 24 años · Lía | 42 · 32 años | Organizar una beca permite abrir una escuela gratuita. | Presentarla a la fábrica permite abrir un laboratorio de pruebas. |
| 35 · 28 años · Inés | 47 · 34 años | Reservar una butaca permite asistir al estreno. | Colaborar en la grabación permite narrar la obra por teléfono. |
| 46 · 34 años · Berto | 51 · 36 años | Ceder los informes a las escuelas permite invitar al alumnado al test. | Pactar un puesto para su aprendiz permite validar su primer prototipo. |

En el capítulo 47, entrenar sin avisar cuesta 14 de familia y 7 de ánimo a cambio de 4 de ritmo y 1 de trazada. También cierra el regreso al taller hasta reconciliarse anunciando la retirada en familia en el capítulo 49. Avisar y pedir otra fecha cuesta 3 de familia y 4 de ánimo y recupera 10 de energía. Perderse la obra por recuperación médica tiene su propio diálogo y no se considera una promesa rota.

### Despedidas

Al terminar la ronda 52, **El lunes siguiente** presenta los caminos disponibles con su motivo. Revisar una propuesta permite volver a la lista. **Confirmar mi futuro** fija un único epílogo para la partida. Se ambienta un año después y se puede releer desde Inicio o Legado. El veredicto deportivo se conserva con independencia del final personal.

En esta tabla, completar una ruta significa dar la respuesta indicada y aceptar su propuesta años después.

| Epílogo | Condiciones para que aparezca |
|---|---|
| La segunda tanda | Completar la ruta de becas de Lía, haber fundado la escuela en una partida anterior o combinar una clase o mentoría con diseñar la escuela o invitar al alumnado al test. |
| Dos motos iguales | Completar el pacto privado de Nico y brindar juntos, escuchar al box o enseñar los secretos del piloto. También se puede completar la ruta de las versiones enfrentadas y brindar juntos. |
| El otro lado del muro | Completar la ruta de fábrica de Lía o del aprendiz de Berto. Otra posibilidad es tener 75 de confianza y haber formado al aprendiz, probado la horquilla o ayudado al próximo piloto. |
| A micrófono abierto | Hacer la prueba de televisión y alcanzar 10.000 seguidores o completar la entrevista sin guion tras hacer la prueba. También vale combinar la entrevista y la narración de la obra. |
| Los domingos de vuelta | Alcanzar 60 de familia y completar una ruta de papá o del teatro, cumplir la promesa de verano o volver a leer la libreta con papá. La ausencia deliberada en el estreno requiere reconciliación. |
| La curva de tu nombre | Ganar al menos un campeonato de MotoGP. |
| El día que volví | Acumular dos caídas o una baja médica como mínimo. |
| Kilómetro cero | Siempre disponible. Viajar sin calendario. |
| La llave del circuito | Siempre disponible. Reabrir el karting del barrio. |

</details>

### Estado, guardado y compatibilidad

[engine.js](engine.js) resuelve las decisiones y [story.js](story.js) determina las rutas, las cartas y los finales. [dialogues.js](dialogues.js) contiene las conversaciones y [narrator.js](narrator.js) las vistas de campaña. El estado de la conversación y el epílogo se guardan en la partida.

- El campo opcional `beat` identifica una réplica, una contestación tras la meta, un cierre personal, una carta antes de la revisión o la visita a la oficina. El lector de partidas comprueba su compatibilidad con la fase. Avanzar estas pantallas no consume turnos. Las firmas previas de partidas antiguas se mantienen.
- La fase `talk` mantiene el resultado actual hasta que el jugador responde. El historial de acciones de campaña admite 392 entradas como máximo.
- `scene` conserva la opción concreta y si correspondió a una recuperación o a la oferta de una carta. El registro de carrera guarda `reply`, el cambio inicial `replyEffect` y el cambio posterior `receipt` cuando procede. Leer una carta o recargar no vuelve a aplicar sus efectos.
- `ending` identifica la despedida confirmada. La partida conserva el veredicto, los títulos y los resultados. Para jugar otro final hay que iniciar otra campaña.
- Las partidas antiguas continúan desde la fase guardada. No se asignan respuestas retroactivas. Una carrera ya retirada sin epílogo puede elegir entre las opciones que justifiquen sus resultados y decisiones anteriores.

### Equilibrio verificado en 0.13

Simulación reproducible con `node balance.js`, semillas 1 a 1.000 por estrategia. Cada estrategia automatizada toma la primera respuesta en las conversaciones posteriores a la meta. Las cifras son resultados de estas políticas concretas y no predicciones sobre los jugadores.

| Estrategia | Llegan a MotoGP | Ganan MotoGP | Alcanzan Leyenda |
|---|---:|---:|---:|
| Conservar | 0 | 0 | 0 |
| Constante | 0 | 0 | 0 |
| Al límite | 0 | 0 | 0 |
| Gestión | 20 | 1 | 0 |
| Adaptativa | 238 | 89 | 25 |

## Reglas de referencia de Historia rápida

- En Historia rápida se juegan trece temporadas de cuatro rondas. Cada temporada representa dos años. Se empieza a los 12 y se termina a los 36. Las plazas de ascenso y los requisitos de Leyenda están en el [análisis de diseño](ANALISIS.md).
- Las habilidades permanentes son velocidad, trazada y control. Los cuatro estilos reparten la misma suma inicial. En cada pista la habilidad destacada pesa tres veces más que cada una de las otras dos.
- El rendimiento parte de esa media ponderada. Se añade el reglaje de la ronda, el bono de moto, el efecto del estado del piloto y la confianza del equipo. Las tácticas aportan −3, +1 o +5. La variación de carrera está entre −6 y +6. La dificultad de los once rivales aumenta con la categoría y la edad.
- Se muestran los efectos netos de las decisiones. Los indicadores están acotados entre 0 y 100 salvo dinero, seguidores y ritmo de la ronda. El apoyo familiar favorece la energía y el ánimo. La audiencia crece con la categoría y puede atraer una oferta de Vértice. Las redes sociales son simuladas.
- La probabilidad de caída se muestra antes de salir. Depende de táctica, lluvia, energía, salud, control, escudería, inversión y rivalidad. Una caída anula los puntos de domingo. La pérdida de salud depende del diagnóstico en la 0.20. Con menos de 65 se activa la recuperación. Si no alcanza el umbral, se pierde la siguiente salida y se recuperan 40 de salud.
- Se otorgan 25, 20, 16, 13, 11, 10, 9, 8, 7, 6, 5 y 4 puntos. A igualdad se comparan las frecuencias de cada puesto desde el primero. Si persiste el empate decide el orden de inscripción.
- Las escuderías, pilotos de la parrilla, carreras y esquemas de trazado pertenecen a la simulación. Los nombres de las categorías y los homenajes son referencias deportivas. No se representan pilotos reales. Las ilustraciones y licencias están documentadas en [Arte](ARTE.md).

## Fin de semana de la campaña

En cada ronda se juega la previa y, si el piloto tiene el alta, cinco decisiones deportivas. La partida se guarda al confirmar cada una. Las partidas anteriores que quedaron pendientes de la antigua elección de ritmo se retoman en libres con la decisión de vida ya aplicada. Los resultados históricos se conservan.

| Sesión | Elección y efecto |
|---|---|
| Viernes · entrenamientos libres | Ensayar una vuelta rápida mejora la clasificación en tres puntos. La tanda larga ahorra ocho de desgaste en cada tramo. La suspensión afinada suma un punto al ritmo de carrera. Cada elección consume entre tres y seis de energía. |
| Sábado · clasificación | Pista libre, rebufo o vuelta al límite. La ganancia potencial es de 0, 3 o 6 puntos. Un fallo obliga a usar una vuelta de reserva con siete puntos de penalización. En lluvia aumenta la probabilidad de fallo. Se muestran los tiempos ficticios de los doce participantes. La gestión del Paddock se cierra al confirmar esta sesión. |
| Domingo · salida | Se parte de la clasificación del sábado. La posición inicial influye especialmente en la salida. |
| Media carrera | Se muestran los puestos ganados o perdidos, la diferencia respecto al líder, los rivales próximos y una situación contextual. La lluvia, el desgaste, el liderazgo y la proximidad del rival pueden cambiar las opciones. Algunas permiten preparar la última vuelta. |
| Última vuelta | Elegir entre conservar, mantener el ritmo o atacar. Forzar más de lo que permite la goma reduce el ritmo y aumenta el riesgo de caída. La posición se actualiza al cruzar la meta. |

Los circuitos tienen entre 8 y 24 vueltas según la categoría. Se simula cada sector con tres momentos de decisión. La ventaja de salida se reduce en cada uno y las maniobras se acumulan en una media. El riesgo indicado en pantalla corresponde a esa maniobra. Una caída termina la carrera en el acto. El registro de puntuación, sueldos, gastos, patrocinio y duelo se resuelve una sola vez. El historial de Legado permite consultar la parrilla de salida, la estrategia y el cambio de posición por tramo. Los episodios sin alta médica se resuelven como baja.

### Retransmisión en carrera

En la campaña, la decisión de salida inicia el [directo](directo-0.4.jpg). El segundo tramo empieza al inicio de la vuelta de mitad de carrera y el tercero al inicio de la última. La vuelta indicada es la del líder. En una caída se interrumpe el tramo en el segundo sector de la vuelta de la maniobra. Ver resultado o tomar la siguiente decisión confirma el tramo una sola vez.

Los ocho trazados son esquemáticos. Se usan tanto en la portada como en el [mapa móvil](directo-movil-0.4.jpg). Los números indican puestos. Grupo ampliado intercala un espacio adicional entre marcadores para facilitar la lectura. Escala real usa las diferencias simuladas divididas por el tiempo de vuelta de referencia. Los puntos representan a todos los participantes y se rotulan el jugador y el piloto seleccionado. La tabla muestra los segundos respecto a la cabeza, con una flecha temporal al cambiar de posición.

En el simulador inicial cada decisión fijaba el orden y las diferencias al terminar el tramo. Desde la 0.20, los sectores determinan ese resultado. El motor calcula controles intermedios por sector a partir de la semilla, el clima y el ritmo de los pilotos. Los cruces entre los tiempos interpolados determinan los adelantamientos. La crónica registra cada vuelta y los cruces aunque el jugador acelere o salte el tramo. La llamada en pantalla prioriza los duelos propios. La crónica completa se puede consultar al ver el resultado.

Una vuelta dura 7,5 segundos de pantalla a velocidad 1×. Se puede pausar, acelerar a 2× o 4× y saltar el tramo. Al ocultar la pestaña se detiene el reloj. El instante, la maniobra y los controles se guardan periódicamente y al cerrar el directo. La recarga no permite repetir una elección. En las partidas de 0.3 que quedaron a media carrera se conserva el orden y se estiman las diferencias de rivales que no se guardaban. El movimiento reducido actualiza el mapa a intervalos discretos.

### Dirección visual y accesibilidad

El juego combina las ilustraciones de circuito, las escenas de contexto y las variantes por edad. La [guía de arte](ARTE.md) documenta cada lámina. Los efectos de audio se inician con una interacción. Se puede silenciar desde la cabecera y desde cada escena. En Ajustes se regula el volumen y se puede desactivar el movimiento. Las preferencias se guardan en este navegador independientemente del piloto. Se respeta también la preferencia del sistema para reducir el movimiento.

## Paddock y vida personal

La campaña de 0.1 continúa en el mismo navegador y origen. Se conserva el historial y la fase pendiente. Al cargar por primera vez una partida anterior se asigna el presupuesto inicial de su categoría, con prestigio 30, contrato base y sin patrocinador. No se inventan transacciones pasadas. Los nuevos requisitos se aplican al siguiente contrato.

### Economía

Cada importe base se multiplica por 1, 2, 4, 10, 25 o 100 según la categoría. El saldo se arrastra entre temporadas sin multiplicarse al ascender. En MotoMini se empieza con 1.200 €. Cada ronda paga sueldo, 10 € por punto, posibles primas por podio y patrocinios. Los gastos ascienden a 300 € o a 850 € con caída. Si no alcanza el dinero, el equipo cubre el déficit. El registro de movimientos permite conciliar el saldo de cada ronda.

| Inversión opcional | Coste base | Efecto |
|---|---:|---|
| Telemetría | 900 € | +2 de ritmo durante una ronda y +1 permanente en la especialidad de la pista |
| Fisioterapia | 650 € | +16 de salud y +12 de energía, incluso antes de confirmar una baja |
| Neumáticos de ensayo | 550 € | −5 puntos porcentuales de riesgo, con mínimo del 1 % |

Desde que termina la primera previa y hasta confirmar la primera clasificación de cada temporada puedes firmar una marca en exclusiva. La tabla muestra las ofertas iniciales antes de negociar. Cumplir el objetivo da seis puntos de prestigio adicionales y fallar resta cuatro. El fijo se paga por salida, incluso si hay caída. Las bajas no reciben ese fijo.

| Marca | Seguidores base | Fijo | Prima | Objetivo |
|---|---:|---:|---:|---|
| Brújula | 0 | 260 € | 520 € | Terminar tres carreras |
| Apex Wear | 100 | 190 € | 1.050 € | Ganar dos duelos |
| Voltia | 700 | 120 € | 1.800 € | Lograr dos podios |

### Rivalidad y prestigio

Se conserva un marcador y una tensión propios de cada rival. Compartir datos aporta ritmo a ambos y mejora la confianza. Desafiar suma 1,5 de ritmo, cuatro puntos de riesgo y 15 de tensión. Desde 70 de tensión, el rival suma dos de ritmo y el piloto asume tres puntos de riesgo adicionales. Puedes cambiar de postura hasta confirmar la salida. El efecto se liquida una vez. Una baja cuenta como duelo perdido. Cada victoria en un duelo da dos puntos de prestigio, cuatro si hubo desafío.

### Mercado

Horizonte Racing y Norte Academy garantizan plaza. Vértice Motor exige terminar entre los tres primeros, llegar a 85 de confianza o alcanzar el umbral de seguidores. Desde Moto3 hay dos fábricas ficticias. Imperio GP pide top 3 y prestigio 45. Atlas Corse exige confianza 70 y prestigio 55. El rendimiento de cada fábrica y sus costes se muestran al abrir la oferta.

Se permite una contraoferta por equipo y temporada. Pedir más sueldo aumenta el fijo un 60 % y elimina la prima. La prioridad técnica aporta 1,5 de ritmo y reduce el fijo un 40 %. El porcentaje de aceptación considera el puesto, el prestigio, la confianza, el equipo y las condiciones. Un rechazo cuesta cinco de ánimo y preserva la propuesta inicial. La respuesta se guarda aunque cierres el cuadro. La firma compromete la siguiente temporada.

### Pareja

Desde los 18 años hay una decisión personal adicional en la segunda ronda de cada temporada. Es posible quedarse sin pareja, comenzar una relación, cuidar o descuidar el vínculo, convivir o romper. Si el vínculo alcanza 70 se puede plantear la convivencia. Compartir casa ayuda a recuperar cinco de energía entre rondas. Un vínculo de 65 o más suma cinco de ánimo y por debajo de 40 resta cinco. Una decisión que deje el vínculo por debajo de 20 puede causar una ruptura. El estado sentimental no es requisito para ser Leyenda.

## Verificación y mantenimiento

Desde esta carpeta, `node --test engine.test.js narrative.test.js gloria.test.js` comprueba la campaña, el guardado y los recursos. `node balance.js` compara cinco estrategias con las mismas mil semillas. `node tools/local.cjs destino` crea una carpeta local nueva para distribuir. La [guía](README.md) detalla cómo generar los paquetes móviles.

### Historial de versiones

Las entradas anteriores describen la versión de su fecha. Las funciones de red de las ediciones previas quedaron retiradas en la 0.18.

| Fecha | Versión | Alcance | Verificaciones |
|---|---|---|---|
| 17/12/2026 | 0.1 | Web independiente, seis categorías, 52 rondas, lesiones, decisiones vitales, contratos, legado y reto diario. | 7 pruebas automáticas aprobadas, 3.000 simulaciones de equilibrio, navegación a 320, 390, 730, 1.024 y 1.440 px, guardado tras recargar, reto verificado, retirada y reinicio en Chrome. |
| 17/12/2026 | 0.2 | Paddock, presupuesto, patrocinios, duelos, vida sentimental adulta, cinco equipos, contraofertas, informe de rendimiento y ascensos más exigentes. | 16 pruebas automáticas aprobadas, 5.000 simulaciones, partida de 52 rondas, reto diario, migración desde 0.1, recarga tras contraoferta y ascenso a MotoGP en Chrome. |
| 17/12/2026 | 0.3 | Libres, clasificación, salida, decisiones de carrera, incidentes, crónica, 20 escenas nuevas, marca, favicon, sonido y movimiento ajustables. | 21 pruebas aprobadas, 5.000 trayectorias simuladas, 137 estados de campaña en Chrome, migración desde 0.2, recarga en pista, reto breve y controles audiovisuales. |
| 17/12/2026 | 0.4 | Mapa en directo, ocho trazados, doce pilotos, tiempos por sector, adelantamientos, narración, controles y publicación en GitHub Pages. | 25 pruebas aprobadas, 5.000 trayectorias simuladas, carrera completa en Chrome, recarga en pausa, dos escalas y vistas de 320 a 1.440 px. |
| 17/12/2026 | 0.5 | Registro con alias, guardado privado, transferencia desde invitado, conflictos entre dispositivos, tablas diaria e histórica y servidor con D1. | 29 pruebas aprobadas. Chrome con dos identidades simuladas, recarga, dos dispositivos, alias duplicado, comparación y resultados verificados. Despliegue privado y tablas profiles y scores comprobadas. |
| 17/12/2026 | 0.5 · Apertura pública | Servidor de competición abierto, clasificaciones públicas y partidas privadas. Retirada del aviso de acceso restringido en GitHub Pages. | 30 pruebas aprobadas. En producción, ambas clasificaciones devuelven 200 y las rutas de perfil, registro, guardado y envío de puntos devuelven 401 sin sesión. |
| 17/12/2026 | 0.6 | Registro e inicio con correo y contraseña, recuperación con código de un uso, cierre de sesión y vinculación opcional de cuentas anteriores. | 34 pruebas aprobadas. Chrome local con dos jugadores, conflictos, recuperación y vinculación. Registro sin ChatGPT, guardado, cierre de sesión, carga de la partida en otro navegador y clasificación verificados en producción con un perfil ficticio. |
| 17/12/2026 | 0.7 | Introducción audiovisual, ficha obligatoria, guardado inmediato, continuidad entre capítulos y recuerdos del debut. | 36 pruebas aprobadas. Chrome de 320 a 1440 px, reproducción y salto, audio, fallo de vídeo, movimiento reducido, validación, reinicio, importación, sincronización entre navegadores y clasificación de dos perfiles de prueba. |
| 17/12/2026 | 0.8 | Diálogos para 52 capítulos y vida personal, seis conversaciones con doce cartas posibles, diario y nueve epílogos. | 42 pruebas aprobadas, nueve finales alcanzados por simulación y 5.000 campañas de equilibrio. Chrome en escritorio y móvil con recarga, diario, guardado online de una carrera completa, epílogo, transferencia y clasificación. |
| 17/12/2026 | 0.9 | Móvil de campaña, chats de familia, amigos, rivales, equipos y marcas, red social, prensa dinámica y guardado privado. | 49 pruebas aprobadas. Chrome de 320 a 1366 px, conversación dentro de una escena, publicación, reacción, archivos, patrocinio, campaña de 52 rondas, recuperación online, aislamiento entre perfiles y reto diario. |
| 17/12/2026 | 0.10 | Contratos en el móvil, contraofertas a marcas y equipos, objetivos por escudería, seguimiento y liquidación. | 55 pruebas aprobadas, negociación y guardado privado en Chrome, comprobaciones de 320 a 1366 px, 52 rondas con ofertas y 5000 campañas de equilibrio. |
| 17/12/2026 | 0.11 | Dos canciones por fase, cuatro debuts, sucesos aleatorios, diálogos y respuestas variables, interfaz adaptable y controles en horizontal. | 61 pruebas aprobadas, 5000 campañas, reproducción AAC por intervalos, recarga y guardado privado, Chrome de 320 a 1920 px. |
| 18/12/2026 | 0.12 | Introducción vertical, encuadres propios, cambio de formato al girar y alternativa panorámica. | 62 pruebas aprobadas. Chrome con pantallas emuladas entre 320 y 1366 px, pausa, audio, giro, reproducción completa, repetición y fallo de carga. 420 fotogramas y audio AAC idéntico en ambos formatos. |
| 18/12/2026 | 0.13 | Cierre de diálogos y vida personal, oficina de patrocinios, doce cartas con alternativas propias, cinco cortos en dos formatos y reproducción desde Legado. | 75 pruebas aprobadas, 5.000 campañas simuladas, diez archivos verificados con FFprobe y Chrome con pantallas emuladas de 320 × 568 a 1366 × 768. Recarga, firma, giro en pausa, directo, podio, retirada, reducción de movimiento y fallo del vídeo vertical. |
| 18/12/2026 | 0.14 | Introducción con audio, reinicio confirmado, cuatro etapas visuales, 40 viñetas, tres transiciones y primer podio según la edad. | 91 pruebas aprobadas. FFprobe verificó 24 MP4 con AAC. Chrome con pantallas emuladas de 320 × 568 a 1366 × 768. Se probaron el giro, el bloqueo de audio simulado, el reinicio local, el reintento online simulado y la API de guardado con datos de prueba. |
| 18/12/2026 | 0.15 | Doblaje por personaje y edad, recuerdos con fecha, repetición por frase y volumen de voces. | 95 pruebas aprobadas. 1.127 MP3 decodificados, 24 campañas de cobertura y pruebas de Chrome con pantallas emuladas de 320 × 568, 390 × 844, 844 × 390 y 1366 × 768. |
| 18/12/2026 | 0.16 | Nuevo doblaje en español con referencias sintéticas por personaje, 298 respuestas conversacionales, ritmo según la frase y mezcla revisada. | 99 pruebas aprobadas. 1.127 MP3 decodificados y cotejados con transcripción automática, escucha de muestras y repetición de ocho frases. Chrome con pantallas emuladas de 320 × 568 a 1366 × 768. |
| 20/12/2026 | 0.17 | Personajes vivos, 18 llamadas en seis historias, notas de voz, relaciones, recuerdos, doblaje emocional y 112 retratos. | 104 pruebas del motor y servidor. Chrome con móvil emulado y escritorio, recarga, audio por edad, buzón, temporizador y transición al cerrar el móvil. |
| 20/12/2026 | 0.18 | Campaña individual sin servicios externos. Guardado automático, recuperación y copias JSON. Paquetes de ordenador, Android e iOS. | 90 pruebas, 3.252 estados simulados de la 0.17. Chrome sin red en escritorio y móvil emulado, llamada, carrera, recarga, reinicio e importación. APK firmado y verificado sin permisos. Compilación iOS sin firma. Sin pruebas en dispositivos físicos. |
| 20/12/2026 | 0.19 | Vidas cruzadas, ocho orígenes, evolución personal y deportiva, móvil ampliado, 20 cortos, documental, 20 finales y cinco temas. | 98 pruebas, cobertura de los 100 inicios de escena, 20 cortos y 20 finales. Chrome sin red en escritorio y móvil emulado, importación, reinicio, carrera y documental. Firma APK compatible, iOS compilado sin firma y 3.408 archivos idénticos entre paquetes. Sin pruebas en dispositivos físicos. |
| 20/12/2026 | 0.20 | El precio de la gloria. Vida, mercado, campeonatos, sectores, casco, historias, museo, dinastías, tres ranuras y caché opcional. | 108 pruebas, 738 estados de 0.19, 2.000 campañas, Chrome sin conexión y móvil emulado, 4.115 archivos por paquete, APK firmado y compilación iOS ARM64 sin firma. |
