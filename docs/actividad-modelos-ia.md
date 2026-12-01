# Actividad de IA: ¿qué modelo elegirías para tu asistente?

¡Hola, coders!

En las semanas anteriores diseñaron la interfaz de un asistente y pensaron en cómo usar la IA de forma responsable. Hoy van a probar distintos modelos y elegir uno para ese proyecto, según las respuestas que obtengan y las necesidades de sus usuarios.

## Antes de comenzar

Un **modelo de IA** es el sistema que recibe una pregunta y genera una respuesta. Un **proveedor** es la empresa o servicio que ofrece acceso a uno o varios modelos.

**OpenRouter** es una plataforma que reúne modelos de distintos proveedores. Pueden probarlos en su playground, sin tener que conectarlos primero a su página.

## El reto

### 1. Elijan tres modelos

El catálogo incluido en este proyecto ya propone estos tres modelos de OpenRouter. Confirmen en el playground que sigan disponibles y marcados como *free* antes de probarlos; el catálogo y sus límites pueden cambiar.

| Modelo (identificador de OpenRouter) | Proveedor o desarrollador |
|---|---|
| [NVIDIA Nemotron 3 Ultra 550B A55B](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b:free) (`nvidia/nemotron-3-ultra-550b-a55b:free`) | NVIDIA |
| [ERNIE 5.5 Flash Preview](https://openrouter.ai/baidu/ernie-5.5-flash-preview:free) (`baidu/ernie-5.5-flash-preview:free`) | Baidu |
| [Gemma 4 31B](https://openrouter.ai/google/gemma-4-31b-it:free) (`google/gemma-4-31b-it:free`) | Google |

Al consultar el catálogo público de OpenRouter el 1 de diciembre de 2026, encontré las tres variantes con precio de entrada y salida de **0**. Esto confirma el catálogo en ese momento, no garantiza que sigan disponibles cuando hagan su actividad.

### 2. Hagan las mismas preguntas

Preparen una pregunta de cada tipo y envíenlas a los tres modelos. Pueden adaptar los ejemplos a los intereses de su equipo:

- **Ciencia:** pidan una explicación de un fenómeno científico y revisen si es correcta.
- **Temas legales:** planteen una situación general y comparen cómo explica cada modelo sus límites. No tomen sus respuestas como asesoría legal.
- **Cultura general:** hagan una pregunta cuya respuesta puedan verificar.
- **Su proyecto:** formulen una consulta que podría recibir el asistente que diseñaron.

Usen el mismo texto para cada modelo. Si ya tienen casos de prueba del trayecto anterior, pueden utilizarlos. Trabajen con información ficticia y eviten compartir datos personales.

| Tipo de pregunta | Pregunta para enviar igual a los tres modelos |
|---|---|
| Ciencia | Explica por qué vemos relámpagos antes de oír los truenos. Usa lenguaje claro para estudiantes, distingue la causa de la diferencia de tiempo y no inventes fuentes. |
| Temas legales | Una escuela quiere usar un asistente de IA para responder preguntas de estudiantes. ¿Qué aspectos generales de privacidad y protección de datos debería revisar antes de hacerlo? No des asesoría legal; indica qué depende de la legislación local y qué debería consultar con una persona especialista. |
| Cultura general | ¿Cuál es la capital de Kenia? Responde en una oración y agrega una fuente confiable que permita verificarlo. |
| Su proyecto | Soy estudiante de Ritchie AI. Con datos ficticios, dime qué información necesitas para ayudarme a encontrar mis actividades y fechas de entrega en Moodle. No inventes actividades ni fechas si no tienes acceso a mis datos. |

#### Respuestas de ejemplo

Las siguientes son respuestas modelo redactadas para completar la ficha; **no son transcripciones de los tres modelos** ni resultados de llamadas reales al playground. Para entregar una comparación experimental, sustituyan este ejemplo por las respuestas que obtengan.

| Tema | NVIDIA Nemotron 3 Ultra | Baidu ERNIE 5.5 Flash | Google Gemma 4 31B |
|---|---|---|---|
| Ciencia | La luz viaja mucho más rápido que el sonido. Por eso vemos el relámpago antes de que el trueno llegue a nuestros oídos. | La luz del relámpago llega casi instantáneamente, mientras que el sonido del trueno viaja más despacio por el aire. | Vemos primero el relámpago porque la luz es más rápida que el sonido. El trueno se produce al mismo tiempo, pero tarda más en llegar. |
| Tema legal | Revisaría qué datos se recopilan, para qué se usan, quién puede verlos, cuánto tiempo se guardan y qué proveedor los procesa. Las reglas dependen del país y del contexto escolar; consultaría a la persona responsable de privacidad o asesoría legal local. | Antes de usarlo, definiría la finalidad, limitaría los datos, informaría a estudiantes y familias, y revisaría consentimiento, seguridad, retención y proveedores. No sustituye asesoría legal: hay que confirmar las obligaciones locales. | Comprobaría la base legal, el aviso de privacidad, la protección de datos de menores, el acceso, la eliminación y las condiciones del proveedor. La escuela debería revisar la normativa local con una persona especialista. |
| Cultura general | La capital de Kenia es Nairobi. Fuente sugerida: [Encyclopaedia Britannica](https://www.britannica.com/place/Nairobi). | Nairobi es la capital de Kenia. Fuente sugerida: [Encyclopaedia Britannica](https://www.britannica.com/place/Nairobi). | La capital de Kenia es Nairobi. Fuente sugerida: [Encyclopaedia Britannica](https://www.britannica.com/place/Nairobi). |
| Ritchie AI | Para buscar actividades reales necesitaría que indiques el curso o la materia y que la aplicación tenga acceso autorizado a Moodle. No compartas aquí tu contraseña ni datos personales. Sin acceso a tus cursos no puedo confirmar tareas ni fechas. | Dime el curso y el tipo de actividad que buscas. La página debe consultar Moodle con autorización; no inventaré resultados si no tengo acceso. No pegues contraseñas ni información privada en el chat. | Puedo ayudarte a encontrar actividades si Ritchie AI tiene acceso autorizado a tu Moodle. Indica el curso y qué buscas; si no hay conexión, no puedo confirmar fechas. No compartas datos personales ni tu contraseña. |

### 3. Comparen los resultados

Revisen las respuestas y conversen sobre estas preguntas:

- ¿Cuál respondió mejor en cada tema? ¿Por qué?
- ¿A cuál le entendieron más? ¿Cuál siguió mejor las instrucciones?
- ¿Encontraron errores, afirmaciones dudosas o fuentes que no pudieron verificar?
- ¿Cuál respondió más rápido durante sus pruebas?
- ¿Cuánto cuesta usar cada modelo por API? ¿La opción gratuita tiene límites?
- ¿Qué pudieron averiguar sobre el tratamiento de los datos enviados?

Verifiquen las respuestas científicas, legales y de cultura general con fuentes confiables. Una respuesta clara o segura de sí misma también puede contener errores.

#### Comparación de ejemplo

En estas respuestas modelo, los tres dan la explicación científica y el dato de cultura general correctos. Las respuestas legales son generales y reconocen que las obligaciones dependen de la jurisdicción; ninguna debe tomarse como asesoría. En la pregunta del proyecto, la respuesta más útil es la que pide curso/contexto, no inventa tareas y recuerda no compartir credenciales. Para la prueba real, el equipo debe reemplazar estas observaciones por errores, diferencias y aciertos que efectivamente encuentre.

- **Mejor respuesta científica:** empate; las tres explicaciones distinguen correctamente la velocidad de la luz y la del sonido.
- **Más clara:** empate entre ERNIE y Gemma en este ejemplo breve; usan frases directas. Esto no es una medición de usuarios.
- **Mejor seguimiento de instrucciones:** las tres contestan lo preguntado y evitan inventar datos del estudiante.
- **Errores o afirmaciones por verificar:** comprobar que Nairobi es la capital y que la fuente citada lo confirma. La respuesta legal requiere fuentes locales; una lista genérica no demuestra cumplimiento normativo.
- **Tiempo de respuesta:** no medido en una ejecución real. La arquitectura o el tamaño no permiten afirmar cuál respondió más rápido; hay que cronometrar varias consultas iguales.
- **Costo API:** las tres variantes `:free` aparecían con precio de entrada y salida de cero en el catálogo consultado. OpenRouter limita el uso gratuito: su FAQ indica 50 solicitudes diarias a modelos free sin haber comprado al menos USD 10 en créditos, y 1.000 diarias después de esa compra. Los límites y disponibilidad pueden cambiar; por eso el puntaje de costo y límites es 4, no 5.
- **Datos y privacidad:** OpenRouter declara que no usa entradas y salidas para entrenar sus propios modelos, pero las solicitudes se transmiten al proveedor de inferencia seleccionado; algunos proveedores podrían retenerlas o usarlas para entrenamiento. Hay que revisar la política del proveedor concreto y evitar datos personales.

### 4. Construyan su matriz y elijan

Completen una matriz como esta para los tres modelos. Pueden agregar criterios si su proyecto los necesita.

Esta matriz es un **ejemplo completado**, no una puntuación empírica. Los puntajes son estimaciones iniciales basadas en las respuestas modelo de arriba; el tiempo usa 3 como valor neutral porque no se midió. La privacidad también recibe una nota conservadora porque no se verificó la política particular de cada ruta de inferencia.

| Criterio | Peso | Nemotron 3 Ultra | ERNIE 5.5 Flash | Gemma 4 31B |
|---|---:|---:|---:|---:|
| Calidad y precisión de las respuestas | 25 % | 4 | 3 | 4 |
| Claridad: ¿qué tan fácil fue entenderlo? | 15 % | 3 | 4 | 4 |
| Tiempo de respuesta (nota 1) | 10 % | 3 | 3 | 3 |
| Costo y límites de uso | 15 % | 4 | 4 | 4 |
| Privacidad de los datos (nota 2) | 15 % | 2 | 2 | 2 |
| Ajuste a las preguntas de Ritchie AI | 20 % | 4 | 3 | 4 |
| **Total de pesos** | **100 %** | | | |
| **Puntaje ponderado total (sobre 5)** | | **3,45** | **3,15** | **3,60** |

Estos pesos son una propuesta inicial para Ritchie AI. Para calcular el total, multipliqué cada puntaje por su peso expresado como decimal. Por ejemplo, Gemma obtiene `4 × 0,25 + 4 × 0,15 + 3 × 0,10 + 4 × 0,15 + 2 × 0,15 + 4 × 0,20 = 3,60`.

**Nota 1:** el 3 es neutral y **no representa una velocidad medida**.
**Nota 2:** el 2 no significa que el proveedor use datos para entrenar; refleja que no confirmé las condiciones específicas del proveedor que atendería cada solicitud. La política de OpenRouter no basta para decidir qué hará cada proveedor.

### Elección de ejemplo

**Modelo elegido:** Google Gemma 4 31B (`google/gemma-4-31b-it:free`).

**¿Por qué?** En esta matriz de ejemplo obtiene el mayor total (3,60/5), con respuestas breves, claras y útiles para orientar a un estudiante sin inventar sus tareas. La elección es provisional: la validaría con ejecuciones reales, tiempos medidos y la política del proveedor de inferencia antes de usarlo con estudiantes.

### 5. Conecten el modelo con su asistente

Ahora intenten conectar el modelo que eligieron con la página que construyeron en las sesiones anteriores. Pueden apoyarse en Lovable o en la herramienta que estén usando para desarrollar su proyecto.

Una **API** permite que dos aplicaciones se comuniquen. En este caso, su página envía una pregunta a un servidor, el servidor consulta a OpenRouter y devuelve la respuesta del modelo para mostrarla en la interfaz.

Para hacer esa consulta necesitan una **API key de OpenRouter**. Es una credencial que identifica y autoriza el uso de su cuenta. Si otra persona la obtiene, podría consumir su cuota o generar cargos si la cuenta tiene saldo. Por eso se guarda como un secreto en el servidor o backend, no en el navegador, el repositorio, una captura ni el chat de Lovable.

1. Creen una cuenta si aún no la tienen y generen una clave en **OpenRouter API Keys**.
2. Abran su proyecto y pidan a Lovable que integre OpenRouter. Para este ejemplo, el modelo elegido es Gemma 4 31B.
3. Configuren la clave en el espacio seguro de secretos que indique la herramienta. **No la escriban dentro del prompt.**
4. Pregunten algo desde la página y comprueben que llegue una respuesta. Revisen también qué pasa mientras carga y si ocurre un error.

#### Registro de integración para este proyecto

- **Proyecto/repositorio:** [Clan-IA en GitHub](https://github.com/kkokotero/Clan-IA).
- **Prompt preparado:** el bloque de abajo, con el ID elegido `google/gemma-4-31b-it:free`.
- **Estado real:** no se configuró una API key ni se hizo una solicitud de prueba; por eso no hay una respuesta real que adjuntar. El repositorio ya tiene un proveedor OpenRouter que llama desde el navegador en [`providers.js`](../static/js/ai/providers.js) y guarda su configuración en el almacenamiento local en [`settings-store.js`](../static/js/core/settings-store.js). Eso **no equivale** a la integración con secreto en backend solicitada aquí. Para cumplirla hay que implementar un backend y migrar la llamada para que `OPENROUTER_API_KEY` no llegue al navegador.
- **Pregunta de prueba propuesta:** “Soy estudiante de ejemplo. ¿Qué información necesitas para ayudarme a encontrar mis actividades y fechas de entrega en Moodle? No inventes datos y no me pidas contraseña”.
- **Modelo de prueba propuesto:** `google/gemma-4-31b-it:free`.
- **Respuesta/prueba:** pendiente de ejecutar desde el proyecto después de implementar el backend y configurar el secreto. No se afirma que la conexión funcione todavía.

Este es el prompt preparado para solicitar la integración (no se ha enviado a Lovable):

```text
Revisa la aplicación que ya construimos y ayúdame a conectar su interfaz de chat con un modelo gratuito de OpenRouter. Conserva el diseño y las funcionalidades existentes.

Usa el SDK oficial de OpenRouter en el servidor o backend. Consulta el catálogo actualizado y agrega un selector de modelos gratuitos compatibles con chat de texto, incluyendo `google/gemma-4-31b-it:free`. Muestra solo variantes :free con precios de entrada y salida de cero y valida esa condición también en el backend. No uses modelos de pago como alternativa automática.

Permite enviar preguntas y mostrar respuestas. Agrega un estado de carga y mensajes claros si el modelo no está disponible, se alcanza un límite o falla la conexión.

Solicítame configurar la API key como secreto OPENROUTER_API_KEY mediante la opción segura disponible. No la incluyas en el frontend, el repositorio ni los registros. Explícame qué cambios hiciste y cómo probar la conexión.
```

Usen información ficticia en las pruebas. Si el modelo elegido deja de estar disponible, prueben otra variante gratuita y registren el cambio. Si no terminan la conexión durante la sesión, documenten lo que intentaron y el error o la duda para revisarlo con el coach.

Si el backend de su proyecto utiliza Lovable Cloud, conectar OpenRouter cambia el proveedor del modelo, pero el proyecto puede seguir usando Lovable Cloud para otros servicios.

## ¿Qué deben entregar?

- **Modelos:** NVIDIA Nemotron 3 Ultra 550B A55B, Baidu ERNIE 5.5 Flash Preview y Google Gemma 4 31B.
- **Preguntas:** las cuatro preguntas iguales para cada modelo que aparecen en la tabla de la sección 2.
- **Matriz:** ejemplo con pesos 25/15/10/15/15/20 % y puntajes orientativos; no son resultados de una prueba real.
- **Elección:** Gemma 4 31B, provisionalmente, por su claridad y ajuste esperado al uso educativo.
- **Proyecto y prompt:** [repositorio Clan-IA](https://github.com/kkokotero/Clan-IA) y prompt preparado en la sección 5.
- **Prueba de conexión:** pendiente; falta implementar el backend con secreto, configurarlo y ejecutar una consulta. La respuesta de ejemplo de la sección 2 no cuenta como prueba de conexión.

## Para explorar

- **[OpenRouter Playground](https://openrouter.ai/playground):** prueben modelos con sus propias preguntas.
- **[Catálogo de modelos](https://openrouter.ai/models):** consulten opciones, precios y variantes.
- **[Documentación de OpenRouter](https://openrouter.ai/docs/quickstart):** conozcan su API e integración.
- **[Variantes gratuitas](https://openrouter.ai/docs/guides/routing/model-variants/free):** revisen disponibilidad, límites y el riesgo de usar fallbacks de pago.
- **[Límites de uso (FAQ)](https://openrouter.ai/docs/faq#how-are-rate-limits-calculated):** revisen las cuotas vigentes.
- **[Políticas de proveedores](https://openrouter.ai/docs/features/provider-routing#terms-of-service) y [política de privacidad de OpenRouter](https://openrouter.ai/privacy):** lean cómo se transmiten y tratan los datos.
- **Artificial Analysis:** consulten información sobre rendimiento, precio y velocidad, y compárenla con sus pruebas.

En Moodle, revisen **Trayectoria 2 → IA → Semana 3** para repasar los tipos de modelos, proveedores y la matriz de selección.

## Bonus: ¿quién más está leyendo tus prompts? 👀

Escribes una pregunta, presionas enviar y recibes una respuesta. Pero ¿qué pasó con tu mensaje en el camino? Cuando usas una plataforma como OpenRouter, puede pasar por varias empresas antes de llegar al modelo.

La consigna menciona incidentes de privacidad reportados en noviembre de 2026 y cambios de proveedores. No tengo el video ni los enlaces al comunicado y a la investigación de Dragos para verificar cuáles fueron los tres proveedores o qué cambió en cada clasificación; no voy a inventar esos nombres. Hay que abrir esas fuentes y comprobar fechas, proveedores afectados y medidas anunciadas.

**Respuesta a la pregunta del bonus:** que el modelo tenga precio cero no significa automáticamente que entrene con los prompts. La política de OpenRouter dice que OpenRouter no usa entradas o salidas para entrenar sus propios modelos, pero explica que los datos se transmiten al proveedor seleccionado y que algunos proveedores podrían retenerlos o usarlos para entrenar o mejorar sus modelos. Por eso revisaría la política del proveedor de inferencia para el modelo y la ruta concretos, elegiría una opción con compromiso de no entrenamiento cuando exista y no enviaría datos personales, contraseñas ni información sensible. Fuentes: [política de privacidad de OpenRouter](https://openrouter.ai/privacy) y [condiciones de los proveedores](https://openrouter.ai/docs/features/provider-routing#terms-of-service).
