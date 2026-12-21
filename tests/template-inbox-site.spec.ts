import { expect, test } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// No site (não no Storybook), o plugin vite-demo-text traduz os textos dos templates. O que a
// pessoa digita não pode passar por essa tradução: "Yesterday" enviado continua "Yesterday".
// O site construído, como sai para o ar: o servidor de desenvolvimento demorava mais de 30 s
// na primeira carga no CI público e reprovava o teste sem defeito no site.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;

// Roda só no Chromium (fora de webkitOnly): o defeito é do plugin de tradução, não do navegador,
// e dois projetos subindo o mesmo servidor na mesma porta disputariam o ciclo de vida dele.
test.describe.configure({ mode: "serial" });
test.use({ viewport: { width: 1280, height: 900 }, locale: "pt-BR" });

test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

// interação: IntentComposer, MessageScroller
test("inbox-01 no site em pt: resposta enviada aparece como foi digitada", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto(new URL("/block-preview.html?refy-block=inbox-01&lang=pt", site.url).href);
  // Os textos semeados seguem o idioma do site.
  await expect(page.getByRole("heading", { name: "Atendimento", level: 1 })).toBeVisible({ timeout: 30000 });
  const log = page.getByRole("log", { name: "Mensagens" });
  await expect(log).toContainText("Oi! O apartamento em Perdizes ainda está disponível?");
  await page.getByLabel("Resposta", { exact: true }).fill("Yesterday");
  await page.getByRole("button", { name: "Enviar resposta", exact: true }).click();
  await expect(log.getByText("Yesterday", { exact: true })).toBeVisible();
  await expect(log).not.toContainText("Ontem");
  await expect(page.getByRole("button", { name: /Ana Souza/ })).toContainText("Você: Yesterday");
});
