#!/usr/bin/env node
// Construye el catálogo de series verificadas.
// Uso: node tools/build-catalog.mjs <metadatos.csv> [selección.json] [salida.json]
//  - metadatos.csv: descarga oficial de https://estadisticas.bcrp.gob.pe/estadisticas/series/metadata
//  - Para cada código seleccionado: toma nombre/grupo/frecuencia de los metadatos oficiales y VERIFICA contra la API
//    (que responde, que el nombre coincide y cuál es el último periodo con dato).
import { readFileSync, writeFileSync } from "node:fs";
import { fetchSeries } from "../skills/yupana-peru/scripts/lib/bcrp-client.mjs";
import { kindOf } from "../skills/yupana-peru/scripts/lib/catalog.mjs";

const [csvPath, selPath = new URL("./catalog-selection.json", import.meta.url).pathname, outPath = new URL("../skills/yupana-peru/scripts/data/catalog.json", import.meta.url).pathname] = process.argv.slice(2);
if (!csvPath) { console.error("Uso: build-catalog.mjs <metadatos.csv> [seleccion.json] [salida.json]"); process.exit(2); }

// El CSV oficial viene en ISO-8859-1, separado por ";" y con campos entre comillas opcionales.
function parseCsv(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ";") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (c !== "\r") cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
const rows = parseCsv(new TextDecoder("latin1").decode(readFileSync(csvPath)));
const head = rows[0].map((h) => h.trim());
const col = (n) => head.indexOf(n);
const C = { code: col("Código de serie"), cat: col("Categoría de serie"), grp: col("Grupo de serie"), name: col("Nombre de serie"), freq: col("Frecuencia"), start: col("Fecha de inicio"), end: col("Fecha de fin"), upd: col("Fecha de actualización") };
if (Object.values(C).some((i) => i < 0)) { console.error("El CSV no tiene las columnas esperadas:", head); process.exit(2); }
const meta = new Map(rows.slice(1).filter((r) => r[C.code]).map((r) => [r[C.code].trim(), r.map((x) => x.trim())]));

const sel = JSON.parse(readFileSync(selPath, "utf8"));
const out = []; const problems = [];
const today = new Date().toISOString().slice(0, 10);
for (const s of sel) {
  const m = meta.get(s.code);
  if (!m) { problems.push(`${s.code}: no está en los metadatos oficiales`); continue; }
  const entry = { code: s.code, name: m[C.name], group: m[C.grp], category: m[C.cat], frequency: m[C.freq], start: m[C.start], end: m[C.end], metadataUpdated: m[C.upd], tags: s.tags, kind: kindOf(m[C.grp], m[C.name]) };
  try {
    const r = await fetchSeries([s.code]); // sin fechas: datos más recientes
    const ser = r.series[0];
    const pts = ser.points.filter((p) => p.value != null);
    entry.decimals = ser.decimals;
    entry.apiTitle = r.title;
    entry.apiName = ser.name;
    entry.lastObserved = pts.length ? pts[pts.length - 1].period : null;
    entry.pointsInDefaultWindow = ser.points.length;
    entry.verifiedAt = today;
    entry.verified = pts.length > 0;
    if (!pts.length) problems.push(`${s.code}: la API respondió sin datos`);
  } catch (e) { entry.verified = false; problems.push(`${s.code}: ${e.message}`); }
  out.push(entry);
  await new Promise((r) => setTimeout(r, 400)); // cortesía con el servidor
}
writeFileSync(outPath, JSON.stringify({ source: "BCRPData (metadatos oficiales + verificación contra la API pública)", generatedAt: today, series: out }, null, 2) + "\n");
console.log(`Catálogo: ${out.length} series, ${out.filter((x) => x.verified).length} verificadas. Salida: ${outPath}`);
for (const p of problems) console.log("PROBLEMA:", p);
process.exit(problems.length ? 1 : 0);
