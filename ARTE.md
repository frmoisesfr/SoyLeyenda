# Dirección de arte

## El siguiente paso · 0.23

La ilustración de la escena queda libre de botones superpuestos. El título, el pensamiento del piloto y la acción principal descansan sobre un degradado inferior. El panel del circuito distingue el momento actual con un número destacado y los pasos completados con una marca. La cara del piloto conserva la edad de la partida. En pantallas estrechas el panel se sitúa debajo de la ilustración.

La navegación muestra iconos con texto y una línea de selección. La interfaz mantiene los cinco temas, el doblaje, las dos piezas musicales y los vídeos de ambas orientaciones. Las capturas de la portada, el móvil, la firma y el directo proceden de una partida ficticia de control.

## La memoria del asfalto · 0.22

[La historia y la pista](assets/asfalto22.png) y [El box y la carrera](assets/box22.png) son dos láminas originales de 1.672 × 941 px generadas con la herramienta integrada ImageGen. [La hoja de estilos](asfalto.css) selecciona cada panel mediante posición y tamaño de fondo. Las viñetas conservan la proporción horizontal al cambiar de pantalla. Los diálogos y retratos van fuera de la imagen para mantener su legibilidad.

### Indicaciones de generación

Se recogen las instrucciones visuales reconstruidas a partir de las dos láminas finales. No se conserva el texto literal de las solicitudes originales en el archivo PNG.

**`assets/asfalto22.png` · Cuadrícula de cuatro por cuatro**

```text
Create a single 16:9 production illustration sheet for an original Spanish motorcycle racing narrative game. Exactly four equal columns and four equal rows of independent widescreen shots. Edge to edge. No margins, gutters, frames, titles, legible text, logos, watermarks or racing brands. Cinematic graphic novel realism with textured brushwork, expressive people, warm amber and rich midnight blue. The fictional dark-haired rider wears unbranded orange and black leathers. Mediterranean circuits and garages. Give each panel a clear emotional focal point.
Row 1. A tired father driving a van at a rainy circuit, two rolled sleeping bags and an orange helmet. Hands comparing two contracts in a café. Two young rivals in blue and orange leathers looking over a circuit from a low wall. A lone rider carrying his helmet around a misty corner with tyre marks.
Row 2. Tiny knitted baby booties on an orange racing helmet near a crib. Empty racing leathers on a hotel bed in slatted light. Two equipment cases, just one with a pair of golden forks. Two coffees and tickets by a suitcase at an airport at sunset.
Row 3. A grey-haired mechanic with glasses holding up a spanner. A press scrum with microphones. A young prospect and veteran rider studying a clipboard by an orange bike. Older hands opening a cardboard box of gloves, goggles and old racing photos.
Row 4. A pack of motorcycles racing in the rain under floodlights. Two engineers looking at turquoise and orange telemetry curves. Macro of a worn slick and front fork. A vintage projector beside a trophy projecting an old race.
```

**`assets/box22.png` · Cuadrícula de tres por tres**

```text
A 16:9 sheet of nine cinematic illustrations for the same fictional Spanish motorcycle career. Three equal columns, three equal rows, no gutters, borders, captions, logos, readable text or watermarks. Warm painterly sports realism, tactile surfaces, contrasting orange and navy, natural light and consistent rider identity across the years.
Row 1. A father and his twelve-year-old son in orange racing gear drawing a chalk braking line by the kerb on a closed practice circuit. The same curly-haired rider as a teen learning about the fork on a small orange racing motorbike. The adult rider with an experienced engineer in glasses and headset comparing two slick tyres.
Row 2. Close-up of forearm training with a hand gripper and water bottle. Quiet hotel bedroom at dusk with leathers on a chair. Macro of rubber debris next to the red and white kerb in low golden sunlight.
Row 3. Sunrise over an empty winding circuit in rolling Spanish hills. Orange and blue bikes crossing a floodlit finish together. A weathered child's racing boot beside the adult boot in a sunlit trophy room, old photos behind them.
```

### Rodaje y sonido

[La cámara](camara.js) dibuja la geometría del circuito, piloto y motos en tiempo real. La reconstrucción utiliza diferencias guardadas en tres puntos de la curva. Las fotografías del álbum se intercalan con esos fragmentos. Los tiempos se simulan y las imágenes son representaciones del relato.

[La mezcla](atmosphere.js) combina la música local con motor por categoría, cambios de marcha, otra moto en estéreo, viento, lluvia, respiración, pulso y grada. Se baja el fondo al hablar. El catálogo incluye 8.592 MP3, de los que 2.828 son nuevos. Son interpretaciones sintéticas de personajes ficticios preparadas antes de la distribución. [El catálogo](tools/voice-lines.cjs) y [las voces](voices.js) comparten las claves de cada toma.

## Detrás del visor · 0.21

Las cuatro láminas originales de esta edición se generaron con ImageGen. [Escenarios](assets/visor21.png) reúne 25 viñetas horizontales. [Taller](assets/taller21.png) añade cuatro planos de mayor tamaño. [Edades](assets/edades21.png) reúne 90 retratos de diez personas. [Parejas](assets/parejas21.png) aporta 32 retratos basados en la lámina anterior del reparto.

### Biblia visual del reparto

| Persona | Referencia y gesto | Dirección de voz |
|---|---|---|
| Piloto | Rizo oscuro, ojos castaños, mono naranja, hombros hacia delante | Yo, con registro infantil. Pregunta antes de decidir |
| Papá | Barba corta, pelo oscuro que encanece, camisa de trabajo, mira las manos | Papá. Explica con ejemplos del taller |
| Mamá | Melena castaña, mirada directa, inclina la cabeza | Mamá. Pregunta por lo que queda fuera de pista |
| Leo | Pelo revuelto, camiseta roja, sonrisa ladeada | Leo. Busca un lugar propio |
| Ari | Coleta oscura, ropa deportiva, mirada cómplice | Ari. Registro juvenil y adulto, habla de igual a igual |
| Inés | Flequillo recto, ojos oscuros, gesto irónico | Inés. Registro juvenil y adulto |
| Berto | Espalda ancha, barba, uniforme azul, escucha antes de responder | Berto. Frases cortas sobre material y sensaciones |
| Cruz | Cabello rubio recogido, chaqueta deportiva, barbilla levantada | Cruz. Deja una pausa antes de aconsejar |
| Nico Weber | Rubio, ojos claros, mono azul, ceño marcado | Nico Weber. Joven y adulto, desafía al piloto |
| Representante | Pelo peinado hacia atrás, gafas, americana | Representante. Ofrece alternativas y habla de plazos |
| Alexis, Dani, Vega y Noa | Rubio de verde, moreno de azul, rizos con chaqueta amarilla y flequillo rojizo respectivamente | Cuatro voces diferenciadas y conversaciones en privado |

Los primeros diez personajes siguen nueve etapas del protagonista, con cortes a los 14, 16, 18, 22, 26, 30, 34 y 37 años. Las parejas usan ocho referencias adultas. Los secundarios conservan el reparto visual anterior. La dirección utiliza once estados expresivos combinando retratos, variaciones de gesto, ritmo, movimiento y acotaciones. La lámina de edad y las de expresión se alternan según el tono. No existe una ilustración distinta para cada combinación de edad y gesto.

Las voces son sintéticas, con las referencias ficticias locales del proyecto. Se exportan antes de publicar y el juego reproduce los archivos ya preparados. Las secuencias de la 0.21 usan ilustraciones con transiciones y textos situados en el tercio inferior. La simulación WebGL emplea geometría original y se calcula al reproducir la carrera.



Ilustraciones originales realizadas con la herramienta integrada ImageGen. Los archivos PNG se conservan en el proyecto. Desde la edición 0.14 el avatar muestra la cara del piloto a la edad actual.

## [Pista](assets/pista.png)

Use case: stylized-concept. A spectacular ultrawide 3:1 landscape banner (2400x800 if possible) for an original motorcycle racing strategy game. Full bleed illustration ONLY. Premium cinematic sports game key art, sophisticated detailed semi-realistic painted graphic novel illustration, sharp hand inked contours and angular painterly cel shading like a deluxe motorsport screenprint, richly textured, beautiful high contrast, dynamic. A single fictional small-statured junior motorcycle circuit racer with a glossy full-face black and tangerine orange racing helmet with opaque dark mirrored gold visor, orange white and black leather racing suit and gloves, riding a sleek vivid racing orange with black and white accents fully faired mini grand prix asphalt racing motorcycle, dramatically banked around an apex, one knee skimming track. Glamorous low front 3/4 view racing towards camera and slightly LEFT. Rider and bike grouped centered at 68 percent horizontal, occupying right half; entire helmet fully in frame, 12% top breathing room, cropped tire at bottom fine. The rider's helmet and bike's nose are BIG, sharp and in focus. Background: gorgeous warm apricot luminous sunset with streaks of gold clouds, distant violet layered mountains and motion-blurred grandstands, curving red white kerb, Spanish race circuit at dusk, impression of speed, long horizontal warm light streaks and sparks. Very dark navy black shadowed racetrack architecture and negative space taking up entire left third fading naturally into orange backlight at middle right. Rich deep navy shadows, hot tangerine orange highlights. NO text, NO numbers or logos on bike, no typography, no borders, no interface, no watermarks, no real people or brands.

## [Taller](assets/taller.png)

Use case: illustration-story. Wide panoramic 2.6:1 banner, art only for a racing career game's story. Premium cinematic sports game key art, sophisticated detailed semi-realistic painted graphic novel illustration, sharp hand inked contours and angular painterly cel shading like a deluxe motorsport screenprint, richly textured. In a humble Spanish garage a proud father in his early 40s in a dark navy mechanic's shirt, short dark hair grey on the sides and a short beard, on the right, and his 12 year old son with messy short dark brown hair and orange and black T-shirt on the left, smile at each other while working on an orange racing motorcycle. Chest-up crop, expressive emotionally warm scene. Both faces centered vertically, looking at each other with love. Foreground closeup the bike's orange fuel tank, slightly out of focus at the very bottom. Background garage with tools hanging, beautiful golden sunlight pouring through the open garage door from behind them. Rich deep navy shadows, hot tangerine orange and gold highlights, late afternoon. NO text, NO numbers or logos on bike, no typography, no borders, no interface, no watermarks, no real people or brands.

## Tipografía e iconos

Inter y Barlow Condensed se sirven desde archivos WOFF2 locales. Los iconos de interfaz proceden de Lucide, con una bandera a cuadros y una marca dibujadas para el juego. Véanse [Inter](assets/inter-LICENSE.txt), [Barlow](assets/barlow-LICENSE.txt) y [Lucide](assets/lucide-LICENSE.txt).

## Versión 0.3 · Un fin de semana contado en viñetas

La marca combina un [casco vectorial](marca.svg) con un rótulo tipográfico inclinado. El [favicon](favicon.svg) emplea una silueta más sencilla sobre fondo oscuro para que sea legible a 16 píxeles. Ambos se han dibujado en SVG. Las ilustraciones se generaron con ImageGen integrado. Cada archivo reúne cuatro escenas en una cuadrícula de 2 × 2. El encuadre se realiza mediante CSS en la portada y en los capítulos.

| Archivo | Arriba izquierda | Arriba derecha | Abajo izquierda | Abajo derecha |
|---|---|---|---|---|
| [Box](assets/box.png) | Libres | Vuelta rápida | Parrilla | Cámara de piloto |
| [Duelo](assets/duelo.png) | Adelantamiento | Lluvia | Bandera | Victoria |
| [Vida](assets/vida.png) | Familia | Pareja adulta | Redes sociales | Retirada |
| [Paddock](assets/paddock.png) | Firma | Prensa | Rehabilitación | Caída |
| [Memoria](assets/memoria.png) | Escuela | Viaje | Celebración | Libreta |

### Prompts de generación

Se utilizó este prefijo en cada una de las cinco solicitudes, seguido del texto específico de su lámina.

Use case: illustration-story. Produce ONE perfectly regular 2 by 2 storyboard atlas for the Spanish motorcycle racing game Soy Leyenda. Landscape 2400x1024, each of the FOUR scenes is a very wide panoramic frame. They meet EXACTLY at x=50%, y=50%, edge to edge, NO GAPS, NO BORDERS or white bars. Equal sizes, full-bleed, separate compositions. No captions, letters, logos, numerals, branding or typography anywhere. Filmic semi-realistic painted graphic novel, premium motorsport key art, sharp fine hand-inked contours, very detailed angular painterly cel shading, luminous reflected highlights, dynamic editorial sports composition, atmospheric depth, rich midnight navy shadows and vivid tangerine orange and gold highlights in Spanish sunlight, authentic speed and human emotion. All people imagined. The same fictional protagonist in each racing scene wears a glossy black full-face helmet with flame orange graphics and opaque reflective amber mirrored visor, orange-black-white leathers and rides a gorgeous orange and black faired racing motorcycle. Keep the main focus in the middle 60% of each frame to allow for slight cropping.

#### box

TOP LEFT: Early morning in a pit box. Close three-quarter profile on one helmeted rider leaning forward to study a laptop showing abstract colorful telemetry curves, a mechanic in a dark outfit points to screen, orange bike nose and tools, pit lane softly out of focus. TOP RIGHT: Qualifying, striking side-on low telephoto view of solitary orange bike flying rightward leaned over, red white curb, warm afternoon, SPEED STREAKS. BOTTOM LEFT: Race start. From behind a grid of racers, central orange rider in the foreground on saddle, bright FIVE red starting lights overhead across the track at center, grandstands, incredible anticipation. BOTTOM RIGHT: Dramatic close first-person race as seen over the windshield and instrument panel, gripping handlebars in black racing gloves, chasing a cobalt blue rival into a sweeping bend, mountains and beautiful track, daylight.

#### duelo

TOP LEFT: The orange bike and a COBALT BLUE rival bike side by side, leaning hard almost touching in a duel in bright golden afternoon light. Dramatic frontal close-up. TOP RIGHT: Same bikes fighting their way through heavy rain with enormous spray fans, cool steel blue moody cloudy daylight, wet asphalt reflections. BOTTOM LEFT: Finish straight at dusk. Orange motorcycle and a blue one streaking across the finish line at speed, marshal waving a large crisp black-and-white chequered racing flag in the near right foreground at frame center-right, packed grandstand. No depiction of who wins. BOTTOM RIGHT: Victory euphoria. The protagonist in helmet and orange leathers on the podium at sunset, hoisting a beautiful polished silver racing cup with both hands, crowd below, golden confetti, lens flare.

#### vida

These are narrative moments OFF the bike, keep identities anonymous so focus on props, cropped hands and silhouettes. TOP LEFT: warm glowing family dinner. Wide shot from behind a dark-haired son in navy, his smiling father with dark hair and short beard and mother passing bread in their cozy Mediterranean kitchen, shadows and warm golden window light. TOP RIGHT: two adults in their late twenties seen in silhouette from behind sitting very close together on a low stone wall sharing a quiet romantic sunset over a Mediterranean coastal town, leaning heads together, one orange racing helmet to one side. BOTTOM LEFT: Closeup of a mobile phone held by gloved hand showing a photo of racer riding an orange race bike, simple heart icon, no lettering. Racing paddock with golden bokeh in background. BOTTOM RIGHT: Closing chapter of a career, worn black and orange racing helmet with subtle scratches on a pit wall, empty racetrack and spectacular orange sunset behind it, poignant still life.

#### paddock

TOP LEFT: Signing with a new racing team. Close-up of a sturdy celebratory handshake in the middle between a person in an orange racing suit and a team manager in dark blue at a table with papers, orange motorcycle blurred behind in luminous sunlit workshop. TOP RIGHT: A busy press scrum of photographers, TV cameras, blue camera flashes and many microphones, dramatic zoom on the camera lenses and microphones seen from interviewee's viewpoint. BOTTOM LEFT: Recovery after an injury. An athlete in a black tank top seen from behind, tightly cropped on his right shoulder with bright orange sports kinesiology tape, sports physiotherapist applying tape in a sunlit clinic. BOTTOM RIGHT: After a fall, orange and black race bike lying on its side in a gravel trap, dust cloud, marshal waving yellow flag, sunlit racetrack in background, no injured people, no flames.

#### memoria

TOP LEFT: First steps, view from behind a small junior racing school student wearing full orange racing suit and helmet next to a much taller adult instructor in a navy team shirt looking out from garage toward minimoto track, teacher's hand on student's shoulder. TOP RIGHT: A travel bag, orange black helmet, passport and plane boarding pass on a seat in a modern glass airport terminal, airplane parked at sunset. BOTTOM LEFT: A pit crew celebrate wildly, faces euphoric with arms raised, vivid orange and black shirts, orange bikes and pit equipment behind, warm light. BOTTOM RIGHT: A first-person intimate still life of a hand holding a yellow pencil sketching a circuit corner racing line into a worn notebook at an old wooden garage workbench surrounded by spanners and orange motorcycle parts, sunlight through dust.

### Sonido y movimiento

La banda de efectos se sintetiza en el navegador mediante osciladores, ruido filtrado y envolventes de volumen. No hay muestras de motores reales. Las transiciones, el semáforo, la barra del neumático, el desplazamiento del fondo, la lluvia y las partículas se animan con CSS y posiciones calculadas por el navegador. La opción de movimiento reducido desactiva esos efectos.

## El primer dorsal · 0.7

El vídeo [intro.mp4](assets/intro.mp4) combina las ilustraciones de taller, box, duelo y pista con el casco de la marca. Entre el semáforo y el duelo se proyecta una pista en movimiento desde la moto. La música, el motor, los pulsos de salida y las transiciones se sintetizan durante la exportación.

Para regenerarlo, desde la raíz de Soy Leyenda, ejecuta `node tools/intro.cjs` en un entorno con Chrome, Playwright para Node y FFmpeg con libx264 y AAC. El [generador](tools/intro.cjs) utiliza únicamente medios del proyecto. Exporta 420 fotogramas y prepara el MP4 para empezar a reproducir antes de terminar la descarga.

## El primer dorsal en vertical · 0.12

Ejecuta `node tools/intro.cjs --vertical` para regenerar [intro-vertical.mp4](assets/intro-vertical.mp4) a 720 × 1280 sin modificar el original panorámico. El montaje conserva los 14 segundos, los cortes y el sonido. El taller encuadra a padre e hijo sobre el texto en tres líneas. El semáforo se centra sobre el piloto y las escenas de competición se presentan en tres viñetas diagonales. El velocímetro y el logotipo dejan libre la parte inferior para los controles táctiles.

## Cortos de campaña · 0.13

El [generador de cortos](tools/chapters.cjs) reutiliza el exportador del prólogo. Ejecuta `node tools/chapters.cjs` en la raíz con Chrome, Playwright y FFmpeg. Para exportar una sola pareja de vídeos, añade su nombre, por ejemplo `node tools/chapters.cjs llave`.

Cada montaje tiene 144 fotogramas a 24 fps. Las ilustraciones de memoria, taller, box, duelo y vida se combinan con el cronómetro, la recta proyectada desde la moto, la caída y los rebotes de la llave de latón, el confeti y la luz del atardecer. Los encuadres, la tipografía y los controles dejan espacio para las pantallas altas. Las cinco pistas de audio se sintetizan durante la exportación y cada una es idéntica en sus dos formatos.

## El paso de los años · 0.14

Diez láminas originales de cuatro viñetas se generaron con ImageGen integrado, usando [el taller original](assets/taller.png) como referencia. Las copias del juego están en WebP. La selección de escena en [weekend.js](weekend.js) comparte el calendario de [story.js](story.js) con la videoteca y el móvil. El avatar procede de la lámina del garaje.

Para reproducir el montaje, ejecuta `node tools/intro.cjs`, `node tools/intro.cjs --vertical` y `node tools/chapters.cjs`. Los capítulos admiten varios nombres en una sola ejecución. El argumento `podio` exporta los ocho archivos del primer podio. El prólogo enseña la evolución del piloto, el rival y el padre en los planos finales. Los capítulos de 16, 22 y 30 años muestran un contador animado, dos planos y música original. En la despedida se recupera el encuadre del taller con ambos personajes ya mayores.

### Indicaciones de generación

El siguiente texto común se combinó con cada indicación individual. En la escena de pareja se sustituyeron las cuatro edades por las de dos adultos.

> Create a single ultra-wide landscape 2.4:1 sprite atlas for a Spanish motorcycle racing narrative game. EXACTLY FOUR widescreen cinematic illustrations in a strict even TWO COLUMN BY TWO ROW grid. Divide at x=50%, y=50% edge to edge, no gutters, no white space, absolutely no text, captions, logos, numerals or typography. Reference is the original game's character and art style. Same warm Spanish skin tones, painterly graphic novel, fine black ink detail, amber rim lighting, navy shadows, orange and dark racing colours, richly textured backgrounds. Each cell has the same fictional pilot unhelmeted on the left with messy chestnut hair, dark eyebrows, freckles, expressive brown eyes, prominent nose, orange and black racing outfit, faithfully ageing chronologically. TOP LEFT has a small 12-year-old boy. TOP RIGHT he is a taller clean-shaven adolescent age 17, sharper jaw. BOTTOM LEFT he's a handsome athletic 25-year-old adult with short tousled hair and stubble. BOTTOM RIGHT a mature veteran 36 year old man with a neat thicker brown beard, small lines around eyes, faint gray beginning at temples. Keep each group tightly composed in middle of each panel, faces centered vertically. Use varied emotion/body language appropriate to each shot.

#### [Garaje](assets/garaje.webp)

Four matching shots of father and son in the familiar small workshop of the reference. They look at each other across orange motorcycle parts on a workbench, both faces visible, young pilot left, his father on right in dusty navy mechanic shirt. Top left faithfully recreate reference when dad is 42, top right dad 47 a bit more grey, lower left dad age 55 with greying hair and reading glasses in shirt pocket, lower right dad now age 66, silver white hair, short white beard and laugh lines. Show their bond through the years. Father passes on his worn silver spanner.

#### [Familia](assets/familia.webp)

The same pilot and his younger sister Inés, both seated at a kitchen table at home, middle ground contains parents. Inés has dark curly shoulder length hair with a red headband, freckles, wears a red shirt. Sister is a little girl age 10 in upper left, adolescent 15 upper right, young woman 23 bottom left, mature adult 34 lower right. Candid conversation about family life, siblings swapping stories. In the background the mother and father age from 42 to 66, eventually silver-haired. A cozy Spanish kitchen and a terracotta courtyard in evening light. No other people.

#### [Berto](assets/boxedad.webp)

Matching shots in a pro racing pit garage. The unhelmeted pilot in orange leathers studies the telemetry on a laptop with his team mechanic Berto who is across the laptop on the right, navy racing polo and orange headset, dark short haircut, distinctive black rectangular glasses, neat goatee. Berto is age 31 top left, 36 top right, 44 bottom left, 55 bottom right with silver temples and grey goatee. Cool blue pit lane beyond, orange workshop light, a tire rack and part of an orange motorbike in foreground, attentive, quietly focused on solving a problem.

#### [Podio](assets/victoria.webp)

Motorcycle racing podium celebrations. Unhelmeted pilot grinning, seen waist up with orange and black racing leathers, holding up a gleaming silver two-handled cup beside face. He looks left at the cheering racing team. Mechanic in rectangular glasses and navy/orange overalls cheers behind him. Mechanic ages from 31 to 55. Sunlight glittering on the trophy and blurred grandstands, bright blue sky, gold confetti, roaring fans, triumphant. Nothing written on trophy.

#### [Cruz](assets/salud.webp)

The pilot fully dressed in orange team shirt is seated at the sports medical facility at a racetrack with Cruz his female trainer on right. She checks his shoulder, looks concerned but reassuring, both people fully clothed. Cruz has olive skin, dark brown hair in a ponytail and navy team polo, she is 30 top left, 35 top right, 43 lower left, 54 lower right with silver threads in her ponytail, warm smile and fine wrinkles. Cool teal walls with anatomy diagrams, golden daylight through blinds, a quiet dramatic moment.

#### [Nico](assets/rival.webp)

The pilot and his fellow racer and rival Nico Weber stand near their motorcycles in the paddock. Serious conversation facing each other. Nico is exactly the same age as the hero, has unmistakable blond hair, a long nose and wears blue racing leathers. Both are children in first panel, both teenagers in second, both athletic grown adults in third and both seasoned adult men with facial hair at 36 in last. Show growing mutual respect from childhood through a final handshake.

#### [Escuela](assets/escuela.webp)

At a sunlit minimoto school pit garage overlooking the track. Pilot in orange left, a young girl on right with long black braid, yellow and black racing leathers holding yellow helmet under her arm. Top left, 12 year-old boy learns with a classmate age 11; top right, 17 year old gives tips to a younger kid age 10. Bottom left, 25 year old offers guidance to young Lía age twelve on her yellow minimoto. Bottom right, 36-year-old meets the same Lía now a grown professional female instructor age 23, pointing to track with students in background. All wearing full racing gear without helmets.

#### [Alma](assets/prensa.webp)

The motorcycle rider unhelmeted in the pit lane, in conversation with a journalist Alma on right wearing a forest green jacket and holding up a small plain black microphone to pilot. Alma has long straight auburn hair, striking elegant profile, ages from age 26 to 31 to 39 to 50 wearing glasses with a few gray streaks. Night-time sport news floodlights, professional camera operators in background, waist-up cinematic two shot.

#### [Pareja](assets/pareja.webp)

IMPORTANT override the pilot ages for THIS adult montage: top left he is 18, top right 22, lower left 28 and lower right he is a confident 36 year old man. At all ages both are adults. Same Spanish racing pilot in a black shirt with orange stripe is seated outdoors on a bench overlooking the Spanish town and sunset from a hillside, chatting quietly with his life partner who has a wavy black bob, black eyebrows, wears an olive jacket and is same age as the pilot in each frame. Render them in three quarter back view, open, sincere conversation in profile facing the setting sun. A warm, relatable evolving friendship.

#### [Marta](assets/acuerdo.webp)

The helmetless rider is at the team contracts office in the paddock leaning over racing paperwork. Opposite him sits Marta, the team coordinator with Mediterranean complexion, short straight black bob hairstyle, white collared shirt, thin dark frame glasses, holding a pen. Marta is 33 in upper left and gets six years older in each successive image until she is 57 with a short grey bob in lower right. Father is visible only in the first two panels sitting behind the child. Realistic personal conversations, orange helmet on dark desk at bottom. No readable text.

## Voces de la campaña · 0.16

La [muestra de la primera y la última previa](doblaje-0.16.mp3) permite comparar las voces de los dos personajes con [el montaje de la versión 0.15](doblaje-0.15.mp3).

El reparto se creó localmente con [Qwen3-TTS VoiceDesign](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit). Las referencias de [los personajes ficticios](tools/reparto/roles.json) proceden de descripciones escritas de edad, carácter y forma de hablar. Se eligieron 25 referencias para 20 personajes. Se produjeron las frases con [Qwen3-TTS Base](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-0.6B-Base-4bit) y el mismo registro para cada personaje y etapa. Los modelos quedan fuera del repositorio. El navegador descarga únicamente los MP3 que necesita.

[replies.js](replies.js) relaciona cada etiqueta de decisión con la respuesta hablada del piloto. [voices.js](voices.js) mantiene las claves de los archivos, el ritmo entre intervenciones y las diferencias de edad. [tools/mix.py](tools/mix.py) ajusta el nivel por frase con un objetivo de −19 LUFS y un límite de pico, conserva las respiraciones y recorta la espera inicial. En el registro infantil del protagonista se baja el tono de la referencia y se compensa el tempo.

### Preparar las tomas

Desde la raíz del juego se necesitan Node, FFmpeg con libmp3lame y un entorno Python 3.12 en Apple Silicon con mlx-audio 0.6.12, soundfile, scipy y pyloudnorm. Los dos últimos comandos de producción dejan los originales y los MP3 en la carpeta de trabajo indicada.

```sh
node tools/voice-lines.cjs
python3 tools/dub.py /ruta/al/estudio
python3 tools/mix.py /ruta/al/estudio
```

El sintetizador omite las tomas ya generadas. Para repetir una grabación concreta se puede añadir `--seed 220 --repeat 67129e30` al comando de síntesis y volver a mezclar. Si se cambia una réplica, su identificador de decisión sigue siendo el mismo. Hay que regenerar las variantes afectadas y revisar tanto lo que dice el piloto como la respuesta que recibe. Se comparan las transcripciones locales con el texto, se escuchan los casos dudosos y se repiten las tomas con errores. Para preparar la edición local se copian los MP3 revisados a `assets/voces`, se ejecuta `node --test engine.test.js` y se vuelve a crear el paquete con `node tools/local.cjs destino`.

## Retratos e interpretación · 0.17

Los siete archivos WebP de `assets/rostros0.webp` a `assets/rostros6.webp` contienen ilustraciones originales creadas con ImageGen. Cada hoja tiene cuatro filas por cuatro columnas. De izquierda a derecha se representa atención, alegría, preocupación y enfado. Las filas distinguen personajes o edades. En total hay 112 retratos. La luz cálida de taller y los fondos azul oscuro unifican las hojas.

`Calls.face` selecciona la fila según el personaje y la edad del protagonista. El estilo de la intervención activa muestra la expresión sobre el retrato en reposo. El piloto, papá, Inés, Nico, Ari, Lía, Cruz y Berto tienen dos variantes de edad. Las cuatro etapas de las viñetas panorámicas se mantienen por separado.

El catálogo de voz recorre también `Bonds.lines()`. Se añaden 138 archivos MP3 a las 1.127 tomas de la 0.16. Se han usado las mismas referencias y la misma mezcla, con una comprobación por transcripción automática y una segunda toma de siete frases. El juego asigna la intención escrita de cada apertura y reacción, o una interpretación basada en el texto para las demás líneas. La velocidad se combina con la curva de edad. Los filtros y las pausas de `voices.js` se aplican al reproducir, también al consultar recuerdos.

## Vidas cruzadas · 0.19

Los cinco atlas originales `assets/mundo0.png` a `assets/mundo4.png` se crearon con ImageGen. Cada uno contiene dieciséis fotografías sintéticas de ficción dispuestas en una cuadrícula de cuatro por cuatro. El índice de plano empieza en cero. Los grupos representan orígenes, vida cotidiana, circuito, prensa y legado. [La interfaz](crossroads.js) recorta la celda para cada encuadre. [Los cortos](cinematics.js) cambian de plano con luz, partículas, sonido local y subtítulos.

El catálogo de voces añade 2.048 archivos a partir de las referencias ficticias anteriores. Las nuevas líneas y sus variantes se encuentran en [chapters.js](chapters.js). Se han repetido seis tomas tras revisar las duraciones. La validación automática verifica cobertura y presencia de archivos, sin sustituir una escucha humana completa de cada interpretación.

## El precio de la gloria · 0.20

[Garajes y vida cotidiana](assets/garajes20.png) reúne dieciséis escenas originales de ficción generadas con IA. Las doce nuevas secuencias del museo combinan estas ilustraciones y el material anterior con texto, montaje y ambiente local. La cámara del casco, las motos, las luces, los indicadores y la lluvia se dibujan en Canvas y CSS. No se utilizan imágenes de pilotos reales.

Las 700 tomas adicionales se generaron en local con las referencias sintéticas del reparto de la 0.19. Mara y Berto intervienen en la retransmisión. El catálogo incluye variantes de edad del protagonista y de las voces jóvenes. Las tomas se reproducen sin síntesis ni descarga de modelos durante el juego. La edición Ligera recodifica los 24 vídeos mediante FFmpeg manteniendo orientación y duración.
