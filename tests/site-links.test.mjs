// Arquitetura de informação do site (scripts/site-links-check.mjs): indústria de cada template,
// link interno quebrado, página órfã e profundidade desde a home. Até 12/2026 a trilha do template
// parava em "Templates / Conteúdo", sem link, e as categorias por função não tinham página.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkHiddenTemplates, checkLinkGraph, checkTemplateIndustries, readTemplateIndustries } from "../scripts/site-links-check.mjs";
import { readTemplateIds, readTemplateSlugs } from "../scripts/template-slugs-check.mjs";
import { templateSince } from "../scripts/template-index.mjs";

const data = readTemplateIndustries();
const ids = readTemplateIds();
const graph = (edges) => ({ routes: new Set(Object.keys(edges)), outgoing: new Map(Object.entries(edges)) });

test("todo template do catálogo tem indústria, e cada indústria tem slug, nome e descrição nos três idiomas", () => {
  assert.ok(ids.length >= 78);
  assert.deepEqual(checkTemplateIndustries(ids, data), []);
  assert.equal(data.templates["feed-01"], "social");
  assert.equal(data.templates["login-01"], "conta-e-acesso");
  assert.equal(data.templates["board-01"], "produtividade");
  assert.equal(data.templates["dashboard-01"], "saas-e-dados");
});

test("os 15 templates das versões seguintes já chegam com indústria", () => {
  for (const id of ["card-bill-01", "investments-01", "order-rating-01", "stay-01", "trips-01", "customer-01", "store-home-01", "travel-home-01", "delivery-home-01", "streaming-home-01", "title-01", "player-01", "profiles-01", "stories-01", "challenge-01"]) {
    assert.ok(data.templates[id], `${id} sem indústria`);
  }
});

test("recusa template sem indústria e indústria inexistente; aceita entrada de template que ainda não existe", () => {
  const broken = { ...data, templates: { ...data.templates } };
  delete broken.templates["feed-01"];
  broken.templates["login-01"] = "jogos";
  const problems = checkTemplateIndustries(ids, broken);
  assert.ok(problems.some((p) => p.startsWith("feed-01: template sem indústria")));
  assert.ok(problems.some((p) => p.startsWith("login-01: indústria jogos")));
  const ahead = { ...data, templates: { ...data.templates, "kiosk-01": "e-commerce" } };
  assert.deepEqual(checkTemplateIndustries(ids, ahead), []);
});

test("recusa descrição de indústria fora de 120 a 160 caracteres", () => {
  const short = { ...data, industries: data.industries.map((i) => (i.key === "social" ? { ...i, description: { ...i.description, pt: "Telas sociais." } } : i)) };
  assert.ok(checkTemplateIndustries(ids, short).some((p) => p.startsWith("social: descrição pt")));
});

test("cada indústria tem capa escolhida, da própria indústria; recusa capa de outra indústria", () => {
  const cover = Object.fromEntries(data.industries.map((i) => [i.key, i.cover]));
  assert.equal(cover.mobilidade, "ride-tracking-01");
  assert.equal(cover.saude, "doctor-search-01");
  const wrong = { ...data, industries: data.industries.map((i) => (i.key === "saude" ? { ...i, cover: "feed-01" } : i)) };
  assert.ok(checkTemplateIndustries(ids, wrong).some((p) => p === "saude: a capa feed-01 não é desta indústria"));
  const missing = { ...data, industries: data.industries.map((i) => (i.key === "saude" ? { ...i, cover: undefined } : i)) };
  assert.ok(checkTemplateIndustries(ids, missing).some((p) => p.startsWith("saude: sem capa")));
});

test("recusa link quebrado, página órfã e página a mais de 3 cliques; o vizinho a 3 cliques passa", () => {
  const ok = graph({ "/": ["/templates"], "/templates": ["/templates/categorias"], "/templates/categorias": ["/templates/categorias/social"], "/templates/categorias/social": ["/templates"] });
  assert.deepEqual(checkLinkGraph(ok), []);
  const deep = graph({ "/": ["/a"], "/a": ["/b"], "/b": ["/c"], "/c": ["/d"], "/d": [] });
  assert.ok(checkLinkGraph(deep).some((p) => p.message.includes("/d fica a 4 cliques")));
  const orphan = graph({ "/": [], "/sozinha": ["/"] });
  const problems = checkLinkGraph(orphan);
  assert.ok(problems.some((p) => p.message.startsWith("página órfã") && p.file === "/sozinha"));
  const broken = graph({ "/": ["/nao-existe", "/llms.txt"] });
  const found = checkLinkGraph({ ...broken, fileExists: (path) => path === "/llms.txt" });
  assert.deepEqual(found.map((p) => p.message), ["link interno quebrado: /nao-existe não existe no build"]);
});

test("a versão de entrada de cada template sai das linhas Template(s) de Added, nunca de um conserto", () => {
  const changelog = `## [Unreleased]\n\n## [1.2.0] - 2026-12-02\n\n### Added\n\n- Templates for travel: Trips (\`trips-01\`).\n\n### Fixed\n\n- The Feed template (\`feed-01\`) keeps its edge.\n\n## [1.1.0] - 2026-12-01\n\n### Added\n\n- Template \`feed-01\` (Photo feed).\n`;
  assert.deepEqual(templateSince(changelog), { "feed-01": "1.1.0", "trips-01": "1.2.0" });
  const onlyFix = `## [1.3.0] - 2026-12-03\n\n### Fixed\n\n- The Week template (\`week-01\`) shows Sunday.\n`;
  assert.deepEqual(templateSince(onlyFix), {});
});

test("template fora da vitrine responde 302 para a indústria nos três idiomas; o 301 de quem mudou de vez continua 301", () => {
  const slugs = readTemplateSlugs();
  const only = { ...data, hidden: { "course-01": "O dono reprovou a trilha de lições; volta com o conteúdo novo." } };
  const ok = [
    ["/templates/meus-cursos", "/templates/categorias/educacao", "302"],
    ["/en/templates/my-courses", "/en/templates/categories/education", "302"],
    ["/es/plantillas/mis-cursos", "/es/plantillas/categorias/educacion", "302"],
    ["/templates/course-01", "/templates/categorias/educacao", "302"],
    ["/templates/modules-01", "/templates/pagina-do-curso", "301"],
  ];
  assert.deepEqual(checkHiddenTemplates({ data: only, slugs, redirects: ok, routes: new Set(["/templates/pagina-do-curso"]) }), []);
  // 301 no lugar do 302: o robô esqueceria o endereço que vai voltar.
  const permanent = ok.map((line) => (line[0] === "/templates/meus-cursos" ? [line[0], line[1], "301"] : line));
  assert.ok(checkHiddenTemplates({ data: only, slugs, redirects: permanent, routes: new Set() }).some((p) => p.startsWith("/templates/meus-cursos: devia responder 302")));
  // Sem linha, com página no build ou no llms.txt.
  const problems = checkHiddenTemplates({ data: only, slugs, redirects: ok.slice(1), routes: new Set(["/templates/meus-cursos"]), llms: "- [Meus cursos](https://refy.design/templates/meus-cursos.md): x" });
  assert.ok(problems.some((p) => p === "/templates/meus-cursos: template fora da vitrine sem redirecionamento para /templates/categorias/educacao"));
  assert.ok(problems.some((p) => p.includes("com página no build")));
  assert.ok(problems.some((p) => p.includes("no llms.txt")));
  // 302 de quem não está fora da vitrine.
  const stray = [...ok, ["/templates/feed-01", "/templates/categorias/social", "302"]];
  assert.ok(checkHiddenTemplates({ data: only, slugs, redirects: stray, routes: new Set() }).some((p) => p.startsWith("/templates/feed-01: 302")));
});

test("template fora da vitrine não pode ser capa e precisa do motivo escrito", () => {
  const cover = { ...data, hidden: { "video-lesson-01": "Tela em revisão até a versão seguinte chegar." } };
  assert.ok(checkTemplateIndustries(ids, cover).some((p) => p === "educacao: a capa video-lesson-01 está fora da vitrine"));
  const mute = { ...data, hidden: { "course-01": "" } };
  assert.ok(checkHiddenTemplates({ data: mute, slugs: readTemplateSlugs(), redirects: [], routes: new Set() }).some((p) => p.startsWith("course-01: fora da vitrine sem o motivo")));
  assert.equal(data.industries.find((i) => i.key === "educacao").cover, "video-lesson-01");
  // Meus cursos (course-01) voltou à vitrine com a Educação refeita (1.44.0): nada fica de fora agora.
  assert.deepEqual(data.hidden, {});
});

test("o cartão de cada indústria tem frase própria de até 90 caracteres, sem repetir \"em React\"", () => {
  for (const industry of data.industries) for (const locale of ["pt", "en", "es"]) {
    const summary = industry.summary[locale];
    assert.ok(summary.length > 0 && summary.length <= 90, `${industry.key} ${locale}: ${summary.length}`);
    assert.doesNotMatch(summary, /React|Templates? de|Plantillas de/);
  }
  const long = { ...data, industries: data.industries.map((i) => (i.key === "social" ? { ...i, summary: { ...i.summary, en: "Social app templates in React: a photo feed with likes and comments, a profile with a grid." } } : i)) };
  const problems = checkTemplateIndustries(ids, long);
  assert.ok(problems.some((p) => p.startsWith("social: frase do cartão en com 91")));
  assert.ok(problems.some((p) => p.startsWith("social: frase do cartão en com travessão ou \"React\"")));
});
