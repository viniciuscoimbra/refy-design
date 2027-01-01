import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  rmSync,
  cpSync,
  mkdirSync,
  symlinkSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";
import { inspectFiles } from "../tools/refy-agent/check.mjs";
const root = resolve("."),
  catalog = JSON.parse(readFileSync("ai/catalog.json", "utf8"));
const cli = resolve("tools/refy-agent/cli.mjs");

test("catálogo acompanha documentação, camadas e busca seletiva", () => {
  assert.equal(catalog.schemaVersion, 1);
  assert.equal(
    catalog.components.length,
    readdirSync("src/pages/PlaygroundPage/documentation").filter((file) =>
      file.endsWith(".json"),
    ).length,
  );
  for (const entry of catalog.components) {
    const doc = JSON.parse(readFileSync("ai/" + entry.document));
    assert.equal(doc.id, entry.id);
    // A ficha da IA é a do site, com o teste com IA reduzido ao placar (rodada cega, teste mais abaixo).
    const { aiTests: siteAiTests, ...site } = JSON.parse(
      readFileSync(`src/pages/PlaygroundPage/documentation/${entry.id}.json`),
    );
    const { aiTests: aiAiTests, ...ai } = doc;
    assert.deepEqual(ai, site);
    assert.equal(aiAiTests?.runs.length, siteAiTests?.runs.length);
    assert(entry.level);
    assert(doc.examples.length);
  }
  const result = spawnSync(process.execPath, [cli, "catalog", "Search"], {
    encoding: "utf8",
  });
  assert.equal(result.status, 0);
  assert(JSON.parse(result.stdout).components.some((c) => c.id === "Combobox"));
  const input = spawnSync(process.execPath, [cli, "component", "Input"], {
    encoding: "utf8",
  });
  assert.equal(JSON.parse(input.stdout).publicName, "Input");
  assert.equal(
    spawnSync(process.execPath, [cli, "component", "Unknown"], {
      encoding: "utf8",
    }).status,
    2,
  );
});

test("piloto antes é diagnosticado e composição pública depois passa", async () => {
  const before = await inspectFiles(
    root,
    ["tests/agent-kit/pilot/Before.tsx"],
    catalog,
  );
  assert.equal(before.passed, false);
  assert(before.findings.some((f) => f.rule === "raw-control"));
  assert(before.findings.some((f) => f.rule === "appearance-literal"));
  const after = await inspectFiles(
    root,
    ["tests/agent-kit/pilot/After.tsx"],
    catalog,
  );
  assert.equal(after.passed, true);
  assert.deepEqual(after.components, [
    "Button",
    "Card",
    "Input",
    "Modal",
    "PageHeader",
    "Table",
  ]);
  assert.equal(
    spawnSync(
      process.execPath,
      [cli, "check", "tests/agent-kit/pilot/Before.tsx"],
      { encoding: "utf8" },
    ).status,
    1,
  );
  assert.equal(
    spawnSync(
      process.execPath,
      [cli, "check", "tests/agent-kit/pilot/After.tsx"],
      { encoding: "utf8" },
    ).status,
    0,
  );
});

test("regras, exceções rastreáveis, parse e limites de caminho", async () => {
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-test-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(
      resolve("node_modules/typescript"),
      join(temp, "node_modules/typescript"),
      "dir",
    );
    writeFileSync(
      join(temp, "page.tsx"),
      `import {Input} from '@refy-design/web/dist/index.js';export const Page=()=> <div role="button" style={{backgroundColor:'#fff'}}>Teste</div>;`,
    );
    writeFileSync(
      join(temp, "page.css"),
      `.layout {display:grid;gap:var(--space-4)} .color{color:#fff} .fallback{color:var(--primary, red)} .local {--primary:var(--ink-1)} .literal {--card-radius:6px}`,
    );
    let report = await inspectFiles(temp, ["page.tsx", "page.css"], catalog);
    assert.equal(report.findings.length, 6);
    assert.equal(report.passed, false);
    const config = {
      version: 1,
      exceptions: [
        {
          file: "page.tsx",
          rule: "raw-control",
          reason: "Controle de widget externo preservado para este teste.",
        },
      ],
    };
    writeFileSync(join(temp, "refy-agent.config.json"), JSON.stringify(config));
    report = await inspectFiles(temp, ["page.tsx"], catalog);
    assert(report.findings.some((f) => f.exception));
    assert.equal(report.passed, false);
    config.exceptions[0].reason = "";
    writeFileSync(join(temp, "refy-agent.config.json"), JSON.stringify(config));
    await assert.rejects(
      inspectFiles(temp, ["page.tsx"], catalog),
      /exception/,
    );
    rmSync(join(temp, "refy-agent.config.json"));
    await assert.rejects(
      inspectFiles(temp, [resolve("README.md")], catalog),
      /outside/,
    );
    writeFileSync(join(temp, "broken.tsx"), "export const broken = <Button");
    await assert.rejects(
      inspectFiles(temp, ["broken.tsx"], catalog),
      /Cannot parse/,
    );
    for (const invalidCss of [".x {", ".x { color: ; }", ".x { color: 'red; }", "/* unterminated"]) {
      writeFileSync(join(temp, "broken.css"), invalidCss);
      await assert.rejects(inspectFiles(temp, ["broken.css"], catalog), /Cannot parse/);
    }
    await assert.rejects(inspectFiles(temp, [], catalog), /explicit/);
    assert(!existsSync(join(temp, "report.json")));
    writeFileSync(
      join(temp, "borders.tsx"),
      `export const Border = () => <div style={{borderTop:'5px solid red',color:'var(--invented-color)'}}/>;`,
    );
    const borders = await inspectFiles(temp, ["borders.tsx"], catalog);
    assert(
      borders.findings.some(
        (f) =>
          f.rule === "appearance-literal" && f.message.includes("borderTop"),
      ),
    );
    assert(
      borders.findings.some(
        (f) => f.rule === "unverified-token" && f.severity === "warning",
      ),
    );
    writeFileSync(
      join(temp, "custom.css"),
      `.custom {color:var(--project-color)}`,
    );
    const custom = await inspectFiles(temp, ["custom.css"], catalog);
    assert.equal(custom.passed, true);
    assert.equal(custom.findings[0].severity, "warning");
    writeFileSync(
      join(temp, "sides.css"),
      `.sides {border-left:5px solid red;border-top-color:red}`,
    );
    assert.equal(
      (await inspectFiles(temp, ["sides.css"], catalog)).findings.filter(
        (f) => f.severity === "error",
      ).length,
      2,
    );
    const external = join(tmpdir(), `refy-external-config-${process.pid}.json`);
    writeFileSync(
      external,
      JSON.stringify({
        version: 1,
        exceptions: [
          {
            file: "page.tsx",
            rule: "internal-import",
            reason: "External configuration must not be accepted.",
          },
        ],
      }),
    );
    symlinkSync(external, join(temp, "refy-agent.config.json"));
    try {
      await assert.rejects(
        inspectFiles(temp, ["page.tsx"], catalog),
        /regular project file/,
      );
    } finally {
      rmSync(external);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("assets e CLI funcionam em cópia isolada com TypeScript do consumidor", () => {
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-portable-"));
  try {
    const installed = join(temp, "node_modules/@refy-design/web");
    mkdirSync(installed, { recursive: true });
    cpSync("ai", join(installed, "ai"), { recursive: true });
    cpSync("tools/refy-agent", join(installed, "tools/refy-agent"), {
      recursive: true,
    });
    symlinkSync(
      resolve("node_modules/typescript"),
      join(temp, "node_modules/typescript"),
      "dir",
    );
    cpSync("tests/agent-kit/pilot/After.tsx", join(temp, "Page.tsx"));
    const installedCLI = join(installed, "tools/refy-agent/cli.mjs");
    let result = spawnSync(
      process.execPath,
      [installedCLI, "catalog", "Input"],
      { cwd: temp, encoding: "utf8" },
    );
    assert.equal(result.status, 0);
    assert(JSON.parse(result.stdout).components.length);
    result = spawnSync(process.execPath, [installedCLI, "check", "Page.tsx"], {
      cwd: temp,
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).passed, true);
    rmSync(join(temp, "node_modules/typescript"));
    result = spawnSync(process.execPath, [installedCLI, "check", "Page.tsx"], {
      cwd: temp,
      encoding: "utf8",
    });
    assert.equal(result.status, 2);
    assert.match(result.stderr, /TypeScript/);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("fonte e tamanho na página ficam com o tema, mesmo com token", async () => {
  // Defeito que escapou (benchmark de 24/12): 5 rodadas do mesmo pedido, cada uma com outro token de título.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-typography-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    writeFileSync(join(temp, "page.css"), ".titulo { font-size: var(--text-h2); font-family: var(--font-heading); }\n.reset { font: inherit; gap: var(--space-2); }\n");
    writeFileSync(join(temp, "page.tsx"), 'export const Example = () => <p style={{fontSize:"var(--text-sm)", gap:"var(--space-2)"}}/>;');
    const report = await inspectFiles(temp, ["page.css", "page.tsx"], catalog);
    const local = report.findings.filter((finding) => finding.rule === "typography-local");
    assert.deepEqual(local.map((finding) => `${finding.file}:${finding.line}`), ["page.css:1", "page.css:1", "page.tsx:1"]);
    assert.equal(report.findings.length, 3, "font: inherit e gap com token continuam livres");
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("sob SiteHeader, Hero e Section de topo sem width recebem aviso; aninhada ou com width não", async () => {
  // Defeito da 1.37.0: num site montado pela IA, a Section depois do Hero não alinhava com o cabeçalho.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-page-width-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    writeFileSync(join(temp, "page.tsx"), [
      'import { SiteHeader, Hero, Section, Card, SectionHeader } from "@refy-design/web";',
      "export const Page = () => (<>",
      '<SiteHeader homeLabel="Casa" links={[]} />',
      '<main><Hero title="Oficina" lead="Móveis feitos à mão." />',
      '<Section layout="stacked"><SectionHeader title="Peças" /><Card><Section layout="stacked"><SectionHeader title="Dentro" /></Section></Card></Section>',
      '<Section layout="stacked" width="content"><SectionHeader title="Certo" /></Section></main>',
      "</>);",
    ].join("\n"));
    const report = await inspectFiles(temp, ["page.tsx"], catalog);
    const width = report.findings.filter((finding) => finding.rule === "page-width-unset");
    assert.deepEqual(width.map((finding) => `${finding.line}:${finding.severity}`), ["4:warning", "5:warning"]);
    writeFileSync(join(temp, "page.tsx"), 'import { Hero } from "@refy-design/web";\nexport const Page = () => <Hero title="Sem cabeçalho" />;');
    const alone = await inspectFiles(temp, ["page.tsx"], catalog);
    assert.equal(alone.findings.filter((finding) => finding.rule === "page-width-unset").length, 0);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("sob SiteHeader, Section wide com título recebe aviso; wide só com galeria não", async () => {
  // Defeito de 01/01/2027: na loja Barro, Section width="wide" punha o título da seção a 16px da borda e o cabeçalho a 160px, a 1440px.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-page-wide-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    writeFileSync(join(temp, "page.tsx"), [
      'import { SiteHeader, Section, SectionHeader, AspectRatio } from "@refy-design/web";',
      "export const Page = () => (<>",
      '<SiteHeader homeLabel="Casa" links={[]} />',
      '<main><Section layout="stacked" width="wide"><SectionHeader title="Peças" /></Section>',
      '<Section layout="stacked" width="wide"><AspectRatio ratio={2}><img alt="" src="a.jpg" loading="lazy" /></AspectRatio></Section>',
      '<Section layout="stacked" width={"wide"}><div><SectionHeader title="Dentro de div" /></div></Section>',
      '<Section layout="stacked" width="wide"><Section layout="stacked" width="content"><SectionHeader title="Aninhada" /></Section></Section>',
      '<Section layout="stacked" width="content"><SectionHeader title="Certo" /></Section></main>',
      "</>);",
    ].join("\n"));
    const report = await inspectFiles(temp, ["page.tsx"], catalog);
    const wide = report.findings.filter((finding) => finding.rule === "page-width-wide-title");
    assert.deepEqual(wide.map((finding) => `${finding.line}:${finding.severity}`), ["4:warning", "6:warning"]);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("Hero sem mídia sobre seção com título pede --hero-align no tema; com o token ou com mídia, não", async () => {
  // Defeito de 01/01/2027: a loja Barro saiu com o Hero no centro e as seções à esquerda, e foi reprovada.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-hero-axis-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    const page = (hero) => [
      'import { SiteHeader, Hero, Section, SectionHeader } from "@refy-design/web";',
      "export const Page = () => (<>",
      '<SiteHeader homeLabel="Casa" links={[]} />',
      hero,
      '<Section layout="stacked" width="content"><SectionHeader title="Peças" /></Section>',
      "</>);",
    ].join("\n");
    writeFileSync(join(temp, "page.tsx"), page('<Hero width="content" title="Oficina" />'));
    const axis = (report) => report.findings.filter((finding) => finding.rule === "page-hero-axis").map((finding) => finding.line);
    assert.deepEqual(axis(await inspectFiles(temp, ["page.tsx"], catalog)), [4]);
    assert.deepEqual(axis(await inspectFiles(temp, ["page.tsx"], catalog, { theme: { tokens: { "--hero-align": "start" } } })), []);
    writeFileSync(join(temp, "page.tsx"), page('<Hero width="content" title="Oficina"><img alt="" src="a.jpg" loading="lazy" /></Hero>'));
    assert.deepEqual(axis(await inspectFiles(temp, ["page.tsx"], catalog)), []);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("título de página vem do Hero ou do PageHeader, nunca de h1 solto", async () => {
  // Defeito que escapou (benchmark de 24/12): 3 rodadas do mesmo pedido abriram a página de agendamento com SectionHeader, PageHeader e h1 solto, e o título saiu com 21, 30 e 28 px.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-page-title-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    writeFileSync(join(temp, "page.tsx"), 'export const Example = () => <main><h1 className="titulo">Agendar</h1></main>;');
    const report = await inspectFiles(temp, ["page.tsx"], catalog);
    assert.deepEqual(report.findings.map((finding) => `${finding.rule}:${finding.line}`), ["page-title-local:1"]);
    assert.equal(report.passed, false);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("título dentro de Card vem do CardHeader, e título solto vem do SectionHeader", async () => {
  // Defeitos que escaparam (benchmark de 24/12): o mesmo combo saiu com h3 solto no Card (16,38 px), CardHeader (17 px) e PlanCard em três rodadas;
  // na rodada seguinte, h2 e h3 soltos fora de cartão saíram com o tamanho padrão do navegador (21 e 16,38 px) em 2 de 5 sites.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-card-title-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    writeFileSync(join(temp, "page.tsx"), 'import { Card, CardHeader, Prose, Section, SectionHeader } from "@refy-design/web";\nexport const Example = () => <Section><h2>Combos</h2><SectionHeader title="Serviços" /><Card><div><h3>Melasma</h3></div></Card><Card><CardHeader title="Acne" /></Card><Prose><section><h2>Termos</h2><h3>Prazo</h3></section></Prose></Section>;');
    const report = await inspectFiles(temp, ["page.tsx"], catalog);
    assert.deepEqual(report.findings.filter((f) => f.severity === "error").map((f) => `${f.rule}:${f.line}`), ["heading-local:2", "card-title-local:2"], "SectionHeader, CardHeader e título dentro de Prose continuam livres");
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("fundo de bloco com token próprio é recusado na página", async () => {
  // Defeito que escapou (benchmark de 24/12): um site pintou o bloco da esteticista de creme e o Stat em cima perdeu contraste (3 nós do axe); os outros não pintaram.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-background-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    writeFileSync(join(temp, "page.css"), ".sobre { background: var(--marca-creme); --card-background: var(--surface); }\n.foto { background-image: none; }\n");
    writeFileSync(join(temp, "page.tsx"), 'export const Example = () => <div style={{backgroundColor:"var(--surface)"}}/>;');
    const report = await inspectFiles(temp, ["page.css", "page.tsx"], catalog);
    assert.deepEqual(report.findings.filter((f) => f.severity === "error").map((f) => `${f.rule}:${f.file}:${f.line}`), ["background-local:page.tsx:1", "background-local:page.css:1"], "hook de componente e background-image continuam livres");
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("img sem loading é recusada", async () => {
  // Defeito que escapou (benchmark de 24/12): a página inicial baixava todas as fotos dos cartões antes de rolar e pesava 424 kB contra 266 kB do shadcn.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-image-loading-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    writeFileSync(join(temp, "page.tsx"), 'export const Example = () => <main><img src="a.webp" alt="" loading="eager" fetchPriority="high" /><img src="b.webp" alt="" loading="lazy" />\n<img src="c.webp" alt="" /></main>;');
    const report = await inspectFiles(temp, ["page.tsx"], catalog);
    assert.deepEqual(report.findings.filter((f) => f.severity === "error").map((f) => `${f.rule}:${f.line}`), ["image-loading:2"]);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("LocaleProvider de três idiomas com idioma fixo é recusado", async () => {
  // Defeito que escapou (rodada que decide, 25/12): site só em português levava en, pt e es, 21 kB comprimidos a mais, e o camping perdeu no peso.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-locale-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    writeFileSync(join(temp, "fixo.tsx"), 'import { LocaleProvider } from "@refy-design/web";\nexport const A = () => <LocaleProvider locale="pt-BR"><p>x</p></LocaleProvider>;');
    writeFileSync(join(temp, "troca.tsx"), 'import { LocaleProvider } from "@refy-design/web";\nexport const B = ({ l }: { l: string }) => <LocaleProvider locale={l}><p>x</p></LocaleProvider>;');
    writeFileSync(join(temp, "um.tsx"), 'import { LocaleProvider } from "@refy-design/web/locales/pt";\nexport const C = () => <LocaleProvider><p>x</p></LocaleProvider>;');
    const report = await inspectFiles(temp, ["fixo.tsx", "troca.tsx", "um.tsx"], catalog);
    assert.deepEqual(report.findings.filter((f) => f.severity === "error").map((f) => `${f.file}:${f.rule}:${f.line}`), ["fixo.tsx:locale-provider-single:2"]);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("cor de texto com token sem contraste sobre o fundo é recusada", async () => {
  // Defeito que escapou (rodada 6 de conserto, 25/12): o nome da marca saiu em var(--dourado), 3,18:1 sobre --bg, e o axe marcou as seis telas.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-contrast-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    mkdirSync(join(temp, "src"));
    writeFileSync(join(temp, "src/tema.json"), JSON.stringify({ name: "m", tokens: { "--dourado": "#aa7d37" }, modes: { light: { "--bg": "#eeefe8", "--surface": "#ffffff", "--ink-1": "#071c1a", "--primary": "#113f39", "--on-primary": "#ffffff" } } }));
    writeFileSync(join(temp, "site.css"), ".marca { color: var(--dourado); }\n.texto { color: var(--ink-1); }\n.faixa { background: var(--primary); color: var(--on-primary); }\n");
    writeFileSync(join(temp, "a.tsx"), 'export const A = () => <><span style={{ color: "var(--dourado)" }}>x</span><span style={{ color: "var(--ink-1)" }}>y</span></>;');
    // Sem --theme: o check acha o src/tema.json que o `refy-agent theme` escreve.
    const report = await inspectFiles(temp, ["site.css", "a.tsx"], catalog);
    assert.deepEqual(report.findings.filter((f) => f.rule === "text-contrast").map((f) => `${f.file}:${f.line}`).sort(), ["a.tsx:1", "site.css:1"]);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("tema escrito à mão sem as tintas do tema é recusado", async () => {
  // Defeito que escapou (rodada 6 de conserto, 25/12): um painel declarou 11 cores e herdou --ink-2 e --surface do tema padrão, cinza no meio da marca.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-theme-core-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    const full = ["--bg", "--surface", "--ink-1", "--ink-2", "--ink-3", "--line", "--primary", "--on-primary"].map((t) => `"${t}": "#000000"`).join(", ");
    writeFileSync(join(temp, "meia.ts"), 'export const t = { name: "m", modes: { light: { "--primary": "#1e3a5f", "--bg": "#f5f7fa", "--ink-1": "#17202b" } } };');
    writeFileSync(join(temp, "inteiro.ts"), `export const t = { name: "m", modes: { light: { ${full} } } };`);
    const report = await inspectFiles(temp, ["meia.ts", "inteiro.ts"], catalog);
    assert.deepEqual(report.findings.filter((f) => f.rule === "theme-incomplete").map((f) => f.file), ["meia.ts"]);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("rota sem roteador em volta é recusada; com BrowserRouter em outro arquivo, passa", async () => {
  // Defeito que escapou (rodada 7 de conserto, 25/12): um painel usou Routes e useNavigate sem BrowserRouter; compilou e as três rotas abriram em branco.
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-router-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    writeFileSync(join(temp, "App.tsx"), 'import { Routes, Route, useNavigate } from "react-router-dom";\nexport function App() {\n  const go = useNavigate();\n  return <Routes><Route path="/" element={<p onClick={() => go("/")}>x</p>} /></Routes>;\n}');
    writeFileSync(join(temp, "main.tsx"), 'import { BrowserRouter } from "react-router-dom";\nimport { App } from "./App";\nexport const M = () => <BrowserRouter><App /></BrowserRouter>;');
    const sem = await inspectFiles(temp, ["App.tsx"], catalog);
    assert.deepEqual(sem.findings.filter((f) => f.rule === "router-missing").map((f) => `${f.file}:${f.line}`), ["App.tsx:3"]);
    const com = await inspectFiles(temp, ["App.tsx", "main.tsx"], catalog);
    assert.equal(com.findings.filter((f) => f.rule === "router-missing").length, 0);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("tema pela linha de comando sai igual a cada chamada e passa no contrato", async () => {
  // Defeito que escapou (benchmark de 24/12): a IA derivava à mão ~20 cores a partir da cor da marca, e cada rodada saía com outra paleta.
  const run = () => spawnSync(process.execPath, ["tools/refy-agent/cli.mjs", "theme", "marca", "#113f39"], { encoding: "utf8" });
  const first = run(), second = run();
  assert.equal(first.status, 0, first.stderr);
  assert.equal(first.stdout, second.stdout);
  const theme = JSON.parse(first.stdout);
  assert.equal(theme.name, "marca");
  const named = JSON.parse(spawnSync(process.execPath, ["tools/refy-agent/cli.mjs", "theme", "Júlia Assunção", "113f39"], { encoding: "utf8" }).stdout);
  assert.equal(named.name, "julia-assuncao", "nome de marca vira id sem a IA tentar de novo");
  assert.equal(named.modes.light["--primary"], theme.modes.light["--primary"]);
  assert(theme.modes.light["--bg"] && theme.modes.dark["--bg"]);
  assert.equal(spawnSync(process.execPath, ["tools/refy-agent/cli.mjs", "theme", "marca"], { encoding: "utf8" }).status, 2);
});

test("literais estáticos equivalentes não contornam as regras por sintaxe", async () => {
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-literals-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    const inspect = async (code) => {
      writeFileSync(join(temp, "page.tsx"), code);
      return inspectFiles(temp, ["page.tsx"], catalog);
    };
    const quoted = await inspect('export const Example = () => <div style={{color:"#ff0000",fontFamily:"Arial",borderTop:"5px solid red"}}/>;');
    const template = await inspect('export const Example = () => <div style={{color:`#ff0000`,fontFamily:`Arial`,borderTop:`5px solid red`}}/>;');
    assert.equal(quoted.passed, false);
    assert.equal(template.passed, false);
    assert.deepEqual(template.findings.map((finding) => finding.rule), quoted.findings.map((finding) => finding.rule));
    assert.equal(template.findings.filter((finding) => finding.rule === "appearance-literal").length, 3);
    for (const role of ['"button"', '{"button"}', '{`button`}']) {
      const result = await inspect(`export const Example = () => <div role=${role}/>;`);
      assert.equal(result.passed, false, role);
      assert.equal(result.findings[0].rule, "raw-control", role);
    }
    const validToken = await inspect('export const Example = () => <div style={{color:`var(--primary)`}}/>;');
    assert.equal(validToken.passed, true);
    assert.deepEqual(validToken.findings, []);
    const ownToken = await inspect('export const Example = () => <div style={{color:`var(--project-color)`}}/>;');
    assert.equal(ownToken.passed, true);
    assert.equal(ownToken.findings[0].rule, "unverified-token");
    assert.equal(ownToken.findings[0].severity, "warning");
    const dynamic = await inspect('export const Example = ({tone,role}) => <div role={role} style={{color:`${tone}`}}/>;');
    assert.deepEqual(dynamic.findings, []);
    assert(dynamic.limits.some((limit) => /known syntax/i.test(limit)));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("link de pular escrito à mão ao lado do SiteHeader é recusado; sem SiteHeader passa", async () => {
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-skip-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    const skip = '<a className="pular" href="#conteudo">Pular para o conteúdo</a>';
    writeFileSync(join(temp, "Layout.tsx"), `import { SiteHeader } from "@refy-design/web";\nexport const Layout = () => <>${skip}<SiteHeader homeLabel="Início" links={[]} /><main id="conteudo" /></>;`);
    const comHeader = await inspectFiles(temp, ["Layout.tsx"], catalog);
    assert.equal(comHeader.findings.filter((f) => f.rule === "skip-link-duplicate").length, 1);
    assert.equal(comHeader.passed, false);
    writeFileSync(join(temp, "Layout.tsx"), `import { Button } from "@refy-design/web";\nexport const Layout = () => <>${skip}<Button>Ir</Button><main id="conteudo" /></>;`);
    const semHeader = await inspectFiles(temp, ["Layout.tsx"], catalog);
    assert.equal(semHeader.findings.filter((f) => f.rule === "skip-link-duplicate").length, 0);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test("página em português com peça de texto e sem LocaleProvider é recusada; com ele, ou em inglês, passa", async () => {
  const temp = mkdtempSync(join(tmpdir(), "refy-agent-locale-"));
  try {
    mkdirSync(join(temp, "node_modules"));
    symlinkSync(resolve("node_modules/typescript"), join(temp, "node_modules/typescript"), "dir");
    writeFileSync(join(temp, "package.json"), '{"private":true}');
    const page = 'import { Table } from "@refy-design/web";\nexport const P = () => <Table caption="Veículos" columns={[]} rows={[]} rowKey={() => ""} />;';
    const main = 'import { LocaleProvider } from "@refy-design/web/locales/pt";\nexport const M = () => <LocaleProvider><div /></LocaleProvider>;';
    writeFileSync(join(temp, "page.tsx"), page);
    writeFileSync(join(temp, "main.tsx"), main);
    writeFileSync(join(temp, "index.html"), '<!doctype html><html lang="pt-BR"><body></body></html>');
    const rule = (r) => r.findings.filter((f) => f.rule === "locale-missing").length;
    assert.equal(rule(await inspectFiles(temp, ["page.tsx"], catalog)), 1);
    assert.equal(rule(await inspectFiles(temp, ["page.tsx", "main.tsx"], catalog)), 0);
    writeFileSync(join(temp, "index.html"), '<!doctype html><html lang="en"><body></body></html>');
    assert.equal(rule(await inspectFiles(temp, ["page.tsx"], catalog)), 0);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

// O defeito de 26/12: a ficha que a IA lê trazia os pedidos e os erros do teste com IA, e a rodada seguinte
// deixava de ser cega. A ficha do site continua com tudo; a da IA leva só o placar.
test("ficha da IA traz o placar do teste com IA, sem os pedidos nem os erros", () => {
  const site = JSON.parse(readFileSync("src/pages/PlaygroundPage/documentation/VideoCall.json", "utf8")).aiTests;
  const ai = JSON.parse(readFileSync("ai/components/VideoCall.json", "utf8")).aiTests;
  assert.ok(site.prompts.length > 0);
  assert.equal(ai.prompts, undefined);
  assert.equal(ai.runs.length, site.runs.length);
  for (const run of ai.runs) assert.deepEqual(Object.keys(run).sort(), ["date", "model", "passed", "role", "total", "version"]);
  const text = JSON.stringify(ai);
  for (const prompt of site.prompts) assert.ok(!text.includes(prompt));
});
