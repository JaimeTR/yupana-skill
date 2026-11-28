// Catálogo de series verificadas (scripts/data/catalog.json) y búsqueda sobre él.
import { readFileSync } from "node:fs";

const CATALOG_URL = new URL("../data/catalog.json", import.meta.url);
let cached;
export function loadCatalog() {
  if (!cached) cached = JSON.parse(readFileSync(CATALOG_URL, "utf8"));
  return cached;
}

// Tipo de serie, para no calcular "variación de una variación":
// rate = ya es un % / tasa / variación; index = índice; level = nivel (soles, dólares, miles...).
export function kindOf(group, name) {
  const t = `${group} ${name}`.toLowerCase();
  if (/var\.?\s?%|variación|tasa|tamn|tamex|\(%\)/.test(t)) return "rate";
  if (/índice|indice/.test(t)) return "index";
  return "level";
}

const STOP = new Set(["de", "del", "la", "el", "los", "las", "en", "y", "e", "o", "un", "una", "para", "por", "con", "al"]);
export const normalize = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Busca por palabras en etiquetas (peso 3), nombre (2) y grupo (1). Devuelve las mejores coincidencias.
export function searchCatalog(query, { limit = 8, catalog = loadCatalog() } = {}) {
  const tokens = normalize(query).split(/[^a-z0-9%]+/).filter((t) => t && !STOP.has(t));
  if (!tokens.length) return [];
  const scored = [];
  for (const s of catalog.series) {
    const tags = normalize(s.tags.join(" ")), name = normalize(s.name), group = normalize(s.group);
    let score = 0, hit = 0;
    for (const t of tokens) {
      const w = tags.includes(t) ? 3 : name.includes(t) ? 2 : group.includes(t) ? 1 : 0;
      if (w) { score += w; hit++; }
    }
    if (hit === tokens.length) scored.push({ score, s });   // todas las palabras deben aparecer
  }
  scored.sort((a, b) => b.score - a.score || a.s.code.localeCompare(b.s.code));
  return scored.slice(0, limit).map(({ s, score }) => ({ code: s.code, name: s.name, group: s.group, frequency: s.frequency, decimals: s.decimals, kind: s.kind, lastObserved: s.lastObserved, score }));
}

export function findSeries(code, catalog = loadCatalog()) {
  return catalog.series.find((s) => s.code === code) ?? null;
}
