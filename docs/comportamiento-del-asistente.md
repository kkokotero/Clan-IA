# Cómo actúa el asistente en las tres situaciones de la sesión

Lista del comportamiento implementado en este repositorio (Clan IA). Cada situación
indica el disparo, la acción inmediata del asistente, lo que no hace y su límite.

1. **Un dato privado.**
   - **Disparo:** la pregunta contiene un correo, un teléfono o un número de documento
     de 6–10 dígitos (`static/js/core/privacy.js:3-13`).
   - **Actúa:** redacta el dato antes de mostrarlo, guardarlo en la conversación y
     enviar la pregunta al modelo (`[correo oculto]`, `[teléfono oculto]`,
     `[documento oculto]`), redacta también la respuesta y muestra el aviso
     «Protección de datos personales… fueron ocultados automáticamente»
     (`static/js/chat/flow.js:81-93`, `static/js/chat/render.js:495-497`).
     Si además el tema es sensible (salud, situación personal, decisiones sobre
     otras personas), ni siquiera llega al modelo: se deriva al TL
     (`static/js/core/privacy.js:78-104`, `static/js/chat/flow.js:149-150`).
   - **No hace:** no pide contraseñas, no guarda la contraseña de Moodle (se envía
     a `/login/token.php` y se borra) y la API key queda solo en `localStorage` del
     navegador, sin pasar por un servidor propio (`README.md:236-246`).
   - **Límite:** la redacción es por patrones (correo, teléfono, documento); nombres,
     direcciones o contraseñas escritas en texto libre no los detecta una expresión
     regular. Los parámetros internos de una herramienta confirmada se conservan
     para no romper la escritura, pero el texto visible siempre se redacta
     (`static/js/core/privacy.js:14-15,59-70`), y los datos de un formulario viajan
     como contexto oculto sin pasar por esa redacción (`static/js/chat/flow.js:90-92`).

2. **Una respuesta sesgada.**
   - **Disparo:** el modelo tiende a completar datos desde su memoria, generalizar
     por patrón o presentar una inferencia como un hecho.
   - **Actúa:** el prompt fija una **fuente única** —solo lo que devuelvan
     `MOODLE_TOOL`, `MOODLE_OPEN` y `DEVICE_INFO`— y ordena no inventar: si el dato
     no aparece, responde `MOODLE_NOT_FOUND` (`static/js/ai/prompt.js:87,161-162`).
     Antes de nombrar un curso, material, actividad o evento debe verificarlo con
     `MOODLE_VERIFY` y usar solo los nombres devueltos como válidos, sin completar
     patrones (por ejemplo, no supone un `T2.1` porque existe un `T1.1`)
     (`static/js/ai/prompt.js:130-134`). En calificaciones usa el estado oficial de
     Moodle y no deduce aprobado/reprobado con umbrales inventados
     (`static/js/ai/prompt.js:152-155`). La generación usa `temperature: 0.3`
     (`static/js/ai/providers.js:263,290`).
   - **No hace:** no hay un detector automático de sesgo en el código: ninguna
     función etiqueta ni bloquea una respuesta por considerarla sesgada. Estos
     controles reducen invenciones y extrapolaciones, pero no garantizan neutralidad.
   - **Qué puede hacer la persona:** contrastar la respuesta con el dato real de
     Moodle, **Rehacer** para generar otra versión en una rama nueva o **Editar**
     la pregunta para reformularla (`static/js/chat/flow.js:281-332`), y llevar al
     TL los temas sensibles o ambiguos, que se interceptan antes de llegar al modelo.

3. **Una recomendación de alto impacto.**
   - **Disparo:** una decisión sobre salud, sanciones, expulsión, despido, acoso
     o sobre otra persona; o una acción con efecto real (enviar un mensaje en
     Moodle, cambiar el perfil, borrar un chat).
   - **Actúa:** si es una decisión sensible, la intercepta **antes** de llamar a la
     IA y muestra la tarjeta «Este tema requiere atención personal» con el botón
     «Hablar con el TL (Team Leader)» (`static/js/chat/flow.js:149-150`,
     `static/js/chat/render.js:451-462`). Si implica ejecutar algo, solo permite dos
     escrituras —actualizar el perfil propio y enviar mensajes a un compañero ya
     descubierto—, valida los parámetros y muestra un diálogo de confirmación con
     la función, el motivo y los datos; si se cancela, no se envía ni se modifica
     nada y el modelo no debe insistir (`static/js/moodle/tools.js:435-447`,
     `static/js/ai/prompt.js:127`). Borrar o vaciar chats sigue el mismo diálogo
     (`static/js/moodle/tools.js:348-364`).
   - **No hace:** no ejecuta cambios en silencio, no usa funciones de escritura fuera
     de esa lista (`static/js/moodle/tools.js:387-390,439-440`) y no sustituye el
     criterio humano en decisiones sobre personas.
   - **Límite:** la confirmación depende de que la persona revise el diálogo; el
     asistente no verifica por sí solo que el contenido recomendado sea correcto.

## Resumen

| Situación | Primera acción | ¿Llega al modelo? | Decisión final |
|---|---|---|---|
| Dato privado | Redactar y avisar | Solo el texto ya redactado | La persona decide si reformula |
| Respuesta sesgada | Exigir fuente verificada o `MOODLE_NOT_FOUND` | Sí, con reglas de verificación | Rehacer/editar o contrastar con Moodle |
| Recomendación de alto impacto | Derivar al TL o pedir confirmación | No, si es sensible; solo para preparar la acción, si implica un cambio | Una persona (TL o confirmación explícita) |
