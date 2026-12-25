// fix-theme-token-precedence: THM-04 e BRAND-08.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { generateTheme, validateTheme } from "../tools/refy-agent/theme.mjs";

const catalog = JSON.parse(readFileSync("ai/catalog.json", "utf8"));
const foundations = JSON.parse(readFileSync("src/tokens/foundations.tokens.json", "utf8"));
const context = { catalog, foundations };

test("token em tokens e em modes gera token-shadowed-by-mode com o modo que vence", () => {
  const report = validateTheme({ name: "x", label: "X", tokens: { "--ink-1": "#111111" }, modes: { light: { "--ink-1": "#222222" } } }, context);
  assert.deepEqual(report.warnings.map(({ code, token, mode }) => ({ code, token, mode })), [{ code: "token-shadowed-by-mode", token: "--ink-1", mode: "light" }]);
});

test("sem duplicata, sem aviso; os temas do repositório e o gerado seguem o padrão", () => {
  const clean = validateTheme({ name: "x", label: "X", tokens: { "--radius-default": "8px" }, modes: { light: { "--ink-1": "#222222" } } }, context);
  assert.deepEqual(clean.warnings, []);
  for (const file of readdirSync("src/themes").filter((f) => f.endsWith(".json")))
    assert.deepEqual(validateTheme(JSON.parse(readFileSync(`src/themes/${file}`, "utf8")), context).warnings, [], file);
  const generated = generateTheme({ name: "gerado", label: "Gerado", primary: "#2163ad" }, context);
  assert.deepEqual(validateTheme(generated.theme ?? generated, context).warnings, []);
});

test("THEMING.md declara a precedência e mostra o tema derivado", () => {
  const guide = readFileSync("docs/THEMING.md", "utf8");
  assert.match(guide, /## Precedência dentro do tema/);
  assert.match(guide, /`modes\[modo\]` prevalece sobre `tokens`/);
  assert.match(guide, /token-shadowed-by-mode/);
  assert.match(guide, /name: 'loja-destaque'/);
});

test("tema gerado deixa --ink-4 legível em texto pequeno, no claro e no escuro", () => {
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  for (const primary of ["#1e3a5f", "#3d5a40", "#6b2737", "#5b3a29", "#2163ad"]) {
    const generated = generateTheme({ name: "t", label: "T", primary }, context);
    const { light, dark } = (generated.theme ?? generated).modes;
    for (const [mode, tokens] of [["light", light], ["dark", dark]])
      for (const ground of ["--surface", "--surface-2", "--bg"])
        assert.ok(ratio(tokens["--ink-4"], tokens[ground]) >= 4.5, `${primary} ${mode} --ink-4 sobre ${ground}`);
  }
});
