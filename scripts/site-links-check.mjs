// Regras de arquitetura de informação do site, usadas pelo seo-check no build e pelo teste
// tests/site-links.test.mjs. Até 12/2026 o build só conferia link para endereço que redireciona:
// a trilha do template parava na categoria, as categorias não tinham página e nada media se uma
// página tinha link de entrada ou quantos cliques a separavam da home.
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Páginas de entrada, uma por idioma. */
const ROOTS = ["/", "/en", "/es"];
export const MAX_DEPTH = 3;

/**
 * Problemas do grafo de links internos do build.
 * routes: rotas indexáveis (/templates, /en/templates/photo-feed); outgoing: rota → links internos da
 * página; redirects: origem → destino do _redirects; fileExists: arquivo do build (llms.txt, .md).
 */
export function checkLinkGraph({ routes, outgoing, redirects = new Map(), fileExists = () => false }) {
  const problems = [];
  const broken = new Map();
  for (const [from, links] of outgoing) {
    for (const to of links) {
      if (routes.has(to) || redirects.has(to) || broken.has(to)) continue;
      // Arquivo com extensão (llms.txt, prévia .webp, versão .md) vale se existe no build.
      if (/\.[a-z0-9]+$/i.test(to) && fileExists(to)) continue;
      broken.set(to, from);
    }
  }
  for (const [to, from] of broken) problems.push({ file: from, message: `link interno quebrado: ${to} não existe no build` });

  const incoming = new Map([...routes].map((route) => [route, 0]));
  for (const [from, links] of outgoing) for (const to of new Set(links)) if (to !== from && incoming.has(to)) incoming.set(to, incoming.get(to) + 1);
  for (const [route, count] of incoming) if (!ROOTS.includes(route) && count === 0) problems.push({ file: route, message: `página órfã: nenhuma página do site tem link para ${route}` });

  // Cliques desde a home do mesmo idioma: busca em largura pelos links de cada página.
  const depth = new Map();
  const queue = ROOTS.filter((root) => routes.has(root)).map((root) => [root, 0]);
  for (const [root] of queue) depth.set(root, 0);
  while (queue.length) {
    const [route, level] = queue.shift();
    for (const to of outgoing.get(route) ?? []) {
      if (!routes.has(to) || depth.has(to)) continue;
      depth.set(to, level + 1);
      queue.push([to, level + 1]);
    }
  }
  for (const route of routes) {
    if (!depth.has(route)) problems.push({ file: route, message: `fora do alcance da home: nenhum caminho de links leva a ${route}` });
    else if (depth.get(route) > MAX_DEPTH) problems.push({ file: route, message: `${route} fica a ${depth.get(route)} cliques da home (máximo ${MAX_DEPTH})` });
  }
  return problems;
}

export function readTemplateIndustries(root = ".") {
  return JSON.parse(readFileSync(join(root, "src/pages/RefySitePage/templateIndustries.json"), "utf8"));
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/**
 * Problemas do mapa de indústrias: todo template do catálogo com uma indústria que existe, slug e
 * nome nos três idiomas, descrição de 120 a 160 caracteres, frase do cartão de até 90, sem slug
 * repetido no mesmo idioma.
 * Entrada de template que ainda não existe é aceita, como no mapa de endereços.
 */
export function checkTemplateIndustries(ids, data = readTemplateIndustries()) {
  const problems = [];
  const keys = new Set();
  const seen = { pt: new Set(), en: new Set(), es: new Set() };
  for (const industry of data.industries) {
    keys.add(industry.key);
    if (industry.slug?.pt !== industry.key) problems.push(`${industry.key}: a chave tem de ser o slug em português`);
    for (const locale of ["pt", "en", "es"]) {
      const slug = industry.slug?.[locale];
      if (!slug || !SLUG.test(slug)) problems.push(`${industry.key}: slug ${locale} inválido (${slug})`);
      else if (seen[locale].has(slug)) problems.push(`${industry.key}: slug ${locale} repetido (${slug})`);
      else seen[locale].add(slug);
      if (!industry.name?.[locale]) problems.push(`${industry.key}: sem nome em ${locale}`);
      const description = industry.description?.[locale] ?? "";
      if (description.length < 120 || description.length > 160) problems.push(`${industry.key}: descrição ${locale} com ${description.length} caracteres (120 a 160)`);
      if (/[—–]/.test(description)) problems.push(`${industry.key}: descrição ${locale} com travessão`);
    }
    // Capa da página de categorias: escolhida à mão (12/2026: a primeira tela de Mobilidade era um mapa
    // quase vazio), e tem de ser uma tela publicada da própria indústria.
    if (!industry.cover) problems.push(`${industry.key}: sem capa (cover) em templateIndustries.json`);
    else if (data.templates[industry.cover] !== industry.key) problems.push(`${industry.key}: a capa ${industry.cover} não é desta indústria`);
    else if (!ids.includes(industry.cover)) problems.push(`${industry.key}: a capa ${industry.cover} ainda não está no catálogo`);
    else if (industry.cover in (data.hidden ?? {})) problems.push(`${industry.key}: a capa ${industry.cover} está fora da vitrine`);
    for (const locale of ["pt", "en", "es"]) {
      // Frase do cartão na página de categorias: curta, própria da indústria e sem repetir o título.
      const summary = industry.summary?.[locale] ?? "";
      if (!summary || summary.length > 90) problems.push(`${industry.key}: frase do cartão ${locale} com ${summary.length} caracteres (1 a 90)`);
      if (/[—–]/.test(summary) || /\bReact\b/.test(summary)) problems.push(`${industry.key}: frase do cartão ${locale} com travessão ou "React"`);
    }
  }
  for (const id of Object.keys(data.hidden ?? {})) if (!data.templates[id]) problems.push(`${id}: fora da vitrine, mas sem indústria no mapa`);
  for (const id of ids) {
    const key = data.templates[id];
    if (!key) problems.push(`${id}: template sem indústria`);
    else if (!keys.has(key)) problems.push(`${id}: indústria ${key} não existe`);
  }
  return problems;
}

// Endereço de template e de indústria em cada idioma, como o roteador do site (templateRoutes.ts).
const TEMPLATE_BASE = { pt: "/templates", en: "/en/templates", es: "/es/plantillas" };
const CATEGORIES = { pt: "categorias", en: "categories", es: "categorias" };

/**
 * Templates fora da vitrine (hidden em templateIndustries.json, 12/2026: o dono reprovou a trilha de
 * lições e a tela volta com conteúdo novo). Cada um precisa de motivo escrito, não pode ser capa, não
 * tem página nem linha no sitemap ou no llms.txt, e o endereço no idioma responde 302 para a página da
 * indústria dele. O 302 é só deles: endereço que mudou de vez responde 301.
 * redirects: linhas do _redirects como [origem, destino, status]; routes: rotas indexáveis do build.
 */
export function checkHiddenTemplates({ data = readTemplateIndustries(), slugs, redirects, routes, llms = "" }) {
  const problems = [];
  const hidden = data.hidden ?? {};
  const byKey = new Map(data.industries.map((industry) => [industry.key, industry]));
  const expected = new Map();
  for (const [id, reason] of Object.entries(hidden)) {
    if (typeof reason !== "string" || reason.trim().length < 20) problems.push(`${id}: fora da vitrine sem o motivo escrito em templateIndustries.json`);
    const industry = byKey.get(data.templates[id]);
    if (!industry) { problems.push(`${id}: fora da vitrine sem indústria`); continue; }
    if (data.industries.some((item) => item.cover === id)) problems.push(`${id}: fora da vitrine e capa de ${industry.key}`);
    for (const locale of ["pt", "en", "es"]) {
      const slug = slugs[id]?.[locale];
      if (!slug) continue;
      const from = `${TEMPLATE_BASE[locale]}/${slug}`;
      const to = `${TEMPLATE_BASE[locale]}/${CATEGORIES[locale]}/${industry.slug[locale]}`;
      expected.set(from, to);
      if (routes.has(from)) problems.push(`${from}: template fora da vitrine com página no build`);
      if (llms.includes(`${from})`) || llms.includes(`${from}.md)`)) problems.push(`${from}: template fora da vitrine no llms.txt`);
    }
  }
  const lines = new Map(redirects.map(([from, to, status]) => [from, { to, status }]));
  for (const [from, to] of expected) {
    const line = lines.get(from);
    if (!line) problems.push(`${from}: template fora da vitrine sem redirecionamento para ${to}`);
    else if (line.status !== "302" || line.to !== to) problems.push(`${from}: devia responder 302 para ${to}, responde ${line.status} para ${line.to}`);
  }
  const hiddenTargets = new Set(expected.values());
  for (const [from, to, status] of redirects) {
    if (status !== "302") continue;
    if (!hiddenTargets.has(to)) problems.push(`${from}: 302 para ${to}, que não é a indústria de um template fora da vitrine; endereço que mudou de vez responde 301`);
  }
  return problems;
}
