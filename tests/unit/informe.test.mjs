import test from "node:test";
import assert from "node:assert/strict";
import { buildReport, fmt, SPEC } from "../../skills/yupana-peru/scripts/lib/informe.mjs";
import { parseArgs } from "../../skills/yupana-peru/scripts/informe.mjs";

// DATOS SINTÉTICOS (inventados) para probar la lógica del generador. No son cifras reales.
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const keyOf = (y, m) => y * 12 + m;
const parseFrom = (s) => { const [y, m] = s.split("-").map(Number); return keyOf(y, m - 1); };
function makeFake(valuesByCode, { lastKey = keyOf(2026, 9) } = {}) {
  return async (codes, from, to) => {
    const code = codes[0];
    if (!valuesByCode[code]) throw Object.assign(new Error("sin serie"), { status: 404 });
    const f = from ? parseFrom(from) : lastKey - 13, t = to ? parseFrom(to) : lastKey;
    const { fn, dec = 2, name = `Serie ${code}`, maxKey = lastKey } = valuesByCode[code];
    const points = [];
    for (let k = f; k <= t; k++) points.push({ period: `${MESES[k % 12]}.${Math.floor(k / 12)}`, value: k > maxKey ? null : fn(k) });
    return { title: name, series: [{ name, decimals: dec, points }], source: { name: "BCRPData", url: "https://ejemplo/api", retrievedAt: "2026-11-28T00:00:00.000Z" } };
  };
}
const base = {
  PN01273PM: { fn: (k) => 2 + (k - keyOf(2026, 0)) * 0.1, name: "IPC var% 12 meses" },
  PN01271PM: { fn: (k) => 0.25 + ((k % 3) - 1) * 0.1, name: "IPC var% mensual" },
  PN01277PM: { fn: (k) => 3 + (k - keyOf(2026, 0)) * 0.05, name: "IPC sin alimentos y energía var% 12 meses" },
  PN01207PM: { fn: (k) => 3.4 + (k % 12) * 0.01, dec: 3, name: "TC interbancario promedio" },
  PD04722MM: { fn: () => 4.25, name: "Tasa de referencia" },
};

test("fmt: coma decimal, separador de miles con espacio duro, sin signo", () => {
  assert.equal(fmt(5.251, 2), "5,25");
  assert.equal(fmt(-0.1, 2), "0,10");
  assert.equal(fmt(12345.6, 0), "12 346");
  assert.equal(fmt(7, 0), "7");
});

test("informe con datos sintéticos: todas las frases verifican y tienen la estructura esperada", async () => {
  const r = await buildReport({ fetchSeries: makeFake(base), today: "2026-11-28" });
  assert.equal(r.verification.ok, true, JSON.stringify(r.verification.claims.filter((c) => c.status !== "verificada")));
  assert.equal(r.meta.period, "2026-10");
  assert.match(r.markdown, /^# Informe de coyuntura: octubre de 2026/);
  assert.match(r.markdown, /## 1\. Precios e inflación/);
  assert.match(r.markdown, /## 2\. Tipo de cambio y política monetaria/);
  assert.doesNotMatch(r.markdown, /## \d\. Actividad económica|## \d\. Sector externo/); // series opcionales ausentes: no se inventa la sección
  assert.match(r.markdown, /La inflación interanual de Lima Metropolitana subió a 2,90 % en octubre de 2026, desde 2,80 % en septiembre de 2026/);
  assert.match(r.markdown, /se mantuvo en 4,25 % entre septiembre de 2025 y octubre de 2026/);
  assert.match(r.markdown, /\| 1 \| .*PN01273PM \| BCRPData \| 2026-11-28 \|/);
  assert.equal(r.meta.reviewedBy, null);
  assert.ok(r.meta.charts.length >= 3);
  assert.deepEqual(Object.keys(r.evidence).sort(), ["core12m.json", "derivadas.json", "ipc12m.json", "ipcm.json", "tasa.json", "tc.json"]);
  assert.match(JSON.stringify(r.evidence["derivadas.json"]), /diferencia entre PN01273PM y PN01277PM/);
});

test("mes de referencia explícito y series opcionales presentes: secciones de actividad y sector externo, rezago declarado", async () => {
  const vals = { ...base,
    PN01728AM: { fn: (k) => 3 + (k % 4) * 0.5, dec: 1, name: "PBI var% interanual", maxKey: keyOf(2026, 8) },
    PN38714BM: { fn: (k) => 6000 + (k % 12) * 50, dec: 0, name: "Exportaciones" },
    PN38718BM: { fn: (k) => 5000 + (k % 12) * 40, dec: 0, name: "Importaciones" },
    PN38723BM: { fn: (k) => 1000 - (k % 12) * 30, dec: 0, name: "Balanza comercial" } };
  const r = await buildReport({ fetchSeries: makeFake(vals), until: "2026-10", today: "2026-11-28" });
  assert.equal(r.verification.ok, true, JSON.stringify(r.verification.claims.filter((c) => c.status !== "verificada")));
  assert.match(r.markdown, /Actividad económica/);
  assert.match(r.markdown, /interanual en septiembre de 2026 \(último dato disponible\)/); // el PBI llega un mes tarde
  assert.match(r.markdown, /superávit de US\$ \d/);
  assert.match(r.markdown, /Sector externo/);
});

test("tasa de referencia con cambios: se informa el último cambio", async () => {
  const vals = { ...base, PD04722MM: { fn: (k) => (k >= keyOf(2026, 5) ? 4.5 : 4.25), name: "Tasa de referencia" } };
  const r = await buildReport({ fetchSeries: makeFake(vals), today: "2026-11-28" });
  assert.match(r.markdown, /su último cambio dentro del periodo fue en junio de 2026, de 4,25 % a 4,50 %/);
  assert.equal(r.verification.ok, true);
});

test("inflación a la baja usa 'bajó a'; igual usa 'se mantuvo en'", async () => {
  const baja = { ...base, PN01273PM: { fn: (k) => 5 - (k - keyOf(2026, 0)) * 0.1, name: "x" } };
  assert.match((await buildReport({ fetchSeries: makeFake(baja), today: "2026-11-28" })).markdown, /bajó a 4,10 % en octubre de 2026, desde 4,20 %/);
  const igual = { ...base, PN01273PM: { fn: () => 3, name: "x" } };
  assert.match((await buildReport({ fetchSeries: makeFake(igual), today: "2026-11-28" })).markdown, /se mantuvo en 3,00 % en octubre de 2026, igual que en septiembre de 2026/);
});

test("series obligatorias ausentes o sin datos: error claro, nunca un informe parcial inventado", async () => {
  const sinTC = { ...base }; delete sinTC.PN01207PM;
  await assert.rejects(buildReport({ fetchSeries: makeFake(sinTC), today: "2026-11-28" }), /sin serie/);
  const vacia = { ...base, PN01207PM: { fn: () => 1, maxKey: 0 } };
  await assert.rejects(buildReport({ fetchSeries: makeFake(vacia), today: "2026-11-28" }), /Sin datos para PN01207PM/);
  await assert.rejects(buildReport({ fetchSeries: makeFake(base), until: "2026/10" }), /AAAA-MM/);
});

test("el informe generado detecta si se altera una cifra (verificación real, no decorativa)", async () => {
  const { verifyText, collectEvidence } = await import("../../skills/yupana-peru/scripts/lib/verify-core.mjs");
  const r = await buildReport({ fetchSeries: makeFake(base), today: "2026-11-28" });
  const ev = collectEvidence(Object.values(r.evidence));
  const alterado = r.markdown.replace("2,90 %", "7,77 %");
  assert.ok(verifyText(alterado, ev).unverified >= 1);
});

test("SPEC cubre series del catálogo y parseArgs valida", async () => {
  const { findSeries } = await import("../../skills/yupana-peru/scripts/lib/catalog.mjs");
  for (const s of SPEC) assert.ok(findSeries(s.code), `${s.code} no está en el catálogo verificado`);
  assert.deepEqual(parseArgs(["--hasta", "2026-10", "--out", "x"]), { until: "2026-10", out: "x" });
  assert.throws(() => parseArgs(["--hasta", "octubre"]), /AAAA-MM/);
  assert.throws(() => parseArgs(["--otra"]), /Uso/);
});

test("las citas se numeran por orden de aparición y la tabla de fuentes sigue ese orden", async () => {
  const vals = { ...base,
    PN01728AM: { fn: (k) => 3 + (k % 4) * 0.5, dec: 1, name: "PBI" },
    PN38714BM: { fn: (k) => 6000 + (k % 12) * 50, dec: 0, name: "X" },
    PN38718BM: { fn: (k) => 5000 + (k % 12) * 40, dec: 0, name: "M" },
    PN38723BM: { fn: (k) => 1000 - (k % 12) * 30, dec: 0, name: "B" } };
  const r = await buildReport({ fetchSeries: makeFake(vals), today: "2026-11-28" });
  const cuerpo = r.markdown.slice(0, r.markdown.indexOf("## Fuentes"));
  const orden = []; for (const m of cuerpo.matchAll(/\[(\d+)\]/g)) if (!orden.includes(+m[1])) orden.push(+m[1]);
  assert.deepEqual(orden, orden.map((_, i) => i + 1)); // 1,2,3,... sin saltos al leer de arriba abajo
  const filas = [...r.markdown.matchAll(/^\| (\d+) \| .* \| (P[A-Z]\d{5}[A-Z]{2}) \|/gm)].map((m) => +m[1]);
  assert.deepEqual(filas, filas.map((_, i) => i + 1));
  assert.equal(filas.length, orden.length);
  assert.equal(r.verification.ok, true);
});
test("redacción: 'sin alimentos y energía' excluye esos grupos por completo (no se llama 'volátiles')", async () => {
  const r = await buildReport({ fetchSeries: makeFake(base), today: "2026-11-28" });
  assert.match(r.markdown, /que excluye por completo esos dos grupos/);
  assert.doesNotMatch(r.markdown, /componentes más volátiles/);
});
