/* Presentaciones específicas para calificaciones y entregas de Moodle. */
import { escapeHTML } from '../../core/dom.js';
import { register, renderChildren } from './registry.js';
import { actionText, asArray, safeIconHTML, valText } from './primitives.js';

const argsOf = (node) => (Array.isArray(node?.args) ? node.args : []);
const normalizedText = (value) =>
  valText(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
const numeric = (value) => {
  if (value === null || value === undefined || String(value).trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};
const formatNumber = (value) =>
  new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(value);
const gradeStatus = (value) => {
  const status = valText(value).trim();
  const normalized = status.toLocaleLowerCase('es');
  const kind = /aprob|pass|satisfactor/.test(normalized)
    ? 'success'
    : /suspens|reprob|fail|insuficient/.test(normalized)
      ? 'danger'
      : 'neutral';
  return { label: status, kind };
};
const eventStatus = (value) => {
  const status = valText(value).trim();
  const normalized = status.toLocaleLowerCase('es');
  const kind = /pendient|próxim|proxim|vence|entrega/.test(normalized)
    ? 'pending'
    : /complet|entregad|finaliz/.test(normalized)
      ? 'success'
      : 'neutral';
  return { label: status, kind };
};
const taskStatus = (value) => {
  const status = valText(value).trim();
  const normalized = status.toLocaleLowerCase('es');
  const kind = /pendient|unverified|sin verificar/.test(normalized)
    ? 'pending'
    : /entregad|submitted|complet/.test(normalized)
      ? 'success'
      : /cerrad|vencid|reprob|no disponible|unavailable/.test(normalized)
        ? 'danger'
        : 'neutral';
  return { label: status, kind };
};

register('GradeItem', (a) => {
  const course = valText(a[0]);
  const title = valText(a[1]);
  const score = numeric(a[2]);
  const maximum = numeric(a[3]);
  const status = gradeStatus(a[4]);
  const progress = score !== null && maximum !== null && maximum > 0
    ? Math.max(0, Math.min(100, (score / maximum) * 100))
    : null;
  const action = actionText(a[5]);
  const scoreLabel = score !== null && maximum !== null
    ? `${formatNumber(score)} / ${formatNumber(maximum)}`
    : valText(a[2]);

  return `<article class="ui-grade-item">
    <div class="ui-grade-main">
      <span class="ui-grade-course">${escapeHTML(course)}</span>
      <b class="ui-grade-title">${escapeHTML(title)}</b>
    </div>
    <div class="ui-grade-result">
      <strong>${escapeHTML(scoreLabel)}</strong>
      ${status.label ? `<span class="ui-grade-status ui-grade-status-${status.kind}">${escapeHTML(status.label)}</span>` : ''}
    </div>
    ${progress === null ? '' : `<div class="ui-grade-meter" role="progressbar" aria-label="${escapeHTML(`Nota de ${title}`)}" aria-valuemin="0" aria-valuemax="${maximum}" aria-valuenow="${Math.max(0, Math.min(maximum, score))}"><span style="width:${progress}%"></span></div>`}
    ${action ? `<button type="button" class="ui-grade-action" data-toassistant="${escapeHTML(action)}">${safeIconHTML('help')} Ver detalle</button>` : ''}
  </article>`;
});

register('GradeSummary', (a) => {
  const title = valText(a[0]) || 'Mis calificaciones';
  const subtitle = valText(a[1]);
  const items = asArray(a[2]).filter((item) => item?.type === 'GradeItem');
  const passing = items.filter((item) => gradeStatus(argsOf(item)[4]).kind === 'success').length;
  const attention = items.filter((item) => gradeStatus(argsOf(item)[4]).kind === 'danger').length;

  return `<section class="ui-grade-summary" aria-label="${escapeHTML(title)}">
    <header class="ui-grade-heading">
      <span class="ui-grade-heading-icon">${safeIconHTML('analytics', 'lg')}</span>
      <div><h3>${escapeHTML(title)}</h3>${subtitle ? `<p>${escapeHTML(subtitle)}</p>` : ''}</div>
    </header>
    ${items.length ? `<div class="ui-grade-totals"><span>${items.length} ${items.length === 1 ? 'calificación' : 'calificaciones'}</span>${passing ? `<span class="ui-grade-total-good">${passing} aprobadas</span>` : ''}${attention ? `<span class="ui-grade-total-attention">${attention} para revisar</span>` : ''}</div>` : ''}
    <div class="ui-grade-list">${renderChildren(items)}</div>
  </section>`;
});

register('EventItem', (a) => {
  const title = valText(a[0]);
  const course = valText(a[1]);
  const due = valText(a[2]);
  const status = eventStatus(a[3]);
  const action = actionText(a[4]);

  return `<article class="ui-event-item">
    <span class="ui-event-icon">${safeIconHTML(a[5] || 'assignment', 'lg')}</span>
    <div class="ui-event-main">
      <b>${escapeHTML(title)}</b>
      ${course ? `<span class="ui-event-course">${escapeHTML(course)}</span>` : ''}
      ${due ? `<span class="ui-event-due">${safeIconHTML('calendar_today')}${escapeHTML(due)}</span>` : ''}
    </div>
    ${status.label ? `<span class="ui-event-status ui-event-status-${status.kind}">${escapeHTML(status.label)}</span>` : ''}
    ${action ? `<button type="button" class="ui-event-action" data-toassistant="${escapeHTML(action)}" aria-label="${escapeHTML(`Ver detalles de ${title}`)}">${safeIconHTML('chevron_right')}</button>` : ''}
  </article>`;
});

register('EventList', (a) => {
  const title = valText(a[0]) || 'Próximos eventos y entregas';
  const subtitle = valText(a[1]);
  const items = asArray(a[2]).filter((item) => item?.type === 'EventItem');

  return `<section class="ui-event-list" aria-label="${escapeHTML(title)}">
    <header class="ui-event-heading">
      <span class="ui-event-heading-icon">${safeIconHTML('event', 'lg')}</span>
      <div><h3>${escapeHTML(title)}</h3>${subtitle ? `<p>${escapeHTML(subtitle)}</p>` : ''}</div>
    </header>
    ${items.length
      ? `<ol>${items.map((item, index) => `<li><span class="ui-event-index">${index + 1}</span>${renderChildren([item])}</li>`).join('')}</ol>`
      : '<p class="ui-event-empty">No hay eventos ni entregas verificadas para mostrar.</p>'}
  </section>`;
});

register('TaskItem', (a) => {
  const title = valText(a[0]);
  const course = valText(a[1]);
  const due = valText(a[2]);
  const status = taskStatus(a[3]);
  const instructions = valText(a[4]);
  const modality = valText(a[5]);
  const url = normalizeTaskURL(a[6]);
  const action = actionText(a[7]);
  const detailAction =
    action
      ? normalizedText(action).includes(normalizedText(title))
        ? action
        : `${action}: ${title}`
      : url
        ? `Ver detalles de ${title}`
        : '';

  return `<article class="ui-task-item">
    <div class="ui-task-top">
      <span class="ui-task-icon">${safeIconHTML('assignment', 'lg')}</span>
      <div class="ui-task-heading">
        <b>${escapeHTML(title)}</b>
        ${course ? `<span>${escapeHTML(course)}</span>` : ''}
      </div>
      ${status.label ? `<span class="ui-event-status ui-task-status-${status.kind}">${escapeHTML(status.label)}</span>` : ''}
    </div>
    ${due || modality ? `<div class="ui-task-meta">${due ? `<span>${safeIconHTML('calendar_today')}${escapeHTML(due)}</span>` : ''}${modality ? `<span>${safeIconHTML('description')}${escapeHTML(modality)}</span>` : ''}</div>` : ''}
    ${instructions ? `<p class="ui-task-instructions">${escapeHTML(instructions)}</p>` : ''}
    <div class="ui-task-actions">
      ${url ? `<a class="ui-btn ui-btn-primary ui-task-open" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${safeIconHTML('open_in_new')}Abrir trabajo en Moodle</a>` : ''}
      ${detailAction ? `<button type="button" class="ui-btn ui-btn-secondary" data-toassistant="${escapeHTML(detailAction)}">${safeIconHTML(url ? 'psychology' : 'open_in_new')}${url ? 'Ver más detalles' : 'Consultar acceso en Moodle'}</button>` : ''}
    </div>
  </article>`;
});

register('TaskList', (a) => {
  const title = valText(a[0]) || 'Trabajos y tareas';
  const subtitle = valText(a[1]);
  const tasks = asArray(a[2]).filter((item) => item?.type === 'TaskItem');
  return `<section class="ui-task-list" aria-label="${escapeHTML(title)}">
    <header class="ui-event-heading">
      <span class="ui-event-heading-icon">${safeIconHTML('assignment', 'lg')}</span>
      <div><h3>${escapeHTML(title)}</h3>${subtitle ? `<p>${escapeHTML(subtitle)}</p>` : ''}</div>
    </header>
    ${tasks.length
      ? `<div class="ui-task-items">${renderChildren(tasks)}</div>`
      : '<p class="ui-event-empty">No hay trabajos consultados para mostrar.</p>'}
  </section>`;
});

register('StatCard', (a) => {
  const value = valText(a[0]);
  const label = valText(a[1]);
  const detail = valText(a[2]);
  return `<article class="ui-stat-card">
    <span class="ui-stat-icon">${safeIconHTML(a[3] || 'analytics', 'lg')}</span>
    <strong>${escapeHTML(value)}</strong>
    <b>${escapeHTML(label)}</b>
    ${detail ? `<span>${escapeHTML(detail)}</span>` : ''}
  </article>`;
});

register('StatGrid', (a) => {
  const cards = asArray(a[0]).filter((item) => item?.type === 'StatCard');
  return `<div class="ui-stat-grid">${renderChildren(cards)}</div>`;
});

function normalizeTaskURL(value) {
  const raw = valText(value).trim();
  if (!/^https?:\/\//i.test(raw)) return '';
  try {
    const url = new URL(raw);
    return /^https?:$/.test(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}
