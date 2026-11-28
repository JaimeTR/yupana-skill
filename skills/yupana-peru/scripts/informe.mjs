#!/usr/bin/env node
// Genera el informe de coyuntura mensual (Markdown + evidencia + meta.json) con datos reales del BCRP.
// Uso: node scripts/informe.mjs [--hasta AAAA-MM] [--out carpeta]
// Sale con código 1 si alguna cifra del texto no coincide con la evidencia (no debe publicarse).
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchSeries, BcrpError } from "./lib/bcrp-client.mjs";
import { buildReport } from "./lib/informe.mjs";

export function parseArgs(argv) {
  const o = { until: undefined, out: undefined };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--hasta") o.until = argv[++i];
    else if (argv[i] === "--out") o.out = argv[++i];
    else throw new Error("Uso: informe.mjs [--hasta AAAA-MM] [--out carpeta]");
  }
  if (o.until !== undefined && !/^\d{4}-\d{1,2}$/.test(o.until)) throw new Error("--hasta debe tener el formato AAAA-MM");
  return o;
}

async function main() {
  try {
    const { until, out } = parseArgs(process.argv.slice(2));
    const pause = () => new Promise((r) => setTimeout(r, 600)); // cortesía con el servidor del BCRP
    const r = await buildReport({ until, fetchSeries: async (...a) => { await pause(); return fetchSeries(...a); } });
    const dir = path.resolve(out ?? `informe-${r.meta.period}`);
    await mkdir(path.join(dir, "evidencia"), { recursive: true });
    await writeFile(path.join(dir, "informe.md"), r.markdown);
    await writeFile(path.join(dir, "meta.json"), JSON.stringify(r.meta, null, 2) + "\n");
    for (const [name, data] of Object.entries(r.evidence)) await writeFile(path.join(dir, "evidencia", name), JSON.stringify(data, null, 2) + "\n");
    const v = r.verification;
    process.stdout.write(`Informe generado en ${dir}\n${v.verified}/${v.total} cifras verificadas.\n`);
    if (!v.ok) { for (const c of v.claims.filter((x) => x.status !== "verificada")) process.stderr.write(`SIN VERIFICAR línea ${c.line}: ${c.raw}\n`); process.stderr.write("No publiques este informe.\n"); process.exit(1); }
  } catch (e) { process.stderr.write(`Error: ${e.message}\n`); process.exit(e instanceof BcrpError ? 2 : 1); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
