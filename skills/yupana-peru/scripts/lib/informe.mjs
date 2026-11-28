// Generador determinista del informe de coyuntura mensual.
// No usa IA para las cifras: descarga las series, calcula las variaciones con calc.mjs y escribe frases con plantillas.
// Cada número del texto sale de la evidencia guardada, y el informe se verifica con verify-core antes de devolverse.
import { varPrevia, varInteranual, diferencia } from "./calc.mjs";
import { parsePeriod } from "./periods.mjs";
import { findSeries } from "./catalog.mjs";
import { collectEvidence, verifyText } from "./verify-core.mjs";

export const SPEC = [
  { id: "ipc12m", code: "PN01273PM", kind: "rate" },
  { id: "ipcm", code: "PN01271PM", kind: "rate" },
  { id: "core12m", code: "PN01277PM", kind: "rate" },
  { id: "tc", code: "PN01207PM", kind: "level" },
  { id: "tasa", code: "PD04722MM", kind: "rate" },
  { id: "pbi12m", code: "PN01728AM", kind: "rate", optional: true },
  { id: "xpt", code: "PN38714BM", kind: "level", optional: true },
  { id: "mpt", code: "PN38718BM", kind: "level", optional: true },
  { id: "bc", code: "PN38723BM", kind: "level", optional: true },
];

const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const NBSP = " ";

export const fmt = (v, dec = 2) => {
  const [i, f] = Math.abs(v).toFixed(dec).split(".");
  const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return f ? `${int},${f}` : int;
};
const pos = (v) => Math.abs(v);
const mesTxt = (period) => { const p = parsePeriod(period); return p ? `${MES[p.index - 1]} de ${p.year}` : period; };
const monthKey = (period) => { const p = parsePeriod(period); return p ? p.year * 12 + p.index - 1 : null; };
const fromKey = (k) => `${Math.floor(k / 12)}-${(k % 12) + 1}`; // formato AAAA-M de la API

function lastValid(points) { for (let i = points.length - 1; i >= 0; i--) if (points[i].value != null) return i; return -1; }

export async function buildReport({ fetchSeries, until, today = new Date().toISOString().slice(0, 10), catalog } = {}) {
  // 1. Mes de referencia: el último con dato del IPC, salvo que se indique.
  let untilKey;
  if (until) { const m = String(until).match(/^(\d{4})-(\d{1,2})$/); if (!m) throw new Error("--hasta debe tener el formato AAAA-MM"); untilKey = Number(m[1]) * 12 + Number(m[2]) - 1; }
  else {
    const probe = await fetchSeries([SPEC[0].code]);
    const pts = probe.series[0].points; const li = lastValid(pts);
    if (li < 0) throw new Error("No hay datos recientes del IPC para fijar el mes de referencia");
    untilKey = monthKey(pts[li].period);
  }
  const from = fromKey(untilKey - 13), to = fromKey(untilKey);

  // 2. Descarga y cálculos
  const data = {}; const evidence = {}; const retrieved = {};
  for (const s of SPEC) {
    let r;
    try { r = await fetchSeries([s.code], from, to); }
    catch (e) { if (s.optional) continue; throw e; }
    const ser = r.series[0];
    if (lastValid(ser.points) < 0) { if (s.optional) continue; throw new Error(`Sin datos para ${s.code}`); }
    const meta = findSeries(s.code, catalog);
    const kind = meta?.kind ?? s.kind;
    const calcs = kind === "rate" ? [{ type: "dif", points: diferencia(ser.points) }] : [{ type: "prev", points: varPrevia(ser.points) }, { type: "yoy", points: varInteranual(ser.points) }];
    data[s.id] = { ...s, kind, ser, name: ser.name, dec: ser.decimals ?? 2, pts: ser.points, calcs, source: r.source };
    evidence[`${s.id}.json`] = { title: r.title, series: [{ name: ser.name, decimals: ser.decimals, points: ser.points, calcs }], source: r.source };
    retrieved[s.id] = r.source?.retrievedAt;
  }

  // 3. Utilidades por serie
  const info = (id) => {
    const d = data[id]; if (!d) return null;
    const li = lastValid(d.pts), cur = d.pts[li], prev = li > 0 ? d.pts[li - 1] : null;
    const ck = monthKey(cur.period);
    const ya = d.pts.find((p) => monthKey(p.period) === ck - 12 && p.value != null) ?? null;
    const calc = (t) => d.calcs.find((c) => c.type === t)?.points[li]?.value ?? null;
    return { d, li, cur, prev: prev?.value != null ? prev : null, ya, dif: calc("dif"), pct: calc("prev"), yoy: calc("yoy"), mes: mesTxt(cur.period), mesPrev: prev ? mesTxt(prev.period) : null, rezago: monthKey(cur.period) < untilKey };
  };
  const refMes = `${MES[untilKey % 12]} de ${Math.floor(untilKey / 12)}`;
  const pp = (x, dec) => `${fmt(x, dec)} puntos porcentuales`;
  const tail = (i) => (i.rezago ? " (último dato disponible)" : "");
  const sources = [];
  const cite = (id) => { let n = sources.indexOf(id); if (n < 0) { sources.push(id); n = sources.length - 1; } return `[${n + 1}]`; };

  const resumen = [], precios = [], cambio = [], actividad = [], externo = [];
  // Cifras derivadas de dos series (p. ej. una diferencia): se registran como evidencia con su descripción para que el verificador las respalde.
  const derived = [];
  const derive = (value, source) => { derived.push({ value, source }); return value; };

  const A = info("ipc12m");
  if (A) {
    const verbo = A.dif == null ? "fue" : A.dif > 0.005 ? "subió a" : A.dif < -0.005 ? "bajó a" : "se mantuvo en";
    const comp = A.prev ? (A.dif != null && Math.abs(A.dif) > 0.005 ? `, desde ${fmt(A.prev.value, A.d.dec)} % en ${A.mesPrev}` : `, igual que en ${A.mesPrev}`) : "";
    const frase = `La inflación interanual de Lima Metropolitana ${verbo} ${fmt(A.cur.value, A.d.dec)} % en ${A.mes}${comp} ${cite("ipc12m")}`;
    resumen.push(`- ${frase}.`); precios.push(`${frase}.${A.dif != null && Math.abs(A.dif) > 0.005 ? ` El cambio fue de ${pp(pos(A.dif), A.d.dec)}.` : ""}`);
  }
  const M = info("ipcm");
  if (M) { const f = `La variación mensual del IPC en ${M.mes} fue ${fmt(M.cur.value, M.d.dec)} % ${cite("ipcm")}`; resumen.push(`- ${f}.`); precios.push(`${f}.`); }
  const C = info("core12m");
  if (C) {
    const verbo = C.dif == null || Math.abs(C.dif) <= 0.005 ? "fue" : C.dif > 0 ? "subió a" : "bajó a";
    const comp = C.prev ? `, frente a ${fmt(C.prev.value, C.d.dec)} % en ${C.mesPrev}` : "";
    const f = `El IPC sin alimentos y energía, que excluye por completo esos dos grupos, ${verbo} ${fmt(C.cur.value, C.d.dec)} % interanual en ${C.mes}${comp} ${cite("core12m")}`;
    resumen.push(`- ${f}.`); precios.push(`${f}.${A && C ? ` La diferencia con la inflación general fue de ${pp(derive(Math.abs(A.cur.value - C.cur.value), `diferencia entre ${A.d.code} y ${C.d.code} en ${A.mes}`), A.d.dec)}.` : ""}`);
  }
  const T = info("tc");
  if (T) {
    const mov = (x, d) => (x == null ? "" : `${fmt(pos(x), 2)} % ${x >= 0 ? "más" : "menos"} que ${d}`);
    const partes = [T.pct != null && T.prev ? mov(T.pct, `en ${T.mesPrev}`) : "", T.yoy != null && T.ya ? mov(T.yoy, "un año antes") : ""].filter(Boolean);
    const f = `El tipo de cambio interbancario promedio fue S/ ${fmt(T.cur.value, T.d.dec)} por US$ en ${T.mes}${partes.length ? `, ${partes.join(" y ")}` : ""} ${cite("tc")}`;
    resumen.push(`- ${f}.`); cambio.push(`${f}.`);
  }
  const R = info("tasa");
  if (R) {
    const vals = R.d.pts.filter((p) => p.value != null);
    const first = vals[0], uniform = vals.every((p) => p.value === vals[0].value);
    let f;
    if (uniform) f = `La tasa de referencia de la política monetaria se mantuvo en ${fmt(R.cur.value, R.d.dec)} % entre ${mesTxt(first.period)} y ${R.mes} ${cite("tasa")}`;
    else {
      let k = vals.length - 1; while (k > 0 && vals[k - 1].value === vals[k].value) k--;
      f = `La tasa de referencia de la política monetaria fue ${fmt(R.cur.value, R.d.dec)} % en ${R.mes}; su último cambio dentro del periodo fue en ${mesTxt(vals[k].period)}, de ${fmt(vals[k - 1].value, R.d.dec)} % a ${fmt(vals[k].value, R.d.dec)} % ${cite("tasa")}`;
    }
    resumen.push(`- ${f}.`); cambio.push(`${f}.`);
  }
  const P = info("pbi12m");
  if (P) { const f = `La producción (PBI) ${P.cur.value >= 0 ? "creció" : "cayó"} ${fmt(pos(P.cur.value), P.d.dec)} % interanual en ${P.mes}${tail(P)} ${cite("pbi12m")}`; resumen.push(`- ${f}.`); actividad.push(`${f}.`); }
  const X = info("xpt"), I = info("mpt"), B = info("bc");
  if (X && X.yoy != null) { const f = `Las exportaciones fueron US$ ${fmt(X.cur.value, X.d.dec)} millones en ${X.mes}, ${fmt(pos(X.yoy), 2)} % ${X.yoy >= 0 ? "más" : "menos"} que un año antes${tail(X)} ${cite("xpt")}`; externo.push(`${f}.`); }
  if (I && I.yoy != null) { const f = `Las importaciones fueron US$ ${fmt(I.cur.value, I.d.dec)} millones en ${I.mes}, ${fmt(pos(I.yoy), 2)} % ${I.yoy >= 0 ? "más" : "menos"} que un año antes${tail(I)} ${cite("mpt")}`; externo.push(`${f}.`); }
  if (B) { const f = `La balanza comercial registró un ${B.cur.value >= 0 ? "superávit" : "déficit"} de US$ ${fmt(pos(B.cur.value), B.d.dec)} millones en ${B.mes}${tail(B)} ${cite("bc")}`; resumen.push(`- ${f}.`); externo.push(`${f}.`); }

  if (!resumen.length) throw new Error("No se pudo construir ninguna frase: faltan datos");

  // 4. Fuentes y documento
  const filas = sources.map((id, n) => {
    const d = data[id]; const m = findSeries(d.code, catalog);
    return `| ${n + 1} | ${(m ? `${m.group} - ${m.name}` : d.name).replace(/\|/g, "/")} | ${d.code} | BCRPData | ${String(d.source?.retrievedAt ?? today).slice(0, 10)} |`;
  });
  const titulo = `Informe de coyuntura: ${refMes}`;
  const secciones = [["Precios e inflación", precios], ["Tipo de cambio y política monetaria", cambio], ["Actividad económica", actividad], ["Sector externo", externo]]
    .filter(([, arr]) => arr.length)
    .map(([t, arr], k) => `## ${k + 1}. ${t}\n${arr.join("\n\n")}`).join("\n\n");
  let markdown = `# ${titulo}

*Generado automáticamente con Yupana a partir de las series del BCRP citadas al final. Cada cifra fue verificada contra los datos descargados; la interpretación no ha sido revisada por un economista.*

## Resumen ejecutivo
${resumen.join("\n")}

${secciones}

## Notas metodológicas
- Las variaciones de precios y del PBI son las publicadas por el BCRP; las variaciones del tipo de cambio y del comercio exterior las calculó Yupana a partir de los niveles publicados.
- Los datos recientes pueden ser revisados por la fuente. Fecha de consulta: ${today}.
- Este texto describe los datos; no explica sus causas.

## Fuentes
| N.º | Serie | Código | Fuente | Consultado |
|---|---|---|---|---|
${filas.join("\n")}
`;

  // Renumera las citas por orden de aparición en el texto y reordena la tabla de fuentes.
  const aparicion = [];
  const cuerpo = markdown.slice(0, markdown.indexOf("## Fuentes"));
  for (const m of cuerpo.matchAll(/\[(\d+)\]/g)) if (!aparicion.includes(Number(m[1]))) aparicion.push(Number(m[1]));
  const nuevo = new Map(aparicion.map((old, i) => [old, i + 1]));
  const fuentesSec = markdown.slice(markdown.indexOf("## Fuentes"));
  const filasOrd = aparicion.map((old) => filas[old - 1].replace(/^\| \d+ \|/, `| ${nuevo.get(old)} |`));
  markdown = cuerpo.replace(/\[(\d+)\]/g, (_, n) => `[${nuevo.get(Number(n))}]`) + fuentesSec.slice(0, fuentesSec.indexOf("|---|---|---|---|---|") + "|---|---|---|---|---|".length) + "\n" + filasOrd.join("\n") + "\n";

  // 5. Verificación
  if (derived.length) evidence["derivadas.json"] = { constants: derived };
  const all = collectEvidence(Object.values(evidence));
  const verification = verifyText(markdown, all);
  const charts = [
    { id: "inflacion", title: "Inflación interanual de Lima Metropolitana (%)", decimals: 2, series: [A && { file: "ipc12m.json", label: "IPC" }, C && { file: "core12m.json", label: "IPC sin alimentos y energía" }].filter(Boolean) },
    { id: "tipo-de-cambio", title: "Tipo de cambio interbancario promedio (S/ por US$)", decimals: 3, series: T ? [{ file: "tc.json", label: "Interbancario, promedio del mes" }] : [] },
    { id: "tasa", title: "Tasa de referencia de la política monetaria (%)", decimals: 2, series: R ? [{ file: "tasa.json", label: "Tasa de referencia" }] : [] },
    { id: "pbi", title: "PBI: variación interanual (%)", decimals: 1, series: P ? [{ file: "pbi12m.json", label: "PBI" }] : [] },
    { id: "balanza", title: "Balanza comercial (millones de US$)", decimals: 0, series: B ? [{ file: "bc.json", label: "Balanza comercial" }] : [] },
  ].filter((c) => c.series.length);
  const meta = {
    title: titulo,
    summary: resumen[0].replace(/^- /, "").replace(/ \[\d+\]\.?$/, "").replace(/\.$/, "") + ".",
    period: `${Math.floor(untilKey / 12)}-${String((untilKey % 12) + 1).padStart(2, "0")}`,
    publishedAt: today, dataRetrievedAt: today, reviewedBy: null, charts,
  };
  return { markdown, evidence, meta, verification };
}
