/* Calculadora de gastos (Gemini y OpenRouter).
   Tarifas de referencia verificadas el 17 de diciembre de 2026:
   - Google Gemini: precios de lista del nivel Standard, USD por millón de tokens.
   - OpenRouter: catálogo público (https://openrouter.ai/api/v1/models); las
     variantes :free que usa Clan IA cuestan USD 0, así que aquí se muestra la
     tarifa de la versión de pago del mismo modelo como referencia. En
     OpenRouter la tarifa final varía según el proveedor de inferencia.
   Las tarifas se manejan en diezmilésimas de USD por millón (1.50 → 15000)
   para calcular con enteros y sin errores de coma flotante. */
import { initSelects, syncSelectUI } from "../settings/ui.js";

export const CATALOG = {
  gemini: {
    label: "Google Gemini",
    models: [
      { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen", inputRate: 1.5, outputRate: 7.5, freeTier: true, note: "Recomendado en Clan IA · tiene capa gratuita" },
      { id: "gemini-4-carbon", label: "Gemini 4 Carbon", inputRate: 4, outputRate: 20, freeTier: false, note: "Sin capa gratuita" },
      { id: "gemini-4-neon", label: "Gemini 4 Neon", inputRate: 3, outputRate: 15, freeTier: false, note: "Sin capa gratuita" },
      { id: "gemini-4-argon", label: "Gemini 4 Argon", inputRate: 4, outputRate: 20, freeTier: false, note: "Deprecado: se factura como Carbon" },
      { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", inputRate: 0.3, outputRate: 2.5, freeTier: true, note: "Económico · tiene capa gratuita" },
    ],
  },
  openrouter: {
    label: "OpenRouter",
    models: [
      { id: "openrouter/free", label: "OpenRouter Free (router)", inputRate: 0, outputRate: 0, freeTier: true, note: "Enruta a modelos :free · siempre USD 0" },
      { id: "nvidia/nemotron-3-ultra-550b-a55b", label: "Nemotron 3 Ultra", inputRate: 0.3, outputRate: 1.2, freeTier: true, freeVariantNote: true },
      { id: "baidu/ernie-5.5-flash-preview", label: "ERNIE 5.5 Flash Preview", inputRate: 0.28, outputRate: 1.13, freeTier: true, freeVariantNote: true },
      { id: "nvidia/nemotron-3.5-super-vl", label: "Nemotron 3.5 Super VL", inputRate: 0.15, outputRate: 0.47, freeTier: true, freeVariantNote: true },
      { id: "nvidia/nemotron-3.5-lightning", label: "Nemotron 3.5 Lightning", inputRate: 0.03, outputRate: 0.15, freeTier: true, freeVariantNote: true },
      { id: "google/gemma-4-31b-it", label: "Gemma 4 31B", inputRate: 0.2, outputRate: 0.4, freeTier: true, freeVariantNote: true },
      { id: "google/gemma-4-26b-a4b-it", label: "Gemma 4 26B", inputRate: 0.09, outputRate: 0.27, freeTier: true, freeVariantNote: true },
      { id: "inclusionai/ling-3.2-flash", label: "Ling 3.2 Flash", inputRate: 0.3, outputRate: 0.9, freeTier: true, freeVariantNote: true },
      { id: "liquid/lfm-3-1.7b", label: "LFM 3 1.7B", inputRate: 0.08, outputRate: 0.2, freeTier: true, freeVariantNote: true },
    ],
  },
};

export const INPUT_LIMIT = 1_000_000;
export const OUTPUT_LIMIT = 1_000_000;
export const MAX_CALLS_PER_QUERY = 12;
const RATE_SCALE = 10_000;
const MILLION = 1_000_000;
const LOCALE = "es-CO";

const tokensFormat = new Intl.NumberFormat(LOCALE);
const dailyFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
const rateFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 4 });
const callFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 4,
  maximumFractionDigits: 8,
});
const monthlyFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 5,
});
const dailyCostFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 10,
});

export const rateToUnits = (usdPerMillion) => Math.round(usdPerMillion * RATE_SCALE);

/* Entero: dígitos simples o agrupados por miles (1.000 / 1,000 / 1 000).
   Promedio/tarifa: decimal con coma o punto y hasta 4 cifras. */
export function parseCount(text, { average = false } = {}) {
  const value = String(text ?? "").trim().replace(/[\u00a0\u202f]/g, " ");
  if (!value) return null;
  if (average) {
    if (!/^\d+(?:[.,]\d{1,2})?$/.test(value)) return null;
    return Number(value.replace(",", "."));
  }
  const plain = /^\d+$/.test(value);
  const grouped = /^\d{1,3}([., ])\d{3}(?:\1\d{3})*$/.test(value);
  return plain || grouped ? Number(value.replace(/[., ]/g, "")) : null;
}

/* Tarifa USD por millón → unidades enteras (diezmilésimas). Null si no vale. */
export function parseRate(text) {
  const value = String(text ?? "").trim().replace(/[\u00a0\u202f]/g, "");
  if (!/^\d+(?:[.,]\d{1,4})?$/.test(value)) return null;
  return Math.round(Number(value.replace(",", ".")) * RATE_SCALE);
}

/* Costo de una llamada en unidades: tokens × tarifa (diezmilésimas USD/M).
   USD = unidades / (RATE_SCALE × 1.000.000). */
export function callChargeUnits(inputTokens, outputTokens, inputRateUnits, outputRateUnits) {
  return inputTokens * inputRateUnits + outputTokens * outputRateUnits;
}

/* Llamadas = usuarios × consultas × llamadas por consulta, en cienmilésimas
   (consultas y llamadas con hasta dos decimales) para no perder precisión. */
export function dailyCallsFine(users, queriesPerUser, callsPerQuery) {
  return users * Math.round(queriesPerUser * 100) * Math.round(callsPerQuery * 100);
}

function fieldError(field, message) {
  const errorId = field.getAttribute("aria-describedby")?.split(" ").at(-1);
  const error = errorId ? document.getElementById(errorId) : null;
  if (error) {
    if (error.textContent !== message) error.textContent = message;
    error.hidden = !message;
  }
  field.setAttribute("aria-invalid", String(Boolean(message)));
}

export function initCalculator() {
  const providerSelect = document.getElementById("calcProvider");
  const modelSelect = document.getElementById("model-select");
  const inputField = document.getElementById("input-tokens");
  const outputField = document.getElementById("output-tokens");
  const usersField = document.getElementById("daily-users");
  const queriesField = document.getElementById("daily-queries");
  const callsField = document.getElementById("calls-per-query");
  const budgetField = document.getElementById("budget-limit");
  const inputRateField = document.getElementById("input-rate");
  const outputRateField = document.getElementById("output-rate");
  const perCall = document.getElementById("per-call");
  const computed = document.getElementById("computed-results");
  const invalid = document.getElementById("invalid-result");
  const announcement = document.getElementById("announcement");
  const monthlyRows = [...document.querySelectorAll("[data-volume]")];
  if (!inputField || !modelSelect || !perCall) return;

  const readCount = (field, { limit = Number.MAX_SAFE_INTEGER, average = false } = {}) => {
    const count = parseCount(field.value, { average });
    let message = "";
    if (count === null) {
      message = field.value.trim()
        ? average
          ? "Ingresa un promedio con hasta dos decimales."
          : "Ingresa un número entero desde cero."
        : "Completa este campo.";
    } else if (count > limit) {
      message = `Máximo para este ejercicio: ${tokensFormat.format(limit)} tokens.`;
    }
    fieldError(field, message);
    return message ? null : count;
  };

  const currentProviderKey = () =>
    CATALOG[providerSelect?.value] ? providerSelect.value : "gemini";
  const currentTier = () =>
    document.querySelector('input[name="tier"]:checked')?.value || "paid";
  const currentModel = () =>
    CATALOG[currentProviderKey()].models.find((m) => m.id === modelSelect.value) ||
    CATALOG[currentProviderKey()].models[0];

  function fillRates(model) {
    inputRateField.value = rateFormat.format(model.inputRate);
    outputRateField.value = rateFormat.format(model.outputRate);
  }

  function populateModels(keepId = null) {
    const provider = CATALOG[currentProviderKey()];
    modelSelect.replaceChildren(
      ...provider.models.map((m) => {
        const option = document.createElement("option");
        option.value = m.id;
        option.textContent = m.label;
        return option;
      }),
    );
    modelSelect.value =
      keepId && provider.models.some((m) => m.id === keepId) ? keepId : provider.models[0].id;
    syncTierWithModel();
    /* Repinta el desplegable propio (el mismo de Configurar IA). */
    syncSelectUI();
  }

  function syncTierWithModel() {
    const model = currentModel();
    const freeRadio = document.querySelector('input[name="tier"][value="free"]');
    const tierNote = document.getElementById("tier-note");
    if (!model.freeTier && currentTier() === "free") {
      document.querySelector('input[name="tier"][value="paid"]').checked = true;
    }
    if (freeRadio) freeRadio.disabled = !model.freeTier;
    if (tierNote) {
      let text = "";
      if (!model.freeTier) text = "Este modelo no tiene capa gratuita: siempre se factura.";
      else if (model.freeVariantNote)
        text = "En Clan IA va en su variante :free (USD 0); el modo de pago usa esta tarifa de referencia.";
      else if (currentTier() === "free")
        text = "Capa gratuita: USD 0 por token, sujeta a los límites de uso del proveedor.";
      tierNote.textContent = text;
      tierNote.hidden = !text;
    }
    const free = currentTier() === "free";
    inputRateField.disabled = free;
    outputRateField.disabled = free;
    document.getElementById("free-banner").hidden = !free;
    document.getElementById("model-note").textContent = model.note || "";
    document.getElementById("model-note").hidden = !model.note;
  }

  function effectiveRates() {
    if (currentTier() === "free") return { inputRate: 0, outputRate: 0 };
    return {
      inputRate: parseRate(inputRateField.value),
      outputRate: parseRate(outputRateField.value),
    };
  }

  function renderDaily(inputTokens, outputTokens, chargeUnits) {
    const users = readCount(usersField);
    const average = readCount(queriesField, { average: true });
    const callsPerQuery = readCount(callsField, {
      average: true,
      limit: MAX_CALLS_PER_QUERY,
    });
    const valid = users !== null && average !== null && callsPerQuery !== null;
    document.getElementById("daily-values").hidden = !valid;
    document.getElementById("daily-invalid").hidden = valid;
    if (!valid) return "";

    const fine = dailyCallsFine(users, average, callsPerQuery);
    const calls = fine / 10_000;
    const dayUnits = (chargeUnits * fine) / 10_000;
    const cost = dayUnits / (RATE_SCALE * MILLION);
    const formattedCost = dailyCostFormat.format(cost);
    document.getElementById("daily-calls").textContent =
      `${tokensFormat.format(users)} usuarios × ${dailyFormat.format(average)} consultas` +
      ` × ${dailyFormat.format(callsPerQuery)} llamadas = ${dailyFormat.format(calls)} llamadas al día`;
    document.getElementById("daily-input").textContent = dailyFormat.format(
      (inputTokens * fine) / 10_000,
    );
    document.getElementById("daily-output").textContent = dailyFormat.format(
      (outputTokens * fine) / 10_000,
    );
    document.getElementById("daily-cost").textContent = `USD ${formattedCost}`;
    document.getElementById("monthly-cost").textContent = `USD ${dailyCostFormat.format(cost * 30)}`;
    return ` Gasto al día: USD ${formattedCost} (USD ${dailyCostFormat.format(cost * 30)} al mes).`;
  }

  function render() {
    const provider = CATALOG[currentProviderKey()];
    const model = currentModel();
    const tier = currentTier();
    const input = readCount(inputField, { limit: INPUT_LIMIT });
    const output = readCount(outputField, { limit: OUTPUT_LIMIT });
    const { inputRate, outputRate } = effectiveRates();
    fieldError(
      inputRateField,
      tier === "paid" && inputRate === null ? "Ingresa una tarifa válida (USD por millón)." : "",
    );
    fieldError(
      outputRateField,
      tier === "paid" && outputRate === null ? "Ingresa una tarifa válida (USD por millón)." : "",
    );
    const valid = input !== null && output !== null && inputRate !== null && outputRate !== null;
    computed.hidden = !valid;
    invalid.hidden = valid;

    if (!valid) {
      perCall.textContent = "—";
      announcement.textContent = "";
      return;
    }

    const inputCharge = input * inputRate;
    const outputCharge = output * outputRate;
    const totalCharge = inputCharge + outputCharge;
    const denom = RATE_SCALE * MILLION;
    const inputShare = totalCharge > 0 ? (inputCharge / totalCharge) * 100 : 0;
    const outputShare = totalCharge > 0 ? 100 - inputShare : 0;
    const formattedCall = callFormat.format(totalCharge / denom);

    perCall.textContent = `USD ${formattedCall}`;
    document.getElementById("input-bar").style.width = `${inputShare}%`;
    document.getElementById("output-bar").style.width = `${outputShare}%`;
    document.getElementById("input-cost").textContent =
      `Entrada USD ${callFormat.format(inputCharge / denom)}`;
    document.getElementById("output-cost").textContent =
      `Salida USD ${callFormat.format(outputCharge / denom)}`;
    document.getElementById("calculation").textContent =
      tier === "free"
        ? "Capa gratuita: USD 0 por token"
        : `(${tokensFormat.format(input)} × ${rateFormat.format(inputRate / RATE_SCALE)}` +
          ` + ${tokensFormat.format(output)} × ${rateFormat.format(outputRate / RATE_SCALE)}) ÷ 1.000.000`;
    document.getElementById("result-summary").textContent =
      `${provider.label} · ${model.label} · ${tier === "free" ? "capa gratuita" : "tarifa de pago"}`;

    const budget = parseCount(budgetField.value, { average: true });
    fieldError(budgetField, budget === null ? "Ingresa un tope válido en USD." : "");
    for (const row of monthlyRows) {
      const charge = totalCharge * Number(row.dataset.volume);
      const status = row.querySelector(".calculator-budget-state");
      row.querySelector("[data-monthly]").textContent = monthlyFormat.format(charge / denom);
      const within = budget !== null && charge <= budget * denom;
      status.dataset.status = within ? "within" : "over";
      status.textContent = within ? "Dentro del tope" : "Supera el tope";
    }

    const dailyAnnouncement = renderDaily(input, output, totalCharge);
    announcement.textContent =
      `${provider.label}, ${model.label}. Gasto por llamada: USD ${formattedCall}.${dailyAnnouncement}`;
  }

  function onModelChange(refill = true) {
    /* El buscador del desplegable puede dejar un valor libre: se descarta. */
    const provider = CATALOG[currentProviderKey()];
    if (!provider.models.some((m) => m.id === modelSelect.value)) {
      modelSelect.value = provider.models[0].id;
      syncSelectUI();
    }
    syncTierWithModel();
    if (refill) fillRates(currentModel());
    render();
  }

  providerSelect?.addEventListener("change", () => {
    populateModels();
    onModelChange();
  });
  document
    .querySelectorAll('input[name="tier"]')
    .forEach((el) => el.addEventListener("change", () => onModelChange(false)));
  modelSelect.addEventListener("change", () => onModelChange());
  [inputField, outputField, usersField, queriesField, callsField, budgetField, inputRateField, outputRateField]
    .forEach((field) => {
      field?.addEventListener("input", render);
      /* Al enfocar, todo el número queda seleccionado para reemplazarlo de una vez. */
      field?.addEventListener("focus", (e) => e.target.select());
    });
  document.getElementById("calculatorForm")?.addEventListener("submit", (e) => e.preventDefault());

  populateModels();
  /* Desplegables propios: el mismo sistema que en Configurar IA. */
  initSelects();
  fillRates(currentModel());
  render();
}
