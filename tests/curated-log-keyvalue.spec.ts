import { test, expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { readFileSync } from "node:fs";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
/** Contraste WCAG entre duas cores `rgb()` calculadas pelo navegador. */
const contrast = (a: string, b: string) => {
  const lum = (c: string) => {
    const [r, g, bl] = c.match(/[\d.]+/g)!.slice(0, 3).map((n) => {
      const v = Number(n) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** Cor do texto contra o primeiro fundo opaco subindo a árvore. */
const textContrast = async (locator: Locator) => {
  const [color, bg] = await locator.evaluate((el) => {
    const c = getComputedStyle(el).color;
    let node: Element | null = el;
    let back = "rgb(255, 255, 255)";
    while (node) {
      const b = getComputedStyle(node).backgroundColor;
      if (b && !b.endsWith(", 0)") && b !== "transparent") { back = b; break; }
      node = node.parentElement;
    }
    return [c, back];
  });
  return contrast(color, bg);
};
const minTarget = async (locator: Locator, size = 24) => {
  const box = (await locator.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(size);
  expect(box.height).toBeGreaterThanOrEqual(size);
};
/** Área de transferência falsa: grava o que o componente copia, sem depender de permissão. */
const stubClipboard = (page: Page) =>
  page.addInitScript(() => {
    (window as unknown as { __copied: string[] }).__copied = [];
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text: string) => { (window as unknown as { __copied: string[] }).__copied.push(text); } },
    });
  });
const copied = (page: Page) => page.evaluate(() => (window as unknown as { __copied: string[] }).__copied);
/** Cola um texto como o navegador faria: ClipboardEvent com DataTransfer. */
const paste = (locator: Locator, text: string) =>
  locator.evaluate((el, value) => {
    const data = new DataTransfer();
    data.setData("text/plain", value);
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, text);

for (const mode of ["light", "dark"]) {
  // interação: LogViewer
  test(`LogViewer: região com nome, nível em palavra e cor, segue o fim, filtro por nível, grupos, contraste e axe (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-logviewer--padrao", mode);
    const root = page.getByRole("region", { name: "Build log" });
    const list = root.getByRole("list", { name: "Build log" });
    await expect(list).toBeVisible();
    // Seguindo o fim: a última linha aparece na vista.
    await expect(root.getByText("Deployment ready")).toBeInViewport();
    await expect(root.getByRole("button", { name: "Follow output" })).toHaveAttribute("aria-pressed", "true");
    // O nível é texto, não só cor.
    const rows = root.getByRole("listitem");
    const errorRow = rows.locator("[data-level='error']").first();
    await expect(errorRow).toContainText("ERROR");
    await expect(errorRow).toContainText("12");
    expect(await textContrast(errorRow.locator("span").nth(1))).toBeGreaterThanOrEqual(4.5);
    expect(await textContrast(rows.locator("[data-level='warn']").first().locator("span").nth(1))).toBeGreaterThanOrEqual(4.5);
    expect(await textContrast(rows.locator("[data-level='info']").last().locator("span").first())).toBeGreaterThanOrEqual(4.5);
    // A hora sai do Intl com datetime ISO.
    await expect(root.locator("time").first()).toHaveAttribute("datetime", /^2026-11-20T14:02:\d\d\.000Z$/);
    // A região de status existe e começa vazia: nada é anunciado na primeira pintura.
    await expect(root.getByRole("status").last()).toHaveText("");
    await noAxeViolations(page);

    // Filtro por nível: Debug sai, a contagem fica no botão.
    const debug = root.getByRole("group", { name: "Levels" }).getByRole("button", { name: /^Debug/ });
    await expect(debug).toHaveAttribute("aria-pressed", "true");
    await debug.focus();
    expect(await debug.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    await page.keyboard.press("Enter");
    await expect(debug).toHaveAttribute("aria-pressed", "false");
    await expect(root.getByText("Using cached git objects")).toHaveCount(0);
    await page.keyboard.press("Space");
    await expect(debug).toHaveAttribute("aria-pressed", "true");
    await minTarget(debug);

    // Grupo: o cabeçalho abre e fecha as linhas do passo.
    const deploy = root.getByRole("button", { name: /^Deploy/ });
    await expect(deploy).toHaveAttribute("aria-expanded", "true");
    await deploy.click();
    await expect(deploy).toHaveAttribute("aria-expanded", "false");
    await expect(root.getByText("Uploading 38 files")).toHaveCount(0);
    await deploy.click();
    await expect(root.getByText("Uploading 38 files")).toBeVisible();
    await noAxeViolations(page);
  });
}

// interação: LogViewer
test("LogViewer: busca com destaque, contador e Enter/Shift+Enter, abre o grupo fechado e para de seguir", async ({ page }) => {
  await story(page, "components-organisms-logviewer--padrao");
  const root = page.getByRole("region", { name: "Build log" });
  // Fecha "Clone repository" para a busca precisar abri-lo.
  const clone = root.getByRole("button", { name: /^Clone repository/ });
  await clone.click();
  await expect(clone).toHaveAttribute("aria-expanded", "false");
  const search = root.getByRole("searchbox", { name: "Search logs" });
  await search.fill("in");
  const counter = root.locator(`[id="${await search.getAttribute("aria-describedby")}"]`);
  await expect(counter).toHaveAttribute("aria-live", "polite");
  await expect(counter).toHaveText(/^1 of \d+$/);
  const total = Number((await counter.textContent())!.split(" of ")[1]);
  expect(total).toBeGreaterThan(3);
  // Digitar já leva à primeira ocorrência, que está no grupo fechado: ele abre e o fim deixa de ser seguido.
  await expect(clone).toHaveAttribute("aria-expanded", "true");
  await expect(root.getByRole("button", { name: "Follow output" })).toHaveAttribute("aria-pressed", "false");
  await expect(root.getByRole("button", { name: "Jump to end" })).toBeVisible();
  await expect(root.locator("mark[data-current]")).toHaveCount(1);
  await expect(root.locator("mark[data-current]")).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(counter).toHaveText(`2 of ${total}`);
  await page.keyboard.press("Enter");
  await expect(counter).toHaveText(`3 of ${total}`);
  await page.keyboard.press("Shift+Enter");
  await expect(counter).toHaveText(`2 of ${total}`);
  await expect(search).toBeFocused();
  // Shift+Enter na primeira dá a volta para a última.
  await page.keyboard.press("Shift+Enter");
  await page.keyboard.press("Shift+Enter");
  await expect(counter).toHaveText(`${total} of ${total}`);
  await expect(root.locator("mark[data-current]")).toBeInViewport();
  await root.getByRole("button", { name: "Next match" }).click();
  await expect(counter).toHaveText(`1 of ${total}`);
  // Sem ocorrência: "No matches" e as setas desligadas.
  await search.fill("zzzz");
  await expect(counter).toHaveText("No matches");
  await expect(root.getByRole("button", { name: "Previous match" })).toBeDisabled();
  // Esc limpa a busca.
  await search.focus();
  await page.keyboard.press("Escape");
  await expect(search).toHaveValue("");
  // Contraste da ocorrência marcada.
  await search.fill("module");
  expect(await textContrast(root.locator("mark[data-current]").first())).toBeGreaterThanOrEqual(4.5);
  await noAxeViolations(page);
});

// interação: LogViewer
test("LogViewer: setas na lista, Tab chega às ações da linha, copiar linha e link anunciam", async ({ page }) => {
  await stubClipboard(page);
  await story(page, "components-organisms-logviewer--padrao");
  const root = page.getByRole("region", { name: "Build log" });
  const items = root.getByRole("listitem");
  // Uma parada de Tab só na lista: a linha ativa.
  await root.getByRole("button", { name: "Follow output" }).focus();
  await page.keyboard.press("Tab");
  const first = page.locator(":focus");
  await expect(first).toHaveAttribute("role", "listitem");
  await page.keyboard.press("End");
  await expect(page.locator(":focus")).toContainText("Deployment ready");
  await page.keyboard.press("ArrowUp");
  await expect(page.locator(":focus")).toContainText("Assigning the production domain");
  expect(await page.locator(":focus").evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
  // Tab entra nas ações da linha em foco, e só nela.
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAccessibleName("Copy line 18");
  await expect(root.getByRole("button", { name: /^Copy line/ }).and(page.locator("[tabindex='0']"))).toHaveCount(1);
  await minTarget(page.locator(":focus"));
  await page.keyboard.press("Enter");
  await expect(root.getByRole("status").last()).toHaveText("Line 18 copied");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAccessibleName("Copy link to line 18");
  await page.keyboard.press("Enter");
  await expect(root.getByRole("status").last()).toHaveText("Link to line 18 copied");
  const out = await copied(page);
  expect(out[0]).toBe("Assigning the production domain");
  expect(out[1]).toMatch(/#L18$/);
  // Enter no cabeçalho do grupo em foco abre e fecha.
  await items.filter({ hasText: /^Deploy\d/ }).focus();
  await page.keyboard.press("Enter");
  await expect(root.getByRole("button", { name: /^Deploy/ })).toHaveAttribute("aria-expanded", "false");
});

// interação: LogViewer
test("LogViewer: streaming segue o fim, rolar para cima desliga, Ir para o fim volta, erros novos anunciados em lote", async ({ page }) => {
  await story(page, "components-organisms-logviewer--ao-vivo");
  const root = page.getByRole("region", { name: "Server log" });
  const follow = root.getByRole("button", { name: "Follow output" });
  await expect(root.getByRole("list", { name: "Server log" })).toBeVisible();
  await page.getByRole("button", { name: "Add 30 lines" }).click();
  // Seguindo: a linha 70 entra na vista.
  await expect(root.getByRole("listitem").filter({ hasText: /^70\D/ })).toBeInViewport();
  // 30 linhas novas trazem 5 erros: um anúncio só, agrupado.
  await expect(root.getByRole("status").last()).toHaveText("5 new errors", { timeout: 5000 });
  // Rolar para cima desliga e mostra "Jump to end".
  const scroller = root.getByRole("list").locator("..");
  await scroller.hover();
  await page.mouse.wheel(0, -600);
  await expect(follow).toHaveAttribute("aria-pressed", "false");
  const jump = root.getByRole("button", { name: "Jump to end" });
  await expect(jump).toBeVisible();
  await page.getByRole("button", { name: "Add 30 lines" }).click();
  await expect(root.getByText(/^100/)).toHaveCount(0);
  await jump.click();
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await expect(jump).toHaveCount(0);
  await expect(root.getByRole("listitem").filter({ hasText: /^100\D/ })).toBeInViewport();
  // Ao vivo: marcador visível e anúncio do fim do streaming.
  await page.getByRole("button", { name: "Start streaming" }).click();
  await expect(root.getByText("Live")).toBeVisible();
  // Com o streaming correndo, subir pelo teclado (PageUp numa linha) desliga seguir sem depender da rolagem.
  await root.getByRole("listitem").last().focus();
  await page.keyboard.press("PageUp");
  await expect(follow).toHaveAttribute("aria-pressed", "false");
  await jump.click();
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Stop streaming" }).click();
  await expect(root.getByRole("status").last()).toHaveText(/^Log finished, \d+ lines$/);
  await noAxeViolations(page);
});

// interação: LogViewer
test("LogViewer: 5.000 linhas com poucas no DOM, nível lido do texto, ANSI em tokens com contraste e quebra de linha", async ({ page }) => {
  await story(page, "components-organisms-logviewer--milhares-de-linhas");
  const root = page.getByRole("region", { name: "Request log" });
  await expect(root.getByRole("button", { name: /^Errors/ })).toContainText("833");
  expect(await root.getByRole("listitem").count()).toBeLessThan(80);
  await expect(root.getByRole("listitem").last()).toContainText("5000");
  // Sem quebra, a linha longa rola de lado em vez de cortar.
  await noAxeViolations(page);

  for (const mode of ["light", "dark"]) {
    await story(page, "components-organisms-logviewer--cores-ansi", mode);
    const ansi = page.getByRole("region", { name: "Test output" });
    const green = ansi.getByText("✓ renders the header");
    const red = ansi.getByText("✗ saves the draft");
    expect(await green.evaluate((el) => getComputedStyle(el).color)).not.toBe(await red.evaluate((el) => getComputedStyle(el).color));
    expect(await textContrast(green)).toBeGreaterThanOrEqual(4.5);
    expect(await textContrast(red)).toBeGreaterThanOrEqual(4.5);
    // A sequência de escape não chega ao DOM.
    expect(await ansi.innerText()).not.toContain("\u001b");
    await noAxeViolations(page);
  }

  await story(page, "components-organisms-logviewer--quebra-de-linha");
  const wrapped = page.getByRole("region", { name: "Build log" });
  const wrap = wrapped.getByRole("button", { name: "Wrap lines" });
  await expect(wrap).toHaveAttribute("aria-pressed", "true");
  const long = wrapped.getByRole("listitem").filter({ hasText: "2.4 MB" });
  await page.setViewportSize({ width: 375, height: 800 });
  await expect.poll(async () => (await long.boundingBox())!.height).toBeGreaterThan(40);
  // No celular a página não rola de lado.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await wrap.click();
  await expect.poll(async () => (await long.boundingBox())!.height).toBeLessThan(32);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  // interação: KeyValueEditor
  test(`KeyValueEditor: valor oculto pelo MaskedValue, olho alterna com o foco no lugar, erros de chave e axe (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-keyvalueeditor--padrao", mode);
    const root = page.getByRole("group", { name: "Environment variables" });
    await expect(root.getByRole("textbox", { name: "Key, row 1" })).toHaveValue("DATABASE_URL");
    // Oculto: o valor nem está na página.
    expect(await root.innerText()).not.toContain("postgres://");
    const eye = root.getByRole("button", { name: "Show DATABASE_URL" });
    await expect(eye).toHaveAttribute("aria-pressed", "false");
    await minTarget(eye);
    // secret: false aparece direto no campo.
    await expect(root.getByRole("textbox", { name: "Value of API_BASE_URL" })).toHaveValue("https://api.example.com");
    await noAxeViolations(page);
    await eye.focus();
    await page.keyboard.press("Enter");
    const value = root.getByRole("textbox", { name: "Value of DATABASE_URL" });
    await expect(value).toHaveValue("postgres://app:example@db.internal:5432/app");
    const pressed = root.getByRole("button", { name: "Show DATABASE_URL" });
    await expect(pressed).toHaveAttribute("aria-pressed", "true");
    await expect(pressed).toBeFocused();
    await page.keyboard.press("Space");
    await expect(root.getByRole("button", { name: "Show DATABASE_URL" })).toHaveAttribute("aria-pressed", "false");
    await expect(root.getByRole("button", { name: "Show DATABASE_URL" })).toBeFocused();
    expect(await root.innerText()).not.toContain("postgres://");

    await story(page, "components-molecules-keyvalueeditor--com-erros", mode);
    const errs = page.getByRole("group", { name: "Environment variables" });
    const bad = errs.getByRole("textbox", { name: "Key, row 2" });
    await expect(bad).toHaveAttribute("aria-invalid", "true");
    await expect(bad).toHaveAccessibleDescription("Use letters, digits and _, not starting with a digit.");
    const dup = errs.getByRole("textbox", { name: "Key, row 3" });
    await expect(dup).toHaveAccessibleDescription("This key is already in the list.");
    await expect(errs.getByRole("textbox", { name: "Key, row 1" })).not.toHaveAttribute("aria-invalid", "true");
    await expect(errs.getByRole("textbox", { name: "Key, row 4" })).toHaveAccessibleDescription("Add a key for this value.");
    expect(await textContrast(errs.getByText("This key is already in the list."))).toBeGreaterThanOrEqual(4.5);
    // Corrigir a chave tira o erro.
    await dup.fill("HOST");
    await expect(dup).not.toHaveAttribute("aria-invalid", "true");
    await bad.fill("TWO_FA_ISSUER");
    await expect(bad).not.toHaveAttribute("aria-invalid", "true");
    await noAxeViolations(page);
  });
}

// interação: KeyValueEditor
test("KeyValueEditor: adicionar foca a chave nova, remover devolve o foco e anuncia, colar .env no campo de chave e no botão, copiar como .env", async ({ page }) => {
  await stubClipboard(page);
  await story(page, "components-molecules-keyvalueeditor--padrao");
  const root = page.getByRole("group", { name: "Environment variables" });
  const status = root.getByRole("status");
  await root.getByRole("button", { name: "Add variable" }).click();
  const key4 = root.getByRole("textbox", { name: "Key, row 4" });
  await expect(key4).toBeFocused();
  await page.keyboard.type("bad key");
  await expect(key4).toHaveAttribute("aria-invalid", "true");
  await key4.fill("");
  // Colar um .env inteiro no campo de chave vazio vira várias linhas; a chave que existe é atualizada.
  await paste(key4, "# comentário\nexport REDIS_URL=redis://cache:6379\nGREETING=\"hello world\" \nDATABASE_URL=postgres://new\nnot a pair\n");
  await expect(status).toHaveText("3 variables added from .env");
  await expect(root.getByRole("textbox", { name: "Key, row 4" })).toHaveValue("REDIS_URL");
  await expect(root.getByRole("textbox", { name: "Key, row 5" })).toHaveValue("GREETING");
  await expect(root.getByRole("textbox", { name: /^Key, row/ })).toHaveCount(5);
  await root.getByRole("button", { name: "Show DATABASE_URL" }).click();
  await expect(root.getByRole("textbox", { name: "Value of DATABASE_URL" })).toHaveValue("postgres://new");
  // Texto comum colado na chave continua texto.
  await paste(root.getByRole("textbox", { name: "Key, row 5" }), "plain");
  await expect(root.getByRole("textbox", { name: /^Key, row/ })).toHaveCount(5);

  // Remover: o foco vai para a chave seguinte e a remoção é anunciada.
  await root.getByRole("button", { name: "Remove API_BASE_URL" }).click();
  await expect(status).toHaveText("API_BASE_URL removed");
  await expect(root.getByRole("textbox", { name: "Key, row 2" })).toBeFocused();
  await expect(root.getByRole("textbox", { name: "Key, row 2" })).toHaveValue("SESSION_SECRET");
  await minTarget(root.getByRole("button", { name: "Remove SESSION_SECRET" }));

  // "Paste .env": painel com campo, Esc fecha e devolve o foco.
  const pasteButton = root.getByRole("button", { name: "Paste .env" });
  await pasteButton.click();
  await expect(pasteButton).toHaveAttribute("aria-expanded", "true");
  const area = root.getByRole("textbox", { name: "Contents of a .env file" });
  await expect(area).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(pasteButton).toHaveAttribute("aria-expanded", "false");
  await expect(pasteButton).toBeFocused();
  await page.keyboard.press("Enter");
  await area.fill("FEATURE_FLAG=on\nSINGLE='a #b'");
  await root.getByRole("button", { name: "Add variables" }).click();
  await expect(status).toHaveText("2 variables added from .env");
  await expect(pasteButton).toBeFocused();
  await expect(root.getByRole("textbox", { name: /^Key, row/ })).toHaveCount(6);

  // Copiar como .env: aspas onde precisa.
  await root.getByRole("button", { name: "Copy as .env" }).click();
  await expect(status).toHaveText("6 variables copied as .env");
  const [env] = await copied(page);
  expect(env).toContain('GREETING="hello world"\n');
  expect(env).toContain("REDIS_URL=redis://cache:6379\n");
  expect(env).toContain('SINGLE="a #b"\n');
  await noAxeViolations(page);
});

// interação: KeyValueEditor
test("KeyValueEditor: celular empilha sem rolar de lado, somente leitura sem botões de mudar e controlado devolve a lista", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await story(page, "components-molecules-keyvalueeditor--padrao");
  const root = page.getByRole("group", { name: "Environment variables" });
  const key = await root.getByRole("textbox", { name: "Key, row 1" }).boundingBox();
  const eye = await root.getByRole("button", { name: "Show DATABASE_URL" }).boundingBox();
  expect(eye!.y).toBeGreaterThan(key!.y + key!.height - 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await noAxeViolations(page);

  await page.setViewportSize({ width: 1024, height: 800 });
  await story(page, "components-molecules-keyvalueeditor--somente-leitura");
  const ro = page.getByRole("group", { name: "Inherited from the team" });
  await expect(ro.getByRole("textbox", { name: "Key, row 1" })).toHaveAttribute("readonly", "");
  await expect(ro.getByRole("button", { name: /^Remove/ })).toHaveCount(0);
  await expect(ro.getByRole("button", { name: "Add variable" })).toHaveCount(0);
  await expect(ro.getByRole("button", { name: "Copy as .env" })).toBeVisible();

  await story(page, "components-molecules-keyvalueeditor--controlado");
  const ctl = page.getByRole("group", { name: "Build variables" });
  await ctl.getByRole("textbox", { name: "Value of LOG_LEVEL" }).fill("debug");
  await expect(page.locator("#storybook-root pre")).toHaveText("NODE_ENV=production\nLOG_LEVEL=debug");
  await noAxeViolations(page);
});
