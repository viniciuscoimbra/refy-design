// Auditoria de conformidade com o refy (viniciuscoimbra/refy-design#23): critérios públicos numa
// fonte só, nota só com medida, "não medido" no lugar de chute e selo gerado do relatório guardado.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { auditFolder, auditSite, badgeSvg, CRITERIA, gradeOf } from "../tools/refy-agent/audit.mjs";
import { handle } from "../tools/refy-agent/mcp-server.mjs";
import { REMOTE } from "../tools/refy-agent/remote.mjs";
import { fetchSite } from "../tools/refy-agent/theme-extract.mjs";

const root = new URL("../", import.meta.url).pathname;
const foundations = JSON.parse(readFileSync(join(root, "src/tokens/foundations.tokens.json"), "utf8"));
const refyNames = [...new Set(["base", "light", "dark", "editorial"].flatMap((g) => Object.keys(foundations[g] ?? {}).filter((k) => !k.startsWith("$"))))];
const CONTRACT = `:root{${refyNames.map((n) => `--${n}:1px`).join(";")}}`;
const rules = (n, value) => Array.from({ length: n }, (_, i) => `.c${i}{color:${value}}`).join("");
const PAGE = `<!doctype html><html lang="pt-BR"><head><title>Taxas</title><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body><a href="/">Início</a><button>Buscar</button><label for="q">Busca</label><input id="q"><img src="a.png" alt="Gráfico"></body></html>`;
const site = (over = {}) => ({ url: "https://exemplo.test/", html: PAGE, css: [CONTRACT + rules(30, "var(--ink-1)")], stylesheets: ["https://exemplo.test/a.css"], failed: [], skipped: 0, ...over });

test("os critérios vêm de audit-criteria.json e a nota usa os pesos de lá (AUD-01)", async () => {
  const file = JSON.parse(readFileSync(join(root, "tools/refy-agent/audit-criteria.json"), "utf8"));
  assert.deepEqual(CRITERIA, file);
  const report = await auditSite(site({ css: [CONTRACT + rules(20, "var(--ink-1)") + rules(20, "#333").replace(/\.c/g, ".d")] }));
  const tokens = report.criteria.tokens, a11y = report.criteria.accessibility;
  assert.equal(tokens.conforming, 20);
  assert.equal(tokens.total, 40);
  const weight = (id) => file.criteria.find((c) => c.id === id).weight;
  const expected = (tokens.score * weight("tokens") + a11y.score * weight("accessibility")) / (weight("tokens") + weight("accessibility"));
  assert.equal(report.grade.score, Math.round(expected * 10) / 10);
  assert.equal(report.grade.letter, gradeOf(report.grade.score));
  assert.deepEqual(report.grade.coverage, { measured: 2, total: 3 });
});

test("sem o contrato de tokens do refy não há nota, mesmo com nomes parecidos (AUD-02)", async () => {
  const report = await auditSite(site({ css: [":root{--primary:#000;--radius-md:8px;--text-sm:14px}" + rules(30, "var(--primary)")] }));
  assert.equal(report.grade, null);
  assert.equal(report.contract.found, false);
  assert.match(report.gradeReason, /contract/i);
});

test("literal solto não conta como conforme e apelido para token conta (AUD-03)", async () => {
  const css = CONTRACT + ":root{--marca:var(--primary);--solto:#c00}" + rules(20, "var(--ink-1)") +
    ".x{color:#333}.y{color:var(--marca)}.z{background:var(--solto)}.w{border:1px solid}.v{border-radius:50%}" +
    "@font-face{font-family:Local;src:url(a.woff2)}";
  const report = await auditSite(site({ css: [css], html: PAGE.replace("<a href", '<p style="color:red">x</p><a href') }));
  const t = report.criteria.tokens;
  assert.equal(t.breakdown.literal, 3, "#333 na folha, red no style= e --solto, que é uma cor solta");
  assert.equal(t.breakdown.alias, 1);
  assert.equal(t.breakdown.ownVariable, 0);
  assert.equal(t.breakdown.neutral, 1, "raio 50% desenha círculo");
  assert.equal(t.total, 25, "border sem cor e @font-face ficam fora");
  assert.ok(t.examples.some((e) => e.includes("#333")));
});

test("pela URL o critério de famílias não é medido (AUD-04)", async () => {
  const report = await auditSite(site());
  assert.equal(report.criteria.families.measured, false);
  assert.ok(report.criteria.families.reason.length > 20);
});

test("na pasta, famílias do refy contam contra controles crus (AUD-04)", async () => {
  const dir = mkdtempSync(join(tmpdir(), "refy-audit-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@refy-design/web": "^1.0.0" } }));
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src/App.tsx"), `import { Button, TextField as Campo } from "@refy-design/web";
export const App = () => <main><Button>Ok</Button><Button>Sair</Button><Campo label="Nome" /><Campo label="E-mail" /><button>cru</button><input /></main>;`);
  writeFileSync(join(dir, "src/app.css"), rules(25, "var(--ink-1)") + ".e{color:#fff}");
  mkdirSync(join(dir, "node_modules/x"), { recursive: true });
  writeFileSync(join(dir, "node_modules/x/a.css"), rules(50, "#000"));
  const report = await auditFolder(dir, ".");
  assert.equal(report.contract.found, true, "a dependência do pacote vale como contrato");
  assert.equal(report.criteria.families.conforming, 4);
  assert.equal(report.criteria.families.total, 6);
  assert.equal(report.criteria.tokens.total, 26, "node_modules fica fora");
  assert.equal(report.criteria.accessibility.measured, false, "pasta sem HTML não mede acessibilidade");
  assert.equal(report.grade, null);
  assert.throws(() => auditFolder(dir, "../"), /outside/i);
});

test("checagens de acessibilidade contam o que falta (AUD-05)", async () => {
  const html = PAGE.replace('alt="Gráfico"', "").replace("<button>Buscar</button>", "<button></button><button>Ir</button>") + '<p id="q"></p>';
  const checks = (await auditSite(site({ html }))).criteria.accessibility.checks;
  assert.deepEqual(checks["image-alt"], { ok: 0, applicable: 1 });
  assert.deepEqual(checks["button-name"], { ok: 1, applicable: 2 });
  assert.deepEqual(checks["unique-id"], { ok: 0, applicable: 2 });
  assert.deepEqual(checks.lang, { ok: 1, applicable: 1 });
  assert.deepEqual((await auditSite(site())).criteria.accessibility.notMeasured, ["contrast"]);
  const blocked = await auditSite(site({ html: PAGE.replace("initial-scale=1", "initial-scale=1, user-scalable=no") }));
  assert.deepEqual(blocked.criteria.accessibility.checks.zoom, { ok: 0, applicable: 1 });
});

test("página vazia de app sai não medido, nunca 100% (AUD-06)", async () => {
  const report = await auditSite(site({ html: '<!doctype html><html><head></head><body><div id="root"></div></body></html>', css: [CONTRACT] }));
  assert.equal(report.grade, null);
  assert.equal(report.criteria.tokens.measured, false);
  assert.match(report.gradeReason, /not measured/i);
});

test("relatório traz hashes, folhas que falharam, as que ficaram de fora e o comando (AUD-08)", async () => {
  const report = await auditSite(site({ failed: ["https://exemplo.test/b.css: 404"], skipped: 3 }));
  assert.match(report.sources.html.sha256, /^[0-9a-f]{64}$/);
  assert.match(report.sources.stylesheets[0].sha256, /^[0-9a-f]{64}$/);
  assert.deepEqual(report.sources.failed, ["https://exemplo.test/b.css: 404"]);
  assert.equal(report.sources.skipped, 3);
  assert.equal(report.methodVersion, CRITERIA.methodVersion);
  assert.match(report.reproduce, /refy audit https:\/\/exemplo\.test\//);
  assert.equal(report.target.reading, "served-html");
});

test("o selo mostra a nota, a cobertura, a data e a versão do relatório, sem script nem fonte externa (AUD-09)", async () => {
  const report = { ...(await auditSite(site())), date: "2026-12-30", measuredWith: { package: "@refy-design/web", version: "9.9.9" } };
  const svg = badgeSvg(report);
  assert.ok(svg.includes(`>${report.grade.letter}<`));
  assert.ok(svg.includes("2/3"));
  assert.ok(svg.includes("2026-12-30"));
  assert.ok(svg.includes("refy 9.9.9"));
  assert.match(svg, /<title>[^<]*refy[^<]*<\/title>/);
  assert.doesNotMatch(svg, /<script|@import|url\(|href="http/i);
  assert.throws(() => badgeSvg({ ...report, grade: null }), /grade/i);
});

for (const [label, mode] of [["local", undefined], ["remoto", REMOTE]]) {
  test(`refy_audit (${label}) lê a URL pelas guardas e devolve o relatório (AUD-07)`, async () => {
    const seen = [];
    const fetchSiteStub = async (url) => { seen.push(url); return site({ url }); };
    const reply = await handle({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "refy_audit", arguments: { url: "https://exemplo.test/" } } }, { ...(mode ?? { remote: false }), fetchSite: fetchSiteStub });
    assert.ok(!reply.isError, reply.content?.[0]?.text);
    assert.deepEqual(seen, ["https://exemplo.test/"]);
    assert.ok(reply.structuredContent.grade.letter);
    assert.match(reply.structuredContent.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(reply.structuredContent.criteriaPage, "https://refy.design/docs/auditoria-de-conformidade");
    const tools = (await handle({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }, mode)).tools;
    const tool = tools.find((t) => t.name === "refy_audit");
    assert.equal(tool.annotations.openWorldHint, true);
    assert.equal("folder" in tool.inputSchema.properties, label === "local");
  });
}

test("o remoto recusa página grande demais para o Worker e diz como rodar no computador", async () => {
  const big = async (url) => site({ url, css: [CONTRACT + rules(30, "var(--ink-1)") + " ".repeat(700 * 1024)] });
  const reply = await handle({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "refy_audit", arguments: { url: "https://exemplo.test/" } } }, { ...REMOTE, fetchSite: big });
  assert.equal(reply.isError, true);
  assert.match(reply.content[0].text, /refy audit https:\/\/exemplo\.test\//);
  const local = await handle({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "refy_audit", arguments: { url: "https://exemplo.test/" } } }, { remote: false, fetchSite: big });
  assert.ok(!local.isError);
});

test("refy audit no CLI lê uma pasta do projeto", () => {
  const dir = mkdtempSync(join(tmpdir(), "refy-audit-cli-"));
  writeFileSync(join(dir, "a.css"), CONTRACT + rules(25, "var(--ink-1)"));
  // REFY_MCP_PROJECT aponta para outra pasta: o CLI audita a pasta onde roda.
  const other = mkdtempSync(join(tmpdir(), "refy-audit-outra-"));
  writeFileSync(join(other, "b.css"), rules(40, "#000"));
  const out = JSON.parse(execFileSync(process.execPath, [join(root, "tools/refy-agent/cli.mjs"), "audit", "."], { cwd: dir, encoding: "utf8", env: { ...process.env, REFY_MCP_PROJECT: other } }));
  assert.equal(out.target.kind, "folder");
  assert.equal(out.target.path, ".");
  assert.equal(out.criteria.tokens.conforming, 25);
});

test("relatório guardado: a nota bate com as contagens e o selo com o relatório (AUD-09)", () => {
  const dir = join(root, "site/audits");
  const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  assert.ok(files.length >= 1);
  for (const file of files) {
    const report = JSON.parse(readFileSync(join(dir, file), "utf8"));
    assert.equal(report.methodVersion, CRITERIA.methodVersion, `${file}: medido com outro método`);
    assert.match(report.target.url, /^https:\/\//, file);
    const measured = Object.values(report.criteria).filter((c) => c.measured);
    for (const c of measured) if (c.id !== "accessibility") assert.equal(c.score, Math.round((c.conforming / c.total) * 1000) / 10, `${file}: ${c.id}`);
    const a11y = report.criteria.accessibility;
    if (a11y.measured) {
      const applying = Object.values(a11y.checks).filter((c) => c.applicable);
      assert.equal(a11y.score, Math.round((applying.reduce((sum, c) => sum + c.ok / c.applicable, 0) / applying.length) * 1000) / 10, `${file}: acessibilidade recalculada das checagens`);
    }
    if (!report.grade) continue;
    const weight = (id) => CRITERIA.criteria.find((c) => c.id === id).weight;
    const score = Math.round((measured.reduce((s, c) => s + c.score * weight(c.id), 0) / measured.reduce((s, c) => s + weight(c.id), 0)) * 10) / 10;
    assert.equal(report.grade.score, score, `${file}: nota`);
    assert.equal(report.grade.letter, gradeOf(score), `${file}: letra`);
    const svg = badgeSvg(report);
    assert.ok(svg.includes(report.date) && svg.includes(`refy ${report.measuredWith.version}`) && svg.includes(`>${report.grade.letter}<`), file);
  }
});

test("quem usa o refy: endereço público, texto nos três idiomas e nenhum cliente (AUD-10)", () => {
  const { entries } = JSON.parse(readFileSync(join(root, "site/showcase.json"), "utf8"));
  assert.ok(entries.some((e) => e.id === "observatoriodetaxas"));
  const ids = new Set();
  for (const e of entries) {
    assert.match(e.id, /^[a-z0-9-]+$/);
    assert.ok(!ids.has(e.id), `${e.id} repetido`);
    ids.add(e.id);
    assert.match(e.url, /^https:\/\/[^/]+/);
    for (const key of ["credit", "description"]) for (const locale of ["pt", "en", "es"]) assert.ok(e[key]?.[locale]?.length > 10, `${e.id}.${key}.${locale}`);
    // Nenhum produto consumidor: site/showcase.json é público, e a checagem da árvore pública
    // (scripts/public-tree.mjs, fora do pacote, por isso não importada aqui) recusa os nomes.
  }
});

// ---- casos da revisão (Codex, 30/12/2026) ---------------------------------------------------
test("CSS em comentário ou script não conta, e style= de elemento real conta (AUD-03)", async () => {
  const fake = `<!-- <style>${CONTRACT}${rules(25, "var(--ink-1)")}</style> --><script>const s = "<style>${rules(5, "var(--ink-1)")}</style>"</script>`;
  const report = await auditSite(site({ css: [], html: PAGE.replace("<body>", `<body>${fake}`) }));
  assert.equal(report.contract.found, false);
  assert.equal(report.grade, null);
});

test("nome de variável diferencia maiúsculas (AUD-02)", async () => {
  const upper = `:root{${refyNames.map((n) => `--${n.toUpperCase()}:1px`).join(";")}}`;
  const report = await auditSite(site({ css: [upper + rules(30, "var(--ink-1)")] }));
  assert.equal(report.contract.found, false);
  const alias = await auditSite(site({ css: [CONTRACT + ":root{--Marca:var(--ink-1)}" + rules(25, "var(--Marca)")] }));
  assert.equal(alias.criteria.tokens.breakdown.alias, 25);
});

test("border: none não completa a amostra, cor no valor reserva é literal e token não definido não vale (AUD-03)", async () => {
  const none = await auditSite(site({ css: [CONTRACT + Array.from({ length: 25 }, (_, i) => `.n${i}{border:none;outline:0}`).join("")] }));
  assert.equal(none.criteria.tokens.measured, false);
  const fallback = await auditSite(site({ css: [CONTRACT + rules(20, "var(--ink-1, #333)")] }));
  assert.equal(fallback.criteria.tokens.breakdown.literal, 20);
  const missing = CONTRACT.replace("--ink-1:1px;", "").replace(";--ink-1:1px", "");
  const undefinedToken = await auditSite(site({ css: [missing + ":root{--marca:var(--ink-1,#333)}" + rules(20, "var(--marca)")] }));
  assert.equal(undefinedToken.criteria.tokens.conforming, 0);
});

test("o limiar decide se o critério atende, a nota segue a média (AUD-01)", async () => {
  const report = await auditSite(site({ css: [CONTRACT + rules(17, "var(--ink-1)") + rules(3, "#333").replace(/\.c/g, ".d")] }));
  assert.equal(report.criteria.tokens.score, 85);
  assert.equal(report.criteria.tokens.meets, false);
  assert.equal(report.criteria.accessibility.meets, true);
  assert.ok(report.grade);
});

test("as checagens vêm da lista do JSON (AUD-01)", async () => {
  const list = CRITERIA.criteria.find((c) => c.id === "accessibility").checks;
  const saved = [...list];
  list.splice(list.indexOf("image-alt"), 1);
  try {
    const report = await auditSite(site({ html: PAGE.replace('alt="Gráfico"', "") }));
    assert.equal(report.criteria.accessibility.checks["image-alt"], undefined);
    assert.equal(report.criteria.accessibility.score, 100);
  } finally { list.splice(0, list.length, ...saved); }
});

test("aria-labelledby vazio não nomeia, e formulário sem texto não é página vazia (AUD-05, AUD-06)", async () => {
  const html = PAGE.replace("<button>Buscar</button>", '<span id="s"></span><button aria-labelledby="s"></button><span id="t">Ir</span><input type="button" aria-labelledby="t">');
  const checks = (await auditSite(site({ html }))).criteria.accessibility.checks;
  assert.deepEqual(checks["button-name"], { ok: 1, applicable: 2 });
  const form = '<!doctype html><html lang="pt"><head><title>Busca</title><meta name="viewport" content="width=device-width"></head><body><input id="q" aria-label="Busca"></body></html>';
  const report = await auditSite(site({ html: form }));
  assert.equal(report.criteria.accessibility.measured, true);
});

test("na pasta: dados não são estilo, string não é controle, namespace e .js contam, HTML por arquivo e hashes (AUD-03, AUD-04, AUD-05, AUD-08)", async () => {
  const dir = mkdtempSync(join(tmpdir(), "refy-audit-revisao-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@refy-design/web": "^1.0.0" } }));
  writeFileSync(join(dir, "data.ts"), `export const linhas = [${Array.from({ length: 20 }, () => '{color:"#333"}').join(",")}];`);
  writeFileSync(join(dir, "App.tsx"), `import * as Refy from "@refy-design/web";
const ajuda = "<button>Ir</button><button>Ir</button><button>Ir</button>";
export const App = () => <div style={{ color: "var(--ink-1)", background: "#fff" }}><Refy.Button>a</Refy.Button><Refy.Button>b</Refy.Button><Refy.TextField label="c" /></div>;`);
  writeFileSync(join(dir, "Menu.js"), `import { Button } from "@refy-design/web";
export const Menu = () => <nav><Button>x</Button><button>y</button></nav>;`);
  const doc = (body) => `<!doctype html><html lang="pt"><head><title>T</title></head><body>${body}</body></html>`;
  writeFileSync(join(dir, "a.html"), doc('<p id="top">Oi</p><a href="/">Início</a>'));
  writeFileSync(join(dir, "b.html"), doc('<p id="top" style="color:#123">Oi</p><a href="/">Início</a>'));
  const report = await auditFolder(dir, ".");
  assert.equal(report.criteria.tokens.total, 3, "dois do style={{}} e um do style= no HTML; data.ts fica fora");
  assert.equal(report.criteria.families.conforming, 4);
  assert.equal(report.criteria.families.total, 5, "os <button> dentro da string não contam");
  assert.deepEqual(report.criteria.accessibility.checks["unique-id"], { ok: 2, applicable: 2 });
  assert.ok(report.sources.files.some((f) => f.path === "a.html" && /^[0-9a-f]{64}$/.test(f.sha256)));
});

test("package.json que aponta para fora do projeto não é lido (AUD-07)", async () => {
  const outside = mkdtempSync(join(tmpdir(), "refy-audit-fora-"));
  writeFileSync(join(outside, "package.json"), JSON.stringify({ dependencies: { "@refy-design/web": "^1.0.0" } }));
  const dir = mkdtempSync(join(tmpdir(), "refy-audit-link-"));
  symlinkSync(join(outside, "package.json"), join(dir, "package.json"));
  writeFileSync(join(dir, "a.css"), rules(25, "var(--ink-1)"));
  const report = await auditFolder(dir, ".");
  assert.equal(report.contract.found, false);
});

test("comando de refazer vem escapado para o shell (AUD-08)", async () => {
  const report = await auditSite(site({ url: "https://exemplo.test/busca?q=a&modo=curto" }));
  assert.match(report.reproduce, /refy audit 'https:\/\/exemplo\.test\/busca\?q=a&modo=curto'$/);
});

test("fetchSite resolve folha pelo endereço final e lista as que ficaram de fora (AUD-08)", async () => {
  const pages = { "https://exemplo.test/docs/": '<link rel="stylesheet" href="style.css">' + Array.from({ length: 12 }, (_, i) => `<link rel="stylesheet" href="/s${i}.css">`).join("") };
  const load = async (href, accept, onFinal) => {
    if (href === "https://exemplo.test/docs") { onFinal?.("https://exemplo.test/docs/"); return pages["https://exemplo.test/docs/"]; }
    if (href === "https://exemplo.test/docs/style.css") return '@import "extra.css";';
    if (/\/s\d+\.css$/.test(href)) return "";
    throw Error(`${href} respondeu 404.`);
  };
  const result = await fetchSite("https://exemplo.test/docs", load);
  assert.equal(result.stylesheets[0], "https://exemplo.test/docs/style.css");
  assert.deepEqual(result.failed, []);
  assert.ok(result.omitted.includes("https://exemplo.test/docs/extra.css"));
  assert.equal(result.skipped, result.omitted.length);
});

test("o limite do remoto conta bytes, não caracteres", async () => {
  const html = PAGE + "<p>" + "á".repeat(350 * 1024) + "</p>";
  const reply = await handle({ method: "tools/call", params: { name: "refy_audit", arguments: { url: "https://exemplo.test/" } } }, { ...REMOTE, fetchSite: async () => site({ html }) });
  assert.ok(reply.isError);
  assert.match(reply.content[0].text, /above/);
});

// ---- casos da segunda revisão --------------------------------------------------------------
test("color-mix e light-dark de tokens são conformes; url() não é cor; transparent em background conta (AUD-03)", async () => {
  const mix = await auditSite(site({ css: [CONTRACT + rules(20, "color-mix(in srgb, var(--ink-1) 45%, transparent)")] }));
  assert.equal(mix.criteria.tokens.conforming, 20);
  const shorthand = Array.from({ length: 20 }, (_, i) => `.u${i}{background:url(red.png)}.t${i}{background:transparent}`).join("");
  const report = await auditSite(site({ css: [CONTRACT + shorthand] }));
  assert.equal(report.criteria.tokens.total, 20);
  assert.equal(report.criteria.tokens.breakdown.neutral, 20);
});

test("apelido com cor solta no valor reserva é literal, e token do refy não vira variável própria (AUD-03)", async () => {
  const missing = CONTRACT.replace("--ink-1:1px;", "").replace(";--ink-1:1px", "");
  const report = await auditSite(site({ css: [missing + ":root{--marca:var(--ink-1,#333);--local:4px}" + rules(20, "var(--marca)") + ".b{border:var(--local) solid var(--ink-2)}"] }));
  assert.equal(report.criteria.tokens.breakdown.literal, 20);
  assert.ok(!report.criteria.tokens.ownVariables.some((v) => v.name === "--ink-2"));
});

test("atende compara antes de arredondar (AUD-01)", async () => {
  const report = await auditSite(site({ css: [CONTRACT + rules(188, "var(--ink-1)") + rules(21, "#333").replace(/\.c/g, ".d")] }));
  assert.equal(report.criteria.tokens.score, 90);
  assert.equal(report.criteria.tokens.meets, false);
});

test("casca vazia com campo oculto continua sem nota (AUD-06)", async () => {
  const shell = '<!doctype html><html lang="pt"><head><title>App</title><meta name="viewport" content="width=device-width"></head><body><div id="root"></div><input type="hidden"><a></a></body></html>';
  const report = await auditSite(site({ html: shell }));
  assert.equal(report.grade, null);
});

test("folha em comentário não é lida, falhas contam no limite e import resolve pelo endereço final (AUD-08)", async () => {
  const page = '<!-- <link rel="stylesheet" href="/escondida.css"> --><link rel="stylesheet" href="/docs/a.css">';
  const imports = Array.from({ length: 15 }, (_, i) => `@import "f${i}.css";`).join("") + '/* @import "comentada.css"; */@import "cores.css";';
  const asked = [];
  const load = async (href, accept, onFinal) => {
    asked.push(href);
    if (href === "https://exemplo.test/") return page;
    if (href === "https://exemplo.test/docs/a.css") { onFinal?.("https://exemplo.test/v1/a.css"); return imports; }
    throw Error(`${href} respondeu 404.`);
  };
  const result = await fetchSite("https://exemplo.test/", load);
  assert.ok(!asked.includes("https://exemplo.test/escondida.css"));
  assert.ok(!asked.some((h) => h.includes("comentada")));
  assert.equal(asked.length - 1, 12, "12 folhas tentadas no máximo");
  assert.ok(asked.includes("https://exemplo.test/v1/f0.css"));
  assert.ok(result.omitted.includes("https://exemplo.test/v1/cores.css"));
  assert.ok(result.failed.every((f) => !result.omitted.includes(f.split(": ")[0])));
});

test("na pasta: style só como atributo JSX real, chave entre aspas conta, import comentado não, e o manifesto tem hash (AUD-03, AUD-04, AUD-08)", async () => {
  const dir = mkdtempSync(join(tmpdir(), "refy-audit-revisao2-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@refy-design/web": "^1.0.0" } }));
  writeFileSync(join(dir, "data.ts"), Array.from({ length: 20 }, () => '// <p style={{ color: "var(--ink-1)" }} />').join("\n"));
  writeFileSync(join(dir, "App.tsx"), `// import { Button } from "@refy-design/web";
import { Button } from "./local";
import { Input /* campo */ } from "@refy-design/web";
const doc = "<p style={{ color: 'red' }} />";
export const App = () => <div style={{ "color": "#333" }} data-style={{ color: "#444" }}><Button/><Button/><Input label="a" /><button/><button/></div>;`);
  const report = await auditFolder(dir, ".");
  assert.equal(report.criteria.tokens.total, 1, "só a chave entre aspas do style real");
  assert.equal(report.criteria.families.conforming, 1, "só o Input importado do pacote");
  assert.equal(report.criteria.families.total, 3, "Input e os dois <button>; o Button local não é do refy");
  assert.ok(report.sources.files.some((f) => f.path === "package.json" && /^[0-9a-f]{64}$/.test(f.sha256)));
});

test("style= em caixa alta conta e dentro de outro atributo não (AUD-03)", async () => {
  const html = PAGE.replace("<a href", `<p STYLE="color:red">x</p><p title='CSS style="color:blue"'>y</p><a href`);
  const report = await auditSite(site({ html }));
  assert.equal(report.criteria.tokens.breakdown.literal, 1);
});

// ---- saída gerada na pasta (medição do repositório do Observatório, 30/12/2026) -------------
test("na pasta, o mesmo bloco de estilo repetido em muitas páginas conta uma vez, e saída gerada fica fora com motivo (AUD-03, AUD-08)", async () => {
  const dir = mkdtempSync(join(tmpdir(), "refy-audit-gerado-"));
  const doc = (head, body) => `<!doctype html><html lang="pt"><head><title>T</title>${head}</head><body>${body}</body></html>`;
  writeFileSync(join(dir, "tema.css"), CONTRACT + rules(25, "var(--ink-1)"));
  mkdirSync(join(dir, "site"));
  const repeated = `<style>${rules(10, "#333")}</style>`;
  for (let i = 0; i < 40; i++) writeFileSync(join(dir, "site", `p${i}.html`), doc(repeated, `<a href="/">Início ${i}</a>`));
  mkdirSync(join(dir, "hugo"));
  writeFileSync(join(dir, "hugo", "index.html"), doc(`<meta name="generator" content="Hugo 0.120"><style>${rules(30, "#000")}</style>`, "<p>x</p>"));
  mkdirSync(join(dir, "_site"));
  writeFileSync(join(dir, "_site", "a.css"), rules(50, "#111"));
  mkdirSync(join(dir, "rascunho"));
  writeFileSync(join(dir, "rascunho", "b.css"), rules(50, "#222"));
  writeFileSync(join(dir, "refy-agent.config.json"), JSON.stringify({ version: 1, exceptions: [], exclude: [{ path: "rascunho", reason: "Rascunho que não vai ao ar." }] }));
  const report = await auditFolder(dir, ".");
  const t = report.criteria.tokens;
  assert.equal(t.literal ?? t.breakdown.literal, 10, "o bloco repetido em 40 páginas conta uma vez");
  assert.equal(t.breakdown.refy, 25);
  const ignored = Object.fromEntries(report.sources.ignored.map((i) => [i.path, i.reason]));
  assert.match(ignored["hugo/index.html"], /generator/i);
  assert.match(ignored["_site"], /build/i);
  assert.match(ignored["rascunho"], /Rascunho que não vai ao ar/);
  assert.ok(report.sources.repeated.some((r) => r.copies === 39 && r.kind === "style"));
  const cli = mkdtempSync(join(tmpdir(), "refy-audit-exclude-"));
  writeFileSync(join(cli, "a.css"), CONTRACT + rules(25, "var(--ink-1)"));
  mkdirSync(join(cli, "velho"));
  writeFileSync(join(cli, "velho", "b.css"), rules(50, "#222"));
  const out = JSON.parse(execFileSync(process.execPath, [join(root, "tools/refy-agent/cli.mjs"), "audit", ".", "--exclude", "velho"], { cwd: cli, encoding: "utf8" }));
  assert.equal(out.criteria.tokens.breakdown.literal, 0);
  assert.ok(out.sources.ignored.some((i) => i.path === "velho" && /exclude/i.test(i.reason)));
});

test("na pasta, a mesma regra repetida em blocos <style> de várias páginas conta uma vez; vendor e .min.css ficam fora (AUD-03, AUD-08)", async () => {
  const dir = mkdtempSync(join(tmpdir(), "refy-audit-modelo-"));
  writeFileSync(join(dir, "tema.css"), CONTRACT + rules(25, "var(--ink-1)"));
  for (let i = 0; i < 12; i++) writeFileSync(join(dir, `p${i}.html`), `<!doctype html><html lang="pt"><head><title>T</title><style>${rules(8, "#333")}.pagina${i}{color:#444}</style></head><body><a href="/">x</a></body></html>`);
  mkdirSync(join(dir, "vendor"));
  writeFileSync(join(dir, "vendor", "lib.css"), rules(40, "#555"));
  writeFileSync(join(dir, "swagger.min.css"), rules(40, "#666"));
  const report = await auditFolder(dir, ".");
  assert.equal(report.criteria.tokens.breakdown.literal, 8 + 12, "as 8 regras do modelo uma vez, mais a regra própria de cada página");
  assert.equal(report.sources.repeatedRules, 8 * 11);
  const ignored = Object.fromEntries(report.sources.ignored.map((i) => [i.path, i.reason]));
  assert.match(ignored.vendor, /third-party/);
  assert.match(ignored["swagger.min.css"], /minified/);
});

test("na pasta, folha minificada sem tokens do refy fica fora com motivo, e --include-generated a traz de volta (AUD-08)", async () => {
  const dir = mkdtempSync(join(tmpdir(), "refy-audit-min-"));
  writeFileSync(join(dir, "tema.css"), CONTRACT + rules(25, "var(--ink-1)"));
  mkdirSync(join(dir, "api"));
  writeFileSync(join(dir, "api", "swagger-ui.css"), rules(1200, "#3b4151").replace(/\n/g, ""));
  const report = await auditFolder(dir, ".");
  assert.equal(report.criteria.tokens.breakdown.literal, 0);
  assert.match(report.sources.ignored.find((i) => i.path === "api/swagger-ui.css").reason, /minified/);
  const all = await auditFolder(dir, ".", { includeGenerated: true });
  assert.equal(all.criteria.tokens.breakdown.literal, 1200);
});

// Token que o refy publica no tokens.css ($extensions > org.refy.css: gráfico e sombra) é token do
// refy, não cor solta. O refy.design perdia 9 pontos de tokens por pintar gráfico com --chart-* (01/01/2027).
test("token publicado pelo refy em $extensions conta como refy; variável própria com cor continua literal", async () => {
  const published = ["base", "light", "dark"].flatMap((g) => Object.keys(foundations[g].$extensions?.["org.refy.css"] ?? {}));
  assert.ok(published.includes("--chart-primary") && published.includes("--shadow-2"));
  const css = CONTRACT + ":root{--chart-primary:oklch(0.54 0.21 262);--shadow-2:0 8px 24px rgba(14,14,16,.06);--minha-serie:#c00}" +
    rules(18, "var(--ink-1)") + ".g{background:var(--chart-primary)}.s{box-shadow:var(--shadow-2)}.m{background:var(--minha-serie)}";
  const t = (await auditSite(site({ css: [css] }))).criteria.tokens;
  assert.equal(t.breakdown.literal, 1, `só --minha-serie é cor solta: ${t.examples.join(" | ")}`);
  assert.equal(t.conforming, 20);
  assert.equal(t.total, 21);
  // O contrato continua medido só pelos tokens de fundação.
  assert.equal((await auditSite(site({ css: [css] }))).contract.expected, refyNames.length);
});
