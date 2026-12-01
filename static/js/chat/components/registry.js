/* Registro propio de componentes: el modelo devuelve un programa y aquí se
   resuelve cada tipo a su función de dibujo (HTML con las clases de la app). */
import { escapeHTML } from '../../core/dom.js';
import { actionText, asArray, normalizeHref, richText, safeIconHTML, valText } from './primitives.js';

const registry = new Map();
export function register(type, draw) {
  if (typeof type !== "string" || !type || typeof draw !== "function")
    throw new TypeError("El registro de componentes necesita un nombre y un renderizador.");
  registry.set(type, draw);
}

let renderDepth = 0;
const MAX_RENDER_DEPTH = 40;
const renderArgs = (args) => asArray(args).map(renderNode).filter(Boolean).join(" ");

export function renderNode(node) {
  if (node == null || node === false) return "";
  if (renderDepth >= MAX_RENDER_DEPTH) {
    console.warn("Se omitió un componente por exceder la profundidad máxima.");
    return "";
  }
  renderDepth++;
  try {
    if (Array.isArray(node)) return node.map(renderNode).join("");
    if (typeof node !== "object") return richText(node);
    if (typeof node.type !== "string" || !node.type) return richText(node.text ?? node.value ?? "");
    const args = Array.isArray(node.args) ? node.args : asArray(node.args);
    const draw = registry.get(node.type);
    if (draw) {
      try {
        return draw(args, node) || "";
      } catch (error) {
        console.warn(`No se pudo dibujar el componente "${node.type}".`, error);
      }
    }
    return renderArgs(args);
  } finally {
    renderDepth--;
  }
}

export const renderChildren = (args) => asArray(args).map(renderNode).join("");

export function renderButtons(node, inForm = false) {
  const args = Array.isArray(node?.args) ? node.args : [];
  const list = node?.type === "Buttons" ? asArray(args[0]) : asArray(node);
  const vertical = args[1] === "column";
  const full = inForm && list.length === 1;
  const body = list
    .map((b, i) => {
      if (!b || b.type !== "Button") return renderNode(b);
      const buttonArgs = Array.isArray(b.args) ? b.args : [];
      const label = valText(buttonArgs[0]);
      const action = actionText(buttonArgs[1]);
      const variant = ["primary", "secondary", "tertiary"].includes(buttonArgs[2])
        ? buttonArgs[2]
        : "secondary";
      const href = action ? null : normalizeHref(valText(buttonArgs[1]));
      if (href)
        return `<a class="ui-btn ui-btn-${variant}" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)}</a>`;
      const submit = inForm && i === 0 && action;
      return `<button type="${submit ? "submit" : "button"}" class="ui-btn ui-btn-${variant}"${action ? ` data-toassistant="${escapeHTML(action)}"` : ""}>${safeIconHTML(buttonArgs[3])}${escapeHTML(label)}</button>`;
    })
    .join("");
  return `<div class="ui-buttons${vertical ? " ui-buttons-column" : ""}${full ? " ui-buttons-full" : ""}">${body}</div>`;
}
