# Soy Leyenda · 0.5

[Jugar en el navegador](https://frmoisesfr.github.io/SoyLeyenda/)

Empiezas con 12 años en MotoMini. Decide cómo prepararte, negocia con los equipos y compite por una plaza en MotoGP. La familia, el presupuesto, la salud y los resultados condicionan tu próxima temporada.

## Cuenta de piloto y clasificación

El [servidor de competición](https://soy-leyenda-paddock.frmoisesfr-6401.chatgpt.site/) está abierto a todos. Puedes consultar la clasificación sin identificarte. Inicia sesión con ChatGPT para registrar tu alias, guardar tu partida privada y publicar tus resultados.

Usa **Entrar o registrarse** para elegir entre llevar una copia de tu partida o entrar directamente. El acceso online usa la identidad de ChatGPT. En tu primer inicio elige un alias público de 3 a 18 caracteres. En otro dispositivo, inicia sesión con la misma cuenta para recuperar la partida. Espera al indicador **En la nube** antes de cambiar de dispositivo.

El reto diario propone cuatro rondas iguales para todos. Al completarlo, pulsa **Verificar y publicar resultado**. El servidor reproduce tus decisiones y admite un resultado por cuenta y día UTC. Puedes consultar la tabla del día o la histórica. Las carreras de campaña se disputan contra once rivales simulados.

[Registro](registro-0.5.jpg) · [Clasificación con perfiles de prueba](clasificacion-0.5.jpg)

## Domingo de carreras

Pulsa **Continuar carrera** y completa la previa, los libres y la clasificación. El directo empieza al elegir la maniobra de salida.

![Mapa y tabla de tiempos de una carrera en Valencia](directo-0.4.jpg)

- El marcador naranja es tu piloto. Cada número indica el puesto. Selecciona un piloto en la tabla para localizarlo.
- Pulsa **Grupo ampliado** para ver la separación a escala real. Los tiempos se indican en segundos respecto al líder.
- Sigue la crónica, pausa el reloj o cambia entre 1×, 2× y 4×. Puedes saltar un tramo sin perder el turno de decisión.
- Elige de nuevo a mitad de carrera y antes de la última vuelta. En el resultado puedes leer la crónica completa.

## Desarrollo

El cliente para invitados funciona en GitHub Pages o con `node server.js` y [localhost](http://127.0.0.1:4187/). Los archivos de la API de competición se encuentran en [online](online). El servidor de producción es un Worker con una base D1 vinculada como `DB`. Consulta la [guía del servidor](online/README.md).

Ejecuta `node --test engine.test.js online/service.test.mjs` en Node 24 o superior para probar el motor y la API. Ejecuta `node balance.js` para simular cinco estrategias. Consulta las [especificaciones](ESPECIFICACIONES.md) y la [guía de arte y licencias](ARTE.md).
