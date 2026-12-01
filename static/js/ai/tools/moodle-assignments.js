/* Trabajos reales de Moodle, contrastados con fecha de cierre y entrega. */
import { compactMoodleResult, moodleTaskURL } from '../../core/helpers.js';
import { S } from '../../core/state.js';
import { collectMoodleURLs, moodleDirectURL, moodleIdsParam, moodleRequest } from '../../moodle/client.js';
import { classifyAssignment } from '../../moodle/assignment-status.js';
import {
  ensureMoodleSession,
  ingestMoodleResult,
  refreshMoodleContext,
} from '../../moodle/session.js';

export const meta = { id: 'moodle-assignments' };

const STATUS_FUNCTION = 'mod_assign_get_submission_status';
const STATUS_CONCURRENCY = 4;
const MAX_ASSIGNMENTS = 100;

function clearCachedAssignments() {
  S.moodleTasks = [];
  S.moodleMaterials = S.moodleMaterials.filter((material) => material.kind !== 'trabajo');
  refreshMoodleContext();
}

async function mapWithLimit(items, limit, callback) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await callback(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

function fecha(timestamp) {
  if (!timestamp) return '';
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }).format(new Date(timestamp));
}

function instruccionesTrabajo(value) {
  return String(value || '')
    .replace(/<\s*br\s*\/?\s*>/gi, '\n')
    .replace(/<\s*li\b[^>]*>/gi, '• ')
    .replace(/<\s*\/\s*(p|div|h[1-6]|li|ul|ol|table|tr)\s*>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
    .slice(0, 12000);
}

function archivosTrabajo(assignment) {
  const files = [
    ...(Array.isArray(assignment.introattachments) ? assignment.introattachments : []),
    ...(Array.isArray(assignment.attachments) ? assignment.attachments : []),
  ];
  const unique = new Map();
  files.forEach((file) => {
    const url = moodleDirectURL(file?.fileurl || file?.url || '');
    const name = String(file?.filename || file?.name || '').trim();
    if (url && name) unique.set(url, {
      name,
      url,
      mimetype: String(file?.mimetype || file?.contenttype || ''),
    });
  });
  return [...unique.values()];
}

async function consultaEstado(assignment, now, statusAvailable) {
  const knownClosed = classifyAssignment(assignment, null, now);
  if (knownClosed.state === 'closed') return knownClosed;
  if (!statusAvailable || !assignment.id) return { ...knownClosed, state: 'unverified' };
  try {
    const response = await moodleRequest(STATUS_FUNCTION, {
      assignid: Number(assignment.id),
      userid: S.moodleUserId,
    });
    return classifyAssignment(assignment, response, now);
  } catch (error) {
    console.warn(`No se pudo verificar el estado del trabajo ${assignment.id}.`, error);
    return { ...knownClosed, state: 'unverified' };
  }
}

export async function run(order = {}, ctx = {}) {
  clearCachedAssignments();
  try {
    await ensureMoodleSession();
    const courses = await moodleRequest('core_enrol_get_users_courses', {
      userid: S.moodleUserId,
    });
    const ids = (Array.isArray(courses) ? courses : [])
      .map((course) => Number(course?.id))
      .filter((id) => id > 0)
      .slice(0, 20);
    if (!ids.length) return 'No se encontraron cursos matriculados.';

    const data = await moodleRequest(
      'mod_assign_get_assignments',
      moodleIdsParam(ids, 'courseids'),
    );
    collectMoodleURLs(data);

    const assignments = (Array.isArray(data?.courses) ? data.courses : [])
      .flatMap((course) =>
        (Array.isArray(course?.assignments) ? course.assignments : []).map((assignment) => ({
          ...assignment,
          courseid: Number(course.id) || Number(assignment.courseid) || 0,
          course: String(course.fullname || course.shortname || `Curso ${course.id}`),
        })),
      )
      .slice(0, MAX_ASSIGNMENTS);
    if (!assignments.length)
      return 'Moodle no devolvió trabajos para tus cursos matriculados.';

    const now = Date.now();
    const statusAvailable =
      !S.moodleAllFunctions.length || S.moodleAllFunctions.includes(STATUS_FUNCTION);
    const statuses = await mapWithLimit(assignments, STATUS_CONCURRENCY, (assignment) =>
      consultaEstado(assignment, now, statusAvailable),
    );
    const tasks = assignments.map((assignment, index) => {
      const status = statuses[index];
      return {
        id: Number(assignment.id) || 0,
        cmid: Number(assignment.cmid) || 0,
        courseid: Number(assignment.courseid) || 0,
        name: String(assignment.name || 'Trabajo sin nombre'),
        course: assignment.course,
        state: status.state,
        due: fecha(status.due),
        cutoff: fecha(status.cutoff),
        overdue: status.overdue,
        instructions: instruccionesTrabajo(assignment.intro || assignment.instructions || ''),
        types: Array.isArray(assignment.submissiontypes)
          ? assignment.submissiontypes.filter(Boolean).join(', ')
          : '',
        files: archivosTrabajo(assignment),
        url: moodleTaskURL(assignment),
      };
    });
    const pending = tasks.filter((task) => task.state === 'pending');
    const counts = {
      pendientes: pending.length,
      entregados: tasks.filter((task) => task.state === 'submitted').length,
      cerrados: tasks.filter((task) => task.state === 'closed').length,
      noDisponibles: tasks.filter((task) => task.state === 'unavailable').length,
      sinVerificar: tasks.filter((task) => task.state === 'unverified').length,
    };
    const pendingOnly = order.pending === true || /\b(pendiente|pendientes|por entregar)\b/i.test(ctx.question || '');
    const visibleTasks = pendingOnly ? pending : tasks;
    const visibleIds = new Set(visibleTasks.map((task) => task.id));
    const verifiedData = {
      courses: (Array.isArray(data?.courses) ? data.courses : []).map((course) => ({
        ...course,
        assignments: (Array.isArray(course?.assignments) ? course.assignments : []).filter(
          (assignment) => visibleIds.has(Number(assignment.id) || 0),
        ),
      })),
    };
    ingestMoodleResult('mod_assign_get_assignments', verifiedData);
    const result = {
      fechaConsulta: new Intl.DateTimeFormat('es-CO', {
        dateStyle: 'full',
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }).format(new Date(now)),
      criterio: 'Solo state=pending cuenta como pendiente. Los plazos de cierre vencidos y los trabajos entregados quedan excluidos.',
      conteo: counts,
      trabajos: visibleTasks,
    };
    if (pendingOnly && !pending.length)
      result.mensaje = counts.sinVerificar
        ? 'No hay trabajos que se puedan confirmar como pendientes. Moodle no permitió verificar algunos estados.'
        : 'No hay trabajos pendientes confirmados en Moodle.';
    S.moodleTasks = tasks;
    refreshMoodleContext();
    ctx.assignmentQuery = result;
    return `Estado verificado de los trabajos en Moodle:\n${compactMoodleResult(result)}`;
  } catch (error) {
    console.error('Falló la consulta de trabajos pendientes de Moodle.', error);
    return `No se pudieron verificar los trabajos en Moodle: ${error.message || error}`;
  }
}
