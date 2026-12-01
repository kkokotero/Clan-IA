/* Componentes interactivos: formularios, controles, botones y enlaces. */
import { escapeHTML } from '../../core/dom.js';
import { register, renderButtons, renderChildren, renderNode } from './registry.js';
import {
  anchorHTML,
  asArray,
  normalizeHref,
  richText,
  safeIconHTML,
  uiId,
  valText,
} from './primitives.js';

const argsOf = (node) => (Array.isArray(node?.args) ? node.args : []);
const requiredAttr = (rules) => (rules?.required === true ? " required" : "");

register("Form", (a) =>
  `<form class="ui-form form-expressive" data-ui-form="${escapeHTML(valText(a[0]))}">${renderChildren(a[2])}${renderButtons(a[1], true)}</form>`);
register("FormControl", (a) => {
  const id = uiId("ui-field");
  const control =
    a[1] && typeof a[1] === "object" && !Array.isArray(a[1])
      ? { ...a[1], __uiIcon: a[3] }
      : a[1];
  const input = renderNode(control)
    .replace("<input ", `<input id="${id}" `)
    .replace("<textarea ", `<textarea id="${id}" `)
    .replace("<select ", `<select id="${id}" `);
  return `<div class="ui-field"><label class="ui-label" for="${id}">${richText(a[0])}</label>${input}${a[2] ? `<span class="ui-hint">${richText(a[2])}</span>` : ""}</div>`;
});
register("Input", (a, node) => {
  const rules = a[3] && typeof a[3] === "object" ? a[3] : {};
  const tipoSolicitado = valText(a[2]);
  const tipo = ["text", "email", "number", "password"].includes(tipoSolicitado)
    ? tipoSolicitado
    : "text";
  const ico = safeIconHTML(node?.__uiIcon || a[4] || "edit");
  const toggle = tipo === "password"
    ? `<button class="ui-input-action" type="button" data-toggle-pwd aria-label="Mostrar contraseña" aria-pressed="false"><span class="ic sm">visibility</span></button>`
    : "";
  const valor = a[5] == null ? "" : valText(a[5]);
  return `<span class="ui-input-wrap">${ico}<input class="ui-input" type="${tipo}" name="${escapeHTML(valText(a[0]))}" placeholder="${escapeHTML(valText(a[1]))}" value="${escapeHTML(valor)}"${requiredAttr(rules)}>${toggle}</span>`;
});
register("TextArea", (a, node) => {
  const rules = a[3] && typeof a[3] === "object" ? a[3] : {};
  const ico = safeIconHTML(node?.__uiIcon || a[4] || "notes");
  const valor = a[5] == null ? "" : valText(a[5]);
  const rows = Number.isFinite(Number(a[2])) ? Math.floor(Math.min(20, Math.max(1, Number(a[2])))) : 3;
  return `<span class="ui-input-wrap ui-input-wrap-top">${ico}<textarea class="ui-input ui-textarea" name="${escapeHTML(valText(a[0]))}" placeholder="${escapeHTML(valText(a[1]))}" rows="${rows}"${requiredAttr(rules)}>${escapeHTML(valor)}</textarea></span>`;
});
register("Select", (a, node) => {
  const placeholder = valText(a[2]) || "Elige una opción";
  const opciones = asArray(a[1])
    .map((it) => {
      const option = argsOf(it);
      const v = valText(option[0]);
      return v ? `<option value="${escapeHTML(v)}"${v === valText(a[4]) ? " selected" : ""}>${escapeHTML(valText(option[1]))}</option>` : "";
    })
    .join("");
  return `<span class="ui-select-custom" data-search="false">
    <button type="button" class="ui-select-trigger" aria-haspopup="listbox" aria-expanded="false">
      ${safeIconHTML(node?.__uiIcon || a[3] || "list")}
      <span class="ui-select-value">${escapeHTML(placeholder)}</span>
      <span class="ic">expand_more</span>
    </button>
    <span class="ui-select-menu" role="listbox" hidden></span>
  </span>
  <select class="ui-select-native" name="${escapeHTML(valText(a[0]))}" hidden><option value="">${escapeHTML(placeholder)}</option>${opciones}</select>`;
});
register("Chips", (a) => {
  const type = a[1] === "multiple" ? "checkbox" : "radio";
  const name = escapeHTML(valText(a[0]));
  return `<div class="ui-chips">${asArray(a[2])
    .map(
      (it) =>
        `<label class="ui-chip"><input type="${type}" name="${name}" value="${escapeHTML(valText(it?.args?.[0]))}"><span>${safeIconHTML(it?.args?.[2])}${escapeHTML(valText(it?.args?.[1]))}</span></label>`,
    )
    .join("")}</div>`;
});
register("OptionCards", (a) => {
  const type = a[1] === "multiple" ? "checkbox" : "radio";
  const name = escapeHTML(valText(a[0]));
  return `<div class="ui-option-cards">${asArray(a[2])
    .map(
      (it) =>
        `<label class="ui-option-card"><input type="${type}" name="${name}" value="${escapeHTML(valText(it?.args?.[0]))}"><span><b>${safeIconHTML(it?.args?.[3])}${escapeHTML(valText(it?.args?.[1]))}</b>${it?.args?.[2] ? `<small>${escapeHTML(valText(it.args[2]))}</small>` : ""}</span></label>`,
    )
    .join("")}</div>`;
});
register("CheckBoxGroup", (a) =>
  `<div class="ui-checks">${asArray(a[1])
    .map(
      (it) =>
        `<label class="ui-check"><input type="checkbox" name="${escapeHTML(valText(a[0]))}" value="${escapeHTML(valText(it?.args?.[2] || valText(it?.args?.[0])))}"><span><b>${safeIconHTML(it?.args?.[3])}${escapeHTML(valText(it?.args?.[0]))}</b>${it?.args?.[1] ? `<small>${escapeHTML(valText(it.args[1]))}</small>` : ""}</span></label>`,
    )
    .join("")}</div>`);
register("SwitchGroup", (a) =>
  `<div class="ui-checks">${asArray(a[1])
    .map(
      (it) =>
        `<label class="ui-check ui-check-switch"><input type="checkbox" name="${escapeHTML(valText(a[0]))}" value="${escapeHTML(valText(it?.args?.[2] || valText(it?.args?.[0])))}"><span><b>${safeIconHTML(it?.args?.[3])}${escapeHTML(valText(it?.args?.[0]))}</b>${it?.args?.[1] ? `<small>${escapeHTML(valText(it.args[1]))}</small>` : ""}</span></label>`,
    )
    .join("")}</div>`);
register("RadioGroup", (a) =>
  `<div class="ui-checks">${asArray(a[1])
    .map(
      (it) =>
        `<label class="ui-check"><input type="radio" name="${escapeHTML(valText(a[0]))}" value="${escapeHTML(valText(it?.args?.[2]))}"><span><b>${safeIconHTML(it?.args?.[3])}${escapeHTML(valText(it?.args?.[0]))}</b>${it?.args?.[1] ? `<small>${escapeHTML(valText(it.args[1]))}</small>` : ""}</span></label>`,
    )
    .join("")}</div>`);
register("Buttons", (args, node) => renderButtons(node));
register("Button", (args, node) => renderButtons(node));
register("LinkButton", (a) => {
  const href = normalizeHref(valText(a[1]));
  const label = valText(a[0]);
  const variant = ["primary", "secondary", "tertiary"].includes(a[2]) ? a[2] : "secondary";
  const ico = safeIconHTML(a[3] || "open_in_new");
  return href
    ? `<a class="ui-btn ui-btn-${variant}" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${ico}${escapeHTML(label)}</a>`
    : escapeHTML(label);
});
register("Link", (a) => {
  const label = richText(a[0]);
  const href = normalizeHref(valText(a[1]));
  return href ? anchorHTML(label, href) : label;
});
register("TextLink", (a) => {
  const label = richText(a[0]);
  const href = normalizeHref(valText(a[1]));
  return href ? anchorHTML(label, href) : label;
});
register("FollowUpBlock", (a) =>
  `<div class="ui-follow"><span>Preguntas relacionadas</span>${asArray(a[0])
    .map((it) => {
      const values = argsOf(it);
      const question = valText(values[0] ?? it);
      return question
        ? `<button type="button" class="ui-follow-item" data-toassistant="${escapeHTML(question)}">${safeIconHTML(values[1])}${escapeHTML(question)}</button>`
        : "";
    })
    .join("")}</div>`);
