# Soy Leyenda · 0.4

[Jugar en el navegador](https://frmoisesfr.github.io/SoyLeyenda/)

Empiezas con 12 años en MotoMini. Decide cómo prepararte, negocia con los equipos y compite por una plaza en MotoGP. La familia, el presupuesto, la salud y los resultados condicionan tu próxima temporada.

## Domingo de carreras

Pulsa **Continuar carrera** y completa la previa, los libres y la clasificación. El directo empieza al elegir la maniobra de salida.

![Mapa y tabla de tiempos de una carrera en Valencia](directo-0.4.jpg)

- El marcador naranja es tu piloto. Cada número indica el puesto. Selecciona un piloto en la tabla para localizarlo.
- Pulsa **Grupo ampliado** para ver la separación a escala real. Los tiempos se indican en segundos respecto al líder.
- Sigue la crónica, pausa el reloj o cambia entre 1×, 2× y 4×. Puedes saltar un tramo sin perder el turno de decisión.
- Elige de nuevo a mitad de carrera y antes de la última vuelta. En el resultado puedes leer la crónica completa.

La carrera y el reto diario individual se guardan en este navegador para el sitio que estás usando. El mapa representa una carrera simulada contra once rivales ficticios.

## Desarrollo

El juego web funciona con archivos estáticos y rutas relativas. La clasificación compartida del reto diario requiere ejecutar `node server.js` con Node 20 o posterior y abrir [la versión local](http://127.0.0.1:4187/). Los resultados compartidos se mantienen en memoria.

Ejecuta `node --test engine.test.js` para comprobar el motor y `node balance.js` para simular cinco estrategias. Consulta las [especificaciones](ESPECIFICACIONES.md) y la [guía de arte y licencias](ARTE.md).
