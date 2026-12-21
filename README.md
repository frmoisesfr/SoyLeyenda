# Soy Leyenda · 0.23 · El siguiente paso

[Jugar en el navegador](https://frmoisesfr.github.io/SoyLeyenda/) · [Descargar el ZIP web](https://github.com/frmoisesfr/SoyLeyenda/releases/download/v0.23/Soy-Leyenda-0.23.zip) · [Especificaciones](ESPECIFICACIONES.md) · [Arte y sonido](ARTE.md)

![Historia y próximos pasos en el fin de semana de Valencia](inicio-0.23.jpg)

La primera oferta llega al recoger tu pase. Puedes comparar marcas con Marta o dejar la decisión para más tarde. Al firmar, pulsa **Continuar historia** para volver a la oficina y preparar tus primeros entrenamientos.

[Inicio en móvil](movil-0.23.jpg) · [Firma de patrocinio](firma-0.23.jpg) · [Controles en carrera](directo-0.23.jpg)

**Campaña individual en español, solo web.** El juego, las voces y las partidas funcionan en tu dispositivo. GitHub distribuye los archivos estáticos. No necesitas una cuenta ni un servidor de juego.

## Jugar sin conexión

- **Ordenador** · Extrae completa la carpeta `Soy-Leyenda-Web-0.23` del ZIP y abre `index.html` en el navegador habitual. Las voces se incluyen en el paquete. No hace falta instalar nada.
- **Móvil o navegador de escritorio** · Abre la web y pulsa **Ajustes → Partidas locales → Preparar juego sin conexión**. Mantén abierta la pestaña hasta leer «Disponible sin conexión». Puedes añadir el juego a la pantalla de inicio. Repite la preparación tras actualizar. Si se interrumpe, vuelve a pulsar para continuar.
- **Si vienes de la 0.22** · La interfaz cambia al abrir la actualización. Se mantiene la ronda en curso. La carpeta del ZIP y la web de GitHub tienen almacenes distintos. Si vas a cambiar de carpeta, navegador, perfil o dispositivo, exporta primero tu JSON e impórtalo en una ranura vacía. Conserva la versión anterior hasta comprobar tu partida.

## Dónde está cada función

| Sección | Opciones |
| --- | --- |
| Historia | Continuar, organizar Mi día y consultar el resumen. |
| Pista | Sesiones, resultados, calendario, clasificación general, rivales y telemetría. Toca un nombre para revisar sus rondas. |
| Box | Berto, puesta a punto, fábrica, presupuesto, equipo y objetivos. |
| Piloto | Perfil, preparación, salud, entorno, relaciones, patrimonio, museo, cine y legado. |
| Móvil | Mensajes, llamadas, contratos, redes, prensa y radio. |

El engranaje abre Ajustes. En el directo, pulsa **Ver** para elegir cámara, piloto, escala o velocidad. La pausa y el avance se mantienen en la barra de carrera.

## El primer fin de semana

1. Crea tu piloto y elige una experiencia. **Narrativa** deja la rutina y la comparación de reglajes al equipo. **Inmersiva** te permite decidir cuánto delegas. **Simulación** abre los ajustes y los indicadores detallados. Puedes cambiar en **Ajustes → Juego y ayuda** sin reiniciar ni alterar la duración de la campaña.
2. Pulsa **Continuar historia**. Reparte las horas de **Mi día**. Antes de la primera tanda, **Mi preparación** te permite entrenar, descansar o preparar mentalmente una curva.
3. En **Box → Puesta a punto**, completa tres vueltas de referencia. Explica qué has sentido, prueba otro reglaje y compara los parciales. Pulsa la tanda que quieres montar o deja que el equipo elija la más rápida.
4. Clasifica y elige tu ritmo en la salida, a media carrera y en la última vuelta. Una oportunidad, una avería o la falta de agarre pueden exigirte otra decisión. Mira el hueco, la pizarra y el desgaste. Con el cronómetro opcional desactivado puedes pensarlo con calma.
5. En **Piloto → Mi entorno**, revisa las conversaciones, quién se enteró y a quién debes una visita. En **Piloto → Sala de cine**, busca una carrera, una temporada o tu trayectoria entera. Puedes pausar y volver a una curva sin cambiar el resultado.

[Libres en móvil](libres-0.22.jpg) · [Una conversación](historia-0.22.jpg) · [Decisión en pista](decision-0.22.jpg) · [Cámara de pista](pista-0.22.jpg)

## Desarrollo y comprobaciones

Desde la raíz, `node --test` ejecuta las pruebas y `node tools/auditar22.cjs 8` compara estrategias en campañas ficticias. Después de cambiar recursos, regenera el inventario con `node tools/cache.cjs`. Para crear una carpeta local nueva ejecuta `node tools/local.cjs ../Soy-Leyenda-Web-0.23`. La versión descargable lleva las fuentes y las voces preparadas para abrir desde disco. El código de producción de voz es una herramienta opcional fuera del juego.

Con Playwright y Chrome disponibles, `node tools/interfaz23.cjs ../Soy-Leyenda-Web-0.23` recorre la interfaz en perfiles temporales. Si ya hay una edición local, el argumento opcional `--reutilizar=/ruta/a/la/carpeta/anterior` del empaquetador permite compartir bloques idénticos cuando el sistema de archivos lo admite. La nueva carpeta sigue funcionando por sí sola.

## Conservar tu historia

La carrera se guarda automáticamente en este dispositivo. Para continuar en el ordenador usa la misma carpeta, navegador y perfil. Evita las ventanas privadas. Si el almacenamiento está bloqueado, exporta antes de cerrar.

1. Abre **Ajustes → Partidas locales → Exportar partida** y guarda el JSON en una carpeta privada.
2. Copia el archivo al otro dispositivo, por ejemplo por cable. Abre el juego y elige **Importar partida** en la bienvenida o en **Ajustes → Partidas locales**.
3. Revisa el piloto, la temporada y la ronda. Si ya juegas una campaña, puedes exportarla antes de confirmar la sustitución.

Conserva una copia antes de actualizar, borrar datos o mover la carpeta. Cada instalación mantiene diez ranuras independientes. Los datos locales de las versiones 0.17, 0.18, 0.19, 0.20, 0.21 y 0.22 se recuperan si siguen accesibles en la misma ubicación. El juego admite importar su JSON. Una partida que solo exista en el antiguo servicio queda fuera del dispositivo.

## Historial de versiones

### La memoria del asfalto · 0.22

Carreras por sectores, comparación de tandas, preparación física, confidencias y documentales de temporada.

### Detrás del visor · 0.21

[Garaje](garaje-0.21.jpg) · [Vista móvil](garaje-movil-0.21.jpg) · [Casco](casco-0.21.jpg) · [Decisión](decision-0.21.jpg) · [Telemetría](datos-0.21.jpg) · [Entrega 0.21](https://github.com/frmoisesfr/SoyLeyenda/releases/tag/v0.21)

### El precio de la gloria · 0.20

![Pantalla principal de Soy Leyenda](inicio-0.20.jpg)

**Si vienes de la 0.19**, abre el juego desde el mismo navegador y ubicación. Tu historia sigue en la primera ranura, con el calendario original y la decisión pendiente. Si cambias de aplicación, carpeta o navegador, exporta antes tu archivo JSON. Puedes empezar otra historia desde **Ajustes → Partidas locales → Cambiar de partida**.

- **Historia rápida** conserva 13 temporadas y 52 carreras. **Carrera profesional** ofrece 20 temporadas de 8 a 12 citas y **Simulación completa** permite 25 temporadas de 12 a 22 rondas. La duración se elige al crear la partida.
- En **Mi vida** consulta el parte médico, la presión, el miedo y tus proyectos familiares. Abre **Mundial** para seguir a las demás generaciones y **Box** para probar componentes o reservar una plaza.
- Elige neumáticos y sigue los parciales en el mapa o pulsa **Casco**. En MotoGP también decides cómo afrontar el Sprint. En Ajustes puedes acelerar los momentos menos disputados o resolver cada tramo al instante.
- El **Museo** recupera los recuerdos y abre escenas según tu trayectoria. Al confirmar tu epílogo, el salón local permite empezar otra historia en ese universo o una dinastía.
- En la web, **Ajustes → Preparar juego sin conexión** descarga los recursos de la edición actual. Espera al aviso de disponibilidad antes de desconectarte.

[Mi vida](vida-0.20.jpg) · [Vista del casco](casco-0.20.jpg) · [Aplicaciones](movil-0.20.jpg) · [Especificaciones completas](ESPECIFICACIONES.md)

## Vidas cruzadas · 0.19

- Elige uno de ocho orígenes en la bienvenida o prueba **Sorpréndeme**. Una historia anterior conserva su piloto y la ronda en curso.
- En **Ajustes → Aspecto del juego** elige Oscuro, Claro, Moderno, Vintage o Neón. También encontrarás el selector al pie de la bienvenida.
- **Mi piloto** muestra tus ocho rasgos y tu apodo. Una respuesta puede reaparecer años después. El silencio también cuenta.
- Consulta **Generación** para seguir a 24 rivales. **Mi círculo** permite llamar, escuchar notas, ver fotos y responder a invitaciones antes de salir a pista.
- Abre **Mi historia** para ver el documental de tu carrera. **Legado** conserva las conversaciones y los cortos que hayas descubierto.

[Origen en móvil](origen-0.19.jpg) · [Tema moderno](moderno-0.19.jpg) · [Tema neón](neon-0.19.jpg)

## Tu carrera

Empiezas con 12 años en MotoMini. Decide cómo prepararte, negocia con los equipos y compite por una plaza en MotoGP. La familia, el presupuesto, la salud y los resultados condicionan tu próxima temporada.

## Personajes vivos · 0.17

Cuando acabes tu primera carrera y cierres la conversación del taller, papá te llamará. Puedes prometer que le llamarás al bajar de la moto, pedirle un rato de silencio o dejar que salte el buzón. Años después volveréis a hablar de aquella decisión.

Hay 18 llamadas repartidas entre papá, Inés, Cruz, Nico, Berto y Marta. Abre **Mi móvil → Mensajes → Personas y voces** para ver cómo cambian los vínculos y escuchar los recuerdos con la voz de entonces. En tres llamadas puedes activar un límite de 20 segundos al contestar.

[Ver una llamada](llamada-0.17.jpg) · [Abrir una ficha de recuerdos](recuerdos-0.17.jpg) · [Consultar las especificaciones](ESPECIFICACIONES.md#personajes-vivos--versión-017)

## Las voces de la historia

[Escucha a papá y al piloto a los 12 y a los 36 años](doblaje-0.16.mp3) · [Comparar con la versión anterior](doblaje-0.15.mp3)

Cuando eliges **Aprender con papá**, el piloto le contesta «Me quedo contigo, papá. ¿Me enseñas?». La campaña contiene 298 respuestas escritas para que cada elección encaje en la conversación.

Cada personaje tiene una voz sintética en español que cambia con la edad. El altavoz de cada frase permite volver a escucharla. En **Legado → Diario del piloto** los recuerdos conservan las voces de aquel momento. Puedes regular **Voces** en **Ajustes** y desactivar **Diálogos automáticos** para escuchar solo las frases que elijas.

## De la víspera a la parrilla

Termina la [conversación con papá](dialogo-0.13.jpg) y lee [su respuesta](respuesta-0.13.jpg). Cuando llegues al circuito el viernes a las 09:00, Marta te recibirá en la [oficina de acreditaciones](oficina-0.13.jpg). Allí podrás revisar las propuestas de las marcas o seguir hasta el box.

Ocho cortos acompañan la historia en vertical y horizontal. En **Legado → Escenas de mi carrera** puedes volver a ver los que hayas desbloqueado.

[La víspera de Valencia](assets/amanecer-vertical.mp4) · [El primer semáforo](assets/parrilla-vertical.mp4) · [La llave de latón](assets/llave-vertical.mp4) · [El primer podio](assets/podio-vertical.mp4) · [El último domingo](assets/despedida-vertical.mp4)

## Crecer en el paddock

El piloto, su familia y el equipo cambian de aspecto a lo largo de cuatro etapas. En **Mi piloto** puedes ver cómo pasan los años en el taller. En el diario y el móvil, cada recuerdo conserva la edad de aquel momento. El primer podio tiene cuatro montajes según la edad a la que lo consigas.

[16 años · Escuchar al rival](assets/dieciseis-vertical.mp4) · [22 años · Las horas del box](assets/veintidos-vertical.mp4) · [30 años · Sin decir nada](assets/treinta-vertical.mp4)

[El piloto a los 12](piloto-12-0.14.jpg) · [El piloto a los 36](piloto-36-0.14.jpg) · [Guía de arte](ARTE.md)

## Una historia distinta en cada campaña

Puedes debutar con la vieja furgoneta de papá o descubrir su cuaderno de reglajes. Hay cuatro comienzos posibles y una selección de 13 situaciones entre 18 nuevas. Cada propuesta incluye sus propias decisiones y reacciones. La escena pendiente se conserva cuando vuelves a la partida.

**Batman** acompaña la historia y **Rush** suena desde los libres hasta la carrera. Pulsa o toca el juego para activar el sonido. Ajusta la música por separado en **Ajustes → Música**. En el teléfono puedes girar la pantalla para seguir el circuito y consultar los tiempos al lado.

[Escritorio](historia-0.11.jpg) · [Móvil](historia-movil-0.11.jpg) · [Carrera en horizontal](carrera-horizontal-0.11.jpg) · [Especificaciones](ESPECIFICACIONES.md)

## Negocia desde el móvil

Entra en **Mi móvil → Contratos**. Desde el primer viernes y hasta confirmar la clasificación puedes firmar un patrocinio. Brújula te ofrece 260 € por salida y 520 € por terminar tres carreras. ¿Prefieres cobrar 364 € por salida o arriesgarte a exigir una prima de 910 € por acabar las cuatro?

Al cerrar la temporada, compara las motos y los objetivos de las escuderías. Puedes enviar una contraoferta a cada una. Si te conceden más sueldo o prioridad técnica, tendrás que conseguir un resultado más para cobrar la prima de equipo. Consulta el progreso desde el móvil y los pagos en el Paddock.

[Marcas](marcas-0.10.jpg) · [Contraofertas](negociacion-0.10.jpg) · [Equipos](equipos-0.10.jpg) · [Objetivos](objetivos-0.10.jpg) · [Especificaciones](ESPECIFICACIONES.md)

## El móvil del piloto

Abre **Mi móvil** desde Inicio o toca el teléfono en libres o clasificación. Papá ya te ha escrito. También puedes leer el grupo de amigos, seguir las indicaciones del equipo y recibir noticias del patrocinador.

Cada ronda puedes responder a una conversación y publicar una vez. Antes de decidir, verás qué cambia en tu energía, familia, ánimo, equipo o seguidores. Si prometes un podio en Redes, consulta Noticias después de la carrera para saber qué ha contado la prensa.

Todo ocurre dentro de tu partida. Los mensajes y las publicaciones son ficticios y privados. El móvil sigue disponible al retomar una campaña anterior.

[Mensajes](movil-0.9.jpg) · [Redes](redes-0.9.jpg) · [Noticias](noticias-0.9.jpg) · [Especificaciones](ESPECIFICACIONES.md)

## Las promesas del box

Tras tu primera carrera, papá te explica qué tendría que vender para pagar los viajes. Lo que le respondas a los doce años cambiará una oferta que recibirás a los dieciséis. En **Legado → Diario del piloto** puedes releer lo que os dijisteis.

La campaña tiene 52 capítulos con diálogos, seis conversaciones que vuelven años después y 35 epílogos posibles. Cuando te retires, revisa los caminos que has abierto y confirma tu futuro. Las carreras empezadas conservan su progreso y las decisiones que ya tomaste.

[Primera conversación](promesa-0.8.jpg) · [Especificaciones del juego](ESPECIFICACIONES.md)

## El primer dorsal

El vídeo se adapta a la orientación del móvil. Puedes girar el teléfono durante la introducción sin volver al principio. Para verla de nuevo, abre **Ajustes → Ver introducción**.

[Vídeo vertical](assets/intro-vertical.mp4) · [Vídeo panorámico](assets/intro.mp4) · [Bienvenida](bienvenida-0.7.jpg) · [Vista móvil](bienvenida-movil-0.7.jpg)

La primera vez verás una película de 14 segundos. El sonido está activado de forma predeterminada. Se respeta el silencio que hayas elegido en el juego. Si el navegador requiere un gesto, pulsa **Reproducir con sonido**. Puedes saltarla y volver a verla desde **Ajustes**. Si has reducido el movimiento, empieza directamente en la bienvenida.

Escribe tu nombre o apodo, elige dorsal, país y estilo de pilotaje. Pulsa **Empezar mi historia** para entrar en el taller de tu padre. Lo que decidas esa tarde se reflejará en tus primeros entrenamientos. El juego abre cada capítulo al terminar el anterior. Cierra la escena para explorar el paddock y pulsa **Continuar carrera** para retomarla.

Para empezar desde cero, pulsa **Reiniciar juego** en el pie de página o en **Ajustes**. Lee el [aviso de pérdida del progreso](reinicio-0.14.jpg). Puedes cancelar o pulsar **Borrar progreso y reiniciar**. La confirmación borra la carrera de este dispositivo y su respaldo automático. Las copias que guardaste en archivos y los ajustes se conservan.

## Domingo de carreras

Pulsa **Continuar carrera** y completa la previa, los libres y la clasificación. El directo empieza al elegir la maniobra de salida.

![Mapa y tabla de tiempos de una carrera en Valencia](directo-0.4.jpg)

- El marcador naranja es tu piloto. Cada número indica el puesto. Selecciona un piloto en la tabla para localizarlo.
- Pulsa **Grupo ampliado** para ver la separación a escala real. Los tiempos se indican en segundos respecto al líder.
- Sigue la crónica, pausa el reloj o cambia entre 1×, 2× y 4×. Puedes saltar un tramo sin perder el turno de decisión.
- Elige de nuevo a mitad de carrera y antes de la última vuelta. En el resultado puedes leer la crónica completa.

## Desarrollo

Ejecuta `node tools/cache.cjs` después de cambiar archivos del juego para actualizar la lista de recursos de la instalación web. Para crear la edición de vídeo ligera, usa `node tools/local.cjs ligera --ligera` con FFmpeg instalado.

El juego no requiere herramientas de desarrollo para jugar en ordenador. Para recrear los paquetes desde el código se usa Node.js 24.

- **Ordenador.** Ejecuta `node tools/local.cjs salida` con una carpeta de destino que todavía no exista. Comprime su contenido completo.

Ejecuta `node --test *.test.js` para comprobar el motor y las partidas. Ejecuta `node balance.js` para simular cinco estrategias. Consulta las [especificaciones](ESPECIFICACIONES.md) y la [guía de arte y licencias](ARTE.md).
