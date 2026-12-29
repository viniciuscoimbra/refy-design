import { test, expect } from "@playwright/test";
import type { Browser, Page } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Crítica de 28/12, rodada 2, achado N1: em parte das cargas a vitrine em espanhol saía inteira em
// português e ficava assim até recarregar. O dicionário de referência do espanhol chegava antes do
// dicionário do site, e loadSiteText achava que o texto do site já estava carregado. Uma captura só
// não pega: o teste carrega cada página 20 vezes, com rede e CPU limitadas, em contexto novo e com
// recarga na mesma aba. Lê o site montado (npm run build:site).

let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite({ immutableAssets: true }); });
test.afterAll(async () => { await site?.close(); });

// Frases que só existem na vitrine em português. Em espanhol são "pantallas", "Todas las
// plantillas", "Buscar plantilla" e "Categorías"; em inglês, "screens", "All templates",
// "Search templates" e "Categories".
const portuguese = /\btelas\b|Todos os templates|Buscar template|\bCategorias\b|Escolher template/;

/**
 * Rede de 150 ms e 2 MB/s, CPU 4x. Além disso, o texto dos componentes em espanhol (assets/es-*.js) chega
 * `hold` ms depois: o HTML já pede os dicionários do site e da ficha (modulepreload), mas esse pedaço só
 * sai quando o main.js roda e, num servidor HTTP/1.1, entra na fila atrás das ~250 folhas e scripts da
 * página. Era essa ordem, a ficha antes do texto dos componentes, que deixava a vitrine em português.
 */
async function throttle(page: Page, hold: number) {
  const cdp = await page.context().newCDPSession(page);
  if (hold) {
    // Pelo CDP e não por page.route: interceptar pelo Playwright desliga o cache, e a recarga lê do cache.
    await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*/assets/es-*.js", requestStage: "Request" }] });
    cdp.on("Fetch.requestPaused", ({ requestId }) => {
      setTimeout(() => { cdp.send("Fetch.continueRequest", { requestId }).catch(() => undefined); }, hold);
    });
  }
  await cdp.send("Network.enable");
  // Bloqueio pelo CDP, e não por page.route: interceptar desliga o cache do navegador, e a recarga
  // com os pedaços já no cache é a carga em que o defeito aparecia.
  // O site local é http: tudo o que vai para https é de fora (GitHub, fontes) e fica bloqueado.
  await cdp.send("Network.setBlockedURLs", { urls: ["https://*"] });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 2 * 1024 * 1024, uploadThroughput: 750 * 1024 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
}

async function leftovers(page: Page) {
  await expect(page.locator("#site-content h1")).toBeVisible({ timeout: 60_000 });
  // O defeito não se corrigia sozinho: com a página na tela, o texto tem 20 s para sair do português.
  // Antes esperava a rede parar, e no CI público uma carga nunca chegava lá: o teste ficava 15 min parado.
  const lines = async () => (await page.locator("body").innerText()).split("\n").filter((line) => portuguese.test(line));
  await expect.poll(lines, { timeout: 20_000 }).toEqual([]).catch(() => undefined);
  return lines();
}

async function loads(browser: Browser, path: string, visits: number) {
  const failures: string[] = [];
  const url = new URL(path, site.url).href;
  const locale = path.startsWith("/en/") ? "en-US" : "es-ES";
  // Atrasos variados do texto dos componentes, de nenhum até o que uma fila HTTP/1.1 dá numa rede lenta.
  const holds = [0, 150, 300, 600, 1200];
  for (let visit = 0; visit < visits; visit++) {
    const context = await browser.newContext({ locale, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await throttle(page, holds[visit % holds.length]);
    await page.goto(url);
    const first = await leftovers(page);
    if (first.length) failures.push(`visita ${visit + 1}, contexto novo, atraso ${holds[visit % holds.length]} ms: ${first.slice(0, 3).join(" | ")}`);
    await page.reload();
    const again = await leftovers(page);
    if (again.length) failures.push(`visita ${visit + 1}, recarga: ${again.slice(0, 3).join(" | ")}`);
    await context.close();
  }
  return failures;
}

for (const path of ["/es/plantillas", "/es/plantillas/categorias"]) {
  test(`${path} sai em espanhol nas 20 cargas, com rede e CPU limitadas`, async ({ browser }) => {
    // No CI público cada um leva perto de 2 min. Com 5 min, um teste travado reprova sozinho e não come o job.
    test.setTimeout(5 * 60_000);
    const failures = await loads(browser, path, 10);
    expect(failures, `${failures.length} de 20 cargas com texto em português`).toEqual([]);
  });
}

// O inglês, a página da indústria e a do template passam pelo mesmo carregamento: 10 cargas de cada.
test("inglês, indústria e template saem no idioma do endereço, com rede e CPU limitadas", async ({ browser }) => {
  test.setTimeout(5 * 60_000);
  const failures: string[] = [];
  for (const path of ["/en/templates/categories", "/es/plantillas/categorias/social", "/es/plantillas/feed-de-fotos"]) {
    failures.push(...(await loads(browser, path, 5)).map((failure) => `${path}: ${failure}`));
  }
  expect(failures, `${failures.length} de 30 cargas com texto em português`).toEqual([]);
});
