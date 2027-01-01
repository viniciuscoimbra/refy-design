// O refy.design tem de tirar nota máxima na auditoria do próprio Refy (pedido do mantenedor,
// 01/01/2027): tokens 100 e acessibilidade 100. Lê o build como o refy_audit lê o site no ar
// (fetchSite: HTML servido da home e as folhas que ela liga), só que dos arquivos do build, sem rede.
// Roda no fim do build:site, dentro do seo-check; também serve sozinho:
//   node scripts/site-self-audit.mjs dist-site
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { auditSite } from "../tools/refy-agent/audit.mjs";
import { fetchSite } from "../tools/refy-agent/theme-extract.mjs";

const SITE = "https://refy.design/";

export async function selfAudit(dist) {
  const load = async (href) => {
    const url = new URL(href);
    if (url.origin !== new URL(SITE).origin) throw Error(`fora do site: ${href}`);
    const path = decodeURIComponent(url.pathname);
    const file = join(dist, path.endsWith("/") ? `${path}index.html` : path);
    if (!existsSync(file)) throw Error(`não está no build: ${path}`);
    return readFileSync(file, "utf8");
  };
  const site = await fetchSite(SITE, load);
  return auditSite(site);
}

/** Problemas que tiram a nota máxima, um por linha. Vazio quando tokens e acessibilidade dão 100. */
export function belowMax(report) {
  const problems = [];
  const { tokens, accessibility } = report.criteria;
  if (report.sources.failed.length) problems.push(`folha que não abriu no build: ${report.sources.failed.join("; ")}`);
  if (!tokens.measured || tokens.conforming !== tokens.total)
    problems.push(`tokens ${tokens.conforming}/${tokens.total} (${tokens.score}): ${tokens.breakdown.literal} literal(is), ${tokens.breakdown.ownVariable} variável(is) própria(s)`, ...tokens.examples.map((e) => `  literal: ${e}`), ...(tokens.ownVariables ?? []).map((v) => `  variável própria: ${v.name} (${v.uses} uso(s))`));
  if (!accessibility.measured || accessibility.score !== 100) problems.push(`acessibilidade ${accessibility.score}: ${JSON.stringify(accessibility.checks ?? accessibility).slice(0, 400)}`);
  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = await selfAudit(resolve(process.argv[2] ?? "dist-site"));
  const problems = belowMax(report);
  console.log(`site-self-audit: ${report.grade.letter} ${report.grade.score} (tokens ${report.criteria.tokens.score}, acessibilidade ${report.criteria.accessibility.score})`);
  if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
}
