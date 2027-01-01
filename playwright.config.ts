import { readdirSync, readFileSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";
// REFY_STORYBOOK_PORT muda a porta do servidor que o Playwright sobe: no runner próprio a 6006
// pode estar ocupada por um Storybook de quem hospeda a máquina.
const port = Number(process.env.REFY_STORYBOOK_PORT || 6006);
const baseURL = process.env.REFY_STORYBOOK_URL || `http://127.0.0.1:${port}`;
// Firefox e WebKit rodam só onde o navegador muda o comportamento: foco, select
// nativo e conteúdo em portal. O resto da suíte pública roda no Chromium.
const crossBrowser = [
  "core", "themes", "refy-residual-focus", "control-focus-ring",
  "combobox-focus-ring", "native-select-state", "consumer-overlays", "coverflow-loop-autoplay", "color-field",
].map((name) => `**/${name}.spec.ts`);
// Templates com mapa e conversa: teclado e toque também no Safari.
const webkitOnly = ["template-map-conversation"].map((name) => `**/${name}.spec.ts`);
// O catálogo (contraste e axe de todas as famílias em cada tema) somava 886 s e caía inteiro num
// shard do Chromium: a 4/4 levava 17 min e as outras 7 a 8 na candidata da 1.53.0. No CI público ele
// roda num job só, com 4 workers (REFY_PW_PARTE=catalogo), e os shards rodam o resto
// (REFY_PW_PARTE=resto). Sem a variável, tudo roda, como no Mac e na promoção.
const part = process.env.REFY_PW_PARTE;
const catalog = "**/catalog.spec.ts";
// O --shard divide por número de testes, e os lentos ficam no fim da lista: na 1.54.0 a 4/4 somou
// 833 s de teste contra 268 da 1/4 e segurou a candidata em 10 min. REFY_PW_PARTE=resto-k/n divide
// os arquivos por tempo medido (tests/chromium-durations.json, segundos por arquivo no Chromium da
// candidata; arquivo sem medida pesa 5 s) e roda o grupo k. Tempo velho só desequilibra: todo
// arquivo cai em exatamente um grupo.
function durationGroup(k: number, n: number) {
  const dir = new URL("./tests/", import.meta.url);
  const seconds: Record<string, number> = JSON.parse(readFileSync(new URL("chromium-durations.json", dir), "utf8"));
  const files = readdirSync(dir).filter((file) => file.endsWith(".spec.ts") && file !== "catalog.spec.ts").sort();
  const groups = Array.from({ length: n }, () => ({ total: 0, files: [] as string[] }));
  files.map((file) => [file, seconds[file] ?? 5] as const).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).forEach(([file, weight]) => {
    const lightest = groups.reduce((min, group) => (group.total < min.total ? group : min));
    lightest.total += weight;
    lightest.files.push(`**/${file}`);
  });
  return groups[k - 1].files;
}
const group = /^resto-(\d+)\/(\d+)$/.exec(part ?? "");
const chromiumMatch = part === "catalogo" ? { testMatch: catalog } : group ? { testMatch: durationGroup(Number(group[1]), Number(group[2])) } : {};
export default defineConfig({
  testDir: "./tests",
  // Os *.test.mjs são do node --test; tests/oficina/ é a matriz da oficina
  // (playwright.oficina.config.ts), fora do repositório público.
  testMatch: "**/*.spec.ts",
  testIgnore: part === "resto" ? ["oficina/**", catalog] : "oficina/**",
  outputDir: "./test-results",
  fullyParallel: true,
  workers: process.env.CI && part !== "catalogo" ? 2 : 4,
  reporter: [["list"], ["html", { open: "never" }]],
  // A interface do site e do playground segue o idioma do navegador; os testes leem
  // os rótulos em português. Exemplos e código são sempre em inglês.
  use: { baseURL, locale: "pt-BR", trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "chromium", ...chromiumMatch, use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", testMatch: crossBrowser, use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", testMatch: [...crossBrowser, ...webkitOnly], use: { ...devices["Desktop Safari"] } },
  ],
  webServer: process.env.REFY_STORYBOOK_URL ? undefined : { command: process.env.CI ? `vite preview --outDir storybook-static --host 127.0.0.1 --port ${port} --strictPort` : `storybook dev -p ${port} --host 127.0.0.1 --no-open --ci`, url: `http://127.0.0.1:${port}`, reuseExistingServer: !process.env.CI, timeout: 120000 },
});
