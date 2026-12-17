# Servidor de competición

El [Worker](service.mjs) se ejecuta detrás del acceso de Sites. El [módulo de cuentas](auth.mjs) admite sesiones propias de correo. Para los jugadores que eligen ChatGPT, la identidad proviene de la cabecera de confianza `oai-authenticated-user-id` del proveedor. El código requiere ese perímetro de autenticación. Nunca se debe exponer directamente el Worker en un servidor que acepte esa cabecera desde Internet.

- `POST /api/signup` registra el alias, la partida y las credenciales en una transacción. Devuelve el código de recuperación una sola vez.
- `POST /api/login` inicia una sesión de correo. `POST /api/logout` la revoca.
- `POST /api/link` permite añadir credenciales de correo a un perfil de Sites autenticado, sin cambiar su identificador.
- `POST /api/recover` exige correo y código privado. Rota el código, cambia la contraseña y revoca las sesiones de correo anteriores.
- `GET /api/me` obtiene el perfil y el progreso de la cuenta autenticada.
- `POST /api/register` crea el alias y la primera partida de un jugador autenticado por Sites.
- `POST /api/save` recibe alias, versión y partida. Una versión antigua devuelve 409.
- `POST /api/score` acepta la secuencia del reto actual y calcula la puntuación. La clave compuesta de la tabla impide duplicados.
- `GET /api/board` muestra el día UTC. `?scope=all` agrupa todo el historial. Solo devuelve alias, puestos y estadísticas deportivas.

## Privacidad y sesiones

La tabla `credentials` guarda una huella SHA-256 del correo normalizado, sal aleatoria, verificador de contraseña, versión del esquema y huella del código de recuperación. La huella del correo permite identificar duplicados y no garantiza anonimato. El esquema actual aplica tres etapas secuenciales de PBKDF2 con SHA-512, de 100.000 iteraciones cada una y una etiqueta de sal distinta por etapa. Se usan las primitivas Web Crypto del Worker. No hay un proveedor de correo conectado.

Cada sesión por correo dura siete días. La cookie usa `HttpOnly`, `Secure`, `SameSite=Lax` y el prefijo `__Host-`. La base guarda la huella del token, el propietario, la generación de credenciales y la caducidad. Las solicitudes de escritura exigen origen propio y cabecera de aplicación. Se limitan los intentos por operación y huella de correo y, cuando está disponible, por huella de IP. Las pruebas utilizan el adaptador SQLite de `testing.mjs`, excluido del Worker.

## Despliegue

1. Desde la raíz, ejecuta `node --test engine.test.js online/service.test.mjs` con Node 24 o posterior. Las pruebas utilizan identidades ficticias y SQLite en memoria.
2. Genera el Worker con `node online/build.mjs dist`. El paquete integra los scripts, la interfaz y el motor de GitHub. Las ilustraciones, las fuentes y el vídeo de introducción se solicitan a GitHub Pages. Publica los recursos antes de actualizar el Worker.
3. En el proyecto Sites del servidor, usa `dist/server/index.js` como entrada de Worker ESM. Conserva el identificador del proyecto y la declaración D1 con el nombre `DB` en el manifiesto de alojamiento. Incluye las migraciones ordenadas de `dist/drizzle`. Las migraciones ya aplicadas son inmutables.
4. Publica el Worker y comprueba la base D1, la audiencia, el flujo de identidad y la clasificación. El despliegue de Pages es independiente. En la edición pública, ambas clasificaciones deben responder sin sesión y las rutas de perfil, vinculación, guardado y envío de puntos deben devolver HTTP 401 a visitantes sin identificar.

El servidor local `server.js` sirve los recursos estáticos y conserva por compatibilidad la API anónima en memoria de la versión anterior. Esta API no registra cuentas ni escribe en la clasificación de competición.
