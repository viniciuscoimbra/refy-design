// Índice leve dos templates para o site (src/pages/RefySitePage/templateIndex.json): nome nos três
// idiomas, famílias que a tela usa e a versão em que ela entrou. A home, a lista de templates, as
// páginas de indústria e a ficha de cada componente ("Aparece nas telas") leem daqui, porque o
// registro (blockRegistry.tsx) leva o código de cada tela e passa de 1 MB.
// A versão sai do CHANGELOG: a mais antiga em que o id aparece numa linha "Template(s)" de
// "### Added". Template sem essa linha fica sem versão, e o site não o chama de novo.
// Uso: node scripts/template-index.mjs          grava o índice a partir de ai/catalog.json
//      node scripts/template-index.mjs --check  reprova se o índice gravado não bate (seo-check)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const INDEX_FILE = "src/pages/RefySitePage/templateIndex.json";
// A parte que a home e o roteador usam: slug de cada indústria e as telas da versão mais nova. A home
// tem orçamento de 256.000 B gzip de JS (tests/site-home-budget.spec.ts) e não leva o índice inteiro.
export const ROUTES_FILE = "src/pages/RefySitePage/templateRoutes.json";

/** Versão em que cada template entrou, lida das seções "### Added" do CHANGELOG. */
export function templateSince(changelog) {
  const since = {};
  const sections = changelog.split(/^## /m).slice(1);
  // Do mais antigo para o mais novo: a primeira versão que cita o id é a da entrada.
  for (const section of sections.reverse()) {
    const version = /^\[(\d+\.\d+\.\d+)\]/.exec(section)?.[1];
    if (!version) continue;
    const added = /### Added\n([\s\S]*?)(?=\n### |$)/.exec(section)?.[1] ?? "";
    for (const line of added.split("\n")) {
      if (!/^- Templates?\b/.test(line)) continue;
      for (const [, id] of line.matchAll(/`([a-z]+(?:-[a-z]+)*-\d\d)`/g)) since[id] ??= version;
    }
  }
  return since;
}

export function buildTemplateIndex(root = ".") {
  const catalog = JSON.parse(readFileSync(join(root, "ai/catalog.json"), "utf8"));
  const since = templateSince(readFileSync(join(root, "CHANGELOG.md"), "utf8"));
  // Peça da composição que não é família (StatGroup, ToastRegion, "D3Chart (geo)") → família que tem
  // a ficha, pela API documentada de cada família. A mesma regra do build (scripts/site-seo.mjs).
  const families = new Set(catalog.components.map((c) => c.id));
  const memberFamily = new Map();
  for (const id of families) {
    const file = join(root, `ai/components/${id}.json`);
    if (!existsSync(file)) continue;
    for (const member of JSON.parse(readFileSync(file, "utf8")).api ?? []) if (!families.has(member.name) && !memberFamily.has(member.name)) memberFamily.set(member.name, id);
  }
  const members = {};
  for (const t of catalog.templates) {
    for (const piece of t.pieces ?? []) {
      const name = piece.replace(/\s*\(.*\)$/, "");
      if (!families.has(name) && memberFamily.has(name)) members[name] = memberFamily.get(name);
    }
  }
  return {
    templates: Object.fromEntries(
      catalog.templates.map((t) => [
        t.id,
        {
          title: { pt: t.locales?.pt?.title ?? t.title, en: t.title, es: t.locales?.es?.title ?? t.title },
          families: [...new Set(t.families ?? [])],
          ...(since[t.id] ? { since: since[t.id] } : {}),
        },
      ]),
    ),
    members: Object.fromEntries(Object.entries(members).sort(([a], [b]) => a.localeCompare(b))),
  };
}

const serialize = (index) => `${JSON.stringify(index, null, 2)}\n`;

/** Data de cada versão no CHANGELOG ("## [1.43.0] - 2026-12-28"). */
export function releaseDates(changelog) {
  return Object.fromEntries([...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d\d-\d\d)/gm)].map(([, version, date]) => [version, date]));
}

// "Novos" é uma lista só, a mesma na home e em /templates: as telas das três últimas versões que
// trouxeram tela, da mais nova para a mais antiga. A data é a da mais antiga dessas versões, para
// o site dizer "desde 27 de dezembro" em vez do número da versão, que é linguagem de quem mantém.
export const FRESH_VERSIONS = 3;

export function buildTemplateRoutes(index, root = ".") {
  const { industries, hidden = {}, templates } = JSON.parse(readFileSync(join(root, "src/pages/RefySitePage/templateIndustries.json"), "utf8"));
  const dates = releaseDates(readFileSync(join(root, "CHANGELOG.md"), "utf8"));
  // Template fora da vitrine não conta como tela nova; o roteador leva o endereço dele à indústria.
  const shown = Object.entries(index.templates).filter(([id]) => !(id in hidden));
  const compare = (a, b) => b.localeCompare(a, undefined, { numeric: true });
  const versions = [...new Set(shown.map(([, t]) => t.since).filter(Boolean))].sort(compare).slice(0, FRESH_VERSIONS);
  const fresh = shown.filter(([, t]) => versions.includes(t.since)).sort(([, a], [, b]) => compare(a.since, b.since));
  return {
    industries: Object.fromEntries(industries.map((i) => [i.key, i.slug])),
    // A home mostra só as três primeiras, com o nome; das outras basta o id (orçamento de JS da home).
    fresh: versions.length ? { from: dates[versions.at(-1)], ids: fresh.map(([id]) => id), first: fresh.slice(0, 3).map(([id, t]) => ({ id, title: t.title })) } : null,
    hidden: Object.fromEntries(Object.keys(hidden).map((id) => [id, templates[id]])),
    // Indústria principal de cada tela do catálogo: o segundo trecho do endereço da tela
    // (/templates/viagem/escolha-de-assento). A home monta os links das telas com ela.
    templates: Object.fromEntries(Object.keys(index.templates).filter((id) => templates[id]).map((id) => [id, templates[id]])),
  };
}

/** Problemas do índice gravado; vazio quando ele bate com o catálogo e o CHANGELOG. */
export function checkTemplateIndex(root = ".") {
  const index = buildTemplateIndex(root);
  const problems = [];
  if (readFileSync(join(root, INDEX_FILE), "utf8") !== serialize(index)) problems.push(`${INDEX_FILE} não bate com ai/catalog.json e o CHANGELOG; rode node scripts/template-index.mjs`);
  if (readFileSync(join(root, ROUTES_FILE), "utf8") !== serialize(buildTemplateRoutes(index, root))) problems.push(`${ROUTES_FILE} não bate com o índice e templateIndustries.json; rode node scripts/template-index.mjs`);
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const problems = checkTemplateIndex();
    if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
    console.log("template-index: em dia");
  } else {
    const index = buildTemplateIndex();
    writeFileSync(INDEX_FILE, serialize(index));
    writeFileSync(ROUTES_FILE, serialize(buildTemplateRoutes(index)));
    console.log(`template-index: ${Object.keys(index.templates).length} templates, ${Object.values(index.templates).filter((t) => t.since).length} com versão, ${Object.keys(index.members).length} peças que não são família`);
  }
}
