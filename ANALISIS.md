# Soy Leyenda · Del taller al Mundial

**La pregunta que organiza el juego es qué estás dispuesto a perder para seguir ganando.** Un piloto puede levantar la copa y retirarse sin el reconocimiento de Leyenda. Otro puede perder un fin de semana por lesión, aprender a gestionar el riesgo, recuperar a su equipo y terminar dejando huella.

## Revisión de la 0.22.3

### Qué interrumpía la historia

En el primer viernes, tras recorrer el primer sector y volver a abrir la partida, el piloto tenía 40 minutos disponibles. Inicio ofrecía «Seguir», «Preparar los libres» y «Mi día» a la vez. A 390 × 844, el documento contenía 51 botones visibles, contando cabecera, pie y contenido que requiere desplazamiento. La misma partida de prueba en Aventura ofrece ahora 17. El botón principal dice «Retomar mi día · 40 min» y el pensamiento menciona la curva reconocida. Es una medida de carga visual. La facilidad de uso y el interés real requieren observar a jugadores.

| Problema observado | Cambio aplicado | Qué comprobar al jugar |
|---|---|---|
| El sábado parecía terminado al cerrar la parrilla | El reloj y el botón esperan la confirmación | Cerrar y volver lleva a la posición de salida |
| Varios accesos al box tenían nombres parecidos | Reglajes y tandas, desarrollo y presupuesto se distinguen en Paddock | Se entiende dónde gastar dinero y dónde probar la moto |
| El detalle técnico retrasaba la siguiente escena | Resumen breve, prensa opcional y continuación antes de los informes | El jugador identifica un momento de carrera y sabe quién le espera |
| La cámara automática volvía atrás en un adelantamiento | Directo continuo y recuerdo escrito en la historia | La carrera conserva su orden temporal |

### Qué indican las simulaciones

Ejecuté `node tools/auditar22.cjs 4` en modo Inmersiva con cuatro semillas por combinación. Son 48 carreras profesionales y 12.512 rondas programadas entre las tres duraciones. La tabla recoge las campañas de 22 rondas por temporada. Cada fila suma cuatro pilotos y 2.200 rondas. Una ausencia puede tener varias causas, incluida la reserva.

| Estrategia del simulador | Categoría final | Victorias | Caídas | Ausencias | Títulos de MotoGP |
|---|---|---:|---:|---:|---:|
| Base | 4 en Moto2 | 570 | 119 | 248 | 0 |
| Gestión del box | 2 en Moto3 y 2 en Moto2 | 638 | 243 | 533 | 0 |
| Experta | 4 en MotoGP | 1.481 | 107 | 224 | 38 |
| Ataque constante | 4 en MotoMini | 5 | 609 | 1.401 | 0 |

La gestión del box logró más victorias que la estrategia base y acumuló más del doble de caídas. Los perfiles cambian varias decisiones a la vez. Para aislar la causa conviene comparar dos pilotos de la misma semilla variando únicamente la gestión del neumático, el ritmo o la preparación. Cuatro semillas sirven para orientar esa prueba. No estiman la probabilidad de ascenso de un jugador real.

### Siguientes mejoras propuestas

Las propuestas siguientes quedan fuera de la versión jugable actual. Todas pueden apoyarse en el historial y la simulación local.

1. **Dar al viernes una consecuencia el domingo.** Si recorriste La Acequia y luego aparece allí un duelo, recuerda antes de decidir dónde soltaste el freno. Tras la meta, enlaza tu decisión con el margen registrado. Si el duelo nunca ocurrió, guarda el aprendizaje para la siguiente visita. Es el primer prototipo que probaría.
2. **Dejar algo pendiente entre dos circuitos.** Cuando Nico te confíe un problema, permite que una respuesta concreta en prensa cambie su disposición a compartir referencias. La próxima vez que llegues al box, abre con su reacción. Una sola trama prioritaria por fin de semana, con opción de reparar la relación más adelante.
3. **Hacer interesante una mala racha.** Tras dos caídas cercanas, Berto puede proponer un objetivo de recuperación, por ejemplo terminar con goma suficiente. Al cumplirlo, cambia la conversación del equipo. Mantener los requisitos deportivos de ascenso evita que una recuperación regale puntos.
4. **Dar a los rivales una conducta reconocible.** Mostrar en el muro una observación fundada en sus últimas carreras, como que Nico suele guardar neumático para el último tramo. Variar la táctica según desgaste, pista y posición en el campeonato. Evitar que el rival conozca la elección futura del jugador.
5. **Renovar la motivación del veterano.** Si un piloto domina varias temporadas, enfrentar el desarrollo de su moto con la tutoría de una joven promesa. Dejar que los compromisos de tiempo y la reacción del equipo cambien el legado y el epílogo. Recuperar las imágenes y voces que ya tiene el archivo.

**Prueba de aceptación sugerida.** Dar a cinco personas una partida a mitad del viernes sin explicar los menús. Observar si retoman la acción correcta en menos de diez segundos, si saben por qué salieron en esa posición y si después de la meta recuerdan una decisión que quieran cambiar la próxima vez. Repetir con una derrota y una partida avanzada. Registrar las respuestas fuera del juego, sin añadir seguimiento.

## Qué hace que funcione Copero

El referente estudiado es [Rey de Copas, el simulador principal de Copero](https://copero.net/). Revisé su inicio, ayuda, guía de valoración, preguntas frecuentes y reto diario. La descripción de sus reglas procede de esos materiales públicos. Las valoraciones de diseño y los posibles problemas son hipótesis propias. No he inspeccionado su código privado ni dispongo de datos de retención o conversión.

| Momento | Mecánica documentada | Qué consigue | Decisión para Soy Leyenda |
|---|---|---|---|
| Entrada | La partida se presenta desde la portada. Se puede jugar sin cuenta y hay varias duraciones. | El jugador comprende la fantasía antes de comprometerse con una cuenta. El riesgo es pedir demasiados datos antes de la primera recompensa. | Piloto listo para correr, editable. La primera acción muestra un conflicto humano con consecuencias numéricas. |
| Identidad | La posición modifica el valor de cada atributo. El origen acota las canteras. | Un perfil crea preferencias comprensibles para las elecciones posteriores. | El estilo reparte 132 puntos iniciales. La nacionalidad y el dorsal son expresivos. El calendario determina cuánto vale cada habilidad. |
| Construcción | Se combinan cualidades inspiradas en futbolistas. Se puede elegir con información visible u oculta. | Con cifras visibles hay optimización. Ocultarlas premia la intuición y la sorpresa, aunque puede dificultar aprender por qué se perdió. | Exponemos los efectos de la decisión y el porcentaje de caída. La variación de rivales permanece oculta para conservar incertidumbre. |
| Desarrollo | La forma de la progresión depende del potencial, la edad, la entidad y la participación. | Genera una ventana competitiva. Entrar demasiado pronto en un gran club puede limitar el crecimiento. | Cinco escuderías ofrecen prestaciones distintas. Una contraoferta puede priorizar salario o desarrollo técnico. Desde los 30 la mejora se reduce y después hay desgaste. |
| Temporada | Las campañas condensan producción, resultados colectivos y ofertas. Existe simulación abreviada. | El jugador puede atribuir cambios a una decisión y recorrer décadas en pocos minutos. La agregación pierde parte del drama de un partido. | Cuatro rondas por temporada. En cada una hay una decisión vital, dos sesiones preparatorias y hasta tres decisiones en pista. El reto de cuatro rondas sirve para sesiones breves. |
| Incertidumbre | La semilla y el estado reproducen un desenlace cuando se reiteran las decisiones. | Una mala campaña tiene continuidad y recargar deja de ser una estrategia. | Cada carrera utiliza variaciones independientes por piloto y una tirada de caída común a sus alternativas. La misma partida mantiene los mismos riesgos tras recargar. |
| Retirada | El balance final combina rendimiento máximo, producción y trofeos. El historial y la ficha permiten mostrarlo. | La carrera se convierte en un recuerdo y da una razón para intentar otro estilo. | Palmarés, historial de decisiones descargable y seis homenajes. Las relaciones y la salud siguen contando después del último título. |
| Regreso | El reto diario trata de igualar las condiciones de partida. Hay clasificaciones y premios en el ecosistema. | Permite comparar decisiones y separa una sesión breve de una carrera extensa. | Reto con semilla del día UTC y tabla de planes anónimos verificados. Las partidas largas se guardan por separado. |

Fuentes para esta lectura de diseño — [cómo jugar](https://copero.net/guias/como-jugar-rey-de-copas), [sistema de valoración](https://copero.net/guias/como-se-calculan-las-valoraciones), [carrera diaria](https://copero.net/juegos/carrera-diaria) y [preguntas frecuentes sobre guardado y resultados](https://copero.net/).

### Dónde está la decisión interesante

En Copero, elegir un gran club ofrece oportunidades de ganar títulos y amenaza la continuidad de un jugador joven. El equivalente más fértil en motociclismo es firmar por una fábrica que proporciona una moto superior y exige resultados inmediatos. Vértice da tres puntos de ritmo pero resta cinco de ánimo por salida. Si vienes de caerte y tienes poco apoyo familiar, Horizonte puede rendir mejor durante cuatro rondas. Si eres joven, el entrenamiento adicional de Norte puede valer más que un podio hoy.

La [guía de valoración de Copero](https://copero.net/guias/como-se-calculan-las-valoraciones) separa atributos, potencial y veredicto. Conviene mantener esa separación conceptual. Un atributo de pilotaje cambia lentamente, el estado personal cambia cada ronda y el legado se evalúa con la historia acumulada. Un único indicador global ocultaría la razón de elegir una tarde con tu familia.

La interfaz muestra la decisión que hay que tomar, la próxima pista y el estado del piloto en el mismo nivel. Este orden facilita comparar coste y beneficio sin abrir varias fichas. En móvil se da prioridad a la decisión sobre los detalles de la pista. Los diálogos se pueden cerrar y retomar. No hay temporizadores en la carrera principal.

## De la formación a MotoGP

El [programa de formación de MotoGP](https://www.motogp.com/es/news/2025/11/07/meet-the-new-road-to-motogp/820942) distingue MotoMini, Moto4 y MotoJunior. El [resumen de las categorías del Mundial](https://www.motogp.com/en/news/2025/04/02/what-is-the-difference-between-motogp-moto2-and-moto3/522931) explica la progresión habitual de Moto3 hacia Moto2 y MotoGP y las excepciones de acceso. El juego simplifica licencias, excepciones, edades máximas y calendarios.

| Etapa | Edad más temprana en el juego | Para ascender | Pregunta de diseño |
|---|---:|---|---|
| MotoMini 160 | 12 | Top 6 y 28 puntos | ¿Aprendes mecánica con tu padre o entrenas con amigos? |
| Moto4 | 14 | Top 5 y 36 puntos | ¿Aceptas formarte lejos de casa? |
| MotoJunior | 16 | Top 3, 48 puntos y un podio | ¿Cuánto tiempo ofreces a los patrocinadores? |
| Moto3 | 18 | Top 2, 58 puntos y dos podios | ¿Cómo respondes cuando la moto falla y la prensa pregunta? |
| Moto2 | 20 | Campeón, 85 puntos, tres podios, dos victorias y tres duelos ganados | ¿Hablas por los pilotos más jóvenes? |
| MotoGP | 22 | Ganar el campeonato | ¿Cuándo compensa arriesgar la salud por cinco puntos más? |

Las edades son las de un recorrido sin repeticiones. La vida avanza aunque no asciendas. Las escenas se asignan por edad y los rivales y circuitos por categoría. Esto evita que repetir una categoría obligue a volver a jugar la misma infancia.

### Una decisión con tres horizontes

Al comenzar, aprender con tu padre lleva la relación de 92 a 100 y el control de 44 a 46. Obtienes dos puntos de ritmo solo para Valencia. Rodar con amigos sube la trazada de 44 a 47, mejora el ánimo y consume energía. En esta pista, la trazada pesa el triple. Descansar lleva la energía de 85 a 100. Ninguna opción muestra de antemano el puesto de llegada.

A medio plazo, mantener una relación familiar de al menos 75 acelera la recuperación entre rondas. Al final, si aprendiste mecánica con tu padre, reaparece la libreta de aquella primera carrera y se abre una opción especial. Si fuiste mentor de una joven piloto, puede volver a colaborar contigo en una escuela. Son dos consecuencias narrativas de largo alcance, además de los cambios persistentes de atributos.

### Qué significa ser Leyenda

La trayectoria de referencia es la [historia deportiva de Marc Márquez publicada por MotoGP](https://www.motogp.com/en/news/2026/12/10/marc-marquez-titles-records-and-career-of-a-motogp-icon/1270833), especialmente la recuperación tras una lesión y la decisión de retirarse. El [anuncio de retirada](https://www.motogp.com/es/news/2026/07/17/marc-marquez-announces-retirement-from-motogp/1268528) aporta contexto para cerrar el arco de un campeón. El juicio sobre quién ha sido el mejor de la historia pertenece al aficionado.

Los desafíos de Legado son homenajes editoriales con reglas de ficción. No afirman que los pilotos reales consiguieran esas marcas exactas ni que participen en el juego.

| Referente | Homenaje jugable |
|---|---|
| Marc Márquez | Volver a ganar después de una caída con lesión. |
| Valentino Rossi | Lograr podios con tres escuderías distintas. |
| Giacomo Agostini | Conseguir títulos en tres categorías. |
| Mick Doohan | Encadenar dos campeonatos de MotoGP. |
| Jorge Lorenzo | Terminar las cuatro rondas de una temporada en el podio. |
| Ángel Nieto | Acumular 12+1 victorias. |

El veredicto de Leyenda exige dos títulos de MotoGP, 100.000 seguidores, salud de al menos 65, ánimo y relación familiar de al menos 60 cada uno. Los desafíos son independientes. No hay que provocar una caída para completar la trayectoria principal.

## Equilibrio de la versión 0.3

Se mantienen los requisitos de ascenso. La versión 0.3 añade desgaste y tres oportunidades de sufrir una caída por salida. La sesión de libres puede dar más margen para arriesgar en carrera. La clasificación influye especialmente en las primeras curvas.

| Plan de campaña | Llegan a MotoGP | Ganan MotoGP alguna vez | Leyendas | Caídas totales | Bajas totales |
|---|---:|---:|---:|---:|---:|
| Conservar | 0 | 0 | 0 | 2.030 | 556 |
| Ritmo constante | 0 | 0 | 0 | 2.885 | 857 |
| Al límite | 0 | 0 | 0 | 15.978 | 8.207 |
| Gestión básica | 49 | 2 | 0 | 2.815 | 754 |
| Gestión adaptativa | 369 | 160 | 43 | 6.565 | 793 |

Cada fila reúne 1.000 trayectorias con las mismas semillas. Los tres primeros planes ajustan suspensión, clasifican con pista libre y repiten la misma táctica en cada tramo. Las dos estrategias de gestión suelen ensayar una tanda larga y buscar rebufo. La adaptativa considera energía, riesgo y agarre residual antes de atacar.

La estrategia adaptativa alcanzó MotoGP en el 36,9 % de las simulaciones, frente al 60 % del plan anterior. Los planes se han adaptado a las nuevas decisiones. La comparación orienta sobre el grado de exigencia y no mide la tasa de éxito de jugadores humanos. La principal dificultad sigue siendo el salto de Moto2 a MotoGP. Arriesgar en todos los tramos multiplica las lesiones.

## Histórico de la versión 0.2

Todos los objetivos deben cumplirse en la misma temporada. En Moto2 hacen falta el campeonato y al menos 85 puntos, tres podios, dos victorias y tres duelos ganados contra Luca Moretti. Quedar primero con 80 puntos da el título, pero no la plaza. Si se pierde una carrera completa solo se pueden sumar 75 puntos. La interfaz avisa cuando ya no se alcanza un requisito numérico y la temporada aún permite mejorar el contrato.

Los tres primeros planes de [balance.js](balance.js) rotan las decisiones narrativas, mantienen Horizonte y usan una sola táctica. El cuarto firma con Brújula, prepara la moto o recupera al piloto y busca un equipo competitivo mientras mantiene ritmo constante. El quinto también elige decisiones según el estado, ajusta la postura frente al rival y el riesgo de salida y negocia prioridad técnica con Imperio. Ninguno consulta futuras tiradas. Los cinco usan las mismas 1.000 semillas y la primera opción en las escenas de pareja.

| Estrategia | Llegan a MotoGP | Ganan MotoGP alguna vez | Leyendas | Caídas totales | Bajas totales |
|---|---:|---:|---:|---:|---:|
| Conservar | 0 | 0 | 0 | 898 | 260 |
| Ritmo constante | 0 | 0 | 0 | 1.978 | 583 |
| Al límite | 0 | 0 | 0 | 8.188 | 4.004 |
| Gestión básica | 102 | 14 | 1 | 1.766 | 486 |
| Gestión adaptativa | 600 | 367 | 144 | 5.459 | 503 |

En la versión 0.1, los tres planes fijos llegaban a la categoría reina en 2.997 de 3.000 partidas. Ahora las tres estrategias sin gestión se quedan fuera en toda la muestra. Es el principal riesgo de dificultad para quien no use el Paddock. Los dos planes de gestión difieren en varias decisiones a la vez. La simulación no permite atribuir los resultados a una sola mejora ni estimar el porcentaje de jugadores reales que ascenderán.

### Pistas para recuperarse de una temporada difícil

- El informe de ritmo compara la aportación del pilotaje, moto y preparación con la energía, salud, ánimo y confianza. En el resultado se muestran también el efecto de la estrategia y el ritmo del ganador.
- Con poco presupuesto, una marca de fijo alto reduce la dependencia de los podios. Los test de telemetría son especialmente valiosos antes de que los atributos lleguen al máximo.
- Cada rival conserva el marcador y la tensión. El prestigio y la confianza abren las fábricas. El [cuadro de negociación](negociacion-0.2.jpg) muestra cuánto sueldo se sacrifica a cambio del ritmo.
- Si el ascenso ya es imposible, usa las últimas rondas para reforzar el vínculo con el equipo y asegurar el objetivo del patrocinador. No hay un ascenso automático por repetir categoría.

### Límites del prototipo

La edición 0.18 centra el juego en la carrera individual. El campeonato, la prensa, el móvil y los seguidores se simulan dentro de la partida. El [documento de especificaciones](ESPECIFICACIONES.md) explica el guardado y la continuidad entre dispositivos mediante archivos.
