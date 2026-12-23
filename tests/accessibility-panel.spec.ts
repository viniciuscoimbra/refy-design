import { test, expect, type Page } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { comfortBootScript } from "../src/lib/comfort";

// Painel de conforto (viniciuscoimbra/refy-design#21, A11Y-07): cada preferência vira atributo no
// <html>, muda o desenho da página, fica salva no navegador e volta antes da primeira pintura.
const source = process.env.REFY_STORYBOOK_URL ?? `http://127.0.0.1:${process.env.REFY_STORYBOOK_PORT || 6006}`;
const story = (id: string) =>
  `${source}/iframe.html?id=${id}&viewMode=story&globals=theme:refy-site;mode:light`;
const PANEL = "components-organisms-accessibilitypanel--padrao";

async function open(page: Page) {
  await page.goto(story(PANEL));
  await page.getByRole("heading", { name: "Accessibility" }).waitFor();
}
const comfort = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-refy-comfort") ?? "");
const paragraph = (page: Page) => page.locator("#storybook-root main p").first();

// interação: AccessibilityPanel
test("Espaçamento: valores do WCAG 1.4.12 no texto e preferência salva no navegador", async ({ page }) => {
  await page.goto(story("components-organisms-accessibilitypanel--salvo"));
  await page.getByRole("heading", { name: "Accessibility" }).waitFor();
  await page.getByRole("switch", { name: "Text spacing" }).click();
  expect((await comfort(page)).split(" ")).toContain("spacing");
  const spacing = await paragraph(page).evaluate((element) => {
    const style = getComputedStyle(element);
    const size = parseFloat(style.fontSize);
    return { line: parseFloat(style.lineHeight) / size, letter: parseFloat(style.letterSpacing) / size, word: parseFloat(style.wordSpacing) / size };
  });
  expect(spacing.line).toBeCloseTo(1.5, 2);
  expect(spacing.letter).toBeCloseTo(0.12, 2);
  expect(spacing.word).toBeCloseTo(0.16, 2);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("refy-comfort-story") ?? "{}"));
  expect(saved.spacing).toBe(true);
});

test("Tamanho do texto: 130% multiplica os tokens de texto, sem zoom na página", async ({ page }) => {
  await open(page);
  const size = () => paragraph(page).evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  const before = await size();
  await page.getByRole("radio", { name: "130%" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-refy-text-scale", "130");
  expect(await size()).toBeCloseTo(before * 1.3, 1);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).zoom)).toBe("1");
});

test("Tamanho do texto: menu ancorado continua junto do botão a 150%", async ({ page }) => {
  await page.addInitScript(() => document.documentElement.setAttribute("data-refy-text-scale", "150"));
  await page.goto(story("components-molecules-popover--playground"));
  const trigger = page.locator("#storybook-root button").first();
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const a = (await trigger.boundingBox())!;
  const b = (await dialog.boundingBox())!;
  expect(Math.abs(b.x - a.x)).toBeLessThan(4);
  expect(b.y).toBeGreaterThanOrEqual(a.y + a.height - 1);
  expect(b.y - (a.y + a.height)).toBeLessThan(24);
});

test("Alto contraste: o texto secundário toma a tinta mais forte do tema e os links ficam sublinhados", async ({ page }) => {
  await open(page);
  const muted = page.locator("#storybook-root main p").nth(1);
  const strong = await muted.evaluate((element) => {
    const probe = document.createElement("i");
    probe.style.color = "var(--ink-1)";
    element.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  expect(await muted.evaluate((element) => getComputedStyle(element).color)).not.toBe(strong);
  await page.getByRole("switch", { name: "High contrast" }).click();
  expect(await muted.evaluate((element) => getComputedStyle(element).color)).toBe(strong);
  const link = page.locator("#storybook-root main a");
  expect(await link.evaluate((element) => getComputedStyle(element).textDecorationLine)).toContain("underline");
});

test("Filtros de cor no <html>: cinza e inversão se somam; foto volta às cores dela", async ({ page }) => {
  await open(page);
  await page.getByRole("switch", { name: "Grayscale" }).click();
  await page.getByRole("switch", { name: "Invert colors" }).click();
  const filters = await page.evaluate(() => ({
    html: getComputedStyle(document.documentElement).filter,
    scope: getComputedStyle(document.querySelector("[data-refy-scope]")!).filter,
  }));
  expect(filters.html).toContain("grayscale(1)");
  expect(filters.html).toContain("invert(1)");
  expect(filters.scope).toBe("none");
  const image = await page.evaluate(() => {
    const img = document.createElement("img");
    document.querySelector("#storybook-root main")!.append(img);
    return getComputedStyle(img).filter;
  });
  expect(image).toContain("invert(1)");
});

test("Perfil Baixa visão liga o que promete e Restaurar desliga tudo", async ({ page }) => {
  await open(page);
  const profile = page.getByRole("button", { name: "Low vision" });
  await expect(profile).toHaveAttribute("aria-pressed", "false");
  await profile.click();
  await expect(profile).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-refy-text-scale", "130");
  await expect(page.getByRole("switch", { name: "High contrast" })).toBeChecked();
  await expect(page.getByRole("switch", { name: "Text spacing" })).toBeChecked();
  await profile.click();
  await expect(profile).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("html")).not.toHaveAttribute("data-refy-text-scale", /.*/);
  await profile.click();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-refy-comfort", /.*/);
  await expect(page.locator("html")).not.toHaveAttribute("data-refy-text-scale", /.*/);
});

test("Ler em voz alta: lê o <main> pelo speechSynthesis e vira Parar leitura", async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    (window as unknown as { __spoken: string[] }).__spoken = spoken;
    const fake = {
      speaking: false,
      speak(utterance: SpeechSynthesisUtterance) { spoken.push(utterance.text); },
      cancel() {},
      getVoices: () => [],
    };
    Object.defineProperty(window, "speechSynthesis", { value: fake, configurable: true });
  });
  await open(page);
  await page.getByRole("button", { name: "Read aloud" }).click();
  const spoken = await page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);
  expect(spoken).toHaveLength(1);
  expect(spoken[0]).toContain("Opening hours");
  await expect(page.getByRole("button", { name: "Stop reading" })).toHaveAttribute("aria-pressed", "true");
});

test("Script de boot: o trecho da documentação aplica antes do primeiro script e não abre tag", async ({ page }) => {
  const url = `${source}/comfort-boot-probe.html`;
  // O que o React escreve para <script dangerouslySetInnerHTML={{ __html: comfortBootScript(key) }} />,
  // com uma chave que tenta fechar a tag do script.
  const key = "x</script><script>window.__pwned=1</script>";
  const tag = renderToStaticMarkup(createElement("script", { dangerouslySetInnerHTML: { __html: comfortBootScript(key) } }));
  await page.route(url, (route) => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html><html data-refy-text-scale="150"><head>${tag}` +
      `<script>window.__seen=[document.documentElement.getAttribute("data-refy-comfort"),document.documentElement.getAttribute("data-refy-text-scale")]</script>` +
      `</head><body><p>probe</p></body></html>`,
  }));
  await page.goto(url);
  await page.evaluate((name) => localStorage.setItem(name, JSON.stringify({ textScale: 115, spacing: true, highContrast: true, saturation: "low", evil: "<x>" })), key);
  await page.reload();
  const seen = await page.evaluate(() => {
    const probe = window as unknown as { __seen: string[]; __pwned?: number };
    return { seen: probe.__seen, pwned: probe.__pwned ?? null };
  });
  expect(seen).toEqual({ seen: ["spacing contrast sat-low", "115"], pwned: null });
  // Nada salvo (ou salvo quebrado): o boot tira o que estava no <html>, como applyComfort.
  await page.evaluate((name) => localStorage.setItem(name, "{not json"), key);
  await page.reload();
  expect(await page.evaluate(() => (window as unknown as { __seen: unknown[] }).__seen)).toEqual([null, null]);
});

test("Script de boot com o React: o painel montado não apaga o que o boot aplicou", async ({ page }) => {
  await page.addInitScript((boot) => {
    localStorage.setItem("refy-comfort-story", JSON.stringify({ textScale: 130, spacing: true }));
    // O script de init roda antes do <html> existir; o boot roda assim que ele aparece, como no <head>.
    const start = () => {
      new Function(boot)();
      // Qualquer escrita depois do boot conta, até apagar e repor no mesmo ciclo.
      const writes: string[] = [];
      (window as unknown as { __writes: string[] }).__writes = writes;
      new MutationObserver((records) => {
        for (const record of records) writes.push(`${record.attributeName}: ${record.oldValue} -> ${document.documentElement.getAttribute(record.attributeName!)}`);
      }).observe(document.documentElement, { attributes: true, attributeOldValue: true, attributeFilter: ["data-refy-comfort", "data-refy-text-scale"] });
    };
    if (document.documentElement) start();
    else new MutationObserver((_, observer) => { if (document.documentElement) { observer.disconnect(); start(); } }).observe(document, { childList: true });
  }, comfortBootScript("refy-comfort-story"));
  await page.goto(story("components-organisms-accessibilitypanel--salvo"));
  await expect(page.getByRole("switch", { name: "Text spacing" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "130%" })).toBeChecked();
  // O painel montado não escreve: o que está no <html> é do boot (sem ele, nada estaria lá).
  expect(await page.evaluate(() => (window as unknown as { __writes: string[] }).__writes)).toEqual([]);
  await expect(page.locator("html")).toHaveAttribute("data-refy-text-scale", "130");
  await expect(page.locator("html")).toHaveAttribute("data-refy-comfort", "spacing");
});

test("Dois painéis com a mesma chave mostram e aplicam a mesma escolha", async ({ page }) => {
  await page.goto(story("components-organisms-accessibilitypanel--idiomas"));
  await page.getByRole("switch", { name: "Espaçamento do texto" }).click();
  await page.getByRole("switch", { name: "Alto contraste" }).nth(1).click();
  const words = (await comfort(page)).split(" ");
  expect(words).toContain("spacing");
  expect(words).toContain("contrast");
  await expect(page.getByRole("switch", { name: "Espaciado del texto" })).toBeChecked();
  await expect(page.getByRole("switch", { name: "Alto contraste" }).nth(1)).toBeChecked();
});

test("Desligar um perfil mantém o que outro perfil ligado usa; botões não enviam formulário", async ({ page }) => {
  await open(page);
  expect(await page.locator("[data-refy-scope] section button:not([type=button])").count()).toBe(0);
  await page.getByRole("button", { name: "Focus (ADHD)" }).click();
  await page.getByRole("button", { name: "Color blindness" }).click();
  await page.getByRole("button", { name: "Color blindness" }).click();
  await expect(page.getByRole("button", { name: "Focus (ADHD)" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Color blindness" })).toHaveAttribute("aria-pressed", "false");
  expect((await comfort(page)).split(" ")).toContain("reading");
});

test("Parar animações liga --motion-reduced, que as animações por script leem", async ({ page }) => {
  await open(page);
  const reduced = () => page.evaluate(() => getComputedStyle(document.querySelector("[data-refy-scope]")!).getPropertyValue("--motion-reduced").trim());
  expect(await reduced()).not.toBe("1");
  await page.getByRole("switch", { name: "Stop animations" }).click();
  expect(await reduced()).toBe("1");
});

test("Idiomas: rótulos em português e espanhol", async ({ page }) => {
  await page.goto(story("components-organisms-accessibilitypanel--idiomas"));
  await expect(page.getByRole("heading", { name: "Acessibilidade" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Accesibilidad" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Fonte legível" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Fuente legible" })).toBeVisible();
});

test("Na gaveta pelo teclado: foco no painel, opções com nome e estado, Esc devolve o foco ao botão", async ({ page }) => {
  await page.goto(story("components-organisms-accessibilitypanel--na-gaveta"));
  const trigger = page.locator("#storybook-root").getByRole("button", { name: "Accessibility" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect.poll(() => dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  // O Drawer põe o foco no próprio botão de fechar; o Tab segue para os controles do painel.
  const panel = dialog.getByRole("region", { name: "Reading comfort" });
  for (let step = 0; step < 4 && !(await panel.evaluate((element) => element.contains(document.activeElement))); step++) await page.keyboard.press("Tab");
  expect(await panel.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  await expect(dialog.getByRole("switch", { name: "High contrast" })).not.toBeChecked();
  await expect(dialog.getByRole("radiogroup", { name: "Text size" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Low vision" })).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

// Revisão visual da #21: três defeitos do painel, um teste para cada.
async function openDrawer(page: Page, scale?: string) {
  await page.goto(story("components-organisms-accessibilitypanel--na-gaveta"));
  if (scale) {
    await page.evaluate((value) => document.documentElement.setAttribute("data-refy-text-scale", value), scale);
    await expect(page.locator("html")).toHaveAttribute("data-refy-text-scale", scale);
  }
  await page.locator("#storybook-root").getByRole("button", { name: "Accessibility" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  // Espera a gaveta parar de abrir: as medidas comparam bordas ao pixel.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))));
  return dialog.getByRole("region", { name: "Reading comfort" });
}

test("Perfil Baixa visão liga o alinhamento à esquerda junto com o espaçamento", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Low vision" }).click();
  await expect(page.getByRole("switch", { name: "Text spacing" })).toBeChecked();
  await expect(page.getByRole("switch", { name: "Align text to the left" })).toBeChecked();
  expect((await comfort(page)).split(" ")).toContain("align");
});

test("Interruptores: rótulo à esquerda e interruptor alinhado à direita, na mesma coluna", async ({ page }) => {
  const panel = await openDrawer(page);
  // Painel e interruptores medidos no mesmo quadro.
  const { box, rows } = await panel.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const rows = [...element.querySelectorAll('[role="switch"]')].map((input) => {
      const label = input.closest("label")!;
      const track = (input.nextElementSibling ?? input) as HTMLElement;
      const text = label.querySelector("span:not([aria-hidden])") as HTMLElement;
      return { track: track.getBoundingClientRect().right, text: text.getBoundingClientRect().left };
    });
    return { box: { left: box.left, right: box.right }, rows };
  });
  expect(rows.length).toBeGreaterThan(3);
  for (const row of rows) {
    expect(Math.abs(row.track - box.right), "interruptor na borda direita").toBeLessThan(2);
    expect(Math.abs(row.text - box.left), "rótulo na borda esquerda").toBeLessThan(2);
  }
});

test("Interruptores ficam na coluna com texto a 150% e espaçamento ligado num painel estreito", async ({ page }) => {
  const panel = await openDrawer(page, "150");
  await panel.getByRole("switch", { name: "Text spacing" }).click();
  await panel.evaluate((element) => { element.style.width = "218px"; });
  const over = await panel.evaluate((element) => {
    const right = element.getBoundingClientRect().right;
    return Math.max(...[...element.querySelectorAll('[role="switch"]')].map((input) => ((input.nextElementSibling ?? input) as HTMLElement).getBoundingClientRect().right - right));
  });
  expect(over, "trilho fora da coluna").toBeLessThan(1);
});

test("Espaçamento e 130%: palavra longa quebra na coluna de um grid minmax(0,1fr) sem transbordar (WCAG 1.4.12)", async ({ page }) => {
  await open(page);
  const measure = () => page.evaluate(() => {
    let column = document.getElementById("long-word-column");
    if (!column) {
      const grid = document.createElement("div");
      grid.style.cssText = "display:grid;grid-template-columns:minmax(0,1fr) 200px;width:240px";
      column = document.createElement("p");
      column.id = "long-word-column";
      column.style.fontSize = "var(--text-body)";
      column.textContent = "funcionamento qualquer desproporcionalidade";
      grid.append(column, document.createElement("aside"));
      document.querySelector("#storybook-root main")!.append(grid);
    }
    return column.scrollWidth - column.clientWidth;
  });
  await page.getByRole("switch", { name: "Text spacing" }).click();
  await page.getByRole("radio", { name: "130%" }).click();
  expect(await measure(), "palavra passa da coluna").toBeLessThanOrEqual(0);
});

for (const scale of ["130", "150"]) {
  test(`Tamanho do texto a ${scale}%: as opções cabem no grupo sem encostar na borda`, async ({ page }) => {
    const panel = await openDrawer(page, scale);
    // Gaveta estreita, como no celular com margens: o grupo tem menos largura que as quatro opções.
    for (const width of [220, 320]) {
    await panel.evaluate((element, value) => { element.style.width = `${value}px`; }, width);
    const group = panel.getByRole("radiogroup", { name: "Text size" });
    const fit = await group.evaluate((element) => {
      const outer = element.getBoundingClientRect();
      const radios = [...element.querySelectorAll('[role="radio"]')].map((radio) => radio.getBoundingClientRect());
      return {
        scroll: element.scrollWidth - element.clientWidth,
        inset: Math.min(...radios.flatMap((r) => [r.left - outer.left, outer.right - r.right, r.top - outer.top, outer.bottom - r.bottom])),
        count: radios.length,
        visible: radios.every((r) => r.width > 0 && r.right <= outer.right && r.left >= outer.left),
      };
    });
    expect(fit.scroll, `o grupo não rola a ${width}px`).toBeLessThanOrEqual(0);
    expect(fit.count).toBe(4);
    expect(fit.visible).toBe(true);
    expect(fit.inset, `folga entre as opções e a borda do grupo a ${width}px`).toBeGreaterThanOrEqual(2);
    }
  });
}

// A11Y-08: o VLibras é serviço do governo, baixado do servidor dele. Nada sai antes da escolha.
const VLIBRAS = "https://vlibras.gov.br/app/vlibras-plugin.js";
const fakeVLibras = `(function(){window.__vlibrasLoads=(window.__vlibrasLoads||0)+1;var w=window.VLibrasWidget={opened:0,path:null,open:function(){w.opened++}};(window.VLibras=window.VLibras||{}).Widget=function(p){w.path=p}})();`;

test("Libras: nenhum pedido ao VLibras antes da escolha; a escolha baixa uma vez e abre o widget", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => { if (request.url().includes("vlibras.gov.br")) requests.push(request.url()); });
  await page.route("https://vlibras.gov.br/**", (route) => route.fulfill({ contentType: "text/javascript", body: fakeVLibras }));
  await page.goto(story("components-organisms-accessibilitypanel--com-libras"));
  await page.getByRole("heading", { name: "Accessibility" }).waitFor();
  const libras = page.getByRole("button", { name: "Sign language (Libras)" });
  // Ação, não estado: o widget tem o próprio fechar, que o painel não vê.
  await expect(libras).not.toHaveAttribute("aria-pressed", /.*/);
  await page.waitForTimeout(300);
  expect(requests).toEqual([]);
  await libras.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { VLibrasWidget?: { opened: number } }).VLibrasWidget?.opened)).toBe(1);
  await libras.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { VLibrasWidget: { opened: number } }).VLibrasWidget.opened)).toBe(2);
  const state = await page.evaluate(() => {
    const probe = window as unknown as { __vlibrasLoads: number; VLibrasWidget: { path: string } };
    return { loads: probe.__vlibrasLoads, path: probe.VLibrasWidget.path, scripts: document.querySelectorAll("script[data-refy-vlibras]").length };
  });
  expect(state).toEqual({ loads: 1, path: "https://vlibras.gov.br/app", scripts: 1 });
  expect(requests).toEqual([VLIBRAS]);
});

test("Libras: sem o VLibras no ar, a opção avisa e volta a tentar no próximo clique", async ({ page }) => {
  let mode: "down" | "empty" | "noopen" | "ok" = "down";
  // Widget que inicia sem open(): não abriria nada, então também é falha.
  const noOpen = `(function(){(window.VLibras=window.VLibras||{}).Widget=function(){}})();`;
  await page.route("https://vlibras.gov.br/**", (route) =>
    mode === "down" ? route.abort() : route.fulfill({ contentType: "text/javascript", body: mode === "empty" ? "" : mode === "noopen" ? noOpen : fakeVLibras }));
  await page.goto(story("components-organisms-accessibilitypanel--com-libras"));
  const libras = page.getByRole("button", { name: "Sign language (Libras)" });
  const alert = page.getByRole("alert").filter({ hasText: "Libras could not load. Try again later." });
  await libras.click();
  await expect(alert).toBeVisible();
  // Script que carrega mas não traz o widget também é falha, e não trava o botão.
  mode = "empty";
  await libras.click();
  await expect(alert).toBeVisible();
  await expect(libras).toBeEnabled();
  mode = "noopen";
  await libras.click();
  await expect(alert).toBeVisible();
  await expect(libras).toBeEnabled();
  await page.evaluate(() => { delete (window as unknown as { VLibras?: unknown }).VLibras; });
  mode = "ok";
  await libras.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { VLibrasWidget?: { opened: number } }).VLibrasWidget?.opened)).toBe(1);
  await expect(alert).toHaveCount(0);
  expect(await page.locator("script[data-refy-vlibras]").count()).toBe(1);
});
