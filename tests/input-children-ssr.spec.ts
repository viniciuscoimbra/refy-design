import { test, expect } from "@playwright/test";
import { build } from "esbuild";
import { resolve } from "node:path";
test.use({ screenshot: "off", trace: "off" });

// Regressão do benchmark (24/12/2026): `<Switch checked onValueChange>Só sem glúten</Switch>` passava
// no tsc e no refy check e derrubava a página em produção com React #137, porque o texto ia para o
// <input>, elemento vazio. Agora children é o rótulo. O teste faz o caminho de um site: HTML do
// servidor (renderToString) e hidratação no navegador, com o React de produção.
const entry = `
import { createElement as h, useState } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { Checkbox, Switch, ThemeProvider } from "./src/index";
const errors = [];
window.__errors = errors;
window.addEventListener("error", (e) => errors.push(String(e.message)));
function App() {
  const [gluten, setGluten] = useState(true);
  const [terms, setTerms] = useState(false);
  return h(ThemeProvider, null,
    h(Switch, { checked: gluten, onValueChange: setGluten }, "Só sem glúten"),
    h(Checkbox, { checked: terms, onValueChange: setTerms }, "Aceito os termos"),
  );
}
const root = document.getElementById("root");
try {
  root.innerHTML = renderToString(h(App));
  window.__ssr = true;
  hydrateRoot(root, h(App), { onRecoverableError: (e) => errors.push("hydration: " + String(e && e.message)) });
} catch (e) {
  errors.push(String(e && e.message));
}
`;

// interação: Switch, Checkbox
test("Switch e Checkbox com texto dentro: SSR e hidratação sem erro, texto vira o rótulo", async ({ page }) => {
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
  const pageErrors: string[] = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  await page.setContent(`<!doctype html><html lang="pt-BR"><head><style>${css}</style></head><body><div id="root"></div></body></html>`);
  await page.addScriptTag({ content: js });
  expect(await page.evaluate(() => (window as unknown as { __ssr?: boolean }).__ssr)).toBe(true);
  const sw = page.getByRole("switch", { name: "Só sem glúten", exact: true });
  const box = page.getByRole("checkbox", { name: "Aceito os termos", exact: true });
  await expect(sw).toBeChecked();
  await expect(box).not.toBeChecked();
  // Hidratado: o clique muda o estado do React.
  await page.getByText("Só sem glúten", { exact: true }).click();
  await expect(sw).not.toBeChecked();
  await page.getByText("Aceito os termos", { exact: true }).click();
  await expect(box).toBeChecked();
  expect(await page.evaluate(() => (window as unknown as { __errors: string[] }).__errors)).toEqual([]);
  expect(pageErrors).toEqual([]);
});
