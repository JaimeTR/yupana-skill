#!/usr/bin/env node
// Uso: node scripts/bcrp.mjs search <palabras>                       (busca en el catálogo de series verificadas)
//      node scripts/bcrp.mjs get <CÓDIGO[,CÓDIGO...]> [desde [hasta]] [--calc prev|yoy|ytd|dif|ma:N]
// Ejemplo: node scripts/bcrp.mjs get PN01288PM,PN01289PM 2013-1 2016-9 --calc yoy
// Salida: JSON por stdout con series, cálculo opcional y la cita (fuente, URL, fecha de consulta).
import { fetchSeries, BcrpError } from "./lib/bcrp-client.mjs";
import { varPrevia, varInteranual, varAcumuladaAnio, mediaMovil, diferencia } from "./lib/calc.mjs";
import { searchCatalog, findSeries } from "./lib/catalog.mjs";

const USO = `Uso: bcrp.mjs search <palabras>
     bcrp.mjs get <códigos separados por coma (máx. 10, misma frecuencia)> [desde [hasta]] [--calc prev|yoy|ytd|dif|ma:N]
Fechas: AAAA-M (ej. 2024-1). Sin fechas: datos más recientes. Los códigos salen de https://estadisticas.bcrp.gob.pe/estadisticas/series/`;

export function parseArgs(argv) {
  const i = argv.indexOf("--calc");
  let calc = null;
  let pos = argv;
  if (i !== -1) {
    calc = argv[i + 1];
    if (!calc || !/^(prev|yoy|ytd|dif|ma:\d+)$/.test(calc)) throw new Error("--calc debe ser prev, yoy, ytd, dif o ma:N");
    pos = [...argv.slice(0, i), ...argv.slice(i + 2)];
  }
  if (pos[0] === "search") {
    if (pos.length < 2 || calc) throw new Error(USO);
    return { cmd: "search", query: pos.slice(1).join(" ") };
  }
  const [cmd, codes, from, to, extra] = pos;
  if (cmd !== "get" || !codes || extra !== undefined) throw new Error(USO);
  return { cmd: "get", codes: codes.split(",").map((c) => c.trim()).filter(Boolean), from, to, calc };
}

export function applyCalc(points, calc) {
  if (!calc) return null;
  if (calc === "dif") return diferencia(points);
  if (calc === "prev") return varPrevia(points);
  if (calc === "yoy") return varInteranual(points);
  if (calc === "ytd") return varAcumuladaAnio(points);
  return mediaMovil(points, Number(calc.split(":")[1]));
}

// Avisa cuando se calcula la variación porcentual de una serie que ya es una tasa o un porcentaje.
export function calcWarnings(codes, calc, find = findSeries) {
  if (!calc || !/^(prev|yoy|ytd)$/.test(calc)) return [];
  return codes.filter((c) => find(c)?.kind === "rate").map((c) => `AVISO: ${c} ya es una tasa o variación porcentual; calcular "${calc}" sobre ella da la variación de una variación. Para el cambio entre periodos usa --calc dif (en puntos).`);
}

async function main() {
  try {
    const a = parseArgs(process.argv.slice(2));
    if (a.cmd === "search") {
      const res = searchCatalog(a.query);
      process.stdout.write(JSON.stringify({ query: a.query, results: res, note: res.length ? undefined : "Sin coincidencias en el catálogo verificado. Busca el código en https://estadisticas.bcrp.gob.pe/estadisticas/series/ (Metadatos)." }, null, 2) + "\n");
      return;
    }
    for (const w of calcWarnings(a.codes, a.calc)) process.stderr.write(w + "\n");
    const r = await fetchSeries(a.codes, a.from, a.to);
    const out = { ...r, series: r.series.map((s) => ({ ...s, calc: a.calc ? { type: a.calc, points: applyCalc(s.points, a.calc) } : undefined })) };
    process.stdout.write(JSON.stringify(out, null, 2) + "\n");
  } catch (e) {
    process.stderr.write(`Error: ${e.message}\n`);
    process.exit(e instanceof BcrpError ? 2 : 1);
  }
}

import { fileURLToPath } from "node:url";
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
