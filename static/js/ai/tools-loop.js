/* Bucle genérico de herramientas: detecta los markers presentes en la respuesta
   del modelo, carga solo esos módulos y los ejecuta. No importa ninguna
   herramienta por adelantado. */
import { DEVICE_QUESTION, askAI, cleanResponse, streamAI } from './providers.js';
import { normalize } from '../core/dom.js';
import { compactMoodleResult } from '../core/helpers.js';
import { S, getMoodle } from '../core/state.js';
import { TOOLS, detect, hasCalls, run, toolForMarker } from './tools/index.js';
import { maybe as autoDiscover } from './tools/auto-discover.js';
import { demand as verifyDemand } from './tools/verify-policy.js';

const MOODLE_MAX_STEPS = 12;
const MOODLE_MAX_LOG_ENTRIES = 8;
const MOODLE_MAX_CONTEXT = 24000;
const TOOL_CONCURRENCY = 4;

function stableKey(value) {
  if (Array.isArray(value)) return `[${value.map(stableKey).join(',')}]`;
  if (value && typeof value === 'object')
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableKey(value[key])}`)
      .join(',')}}`;
  return JSON.stringify(value);
}

export function buildMoodleToolLog(
  entries,
  step,
  maxContext = MOODLE_MAX_CONTEXT,
) {
  if (!entries.length || maxContext < 1) return "";
  const blocks = entries.map(
    (e, i) =>
      `--- Herramienta (${i + 1}) ---\n` +
      `Consulta: ${e.fn}${Object.keys(e.params || {}).length ? ` ${JSON.stringify(e.params)}` : ""}\n` +
      `Resultado: ${compactMoodleResult(e.data)}`,
  );
  while (blocks.length) {
    const log =
      "\n\n" +
      blocks.join("\n\n") +
      `\n\nPuedes seguir consultando (paso ${step}/${MOODLE_MAX_STEPS}) o devolver solo el programa final de componentes, sin texto intermedio. Si una consulta falló, corrige los parámetros.`;
    if (log.length <= maxContext) return log;
    blocks.shift();
  }
  return "";
}

async function ejecutarConHerramientas(question, settings, onChunk, useStream = true) {
  const emit = typeof onChunk === "function" ? onChunk : () => {};
  const ctx = {
    question,
    settings,
    emit,
    entries: [],
    rejectedNames: [],
    verifiedAny: false,
    autoDescubierto: false,
    verificacionPedida: false,
    moodleData: S.moodleCourses.length > 0 || S.moodleMaterials.length > 0,
  };
  S.lastMoodleError = "";
  const toolNotes = [];
  const ejecutadas = new Set();
  const colaHerramientas = [];
  const pendientes = new Set();
  let herramientasActivas = 0;
  let escrituraActiva = false;

  const despacharHerramientas = () => {
    while (colaHerramientas.length && !escrituraActiva) {
      const tarea = colaHerramientas[0];
      const esEscritura = tarea.tool.id.endsWith("-write");
      if (esEscritura && herramientasActivas > 0) break;
      if (!esEscritura && herramientasActivas >= TOOL_CONCURRENCY) break;
      colaHerramientas.shift();
      herramientasActivas++;
      escrituraActiva = esEscritura;
      Promise.resolve()
        .then(() => run(tarea.tool.id, tarea.order, ctx))
        .then((nota) => {
          if (nota) toolNotes[tarea.noteIndex] = nota;
        })
        .catch((error) => {
          toolNotes[tarea.noteIndex] =
            `La herramienta ${tarea.tool.id} falló: ${error.message || error}`;
        })
        .finally(() => {
          herramientasActivas--;
          escrituraActiva = false;
          tarea.resolve();
          despacharHerramientas();
        });
      if (esEscritura) break;
    }
  };

  const esperarHerramientas = () => Promise.all([...pendientes]);

  /* Primero: ejecutamos cada herramienta en cuanto su llamada queda completa,
     incluso mientras el modelo sigue escribiendo. Límite de concurrencia para
     no saturar Moodle ni el proveedor; el orden del contexto sigue el de llamada. */
  const ejecutarLlamadas = (llamadas) => {
    for (const [marker, orders] of Object.entries(llamadas)) {
      const tool = toolForMarker(marker);
      if (!tool) continue;
      for (const order of orders) {
        const clave = `${marker}::${stableKey(order)}`;
        if (ejecutadas.has(clave)) continue;
        ejecutadas.add(clave);
        const nombre = TOOLS.find((t) => t.marker === marker)?.nombre || marker;
        emit(`TOOL_STATUS:: ${nombre}`);
        let resolve;
        const pendiente = new Promise((done) => {
          resolve = done;
        });
        const noteIndex = toolNotes.length;
        toolNotes.push("");
        pendientes.add(pendiente);
        pendiente.then(() => pendientes.delete(pendiente));
        colaHerramientas.push({ tool, order, noteIndex, resolve });
        despacharHerramientas();
      }
    }
  };

  const alFragmento = (partial) => {
    if (!partial) return; // streamAI usa "" para descartar un modelo caído
    if (useStream) ejecutarLlamadas(detect(partial));
  };

  const hablar = async (contexto, paso) => {
    emit(`STEP:: ${paso}`);
    if (!useStream) return askAI(question, settings, contexto);
    return streamAI(question, settings, alFragmento, contexto);
  };

  let text = await hablar("", 1);
  await esperarHerramientas();

  for (let step = 1; step <= MOODLE_MAX_STEPS; step++) {
    const termino = /FINISH\s*\(\s*\)/i.test(text);
    const clean = cleanResponse(text);
    const llamadas = detect(clean);

    if (!hasCalls(clean)) {
      if (termino) break;
      const esPrograma = /(^|\n)\s*[A-Za-z_$][\w$]*\s*=\s*[A-Za-z_$]/.test(clean);
      const esMoodle = !DEVICE_QUESTION.test(question) && Boolean(getMoodle().token);
      const nota =
        !esPrograma && esMoodle
          ? await autoDiscover(question, ctx)
          : esPrograma && esMoodle && !ctx.verifiedAny
            ? verifyDemand(ctx)
            : null;
      if (nota) {
        toolNotes.push(nota);
        text = await hablar("\n\n" + nota, step + 1);
        await esperarHerramientas();
        continue;
      }
      break;
    }

    /* Sin streaming no hubo fragmentos: ejecutamos aquí las llamadas leídas. */
    ejecutarLlamadas(llamadas);
    await esperarHerramientas();

    if (ctx.entries.length > MOODLE_MAX_LOG_ENTRIES)
      ctx.entries.splice(0, ctx.entries.length - MOODLE_MAX_LOG_ENTRIES);
    const notasDisponibles = toolNotes.filter(Boolean);
    const notasCompletas = notasDisponibles.length
      ? "\n\n--- Herramientas ejecutadas (paso " +
        step +
        "/" +
        MOODLE_MAX_STEPS +
        ") ---\n" +
        notasDisponibles.slice(-6).join("\n\n")
      : "";
    const notas =
      notasCompletas.length > MOODLE_MAX_CONTEXT / 2
        ? `${notasCompletas.slice(-MOODLE_MAX_CONTEXT / 2)}\n[Resultados anteriores recortados por longitud.]`
        : notasCompletas;
    const registro = buildMoodleToolLog(
      ctx.entries,
      step,
      MOODLE_MAX_CONTEXT - notas.length,
    );
    text = await hablar(registro + notas, step + 1);
    await esperarHerramientas();
  }

  const final = cleanResponse(text);
  if (hasCalls(final)) return "MOODLE_NOT_FOUND";
  if (getMoodle().token) {
    const plano = normalize(final);
    if (
      ctx.rejectedNames.some((nombre) => plano.includes(normalize(nombre).trim()))
    )
      return "MOODLE_NOT_FOUND";
  }
  /* Solo se devuelve la respuesta final: nada del texto escrito durante las
     consultas se añade al resultado que ve la persona. */
  return text;
}

/* Sin límite de tiempo: el modelo y las herramientas pueden tardar lo que
   necesiten. La tarjeta se mantiene en espera hasta que haya respuesta real. */
export async function runAIWithTools(question, settings, onChunk, useStream = true) {
  return ejecutarConHerramientas(question, settings, onChunk, useStream);
}
