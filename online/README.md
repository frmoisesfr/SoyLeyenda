# Servidor de competición

El [Worker](service.mjs) se ejecuta detrás del acceso de Sites. La identidad proviene de la cabecera de confianza `oai-authenticated-user-id` del proveedor. El código requiere ese perímetro de autenticación. Nunca se debe exponer directamente el Worker en un servidor que acepte esa cabecera desde Internet.

- `GET /api/me` obtiene el perfil y el progreso de la cuenta autenticada.
- `POST /api/register` crea el alias y la primera partida.
- `POST /api/save` recibe alias, versión y partida. Una versión antigua devuelve 409.
- `POST /api/score` acepta la secuencia del reto actual y calcula la puntuación. La clave compuesta de la tabla impide duplicados.
- `GET /api/board` muestra el día UTC. `?scope=all` agrupa todo el historial. Solo devuelve alias, puestos y estadísticas deportivas.

## Despliegue

1. Desde la raíz, ejecuta `node --test engine.test.js online/service.test.mjs` con Node 24 o posterior. Las pruebas utilizan identidades ficticias y SQLite en memoria.
2. Genera el Worker con `node online/build.mjs dist`. El paquete integra los scripts, la interfaz y el motor de GitHub. Las ilustraciones y fuentes se solicitan a GitHub Pages.
3. En el proyecto Sites del servidor, usa `dist/server/index.js` como entrada de Worker ESM. Conserva el identificador del proyecto y la declaración D1 con el nombre `DB` en el manifiesto de alojamiento. Incluye las migraciones ordenadas de `dist/drizzle`. Las migraciones ya aplicadas son inmutables.
4. Publica el Worker y comprueba la base D1, la audiencia, el flujo de identidad y la clasificación. El despliegue de Pages es independiente. En la edición pública, ambas clasificaciones deben responder sin sesión y las rutas de perfil, registro, guardado y envío de puntos deben devolver HTTP 401 a visitantes sin identificar.

El servidor local `server.js` sirve los recursos estáticos y conserva por compatibilidad la API anónima en memoria de la versión anterior. Esta API no registra cuentas ni escribe en la clasificación de competición.
