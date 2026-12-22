import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Fundamentos > Estados: o controle pressionado ganha a camada da cor do conteúdo
// (--state-pressed-layer). Em 21/12/2026, 193 de 374 controles das fichas não mudavam nada ao
// pressionar. A pseudo-classe :active é forçada pelo protocolo do Chromium, porque segurar o clique
// com o mouse solta o estado antes da leitura.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

const cases: Array<[string, string, string]> = [
  ["tabs", '[role="tab"][aria-selected="false"]', ""],
  ["calendar", '[role="gridcell"]:not([aria-disabled="true"])', '[class*="_dayNum_"]'],
  ["table", '[class*="_sortBtn_"]', ""],
  ["reactions", '[class*="_reaction_"]', ""],
  ["wizard-stepper", '[class*="_stepButton_"]:not(:disabled)', '[class*="_marker_"]'],
];

for (const [slug, control, layer] of cases) {
  test(`${slug}: pressionar soma a camada da cor do conteúdo`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "forçar :active usa o protocolo do Chromium");
    await page.goto(new URL(`/componentes/${slug}`, site.url).href, { waitUntil: "networkidle" });
    const target = page.locator(`[class*="_previewContent_"] ${control}`).first();
    await target.scrollIntoViewIfNeeded();
    await target.evaluate((element) => element.setAttribute("data-pressed-probe", ""));
    const painted = (node: Element) => getComputedStyle(node).backgroundImage;
    const read = () => (layer ? target.locator(layer).first().evaluate(painted) : target.evaluate(painted));
    expect(await read()).toBe("none");
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "[data-pressed-probe]" });
    await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["hover", "active"] });
    expect(await read()).toContain("linear-gradient");
  });
}
