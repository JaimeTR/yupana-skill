// Interpreta los nombres de periodo que devuelve BCRPData.
// Formatos observados en respuestas reales de la API: mensual "Ene.2020"; trimestral "T1.2020" o "T3.26";
// anual "2020"; diario "27.Nov.26". Cualquier otro formato devuelve null (nunca se adivina).

const MESES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, set: 9, sep: 9, oct: 10, nov: 11, dic: 12,
  jan: 1, apr: 4, aug: 8, dec: 12 };

const year2 = (yy) => (yy >= 50 ? 1900 + yy : 2000 + yy); // 2 dígitos: 50-99 -> 19xx, 00-49 -> 20xx
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function parsePeriod(name) {
  const s = String(name).trim();
  let d = s.match(/^(\d{2})\.([A-Za-zñÑ]{3})\.(\d{2}|\d{4})$/);
  if (d) {
    const month = MESES[d[2].toLowerCase()], day = Number(d[1]);
    if (month && day >= 1 && day <= DAYS[month - 1]) {
      const year = d[3].length === 2 ? year2(Number(d[3])) : Number(d[3]);
      return { freq: "D", year, index: month * 100 + day, key: `${year}-${String(month).padStart(2, "0")}-${d[1]}` };
    }
    return null;
  }
  let m = s.match(/^([A-Za-zñÑ]{3})\.(\d{4})$/);
  if (m) {
    const month = MESES[m[1].toLowerCase()];
    if (month) return { freq: "M", year: Number(m[2]), index: month, key: `${m[2]}-${String(month).padStart(2, "0")}` };
  }
  m = s.match(/^T([1-4])\.(\d{4}|\d{2})$/i);
  if (m) { const year = m[2].length === 2 ? year2(Number(m[2])) : Number(m[2]); return { freq: "Q", year, index: Number(m[1]), key: `${year}-Q${m[1]}` }; }
  m = s.match(/^(\d{4})$/);
  if (m) return { freq: "A", year: Number(m[1]), index: 1, key: m[1] };
  return null;
}

export const PERIODS_PER_YEAR = { M: 12, Q: 4, A: 1 };
