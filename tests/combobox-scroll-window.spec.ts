import { test, expect } from "@playwright/test";
import { build } from "esbuild";
import { resolve } from "node:path";
test.use({ screenshot: "off", trace: "off" });

// Combobox aberto de início (defaultOpen) no meio de uma página longa: a página abre no topo. Até a 1.45.1 a opção ativa ia para a vista com scrollIntoView, que rola a janela também, e
// a página de coleção do refy.design abria rolada até a demonstração do campo de país (scrollY de
// cerca de 11.000 a 390 px), com o título e a trilha fora da tela. A seta para baixo continua rolando
// a lista até a opção ativa, no Combobox e no Multiselect, sem mover a janela.
const entry = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { Combobox, Multiselect, ThemeProvider } from "./src/index";
const countries = Array.from({ length: 30 }, (_, i) => ({ value: "c" + i, label: "País " + (i + 1) }));
createRoot(document.getElementById("root")).render(h(ThemeProvider, null,
  h("h1", null, "Topo da página"),
  h("div", { style: { height: 2400 } }),
  h(Combobox, { label: "País", defaultOpen: true, defaultValue: "c0", options: countries }),
  h("div", { style: { height: 400 } }),
  h(Multiselect, { label: "Países", options: countries }),
  h("div", { style: { height: 2400 } }),
));
`;

async function mount(page: import("@playwright/test").Page) {
  const out = await build({
    stdin: { contents: entry, resolveDir: resolve("."), loader: "tsx" },
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    outdir: "out",
    define: { "process.env.NODE_ENV": '"production"' },
    loader: { ".woff2": "empty", ".woff": "empty", ".ttf": "empty", ".png": "empty", ".jpg": "empty", ".webp": "empty", ".svg": "dataurl" },
    logLevel: "silent",
  });
  const js = out.outputFiles.find((f) => f.path.endsWith(".js"))!.text;
  const css = out.outputFiles.find((f) => f.path.endsWith(".css"))?.text ?? "";
  await page.setViewportSize({ width: 390, height: 800 });
  await page.setContent(`<!doctype html><html lang="pt-BR"><head><style>${css}</style></head><body><div id="root"></div></body></html>`);
  await page.addScriptTag({ content: js });
}

// interação: Combobox
test("Combobox aberto de início não rola a janela; no Combobox e no Multiselect a seta rola só a lista", async ({ page }) => {
  await mount(page);
  await expect(page.getByRole("listbox", { name: "País", exact: true })).toBeVisible();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  const input = page.getByRole("combobox", { name: "País", exact: true });
  await input.evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));
  const list = page.getByRole("listbox", { name: "País", exact: true });
  const scroller = await list.evaluate((el) => {
    for (let node: HTMLElement | null = el; node; node = node.parentElement) {
      const overflow = getComputedStyle(node).overflowY;
      if ((overflow === "auto" || overflow === "scroll") && node.scrollHeight > node.clientHeight) return true;
    }
    return false;
  });
  expect(scroller).toBe(true);
  const windowBefore = await page.evaluate(() => window.scrollY);
  for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowDown");
  const active = await input.getAttribute("aria-activedescendant");
  expect(active).toBeTruthy();
  const inView = await page.evaluate((id) => {
    const option = document.getElementById(id!)!;
    let box: HTMLElement | null = option.parentElement;
    while (box && !(["auto", "scroll"].includes(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
    const a = option.getBoundingClientRect(), b = box!.getBoundingClientRect();
    return { visible: a.top >= b.top - 1 && a.bottom <= b.bottom + 1, scrolled: box!.scrollTop > 0 };
  }, active);
  expect(inView).toEqual({ visible: true, scrolled: true });
  // A janela só se moveu o que o foco no campo pediu, não até a opção.
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - windowBefore)).toBeLessThan(2);

  // Multiselect: aberto pela seta, 20 opções abaixo; a janela fica onde estava.
  const multi = page.getByRole("combobox", { name: "Países", exact: true });
  await multi.evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));
  const windowAtMulti = await page.evaluate(() => window.scrollY);
  for (let i = 0; i < 21; i++) await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("listbox", { name: "Países", exact: true })).toBeVisible();
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - windowAtMulti)).toBeLessThan(2);
});
