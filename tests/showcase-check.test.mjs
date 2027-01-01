// Conferência da lista "Feito com Refy" (scripts/showcase-check.mjs): só fica na lista o site cujo
// HTML servido tem um link para o refy.design, seja o selo, seja um link de texto (decisão de 01/01/2027).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { credit, issueUrls, refresh, robotsAllows, siteInfo } from "../scripts/showcase-check.mjs";

const fixture = (name) => readFileSync(join(new URL("./fixtures/showcase/", import.meta.url).pathname, name), "utf8");

test("selo, link de texto e nenhum link", () => {
  assert.deepEqual(credit(fixture("com-selo.html"), "https://padaria.example/"), { link: true, badge: true });
  assert.deepEqual(credit(fixture("so-link.html"), "https://mares.example/"), { link: true, badge: false });
  // Link em comentário, script ou template não conta, e refy.design.example.com é outro site.
  assert.deepEqual(credit(fixture("sem-link.html"), "https://recetas.example/"), { link: false, badge: false });
});

test("selo nas três línguas e endereço relativo ao próprio refy.design", () => {
  for (const path of ["/feito-com-refy", "/en/built-with-refy", "/es/hecho-con-refy", "/docs/feito-com-refy", "/en/docs/built-with-refy", "/es/docs/hecho-con-refy"])
    assert.equal(credit(`<a href='https://www.refy.design${path}'>x</a>`, "https://a.example/").badge, true, path);
  assert.deepEqual(credit(`<a href="/docs">Docs</a>`, "https://refy.design/"), { link: true, badge: false });
  assert.deepEqual(credit(`<a href="http://refy.design/x">x</a>`, "https://a.example/"), { link: true, badge: false });
});

test("nome pelo título e a linha pela descrição", () => {
  assert.deepEqual(siteInfo(fixture("com-selo.html"), "https://padaria.example/"), { name: "Painel da Padaria", line: "Pedidos do dia, estoque de farinha e a escala da equipe, num painel só para a padaria do bairro." });
  assert.deepEqual(siteInfo("<title>  </title>", "https://sem-titulo.example/"), { name: "sem-titulo.example", line: "" });
  const long = siteInfo(`<title>A</title><meta content="${"palavra ".repeat(40)}" name="description">`, "https://a.example/");
  assert.ok(long.line.length <= 160 && long.line.endsWith("…"), long.line);
  assert.equal(siteInfo("<title>Preço &amp; prazo | Loja</title>", "https://a.example/").name, "Preço & prazo");
  assert.equal(siteInfo('<title>Selic hoje</title><meta property="og:site_name" content="Observatório">', "https://a.example/").name, "Observatório");
});

test("robots.txt: grupo do refy-showcase, depois o *", () => {
  const txt = "User-agent: *\nDisallow: /privado\n\nUser-agent: refy-showcase\nDisallow: /\n";
  assert.equal(robotsAllows(txt, "/"), false);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /privado\nAllow: /", "/"), true);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /", "/"), false);
  assert.equal(robotsAllows("User-agent: outro\nDisallow: /", "/"), true);
  assert.equal(robotsAllows("", "/"), true);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /*.php$", "/index.php"), false);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /*.php$", "/index.php/x"), true);
});

test("issue 'Feito com Refy:' propõe o site; o rótulo recusado, posto por quem mantém, recusa pelo host", () => {
  const found = issueUrls([
    { title: "Feito com Refy: https://padaria.example", body: "", state: "open" },
    { title: "Feito com Refy", body: "Endereço: https://mares.example/inicio\nobrigado", state: "closed", state_reason: "completed" },
    { title: "Bug no Button", body: "https://bug.example", state: "open" },
    { title: "Feito com Refy: https://pr.example", body: "", pull_request: {}, state: "open" },
    { title: "Feito com Refy: https://spam.example", body: "", state: "open" },
    { title: "Feito com Refy: https://spam.example/x", body: "", state: "closed", labels: [{ name: "recusado" }] },
    { title: "Feito com Refy: https://legitimo.example/", body: "", state: "closed", state_reason: "not_planned" },
  ]);
  // Fechar como not planned não recusa: quem abriu a issue também pode fechá-la.
  assert.deepEqual(found.add, ["https://padaria.example/", "https://mares.example/inicio", "https://legitimo.example/"]);
  assert.deepEqual(found.block, ["https://spam.example/x"]);
});

test("a conferência: entra, fica, sai e não trava", async () => {
  const pages = {
    "https://padaria.example/": fixture("com-selo.html"),
    "https://mares.example/": fixture("so-link.html"),
    "https://recetas.example/": fixture("sem-link.html"),
    "https://cliente.example/": "<title>Nome recusado</title><a href='https://refy.design'>refy</a>",
  };
  const robots = { "https://fechado.example/robots.txt": "User-agent: *\nDisallow: /" };
  const load = async (url) => {
    if (robots[url] !== undefined) return robots[url];
    if (url.endsWith("/robots.txt")) throw Object.assign(Error("respondeu 404"), { status: 404 });
    if (url === "https://fora-do-ar.example/" || url === "https://sumiu.example/") throw Error("respondeu 503");
    if (url === "https://fechado.example/") throw Error("não devia abrir");
    if (pages[url] === undefined) throw Error(`inesperado ${url}`);
    return pages[url];
  };
  const before = [
    { url: "https://mares.example/", name: "Mares", line: "", checked: "2026-12-01" },
    { url: "https://recetas.example/", name: "Recetas", line: "", checked: "2026-12-01" },
    { url: "https://fora-do-ar.example/", name: "Fora do ar", line: "x", checked: "2026-12-20" },
  ];
  const candidates = ["https://padaria.example", "https://sumiu.example/", "https://fechado.example/", "https://cliente.example/", "https://mares.example/", "ftp://x.example/"];
  // A lista é pública: nome que a árvore pública recusa (clientes, produtos internos) não entra.
  const { entries, log } = await refresh({ entries: before, candidates, blocked: ["https://spam.example/"], load, today: "2027-01-01", forbidden: [[/Nome recusado/, "teste"]] });
  assert.deepEqual(entries.map((e) => e.url), ["https://mares.example/", "https://fora-do-ar.example/", "https://padaria.example/"]);
  assert.deepEqual(entries[0], { url: "https://mares.example/", name: "Tide tables", line: "High and low tide for every harbor on the coast, updated each morning.", checked: "2027-01-01" });
  assert.equal(entries[1].checked, "2026-12-20", "quem não respondeu fica como estava");
  assert.ok(log.some((l) => l.includes("recetas.example") && l.includes("sai")));
  assert.ok(log.some((l) => l.includes("fechado.example") && l.includes("robots")));
  assert.ok(log.some((l) => l.includes("cliente.example") && l.includes("não entra")));
});

test("quem não responde há mais de 30 dias sai", async () => {
  const load = async () => { throw Error("tempo esgotado"); };
  const { entries } = await refresh({ entries: [{ url: "https://velho.example/", name: "Velho", line: "", checked: "2026-11-20" }], candidates: [], load, today: "2027-01-01" });
  assert.deepEqual(entries, []);
});

test("recusado sai; robots.txt com erro de servidor não deixa conferir; a etapa tem tempo limite", async () => {
  const listed = [{ url: "https://spam.example/", name: "Spam", line: "", checked: "2026-12-30" }, { url: "https://lento.example/", name: "Lento", line: "", checked: "2026-12-30" }];
  let clock = 0;
  const load = async (url) => {
    if (url === "https://lento.example/robots.txt") { clock += 100_000; throw Object.assign(Error("respondeu 503"), { status: 503 }); }
    throw Error(`não devia abrir ${url}`);
  };
  const { entries, log } = await refresh({ entries: listed, candidates: ["https://novo.example/"], blocked: ["https://spam.example"], load, today: "2027-01-01", concurrency: 1, now: () => clock });
  assert.deepEqual(entries.map((e) => e.url), ["https://lento.example/"], "o 503 no robots.txt deixa como estava");
  assert.ok(log.some((l) => l.includes("spam.example") && l.includes("recusado")));
  assert.ok(log.some((l) => l.includes("novo.example") && l.includes("sem tempo")), log.join("\n"));
});

test("redirecionamento para outro host confere o robots.txt de lá", async () => {
  const load = async (url) => {
    if (url === "https://curto.example/robots.txt") throw Object.assign(Error("respondeu 404"), { status: 404 });
    if (url === "https://curto.example/") return { text: fixture("com-selo.html"), url: "https://longe.example/inicio" };
    if (url === "https://longe.example/robots.txt") return "User-agent: *\nDisallow: /inicio";
    throw Error(`inesperado ${url}`);
  };
  const { entries, log } = await refresh({ entries: [], candidates: ["https://curto.example/"], load, today: "2027-01-01" });
  assert.deepEqual(entries, []);
  assert.ok(log.some((l) => l.includes("longe.example") && l.includes("robots")), log.join("\n"));
});

test("o tempo limite vale também para quem já começou", async () => {
  const load = () => new Promise(() => {});
  const listed = [{ url: "https://pendurado.example/", name: "P", line: "", checked: "2026-12-31" }];
  const started = Date.now();
  const { entries, log } = await refresh({ entries: listed, candidates: [], load, today: "2027-01-01", budgetMs: 50 });
  assert.ok(Date.now() - started < 2000);
  assert.deepEqual(entries, listed);
  assert.ok(log[0].includes("sem tempo"));
});

test("Location inválido e resposta a conta-gotas não derrubam nem seguram o processo", async () => {
  const { createServer } = await import("node:http");
  const { request } = await import("../scripts/showcase-check.mjs");
  const server = createServer((req, res) => {
    if (req.url === "/ruim") { res.writeHead(302, { location: "http://[ruim" }); return res.end(); }
    res.writeHead(200, { "content-type": "text/html" });
    const drip = setInterval(() => res.write("a"), 500);
    res.on("close", () => clearInterval(drip));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const at = (path) => new URL(`http://127.0.0.1:${server.address().port}${path}`);
  await assert.rejects(request(at("/ruim"), { address: "127.0.0.1", family: 4 }), /redirecionamento/);
  const started = Date.now();
  await assert.rejects(request(at("/lento"), { address: "127.0.0.1", family: 4 }), /não terminou/);
  assert.ok(Date.now() - started < 9_500);
  server.close();
});

test("sem a lista do que não pode vazar, grava só nome e endereço", async () => {
  const load = async (url) => {
    if (url.endsWith("/robots.txt")) throw Object.assign(Error("respondeu 404"), { status: 404 });
    return fixture("com-selo.html");
  };
  const listed = [{ url: "https://parado.example/", name: "Parado", line: "antiga", checked: "2026-12-31" }];
  const { entries } = await refresh({ entries: listed, candidates: ["https://padaria.example/"], load, today: "2027-01-01", budgetMs: 5_000 });
  assert.ok(entries.length > 0);
  for (const entry of entries) assert.equal(entry.line, "", entry.url);
});
