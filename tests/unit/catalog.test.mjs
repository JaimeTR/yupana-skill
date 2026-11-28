import test from "node:test";
import assert from "node:assert/strict";
import { loadCatalog, searchCatalog, findSeries, kindOf, normalize } from "../../skills/yupana-peru/scripts/lib/catalog.mjs";

const cat = loadCatalog();

test("integridad del catálogo: campos obligatorios, códigos únicos, todas verificadas contra la API", () => {
  assert.ok(cat.series.length >= 30);
  const codes = new Set();
  for (const s of cat.series) {
    assert.match(s.code, /^P[A-Z]\d{5}[A-Z]{2}$/, s.code);
    assert.ok(!codes.has(s.code), `duplicado ${s.code}`); codes.add(s.code);
    for (const f of ["name", "group", "frequency", "kind", "verifiedAt", "lastObserved"]) assert.ok(s[f] != null && s[f] !== "", `${s.code} sin ${f}`);
    assert.ok(["rate", "index", "level"].includes(s.kind), s.code);
    assert.equal(s.verified, true, `${s.code} no verificada`);
    assert.ok(Number.isInteger(s.decimals), `${s.code} sin decimales`);
    assert.ok(Array.isArray(s.tags) && s.tags.length >= 2, s.code);
  }
});

test("kindOf: tasas y variaciones, índices, niveles; el tipo de cambio (S/ por US$) es nivel", () => {
  assert.equal(kindOf("Índice de precios Lima Metropolitana (var% 12 meses)", "IPC"), "rate");
  assert.equal(kindOf("Tasas de interés", "Tasa Interbancaria Promedio"), "rate");
  assert.equal(kindOf("Índice de precios Lima Metropolitana (índice Dic.2021 = 100)", "IPC"), "index");
  assert.equal(kindOf("Tipo de cambio - promedio del periodo (S/ por US$)", "Interbancario - Venta"), "level");
  assert.equal(kindOf("Balanza comercial - valores FOB (millones US$)", "Exportaciones"), "level");
});

test("búsqueda: inflación interanual encuentra el IPC de 12 meses primero", () => {
  const r = searchCatalog("inflación interanual");
  assert.equal(r[0].code, "PN01273PM");
  assert.ok(r.every((x) => x.kind === "rate"));
});
test("búsqueda: tilde y mayúsculas no importan; todas las palabras deben aparecer", () => {
  assert.equal(searchCatalog("INFLACION")[0].frequency.length > 0, true);
  assert.equal(searchCatalog("tipo de cambio interbancario venta fin de periodo")[0].code, "PN01215PM");
  assert.deepEqual(searchCatalog("xyzzy"), []);
  assert.deepEqual(searchCatalog("de la el"), []);
  assert.equal(normalize("Éxportación"), "exportacion");
});
test("búsqueda: temas principales tienen al menos un resultado", () => {
  for (const q of ["tasa de referencia", "pbi", "exportaciones", "reservas internacionales", "empleo", "términos de intercambio", "resultado económico"]) assert.ok(searchCatalog(q).length >= 1, q);
});
test("findSeries por código", () => {
  assert.equal(findSeries("PD04722MM").name.includes("Tasa de Referencia"), true);
  assert.equal(findSeries("NOEXISTE"), null);
});
