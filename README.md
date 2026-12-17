# Clan IA — asistente con IA **gratuita** (solo frontend)

Asistente educativo de la cohorte que llama **directamente desde el navegador** a modelos
gratuitos de [Google Gemini](https://aistudio.google.com/apikey) u
[OpenRouter](https://openrouter.ai/keys).

**No hay Node, ni `package.json`, ni build.** Los módulos ES (`import`/`export`) necesitan
HTTP: sirve la carpeta con `python3 -m http.server 8000` y abre
`http://localhost:8000/`. Abrir `index.html` con doble clic (`file://`) ya no funciona.

El inicio es una **introducción al proyecto y un formulario de registro/ingreso a Moodle**.
Solo se puede entrar al chat con una cuenta de Moodle **ingresada**: sin esa sesión la
conversación permanece cerrada y las respuestas no se simulan.

La interfaz usa **Material 3 Expressive**: formas asimétricas y muy redondeadas, color tonal,
tipografía jerárquica y movimiento con curva suave (tokens en `static/styles/tokens.css`).
Incluye tema oscuro por defecto y tema claro opcional, con preferencia guardada en el navegador.

Las respuestas de la IA se generan en un **lenguaje de componentes propio** y se dibujan con un
**renderizador propio** (`static/js/chat/components/`) que usa los mismos colores, formas y
componentes que el resto de la app: tarjetas, pasos, tablas, pestañas, avisos y formularios en lugar
de texto plano. No se carga ninguna librería ni CSS externo: el prompt y el dibujo son 100% de la app.

> No hay respuestas de demostración ni interfaz "apagada": el chat responde con la IA
> conectada y los datos reales de Moodle.

## Cómo usarlo

1. Sirve el repo con `python3 -m http.server 8000` y abre `http://localhost:8000/`. La
   pantalla de inicio presenta el proyecto y el formulario de acceso.
2. Ingresa con tu **usuario y contraseña de Moodle**. Si aún no tienes cuenta, créala en el sitio
   de Moodle. Con la sesión activa se abre el chat; sin ella no se puede entrar.
3. Haz clic en tu **perfil** (abajo en la barra lateral; en móvil, tu avatar en la barra
   superior) → se abre la página de **Configuración** (`/settings/ai/`).
4. Elige proveedor, selecciona un modelo de la **lista desplegable** y pega tu API key
   gratuita. Puedes pulsar **Probar conexión** antes de guardar:
   - **Google Gemini** → crea una key en https://aistudio.google.com/apikey.
     Modelos vigentes: `gemini-4-hydrogen` (recomendado), `gemini-4-carbon`,
     `gemini-4-neon`, `gemini-4-argon` y `gemini-3.5-flash-lite` (económico).
     Los antiguos `gemini-3.8-flash`, `3.6-flash`, `3.5-flash`, `2.5-flash` y
     `2.0-flash` están deprecados o saturados (503) y no se ofrecen.
   - **OpenRouter** → crea una key en https://openrouter.ai/keys. Por defecto
     `openrouter/free`. La lista incluye Nemotron 3 Ultra/3.5/3 Nano, ERNIE 5.5
     Flash, Gemma 4 26B/31B, Ling 3.2 Flash, LFM 3 1.7B, Particle 1 y Flint v1.0
     (todos `:free`). Además, al abrir Configurar IA se consulta el catálogo
     público de OpenRouter y se añaden los modelos gratuitos nuevos que acepten
     texto; si no hay conexión, se usa la lista incluida.
     - **Groq** → key gratuita en https://console.groq.com/keys. Plan free de 30
       peticiones/minuto y 1.000/día: GPT-OSS 120B/20B, Qwen 3.8/3.6 y Compound.
     - **Cerebras** → key en https://cloud.cerebras.ai/. Capa free permanente de
       1M tokens/día: GPT-OSS 120B, Qwen 3.8, Llama 4 Scout y Qwen 3 32B.
     - **Mistral AI** → key en https://console.mistral.ai/api-keys. Capa
       experimental gratuita: Mistral Small/Medium/Large, Ministral y Codestral.
     - **Hugging Face** → token read en https://huggingface.co/settings/tokens.
       Incluye $0.10/mes de crédito: Llama 3.3 70B, Qwen 3.8, DeepSeek V4.1,
       GPT-OSS 120B y GLM 5.3 Flash.
   Todos los proveedores llaman directamente desde el navegador (CORS) y usan la
   misma interfaz OpenAI-compatible; los modelos saturados se reintentan con el
   siguiente de la lista.
5. Guarda. El perfil muestra **"IA activa · Google Gemini"** (o el proveedor elegido). Sin key, la
   asistente lo indica con una tarjeta que invita a configurarla.
6. Cada respuesta de la IA tiene **Copiar** y **Rehacer**; cada mensaje tuyo tiene **Copiar**
   y **Editar**. Al editar se crea una rama nueva: usa el selector **Rama 1/2** para
   cambiar entre versiones dentro del mismo chat.

La clave se guarda en `localStorage` de tu navegador (en tu máquina, sin servidor), bajo la
clave `ritchie-ia-config-ia`. El perfil abre la configuración de IA.
Puedes quitarla cuando quieras con **Quitar key**.

## Ingresar a Moodle (obligatorio para el chat)

El formulario de ingreso está en la **pantalla de inicio**. El único método es **usuario y
contraseña**; el sitio de la cohorte tiene web services REST activos y responde con
`Access-Control-Allow-Origin: *`, así que **no hace falta backend**: el navegador llama
directamente a `moodle.riwi.io`. Si ya hay sesión, **Mi Moodle** (barra lateral) abre la pestaña
correspondiente en Configuración para ver los materiales o desconectarse; si no la hay, vuelve a
la pantalla de inicio.

- Las credenciales se canjean por un token mediante `/login/token.php` (servicio fijo
  `moodle_mobile_app`). La contraseña **se envía directamente a Moodle y se borra del campo** en
  cuanto llega el token; nunca se guarda ni pasa por un servidor propio.
- El token devuelto se guarda en `localStorage` bajo `ritchie-ia-moodle`, solo en este navegador,
  para no volver a pedir la contraseña en cada visita. **Desconectar** lo borra.
- El registro **solo pide el token**: no descarga cursos, materiales, tareas ni calendario, y al
  abrir la app tampoco. En la primera pregunta se hace una única llamada ligera a
  `core_webservice_get_site_info` para saber tu `userid` y las funciones disponibles; todo lo demás
  se consulta **bajo demanda** con `MOODLE_TOOL` o `MOODLE_OPEN`, solo lo que la pregunta necesita.
- Para descubrir tus cursos se usa `core_enrol_get_users_courses` con tu `userid`; nunca
  `core_course_get_courses`, que valida **todos** los cursos del sitio y Moodle lanza «Curso o
  actividad no accesible» si tu cuenta no tiene acceso a alguno (por ejemplo el curso 2). Lo que la
  IA consulta se recuerda para verificar nombres y se muestra en **Acceso directo a tus materiales**
  con enlaces `pluginfile.php?...&token=...` que abren en pestaña nueva.
- **Navegación por URLs de Moodle:** la IA "abre" los enlaces reales que aparecen en los datos:
  `MOODLE_OPEN({"url":"https://moodle.riwi.io/course/view.php?id=7"})`. Al abrir un enlace de curso
  consulta sus secciones; al abrir una página de curso también lee su HTML y busca imágenes, videos,
  posters e iframes mediante `mod_page_get_pages_by_courses` cuando Moodle expone esa función. Al
  abrir otra actividad resuelve el material y sus recursos relacionados; al abrir un `pluginfile.php`
  obtiene el enlace directo. Los recursos encontrados dentro de una página se identifican como
  materiales del curso, no como adjuntos de una tarea. Si Moodle no permite leer el HTML, la app lo
  informa en vez de concluir que no hay medios. También puede abrir por `name` o `cmid`. Las URLs
  ajenas al sitio se rechazan.
- **Consultas REST libres:** con `MOODLE_TOOL({"fn":"...","params":{...}})` el modelo consulta
  cualquier función de **solo lectura** del catálogo real que expone el sitio (cursos, tareas,
  calificaciones, foros…), sin una lista fija de comandos. La app valida los parámetros (`userid`
  siempre el tuyo, cursos y actividades solo los descubiertos), ejecuta **todas** las llamadas de la
  respuesta y se las devuelve para que siga avanzando **hasta 12 pasos** antes de dibujar la interfaz.
  Si algo no existe en tu cuenta, lo dice en lugar de inventarlo. Es un bucle de herramientas en
  texto, compatible con Gemini y OpenRouter.
- **Verificación de nombres:** antes de nombrar cursos, materiales, actividades o preguntas
  relacionadas, el modelo debe llamar a
  `MOODLE_VERIFY({"names":["Nombre 1","Nombre 2"]})`. La app comprueba cada nombre contra los cursos,
  materiales, actividades y eventos realmente leídos, y devuelve los nombres exactos válidos junto
  con los `NO ENCONTRADOS`. El modelo no puede extrapolar nombres (por ejemplo, suponer un `T2.1`
  porque existe un `T1.1`) ni incluir lo marcado como no encontrado: si la respuesta depende de eso,
  responde `MOODLE_NOT_FOUND`. La app exige la verificación antes de dibujar la interfaz y descarta
  las respuestas que cuelan nombres no verificados.
- **Detalle de todos los trabajos:** al conectar se consulta `mod_assign_get_assignments` para tus
  cursos y se guardan el nombre, el curso, la fecha límite, las instrucciones, la calificación
  máxima, la modalidad y el enlace de cada tarea. Ese bloque entra en el system prompt y el modelo
  debe copiarlo al responder «qué tengo que hacer», «trabajos», «pendientes» o una semana concreta;
  ya no se limita a decir «revisa la actividad registrada». Si una etiqueta aparece solo dentro de
  las instrucciones (por ejemplo «semana 2»), esa tarea también cuenta. Las actividades que no son
  `assign` se completan con la fecha límite y la descripción de `core_course_get_contents`. La IA usa
  esos detalles y sus enlaces al responder.
- **Perfil, compañeros y mensajes:** al conectar se guarda tu perfil real de
  `core_webservice_get_site_info`, se consultan los compañeros matriculados en tus cursos con
  `core_enrol_get_enrolled_users` (todos los campos que Moodle expone) y el modelo puede leer tus
  conversaciones con `core_message_get_conversations` y `core_message_get_messages` mediante
  `MOODLE_TOOL`. Las contraseñas nunca se piden ni se guardan.
- **Chats de la app:** `CHAT_LIST`, `CHAT_READ` y `CHAT_WRITE` permiten al modelo listar, leer,
  renombrar, vaciar o eliminar conversaciones. Los cambios de chat muestran el mismo diálogo de
  confirmación que las escrituras en Moodle.
- **Escritura en Moodle con confirmación:** `MOODLE_WRITE` solo acepta
  `core_user_update_users` (siempre con tu `userid`) y `core_message_send_instant_messages`
  (destinatarios ya descubiertos). Antes de enviar cualquier cambio, la app muestra un diálogo con
  la función y los datos; si cancelas, no se envía nada. `MOODLE_TOOL` sigue siendo solo de lectura.
- **Calendario real:** al conectar se consulta `core_calendar_get_calendar_events` (con respaldo de
  `core_calendar_get_action_events_by_timesort`) y sus eventos, con fechas y URLs, se incluyen en el
  contexto. Con Moodle conectado el prompt ya **no incluye los documentos de demostración** ni sus
  ejemplos con fechas inventadas: si la fecha no está en Moodle, el modelo responde
  `MOODLE_NOT_FOUND`. Hay una red de seguridad que descarta respuestas con datos del calendario demo.
- **Fecha, hora y dispositivo:** el modelo consulta el equipo con
  `DEVICE_INFO({"keys":["date","time","timezone","battery"]})`. Campos disponibles: `datetime`,
  `date`, `time`, `timezone`, `language`, `platform`, `device`, `screen`, `viewport`, `pixelratio`,
  `online`, `network`, `battery`, `memory`, `cpu` y `preferences` (sin `keys` consulta todos). Todo se
  lee del navegador al momento; no hay backend ni permisos especiales. Se puede combinar con
  `MOODLE_OPEN` y `MOODLE_TOOL` en la misma respuesta.
- Sin API key no hay respuestas simuladas: una tarjeta invita a configurar una key gratuita en el
  perfil. Toda respuesta sale del modelo conectado con la información leída de Moodle.

> No se automatiza el formulario de `https://moodle.riwi.io/login/index.php`: sus cookies no son
> legibles desde otro origen. Usamos el mismo usuario y contraseña, pero enviados al endpoint oficial
> `/login/token.php`, que devuelve el token usado por la API REST. Si el servicio
> `moodle_mobile_app` no está habilitado para tu cuenta, pide al TL que lo active.

## Cambiar de proveedor o modelo

Vuelve a tu perfil → **Configurar IA**. Al cambiar de proveedor, la lista de modelos se
actualiza automáticamente y se selecciona el recomendado. Si necesitas un modelo que no
aparece, elige **Otro (escribir ID)** en la lista y escribe el ID exacto; el campo aparece
solo en ese caso.

Si un modelo responde **503/429** (alta demanda o cuota), la app reintenta automáticamente
con el siguiente modelo gratuito de la lista antes de mostrar el error.

Cuando ningún modelo funciona, el error se muestra como una tarjeta según su causa:

- **Límite de uso alcanzado** (cuota o demasiadas peticiones): indica cuándo reintentar y
  sugiere cambiar de modelo/proveedor. No muestra el texto técnico del proveedor.
- **La clave no fue aceptada**: invita a corregir la key en **Configurar IA**.
- **El modelo no está disponible**, **No se pudo conectar** o **El modelo no devolvió texto**:
  cada uno tiene su propio mensaje y color.
- Las tarjetas de error de IA ofrecen **Reintentar** y **Configurar IA**; el error genérico
  conserva **Reformular la pregunta** y **Hablar con el TL**.

No se añadió la API de OpenCode como proveedor: su API de Console no habilita CORS para el
navegador y sus modelos gratuitos devuelven `403` fuera de OpenCode. Si se quiere usar,
tendría que ser desde un servidor propio o desde una instancia local de OpenCode.

## Respuestas con interfaz propia

- `static/js/ai/prompt.js` construye el system prompt con reglas propias: el modelo conoce la
  sintaxis y los componentes permitidos sin depender de librerías externas.
- La IA devuelve un programa (siempre empieza con `root = Card(...)`) y un intérprete propio en
  `static/js/chat/components/` lo convierte en HTML con las clases de la app (registry de componentes propios). El prompt incluye ejemplos y
  reglas
  para combinar **tarjetas, encabezados, callouts, separadores, pasos, tablas, listas, entidades,
  pestañas, etiquetas, botones y sugerencias de seguimiento**, eligiendo la vista según el
  contenido; no inventa cifras para gráficas.
- La respuesta se elabora **primero con las herramientas** (Moodle, dispositivo, chats, etc.) y
  **solo se muestra la respuesta final**: no se pintan los avisos de herramienta ni el texto escrito
  durante las consultas, para no gastar tokens ni ralentizar el chat. Mientras las herramientas
  trabajan, el aviso «Clan IA está escribiendo» cambia a «Usando <herramienta>» para que se vea la
  actividad, sin pintar texto intermedio. Internamente se usa `streamGenerateContent` (Gemini) o
  `stream: true` (OpenRouter), pero la tarjeta permanece en espera hasta que el bucle termina;
  entonces se dibuja la interfaz definitiva sin mostrar nunca el código `root = Card(...)`. Si el
  streaming falla, se usa la llamada normal. No hay límite de tiempo: la espera continúa hasta que
  haya respuesta real.
- El prompt pide respuestas desarrolladas (120–250 palabras) con varios componentes,
  prohíbe `Sources`/`CardSourceProvider` y **no muestra nombres de documentos, PDFs, bloques de
  fuente ni notas de autonomía** en los mensajes.
- Los **formularios personalizados** son los mismos componentes en las respuestas de la IA y en
  **Configuración de IA** (`index.html` usa `.ui-form`, `.ui-field`, `.ui-input`, `.ui-select` y
  `.ui-btn`). Usan `Form` con `FormControl`, pistas, `Select`, `Chips`, `OptionCards`, `TextArea`,
  casillas y botones primarios/secundarios: campos tonales de 56 px, estados seleccionados con
  marca de verificación, botones de 48 px y una columna en móvil. Si el formulario tiene un solo
  botón, ese botón ocupa todo el ancho disponible.
- Los **acordeones** (`SectionBlock`/`Accordion`) muestran una flecha Material a la derecha del
  `summary`, que cambia al abrir, y las listas tienen una acción circular con borde para avanzar.
- La IA puede incluir **enlaces** como `Link("Etiqueta", "https://...")`, como
  `[Etiqueta](https://...)` en cualquier campo de texto (títulos, tablas, listas, pistas…) o como
  un `Button` con URL. Se pintan con el color de la app y **se abren en una pestaña nueva**
  (`target="_blank"` y `rel="noopener noreferrer"`). Se aceptan `http`, `https` y `www.` (se
  convierte a `https`); el prompt pide no inventar URLs. Si el modelo devuelve un componente suelto
  como raíz, por ejemplo solo un `Link`, se envuelve en una tarjeta en vez de perder la respuesta.
- La tipografía sigue la escala **Material 3 Expressive** y la del resto de la página: títulos
  22/28, cuerpo 16/24, texto secundario 14/20 y etiquetas 15/20; los textos grandes de las
  respuestas ya no se reducen.
- Al enviar un formulario, el chat muestra solo el **mensaje de la persona** (por ejemplo,
  «Guardar mis preferencias»); los datos del formulario viajan ocultos como contexto para la IA
  y se resumen después en una **lista de datos con etiquetas legibles**.
- Si no hay conexión con el CDN, se usa un prompt mínimo, pero las respuestas siguen
  dibujándose con la interfaz propia. Requiere internet solo para cargar el bundle del prompt;
  la API key sigue siendo gratuita y local.

## En móvil

La interfaz usa una **barra superior** (logo, menú, nueva conversación y avatar), no un menú
lateral. El botón de menú despliega el historial y las opciones hacia abajo; el avatar abre la
misma configuración de IA. En el modal de Configuración, las secciones (IA, Chats e historial,
Ayuda y TL) se muestran como una **barra horizontal arriba**, con desplazamiento lateral si no
caben todas en la pantalla.

## Privacidad (importante)

- La API key **no está en el código** y no se envía a ningún servidor propio: viaja
  directamente del navegador a Gemini/OpenRouter.
- Cualquier persona con acceso a ese navegador podría ver la key guardada. Usa una key
  **de prueba y restringida** (en Google AI Studio puedes limitarla por sitio web), y nunca
  una key de producción. Para un despliegue público real, la key debería vivir en un backend.
- La contraseña de Moodle **no se guarda**: se envía directamente a `/login/token.php` y se borra
  del campo al recibir el token. Solo se conserva el token en este navegador.
- Los datos personales detectados en la pregunta se ocultan antes de enviarlos al modelo y
  también se redactan en la respuesta. El texto de la IA se escapa antes de insertarse en el DOM.
- Los temas sensibles (salud, calificaciones, situaciones personales) se derivan al
  TL (Team Leader) y nunca se envían a la IA.

## Archivos

- `index.html`: registro/ingreso a Moodle (redirige a `/chat/` con sesión activa).
- `chat/index.html`: chat, barra lateral, historial, composer y modal de confirmación.
- `calculadora/index.html`: calculadora independiente de gastos para Google Gemini y OpenRouter (tarifas de referencia verificadas el 17 de diciembre de 2026, con capa gratuita a USD 0 y tarifas de pago editables), accesible desde «Calculadora» en el menú lateral; el cambio de tema es solo el icono junto al perfil.
- `settings/index.html`: redirige a `/settings/ai/`. Cada opción tiene su propia página:
  `settings/profile/`, `settings/ai/`, `settings/chats/`, `settings/help/` y `settings/tl/`.
  En **Perfil** se editan los datos reales de Moodle (nombre, apellido, nombre alternativo, identificación, correo, ciudad, país, zona horaria, institución, departamento, teléfonos, sitio web y descripción)
  y se guardan con `core_user_update_users` tras confirmación. No hay sección de Moodle:
  «Cerrar sesión» está en el menú. Todas conservan el menú lateral de la app.
- `static/styles/`: CSS por capas (`tokens`, `components`, `landing`, `chat`, `settings`,
  `responsive`).
- `static/js/`: módulos ES por responsabilidad (`core`, `moodle`, `ai`, `chat`, `settings`,
  `views`). `core/state.js` concentra el estado compartido; `views/*` son los bootstrap de
  cada página.
- `HALLAZGOS.md`: resultados de la prueba con otro equipo.

## Galería temporal de componentes

`/temp/index.html` muestra todos los componentes que la IA puede devolver, con ejemplos de iconos,
formularios, tablas, pestañas y botones. Es una vista de desarrollo; no está enlazada en el menú.

## Agregar una herramienta de la IA

1. Crea `static/js/ai/tools/<id>.js` con `run(order, ctx)`. Hay 18 herramientas, entre ellas `MOODLE_PROFILE`, `MOODLE_ASSIGNMENTS` y `MOODLE_MEDIA`.
2. Añade una entrada en `static/js/ai/tools/registry.js` con `marker`, descripción, ejemplo y `load: () => import('./<id>.js')`.
3. Listo: el bucle la detecta y la carga solo cuando el modelo la usa, y el prompt se genera desde el registro.

Las implementaciones antiguas siguen en `moodle/client.js`, `moodle/tools.js` y `ai/device.js`; los módulos del registro son envoltorios delgados que se importan de forma dinámica.

Fuente adicional: `GENIALLY_INFO` y `GENIALLY_SEARCH` consultan el Genially público de Riwi (cronograma por clan, horarios, clanes y novedades) usando el JSON-LD que publica la página.
