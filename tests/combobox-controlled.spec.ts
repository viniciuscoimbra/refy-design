import { test, expect } from "@playwright/test";
import { build } from "esbuild";
import { resolve } from "node:path";
test.use({ screenshot: "off", trace: "off" });

// Combobox com `value` controlado: o texto segue a escolha feita por fora, limpar por fora esvazia o
// campo, e duas coisas guardam o que a pessoa digitou: o pai que zera a seleção a cada tecla e a opção
// que chega depois de carregar. Revisão da 1.43.0.
const entry = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { Combobox, ThemeProvider } from "./src/index";
const all = [{ value: "casa", label: "Casa" }, { value: "praia", label: "Praia" }];
function App() {
  const [value, setValue] = useState("casa");
  const [options, setOptions] = useState(all);
  return h(ThemeProvider, null,
    h(Combobox, { label: "Destino", options, value, onChange: (o) => setValue(o ? o.value : null), onInputValueChange: () => setValue(null) }),
    h("button", { onClick: () => setValue("praia") }, "Praia por fora"),
    h("button", { onClick: () => setValue(null) }, "Limpar por fora"),
    h("button", { onClick: () => { setOptions([]); setValue("praia"); } }, "Praia carregando"),
    h("button", { onClick: () => setOptions(all) }, "Opções chegam"),
  );
}
createRoot(document.getElementById("root")).render(h(App));
`;

// interação: Combobox
test("Combobox controlado: escolha por fora, limpar por fora, digitar com o pai limpando e opção que chega depois", async ({ page }) => {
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
  await page.setContent(`<!doctype html><html lang="pt-BR"><head><style>${css}</style></head><body><div id="root"></div></body></html>`);
  await page.addScriptTag({ content: js });
  const input = page.getByRole("combobox", { name: "Destino" });
  await expect(input).toHaveValue("Casa");
  await page.getByRole("button", { name: "Praia por fora" }).click();
  await expect(input).toHaveValue("Praia");
  await page.getByRole("button", { name: "Limpar por fora" }).click();
  await expect(input).toHaveValue("");
  // O pai zera `value` a cada tecla: um Backspace tira uma letra, não o campo inteiro.
  await page.getByRole("button", { name: "Praia por fora" }).click();
  await input.click();
  await input.press("End");
  await input.press("Backspace");
  await expect(input).toHaveValue("Prai");
  // Escolha por fora com a lista vazia: o campo não mostra a opção antiga, e o rótulo entra quando a opção chega.
  await page.getByRole("button", { name: "Limpar por fora" }).click();
  await page.getByRole("button", { name: "Praia carregando" }).click();
  await expect(input).toHaveValue("");
  await page.getByRole("button", { name: "Opções chegam" }).click();
  await expect(input).toHaveValue("Praia");
});
