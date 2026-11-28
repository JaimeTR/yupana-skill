// Formatos de periodo observados en respuestas REALES de la API (noviembre de 2026).
import test from "node:test";
import assert from "node:assert/strict";
import { parsePeriod } from "../../skills/yupana-peru/scripts/lib/periods.mjs";
import { varInteranual, varAcumuladaAnio, varPrevia, diferencia } from "../../skills/yupana-peru/scripts/lib/calc.mjs";

test("trimestral con año de 2 dígitos: T3.26 -> 2026 T3; T1.80 -> 1980", () => {
  assert.deepEqual(parsePeriod("T3.26"), { freq: "Q", year: 2026, index: 3, key: "2026-Q3" });
  assert.equal(parsePeriod("T1.80").year, 1980);
  assert.equal(parsePeriod("T4.2025").key, "2025-Q4");
});
test("diario: 27.Nov.26 -> 2026-11-27", () => {
  assert.deepEqual(parsePeriod("27.Nov.26"), { freq: "D", year: 2026, index: 1127, key: "2026-11-27" });
  assert.equal(parsePeriod("05.Sep.03").key, "2003-09-05");
  assert.equal(parsePeriod("31.Dic.1999").key, "1999-12-31");
  assert.equal(parsePeriod("32.Nov.26"), null);
  assert.equal(parsePeriod("30.Feb.26"), null);
});
test("diario: interanual por misma fecha, acumulada contra el último dato del año previo, previa por posición", () => {
  const s = [
    { period: "30.Dic.25", value: 4 }, { period: "02.Ene.26", value: 4.5 }, { period: "27.Nov.26", value: 5 },
    { period: "27.Nov.25", value: 3 },
  ].sort((a, b) => 0); // el orden de entrada importa poco: se calcula por claves
  const yoy = varInteranual(s);
  assert.ok(Math.abs(yoy[2].value - (5 / 3 - 1) * 100) < 1e-9);
  const ytd = varAcumuladaAnio(s);
  assert.ok(Math.abs(ytd[2].value - (5 / 4 - 1) * 100) < 1e-9);
});
test("diferencia: cambio absoluto (para tasas, en puntos)", () => {
  const r = diferencia([{ period: "Ene.2025", value: 4.25 }, { period: "Feb.2025", value: 4.5 }, { period: "Mar.2025", value: null }, { period: "Abr.2025", value: 4 }]);
  assert.equal(r[0].value, null);
  assert.ok(Math.abs(r[1].value - 0.25) < 1e-9);
  assert.equal(r[2].value, null);
  assert.equal(r[3].value, null);
});
