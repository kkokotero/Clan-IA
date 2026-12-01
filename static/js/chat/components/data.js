/* Componentes de datos: pasos, tablas, entidades, listas y etiquetas. */
import { escapeHTML, icon } from '../../core/dom.js';
import { register } from './registry.js';
import { actionText, asArray, richText, safeIconHTML, valText } from './primitives.js';

const argsOf = (node) => (Array.isArray(node?.args) ? node.args : []);

register("Steps", (a) =>
  `<ol class="ui-steps">${asArray(a[0])
    .map(
      (s, i) => {
        const step = argsOf(s);
        const values = step.length ? step : [s];
        return `<li><span class="ui-step-num">${i + 1}</span><div><b>${safeIconHTML(values[2])}${richText(values[0])}</b>${values[1] ? `<p>${richText(values[1])}</p>` : ""}</div></li>`;
      },
    )
    .join("")}</ol>`);
register("Table", (a) => {
  const cols = asArray(a[0])
    .map((col) => (col?.type === "Col" ? argsOf(col) : Array.isArray(col) ? col : null))
    .filter(Boolean);
  const rows = Math.max(0, ...cols.map((col) => asArray(col[1]).length));
  return `<div class="ui-table-wrap"><table class="ui-table"><thead><tr>${cols
    .map((col) => `<th>${richText(col[0])}</th>`)
    .join("")}</tr></thead><tbody>${Array.from(
    { length: rows },
    (_, r) =>
      `<tr>${cols.map((col) => `<td>${richText(asArray(col[1])[r])}</td>`).join("")}</tr>`,
  ).join("")}</tbody></table></div>`;
});
register("EntityList", (a) => {
  const rows = asArray(a[0]).filter((row) => row && typeof row === "object" && !Array.isArray(row));
  return `<div class="ui-entity">${rows
    .map(
      (row) =>
        `<div><span>${richText(row.left)}</span><b class="${row.rightVariant === "number" ? "ui-num" : ""}">${richText(row.right)}</b></div>`,
    )
    .join("")}</div>`;
});
register("Kanban", (a) =>
  `<div class="ui-kanban">${asArray(a[0])
    .map((column) => {
      const col = argsOf(column);
      return `<section class="ui-kan-col"><h4>${safeIconHTML(col[2])}${richText(col[0])}</h4>${asArray(col[1])
        .map((card) => {
          const item = argsOf(card);
          const values = item.length ? item : [card];
          return `<article class="ui-kan-card"><b>${richText(values[0])}</b>${values[1] ? `<p>${richText(values[1])}</p>` : ""}${values[2] ? `<span class="ui-kan-tag">${richText(values[2])}</span>` : ""}</article>`;
        })
        .join("")}</section>`;
    })
    .join("")}</div>`);
register("Timeline", (a) =>
  `<div class="ui-timeline">${asArray(a[0])
    .map((item) => {
      const values = argsOf(item);
      return `<div class="ui-tl-item"><span class="ui-tl-punto">${safeIconHTML(values[3] || "event")}</span><div class="ui-tl-body"><span class="ui-tl-fecha">${richText(values[0])}</span><b>${richText(values[1])}</b>${values[2] ? `<p>${richText(values[2])}</p>` : ""}</div></div>`;
    })
    .join("")}</div>`);
register("ListBlock", (a) =>
  `<div class="ui-list">${asArray(a[0])
    .map((it, i) => {
      const item = argsOf(it);
      const values = item.length ? item : Array.isArray(it) ? it : [it];
      const action = actionText(values[4]);
      const label = valText(values[3]);
      return `<div class="ui-list-item"><span class="ui-list-num">${a[1] === "image" ? icon("image", "sm") : safeIconHTML(values[2]) || i + 1}</span><div><b>${richText(values[0])}</b>${values[1] ? `<p>${richText(values[1])}</p>` : ""}</div>${
        action
          ? `<button type="button" class="ui-list-action" data-toassistant="${escapeHTML(action)}" aria-label="${escapeHTML(label || action)}">${icon("chevron_right", "sm")}</button>`
          : ""
      }</div>`;
    })
    .join("")}</div>`);
register("TagBlock", (a) =>
  `<div class="ui-tags">${asArray(a[0])
    .map((t) =>
      t?.type === "Tag"
        ? `<span class="ui-tag">${safeIconHTML(argsOf(t)[1])}${richText(argsOf(t)[0])}</span>`
        : `<span class="ui-tag">${richText(t)}</span>`,
    )
    .join("")}</div>`);
register("Tag", (a) => `<span class="ui-tag">${safeIconHTML(a[1])}${richText(a[0])}</span>`);
