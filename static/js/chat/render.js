import { cleanResponse } from '../ai/providers.js';
import { ask } from './flow.js';
import { initDropdowns } from './components/dropdown.js';
import { initPlayers } from './components/player.js';
import { initCharts } from './components/charts.js';
import { initCalendars } from './components/visual.js';
import { branchSiblings } from './model.js';
import { $, LOGO_MINI, chat, escapeHTML, form, icon, input, messagesEl } from '../core/dom.js';
import { S, busy, conversations, currentId, editingId, memorySettings, moodleAllFunctions, moodleCMIds, moodleContents, moodleContext, moodleCourses, moodleEvents, moodleFunctions, moodleMaterials, moodleMemory, moodlePeople, moodlePeopleIds, moodleProfileContext, moodleSessionPromise, moodleSessionReady, moodleTasks, moodleURLs, moodleUser, moodleUserId } from '../core/state.js';
import {
  actionText,
  anchorHTML,
  asArray,
  normalizeHref,
  renderButtons,
  renderNode,
  richText,
  uiId,
  valText,
} from './components/index.js';
export {
  actionText,
  anchorHTML,
  asArray,
  normalizeHref,
  renderButtons,
  renderNode,
  richText,
  uiId,
  valText,
};


/* Acciones de los formularios: el estado se devuelve a la IA como contexto oculto */
export function handleUIAction(action) {
  if (!action || action.type !== "continue_conversation") return;
  const state = action.formState;
  const hasJSON = Boolean(
    state && typeof state === "object" && Object.keys(state).length,
  );
  /* El mensaje visible es solo la intención de la persona; los datos viajan aparte */
  ask(action.humanFriendlyMessage || "Continuar", {
    data: hasJSON ? state : null,
  });
}

/* Texto legible si el modelo entrega un programa que no se puede dibujar */
export function programToText(program) {
  const strings = program.match(/"((?:\\.|[^"\\])*)"/g) || [];
  if (strings.length)
    return strings.map((s) => s.slice(1, -1).replace(/\\"/g, '"')).join(" · ");
  return program
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[A-Za-z_$][\w$]*\s*=\s*/, "").trim())
    .filter(Boolean)
    .join(" ")
    .slice(0, 600);
}

/* --- Intérprete mínimo del lenguaje de componentes --- */
export function splitArgs(src) {
  const out = [];
  const stack = [];
  let quote = "",
    esc = false,
    start = 0;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if ("[({".includes(c)) stack.push(c);
    else if (")]}".includes(c)) {
      const expected = c === ")" ? "(" : c === "]" ? "[" : "{";
      if (stack[stack.length - 1] === expected) stack.pop();
    } else if (c === "," && stack.length === 0) {
      out.push(src.slice(start, i).trim());
      start = i + 1;
    }
  }
  const last = src.slice(start).trim();
  if (last) out.push(last);
  return out;
}
export function closeIndex(src, open, close) {
  let depth = 0,
    quote = "",
    esc = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (c === open) depth++;
    else if (c === close && --depth === 0) return i;
  }
  return -1;
}
export function parseValue(src) {
  const s = String(src).trim().replace(/[;,]\s*$/, "");
  if (!s) return null;
  if (s[0] === '"') {
    try {
      return JSON.parse(s);
    } catch (e) {
      return s.slice(1, s.endsWith('"') ? -1 : undefined);
    }
  }
  if (s[0] === "'") {
    const body = s.slice(1, s.endsWith("'") ? -1 : undefined);
    return body
      .replace(/\\(['\\])/g, "$1")
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r")
      .replace(/\\t/g, "\t");
  }
  if (s[0] === "[") {
    const end = closeIndex(s, "[", "]");
    return splitArgs(s.slice(1, end < 0 ? s.length : end)).map(parseValue);
  }
  if (s[0] === "{") {
    const end = closeIndex(s, "{", "}");
    const obj = Object.create(null);
    splitArgs(s.slice(1, end < 0 ? s.length : end)).forEach((pair) => {
      const m = pair.match(
        /^(?:"([^"]+)"|([A-Za-z_$][\w$]*))\s*:\s*([\s\S]+)$/,
      );
      if (m) obj[m[1] || m[2]] = parseValue(m[3]);
    });
    return obj;
  }
  if (s[0] === "@") {
    const body = s.slice(1);
    const complete = body.match(/^([A-Za-z_$][\w$]*)\s*\(([\s\S]*)\)$/);
    const incomplete = body.match(/^([A-Za-z_$][\w$]*)\s*\(([\s\S]*)$/);
    const match = complete || incomplete;
    return match
      ? { __step: match[1], args: splitArgs(match[2]).map(parseValue) }
      : { __step: s.slice(1), args: [] };
  }
  const completeCall = s.match(/^([A-Za-z_$][\w$]*)\s*\(([\s\S]*)\)$/);
  const incompleteCall = s.match(/^([A-Za-z_$][\w$]*)\s*\(([\s\S]*)$/);
  const call = completeCall || incompleteCall;
  if (call)
    return { __call: call[1], args: splitArgs(call[2]).map(parseValue) };
  if (s === "true") return true;
  if (s === "false") return false;
  if (s === "null") return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return { __ref: s };
}

function updateNesting(line, state) {
  for (const c of line) {
    if (state.quote) {
      if (state.escaped) state.escaped = false;
      else if (c === "\\") state.escaped = true;
      else if (c === state.quote) state.quote = "";
      continue;
    }
    if (c === '"' || c === "'") state.quote = c;
    else if ("[({".includes(c)) state.stack.push(c);
    else if (")]}".includes(c)) {
      const expected = c === ")" ? "(" : c === "]" ? "[" : "{";
      if (state.stack[state.stack.length - 1] === expected) state.stack.pop();
    }
  }
}

const COMPONENTS = new Set([
  "Accordion", "AccordionItem", "Button", "Buttons", "Calendar", "CalendarEvent",
  "Callout", "Card", "CardHeader", "Chart", "ChartData", "Check", "CheckBoxGroup",
  "Chips", "CodeBlock", "Col", "ConfirmTask", "DayCalendar", "EntityList",
  "FollowUpBlock", "FollowUpItem", "Form", "FormControl", "Grid", "Image",
  "InlineHeader", "Input", "Kanban", "KanbanCard", "KanbanColumn", "Link",
  "LinkButton", "ListBlock", "ListItem", "MarkDownRenderer", "Option",
  "OptionCards", "RadioGroup", "SectionBlock", "Select", "Separator", "Steps",
  "StepsItem", "SwitchGroup", "Tab", "Table", "Tag", "TagBlock", "TextArea",
  "TextCallout", "TextContent", "TextLink", "Timeline", "TimelineItem", "Tabs",
  "Video", "WeekCalendar",
]);

export function splitProgram(src) {
  const lines = String(src ?? "").split(/\r?\n/);
  const statements = [];
  const intro = [];
  let current = null;
  let orphanIndex = 0;
  let state = { stack: [], quote: false, escaped: false };
  const finish = () => {
    if (current) statements.push(current);
    current = null;
    state = { stack: [], quote: false, escaped: false };
  };
  const begin = (line, name, source, orphan = false) => {
    current = { name, source, lines: [line], orphan };
    updateNesting(source, state);
    if (!state.stack.length && !state.quote) finish();
  };

  for (const line of lines) {
    const assignment = line.match(/^\s*([A-Za-z_$][\w$]*)\s*=\s*([\s\S]*)$/);
    const expression = !assignment &&
      line.match(/^\s*([A-Za-z_$][\w$]*)\s*\(/);
    if (!current) {
      if (assignment) begin(line, assignment[1], assignment[2]);
      else if (expression && COMPONENTS.has(expression[1]))
        begin(line, `__orphan_${++orphanIndex}`, line.trim(), true);
      else if (!/^\s*FINISH\s*\(\s*\)\s*;?\s*$/i.test(line)) intro.push(line);
      continue;
    }
    if (assignment) finish();
    if (!current) {
      begin(line, assignment[1], assignment[2]);
      continue;
    }
    current.lines.push(line);
    current.source += `\n${line}`;
    updateNesting(line, state);
    if (!state.stack.length && !state.quote) finish();
  }
  finish();
  return {
    statements,
    intro: intro
      .join("\n")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(
        (line) =>
          line &&
          !/^```(?:[\w+-]*)?$/.test(line) &&
          !/^[\])},]+;?$/.test(line),
      ),
  };
}

export function isComponentProgram(parsed) {
  return parsed.statements.some(({ source }) =>
    /^\s*(?:[A-Za-z_$][\w$]*\s*\(|[\[{])/.test(source),
  );
}

function recoverOrphanComponents(root, parsed, env) {
  const orphanNodes = parsed.statements
    .filter((statement) => statement.orphan)
    .map((statement) => resolveValue(env[statement.name], env))
    .filter((node) => node && typeof node.type === "string");
  if (!orphanNodes.length) return root;

  const wrappers = [
    ["StepsItem", "Steps"],
    ["FollowUpItem", "FollowUpBlock"],
    ["ListItem", "ListBlock"],
    ["Tag", "TagBlock"],
    ["Tab", "Tabs"],
    ["AccordionItem", "SectionBlock"],
    ["Col", "Table"],
  ];
  const recovered = [];
  wrappers.forEach(([itemType, parentType]) => {
    const items = orphanNodes.filter((node) => node.type === itemType);
    if (items.length) recovered.push({ type: parentType, args: [items] });
  });
  orphanNodes
    .filter((node) => !wrappers.some(([itemType]) => node.type === itemType))
    .forEach((node) => recovered.push(node));
  if (!recovered.length) return root;

  if (root?.type === "Card") {
    const args = Array.isArray(root.args) ? root.args : [];
    const children = Array.isArray(args[0]) ? args[0] : args;
    return { ...root, args: [[...children, ...recovered], ...args.slice(1)] };
  }
  return { type: "Card", args: [[root, ...recovered].filter(Boolean)] };
}

function resolveProgramRoot(parsed, env) {
  let root = resolveValue(env.root, env);
  if (!root) {
    const firstNamedComponent = parsed.statements.find(
      (statement) => !statement.orphan && statement.name !== "root",
    );
    if (firstNamedComponent)
      root = resolveValue(env[firstNamedComponent.name], env);
  }
  return recoverOrphanComponents(root, parsed, env);
}

export function parseProgram(src) {
  const env = Object.create(null);
  splitProgram(src).statements.forEach(({ name, source }) => {
    env[name] = parseValue(source);
  });
  return env;
}
export function resolveValue(v, env, seen = new Set()) {
  if (Array.isArray(v)) return v.map((x) => resolveValue(x, env, seen));
  if (v && typeof v === "object") {
    if (v.__ref) {
      if (seen.has(v.__ref)) return null;
      return resolveValue(env[v.__ref], env, new Set([...seen, v.__ref]));
    }
    if (v.__call)
      return {
        type: v.__call,
        args: asArray(v.args).map((x) => resolveValue(x, env, seen)),
      };
    if (v.__step)
      return {
        step: v.__step,
        args: asArray(v.args).map((x) => resolveValue(x, env, seen)),
      };
    const out = Object.create(null);
    Object.entries(v).forEach(([k, x]) => {
      out[k] = resolveValue(x, env, seen);
    });
    return out;
  }
  return v;
}

function initializeComponents(mount) {
  [
    ["dropdowns", initDropdowns],
    ["vídeos", initPlayers],
    ["gráficos", initCharts],
    ["calendarios", initCalendars],
  ].forEach(([name, initialize]) => {
    try {
      initialize(mount);
    } catch (error) {
      console.warn(`No se pudieron inicializar los componentes de ${name}.`, error);
    }
  });
}

export function renderProgramInto(mount, program) {
  if (!mount || typeof program !== "string") return false;
  try {
    const parsed = splitProgram(program);
    const env = parseProgram(program);
    const root = resolveProgramRoot(parsed, env);
    if (!root) throw new Error("sin root");
    /* El modelo a veces devuelve un componente suelto como raíz (por ejemplo
       solo un Link): lo envolvemos en una Card en vez de perder la respuesta. */
    const card = root.type === "Card" ? root : { type: "Card", args: [root] };
    mount.innerHTML = renderNode(card);
    initializeComponents(mount);
    return true;
  } catch (err) {
    console.warn("No se pudo interpretar el programa de componentes.", err);
    mount.innerHTML = `<p class="ui-fallback">${escapeHTML(programToText(program) || "No se pudo mostrar la interfaz.")}</p>`;
    return false;
  }
}

/* Durante el streaming el programa está a medio escribir. Cerramos comillas y
   paréntesis abiertos solo para previsualizarlo: nunca se guarda ni se usa como
   respuesta definitiva. Así se dibujan componentes reales desde el primer
   fragmento, sin mostrar el código fuente del lenguaje. */
export function repairProgram(src) {
  let quote = "",
    esc = false;
  const stack = [];
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if ("[({".includes(c)) stack.push(c);
    else if (")]}".includes(c)) {
      const top = stack[stack.length - 1];
      const expected = top === "(" ? ")" : top === "[" ? "]" : "}";
      if (top && c === expected) stack.pop();
    }
  }
  let out = src;
  if (quote) out += quote;
  while (stack.length) {
    const c = stack.pop();
    out += c === "(" ? ")" : c === "[" ? "]" : "}";
  }
  return out;
}
export function renderPartialProgram(mount, program) {
  if (!mount || typeof program !== "string") return false;
  try {
    const repaired = repairProgram(program);
    const parsed = splitProgram(repaired);
    const env = parseProgram(repaired);
    let root = resolveProgramRoot(parsed, env);
    if (Array.isArray(root) && root.length)
      root = { type: "Card", args: root };
    if (!root || !root.type) return false;
    const card = root.type === "Card" ? root : { type: "Card", args: [root] };
    const html = renderNode(card);
    if (!html) return false;
    mount.innerHTML = html;
    initializeComponents(mount);
    return true;
  } catch (err) {
    return false;
  }
}

/* ---------- Plantillas ---------- */
/* Texto que el modelo escribió mientras consultaba: se muestra igual que una
   respuesta normal, encima de los componentes generados. */
export function introHTML(lineas) {
  if (!Array.isArray(lineas) || !lineas.length) return "";
  return `<div class="ui-intro">${lineas
    .map((l) => `<p>${richText(l)}</p>`)
    .join("")}</div>`;
}

export function cardHTML(msg) {
  const preamble = msg.preamble
    ? `<div class="preamble">${msg.preamble}</div>`
    : "";
  if (msg.pending) {
    return `${preamble}<div class="card card-pending"><div class="thinking"><span class="dots"><i></i><i></i><i></i></span><span class="thinking-label">Clan IA está escribiendo<span class="thinking-ring" aria-hidden="true"></span></span></div></div>`;
  }
  if (msg.type === "ui") {
    return `${preamble}<div class="card card-ui">${introHTML(msg.intro)}<div class="ui-render"></div></div>`;
  }
  if (msg.type === "answer") {
    return `${preamble}<div class="card">${msg.short ? `<p class="short">${msg.short}</p>` : ""}${msg.html || ""}</div>`;
  }
  if (msg.type === "safety") {
    return `${preamble}<div class="card is-safety">
      <div class="status-row">
        <span class="status-ico">${icon("shield", "lg")}</span>
        <div>
          <h3>Este tema requiere atención personal</h3>
          <p>Las preguntas sobre salud, calificaciones, situaciones personales delicadas o decisiones sobre otras personas no deben resolverse con un asistente de IA.</p>
          <p>Por favor, <b>consulta directamente con el TL (Team Leader) o una persona responsable</b>. Ellos podrán ayudarte con el cuidado y la confidencialidad que mereces.</p>
        </div>
      </div>
      <div class="actions"><button class="btn btn-filled" data-action="tl">${icon("groups")}Hablar con el TL (Team Leader)</button></div>
    </div>`;
  }
  const looksLikeAIFailure =
    msg.kind && ["quota", "key", "model", "connection", "empty"].includes(msg.kind);
  const errorLook = {
    quota: ["is-quota", "schedule"],
    key: ["is-key", "key"],
    model: ["is-model", "smart_toy"],
    connection: ["is-connection", "wifi_off"],
    empty: ["is-empty", "smart_toy"],
    error: ["is-error", "error"],
  }[msg.kind] || ["is-error", "error"];
  const questionAttr = escapeHTML(msg.question || "");
  const retryButton = `<button class="btn btn-filled" data-action="retry-ai" data-q="${questionAttr}">${icon("refresh")}Reintentar</button>`;
  const settingsButton = `<button class="btn btn-tonal" data-action="open-ai-settings">${icon("settings")}Configurar IA</button>`;
  const actions = looksLikeAIFailure
    ? msg.kind === "key" || msg.kind === "model"
      ? settingsButton + retryButton
      : retryButton + settingsButton
    : `<button class="btn btn-filled" data-action="rephrase" data-q="${questionAttr}">${icon("edit")}Reformular la pregunta</button>
       <button class="btn btn-tonal" data-action="tl">${icon("groups")}Hablar con el TL (Team Leader)</button>`;
  return `${preamble}<div class="card ${errorLook[0]}">
    <div class="status-row">
      <span class="status-ico">${icon(errorLook[1], "lg")}</span>
      <div>
        <h3>${escapeHTML(msg.title || "No encontré una respuesta")}</h3>
        <p>${escapeHTML(msg.message || "No tengo información suficiente para responder esa pregunta con seguridad. Puedes reformularla con otras palabras o hablar con una persona.")}</p>
      </div>
    </div>
    <div class="actions">${actions}</div>
  </div>`;
}

export function piiWarningHTML() {
  return `<div class="pii-warning">${icon("security", "lg")} <div><b>Protección de datos personales</b><p>Hemos detectado datos personales en tu mensaje. Por tu seguridad, fueron ocultados automáticamente. Clan IA nunca solicita ni almacena datos personales.</p></div></div>`;
}

export function msgActionsHTML(node) {
  if (node.role === "user") {
    return `<div class="msg-actions">
      <button class="msg-action" type="button" data-action="copy" data-msg-id="${node.id}" title="Copiar" aria-label="Copiar mensaje">${icon("content_copy")}</button>
      <button class="msg-action" type="button" data-action="edit" data-msg-id="${node.id}" title="Editar" aria-label="Editar mensaje">${icon("edit")}</button>
    </div>`;
  }
  return `<div class="msg-actions">
    <button class="msg-action" type="button" data-action="copy" data-msg-id="${node.id}" title="Copiar" aria-label="Copiar respuesta">${icon("content_copy")}</button>
    <button class="msg-action" type="button" data-action="redo" data-msg-id="${node.id}" title="Rehacer" aria-label="Rehacer respuesta">${icon("refresh")}</button>
  </div>`;
}

export function branchBarHTML(node) {
  const siblings = branchSiblings(node);
  if (siblings.length < 2) return "";
  const index = siblings.findIndex((n) => n.id === node.id);
  return `<div class="branch-bar" role="group" aria-label="Ramas del mensaje">
    <button class="branch-btn" type="button" data-action="branch-prev" data-msg-id="${node.id}" aria-label="Rama anterior">${icon("chevron_left", "sm")}</button>
    <span class="branch-count">Rama ${index + 1}/${siblings.length}</span>
    <button class="branch-btn" type="button" data-action="branch-next" data-msg-id="${node.id}" aria-label="Rama siguiente">${icon("chevron_right", "sm")}</button>
  </div>`;
}

export function editFormHTML(text) {
  return `<form class="edit-form" data-edit-form>
    <textarea rows="2" aria-label="Editar mensaje">${escapeHTML(text)}</textarea>
    <div class="edit-actions">
      <button class="edit-btn" type="button" data-action="cancel-edit">Cancelar</button>
      <button class="edit-btn is-primary" type="submit">Guardar</button>
    </div>
  </form>`;
}

export function appendMessage(msg, animate = true) {
  const wrap = document.createElement("div");
  wrap.dataset.id = msg.id || "";
  if (msg.role === "user") {
    wrap.className = "msg user";
    wrap.innerHTML =
      msg.id === editingId
        ? `<div class="msg-body">${editFormHTML(msg.text)}</div>`
        : `<div class="msg-body"><div class="user-bubble">${escapeHTML(msg.text)}</div>${msgActionsHTML(msg)}${branchBarHTML(msg)}</div>`;
  } else {
    wrap.className = "msg bot";
    wrap.innerHTML =
      LOGO_MINI +
      `<div class="msg-stack">${cardHTML(msg)}${msgActionsHTML(msg)}${branchBarHTML(msg)}</div>`;
  }
  if (!animate) wrap.style.animation = "none";
  messagesEl.appendChild(wrap);
  if (msg.type === "ui")
    renderProgramInto(wrap.querySelector(".ui-render"), msg.response);
  scrollDown();
  return wrap;
}

export function showThinking() {
  const wrap = document.createElement("div");
  wrap.className = "msg bot is-thinking";
  wrap.id = "thinking";
  wrap.innerHTML =
    LOGO_MINI +
    `<div class="thinking">
    <span class="dots"><i></i><i></i><i></i></span>
    <span class="thinking-label">Clan IA está preparando tu respuesta<span class="thinking-ring" aria-hidden="true"></span></span>
  </div>`;
  messagesEl.appendChild(wrap);
  scrollDown();
}
export const hideThinking = () => {
  const t = $("#thinking");
  if (t) t.remove();
};
export const scrollDown = (instant = false) =>
  requestAnimationFrame(() => {
    if (instant) {
      /* El desplazamiento suave puede dejar la vista arriba cuando la
         respuesta crece de golpe: al terminar queremos verla completa. */
      const previous = chat.style.scrollBehavior;
      chat.style.scrollBehavior = "auto";
      chat.scrollTop = chat.scrollHeight;
      chat.style.scrollBehavior = previous;
    } else {
      chat.scrollTop = chat.scrollHeight;
    }
  });
export const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const PARTIAL_PROGRAM = /(^|\n)\s*[A-Za-z_$][\w$]*\s*=\s*\S/;

/* `final` repinta la tarjeta con la respuesta definitiva. Mientras tanto solo
   se actualiza el label de espera con la herramienta en curso: ni texto
   parcial ni marcadores se dibujan en el chat. */
export function renderStream(partial, card, final = false) {
  const clean = cleanResponse(partial || "");

  if (final) {
    card.classList.remove("is-streaming");
    const parsed = splitProgram(clean);
    if (isComponentProgram(parsed)) {
      card.classList.add("card-ui");
      card.innerHTML = `${introHTML(parsed.intro)}<div class="ui-render"></div>`;
      renderProgramInto(card.querySelector(".ui-render"), clean);
      return;
    }
    card.classList.remove("card-ui");
    const lineas = clean
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    card.innerHTML = `<p class="short">${richText(lineas[0] || "")}</p><div class="api-answer">${lineas
      .slice(1)
      .map((l) => `<p>${richText(l)}</p>`)
      .join("")}</div>`;
    return;
  }

  const raw = String(partial || "");
  if (/^TOOL_STATUS::/.test(raw)) {
    const nombre = raw.replace(/^TOOL_STATUS::\s*/, "").trim();
    const label = card.querySelector(".thinking-label");
    if (label)
      label.innerHTML = `${escapeHTML(`Usando ${nombre}`)}<span class="thinking-ring" aria-hidden="true"></span>`;
    scrollDown();
  }
  /* STEP y TEXT se ignoran: solo se muestra la respuesta definitiva. */
}

/* ---------- Render ---------- */
