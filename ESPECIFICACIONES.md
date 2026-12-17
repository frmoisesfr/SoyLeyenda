# Soy Leyenda · 0.4

Simulador de estrategia de motociclismo en español para navegador, independiente de Unity y de Mini Skate.

## Jugar

[Jugar en GitHub Pages](https://frmoisesfr.github.io/SoyLeyenda/). La rama `main` sirve el juego desde la raíz con rutas relativas. Esta edición ofrece la campaña y el reto diario individual. Cada origen mantiene su propio guardado.

Abre [index.html](index.html) directamente en un navegador moderno para jugar en solitario. Para el reto con clasificación compartida, desde la carpeta SoyLeyenda ejecuta `node server.js` con Node 20 o posterior. Abre [el servidor local](http://127.0.0.1:4187/). No requiere paquetes adicionales. El servidor escucha por defecto solo en el equipo local.

**Personalizar** permite cambiar nombre, dorsal, país y, antes de tomar la primera decisión o invertir, estilo. **Continuar carrera** abre la siguiente elección pendiente. **Mi piloto** detalla atributos y relaciones. **Paddock** reúne inversiones, patrocinio, rivalidades, equipo, pareja y movimientos económicos. **Calendario** muestra las pistas y la especialidad de cada una. **Clasificación** permite consultar el objetivo de ascenso. **Legado** contiene los homenajes y el historial de resultados. En **Ajustes** se puede iniciar otra carrera con confirmación previa.

La partida se guarda en el navegador al cambiar de etapa. El modo archivo y el servidor local tienen almacenamientos distintos. El historial descargable es un archivo de lectura. No permite importar una partida. Borrar los datos del navegador elimina el progreso.

## Reglas

- Se juegan trece temporadas de cuatro rondas. Cada temporada representa dos años. Se empieza a los 12 y se termina a los 36. Las plazas de ascenso y los requisitos de Leyenda están en el [análisis de diseño](ANALISIS.md).
- Las habilidades permanentes son velocidad, trazada y control. Los cuatro estilos reparten la misma suma inicial. En cada pista la habilidad destacada pesa tres veces más que cada una de las otras dos.
- El rendimiento parte de esa media ponderada. Se añade el reglaje de la ronda, el bono de moto, el efecto del estado del piloto y la confianza del equipo. Las tácticas aportan −3, +1 o +5. La variación de carrera está entre −6 y +6. La dificultad de los once rivales aumenta con la categoría y la edad.
- Se muestran los efectos netos de las decisiones. Los indicadores están acotados entre 0 y 100 salvo dinero, seguidores y ritmo de la ronda. El apoyo familiar favorece la energía y el ánimo. La audiencia crece con la categoría y puede atraer una oferta de Vértice. Las redes sociales son simuladas.
- La probabilidad de caída se muestra antes de salir. Depende de táctica, lluvia, energía, salud, control, escudería, inversión y rivalidad. Una caída supone cero puntos y resta 62 de salud. Con menos de 65 se activa la recuperación. Si no alcanza el umbral, se pierde la siguiente salida y se recuperan 40 de salud.
- Se otorgan 25, 20, 16, 13, 11, 10, 9, 8, 7, 6, 5 y 4 puntos. A igualdad se comparan las frecuencias de cada puesto desde el primero. Si persiste el empate decide el orden de inscripción.
- El reto diario usa una partida independiente de cuatro rondas con semilla de fecha UTC. Al pulsar **Enviar mis decisiones** se transmiten solo fecha y secuencia. El servidor confirma el resultado reproduciendo la partida. La tabla clasifica planes únicos por puntos, victorias y suma de salud, ánimo y familia. Guarda los resultados en memoria hasta el cambio de día UTC o el reinicio del proceso. No hay cuentas ni multijugador simultáneo.
- Las escuderías, pilotos de la parrilla, carreras y esquemas de trazado pertenecen a la simulación. Los nombres de las categorías y los homenajes son referencias deportivas. No se representan pilotos reales. Las ilustraciones y licencias están documentadas en [Arte](ARTE.md).

## Fin de semana de la campaña

En cada ronda se juega la previa y, si el piloto tiene el alta, cinco decisiones deportivas. La partida se guarda al confirmar cada una. Las partidas anteriores que quedaron pendientes de la antigua elección de ritmo se retoman en libres con la decisión de vida ya aplicada. Los resultados históricos se conservan. El reto diario mantiene el formato breve de una decisión personal y otra de ritmo por ronda.

| Sesión | Elección y efecto |
|---|---|
| Viernes · entrenamientos libres | Ensayar una vuelta rápida mejora la clasificación en tres puntos. La tanda larga ahorra ocho de desgaste en cada tramo. La suspensión afinada suma un punto al ritmo de carrera. Cada elección consume entre tres y seis de energía. |
| Sábado · clasificación | Pista libre, rebufo o vuelta al límite. La ganancia potencial es de 0, 3 o 6 puntos. Un fallo obliga a usar una vuelta de reserva con siete puntos de penalización. En lluvia aumenta la probabilidad de fallo. Se muestran los tiempos ficticios de los doce participantes. La gestión del Paddock se cierra al confirmar esta sesión. |
| Domingo · salida | Se parte de la clasificación del sábado. La posición inicial influye especialmente en la salida. |
| Media carrera | Se muestran los puestos ganados o perdidos, la diferencia respecto al líder, los rivales próximos y una situación contextual. La lluvia, el desgaste, el liderazgo y la proximidad del rival pueden cambiar las opciones. Algunas permiten preparar la última vuelta. |
| Última vuelta | Elegir entre conservar, mantener el ritmo o atacar. Forzar más de lo que permite la goma reduce el ritmo y aumenta el riesgo de caída. La posición se actualiza al cruzar la meta. |

Los circuitos tienen entre 8 y 24 vueltas según la categoría. Se simulan tres tramos decisivos. La ventaja de salida se reduce en cada uno y las maniobras se acumulan en una media. El riesgo indicado en pantalla corresponde a esa maniobra. Una caída termina la carrera en el acto. El registro de puntuación, sueldos, gastos, patrocinio y duelo se resuelve una sola vez. El historial de Legado permite consultar la parrilla de salida, la estrategia y el cambio de posición por tramo. Los episodios sin alta médica se resuelven como baja.

### Retransmisión en carrera

En la campaña, la decisión de salida inicia el [directo](directo-0.4.jpg). El segundo tramo empieza al inicio de la vuelta de mitad de carrera y el tercero al inicio de la última. La vuelta indicada es la del líder. En una caída se interrumpe el tramo en el segundo sector de la vuelta de la maniobra. Ver resultado o tomar la siguiente decisión confirma el tramo una sola vez.

Los ocho trazados son esquemáticos. Se usan tanto en la portada como en el [mapa móvil](directo-movil-0.4.jpg). Los números indican puestos. Grupo ampliado intercala un espacio adicional entre marcadores para facilitar la lectura. Escala real usa las diferencias simuladas divididas por el tiempo de vuelta de referencia. Los puntos representan a todos los participantes y se rotulan el jugador y el piloto seleccionado. La tabla muestra los segundos respecto a la cabeza, con una flecha temporal al cambiar de posición.

Cada decisión fija el orden y las diferencias al terminar el tramo. El motor calcula controles intermedios por sector a partir de la semilla, el clima y el ritmo de los pilotos. Los cruces entre los tiempos interpolados determinan los adelantamientos. La crónica registra cada vuelta y los cruces aunque el jugador acelere o salte el tramo. La llamada en pantalla prioriza los duelos propios. La crónica completa se puede consultar al ver el resultado.

Una vuelta dura 7,5 segundos de pantalla a velocidad 1×. Se puede pausar, acelerar a 2× o 4× y saltar el tramo. Al ocultar la pestaña se detiene el reloj. El instante, la maniobra y los controles se guardan periódicamente y al cerrar el directo. La recarga no permite repetir una elección. En las partidas de 0.3 que quedaron a media carrera se conserva el orden y se estiman las diferencias de rivales que no se guardaban. El movimiento reducido actualiza el mapa a intervalos discretos.

### Dirección visual y accesibilidad

Se han incorporado 20 viñetas nuevas, reutilizadas según el contexto. La [guía de arte](ARTE.md) documenta cada lámina. Los efectos de audio se inician con una interacción. Se puede silenciar desde la cabecera y desde cada escena. En Ajustes se regula el volumen y se puede desactivar el movimiento. Las preferencias se guardan en este navegador independientemente del piloto. Se respeta también la preferencia del sistema para reducir el movimiento.

## Paddock y vida personal

La campaña de 0.1 continúa en el mismo navegador y origen. Se conserva el historial y la fase pendiente. Al cargar por primera vez una partida anterior se asigna el presupuesto inicial de su categoría, con prestigio 30, contrato base y sin patrocinador. No se inventan transacciones pasadas. Los nuevos requisitos se aplican al siguiente contrato. El reto diario mantiene el formato y los resultados de 0.1.

### Economía

Cada importe base se multiplica por 1, 2, 4, 10, 25 o 100 según la categoría. El saldo se arrastra entre temporadas sin multiplicarse al ascender. En MotoMini se empieza con 1.200 €. Cada ronda paga sueldo, 10 € por punto, posibles primas por podio y patrocinios. Los gastos ascienden a 300 € o a 850 € con caída. Si no alcanza el dinero, el equipo cubre el déficit. El registro de movimientos permite conciliar el saldo de cada ronda.

| Inversión opcional | Coste base | Efecto |
|---|---:|---|
| Telemetría | 900 € | +2 de ritmo durante una ronda y +1 permanente en la especialidad de la pista |
| Fisioterapia | 650 € | +16 de salud y +12 de energía, incluso antes de confirmar una baja |
| Neumáticos de ensayo | 550 € | −5 puntos porcentuales de riesgo, con mínimo del 1 % |

Antes de la primera salida de cada temporada puedes firmar una marca en exclusiva. Cumplir el objetivo da seis puntos de prestigio adicionales y fallar resta cuatro. El fijo se paga por salida, incluso si hay caída. Las bajas no reciben ese fijo.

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

Desde esta carpeta, `node --test engine.test.js` comprueba el motor y un servidor efímero. `node balance.js` compara cinco estrategias con las mismas mil semillas. Las pruebas de navegador se realizaron en Chrome con un perfil temporal. La [portada](vista-0.3.jpg), la [parrilla](parrilla-0.3.jpg) y la [vista móvil en carrera](carrera-0.3.jpg) muestran el recorrido.

| Fecha | Versión | Alcance | Verificaciones |
|---|---|---|---|
| 17/12/2026 | 0.1 | Web independiente, seis categorías, 52 rondas, lesiones, decisiones vitales, contratos, legado y reto diario. | 7 pruebas automáticas aprobadas, 3.000 simulaciones de equilibrio, navegación a 320, 390, 730, 1.024 y 1.440 px, guardado tras recargar, reto verificado, retirada y reinicio en Chrome. |
| 17/12/2026 | 0.2 | Paddock, presupuesto, patrocinios, duelos, vida sentimental adulta, cinco equipos, contraofertas, informe de rendimiento y ascensos más exigentes. | 16 pruebas automáticas aprobadas, 5.000 simulaciones, partida de 52 rondas, reto diario, migración desde 0.1, recarga tras contraoferta y ascenso a MotoGP en Chrome. |
| 17/12/2026 | 0.3 | Libres, clasificación, salida, decisiones de carrera, incidentes, crónica, 20 escenas nuevas, marca, favicon, sonido y movimiento ajustables. | 21 pruebas aprobadas, 5.000 trayectorias simuladas, 137 estados de campaña en Chrome, migración desde 0.2, recarga en pista, reto breve y controles audiovisuales. |
| 17/12/2026 | 0.4 | Mapa en directo, ocho trazados, doce pilotos, tiempos por sector, adelantamientos, narración, controles y publicación en GitHub Pages. | 25 pruebas aprobadas, 5.000 trayectorias simuladas, carrera completa en Chrome, recarga en pausa, dos escalas y vistas de 320 a 1.440 px. |
