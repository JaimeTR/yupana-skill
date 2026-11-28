import test from "node:test";
import assert from "node:assert/strict";
import { parseArgs, applyCalc, calcWarnings } from "../../skills/yupana-peru/scripts/bcrp.mjs";

test("parseArgs: comando válido con varios códigos y cálculo", () => {
  assert.deepEqual(parseArgs(["get", "A1, B2", "2024-1", "2025-6", "--calc", "yoy"]), { cmd: "get", codes: ["A1", "B2"], from: "2024-1", to: "2025-6", calc: "yoy" });
});
test("parseArgs: fechas opcionales y --calc en cualquier posición", () => {
  assert.deepEqual(parseArgs(["get", "PN01270PM"]), { cmd: "get", codes: ["PN01270PM"], from: undefined, to: undefined, calc: null });
  assert.deepEqual(parseArgs(["get", "A1", "2016-9"]), { cmd: "get", codes: ["A1"], from: "2016-9", to: undefined, calc: null });
  assert.deepEqual(parseArgs(["get", "A1", "--calc", "prev", "2013-1", "2016-9"]), { cmd: "get", codes: ["A1"], from: "2013-1", to: "2016-9", calc: "prev" });
});
test("parseArgs: errores claros", () => {
  assert.throws(() => parseArgs([]), /Uso/);
  assert.throws(() => parseArgs(["get", "A1", "2013-1", "2016-9", "sobra"]), /Uso/);
  assert.throws(() => parseArgs(["get", "A1", "2024-1", "2025-6", "--calc", "xyz"]), /--calc/);
});
test("applyCalc: ma:3 y sin cálculo", () => {
  const pts = [{ period: "Ene.2024", value: 1 }, { period: "Feb.2024", value: 2 }, { period: "Mar.2024", value: 3 }];
  assert.equal(applyCalc(pts, null), null);
  assert.equal(applyCalc(pts, "ma:3")[2].value, 2);
});

test("parseArgs: search y --calc dif", () => {
  assert.deepEqual(parseArgs(["search", "inflación", "interanual"]), { cmd: "search", query: "inflación interanual" });
  assert.throws(() => parseArgs(["search"]), /Uso/);
  assert.equal(parseArgs(["get", "A1", "--calc", "dif"]).calc, "dif");
});
test("calcWarnings: avisa al calcular variación porcentual sobre una tasa, no sobre un índice", () => {
  const find = (c) => ({ TASA: { kind: "rate" }, IDX: { kind: "index" } }[c] ?? null);
  assert.equal(calcWarnings(["TASA"], "yoy", find).length, 1);
  assert.match(calcWarnings(["TASA"], "prev", find)[0], /--calc dif/);
  assert.equal(calcWarnings(["IDX"], "yoy", find).length, 0);
  assert.equal(calcWarnings(["TASA"], "dif", find).length, 0);
  assert.equal(calcWarnings(["TASA"], null, find).length, 0);
  assert.equal(calcWarnings(["DESCONOCIDA"], "yoy", find).length, 0);
});
