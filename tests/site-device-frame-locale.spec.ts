import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// O exemplo do DeviceFrame mostra a home do próprio site (src="/"). Na 1.45.1 a ficha em inglês e em espanhol
// mostrava a home em português dentro do quadro, com título de fora num idioma e conteúdo noutro. A página
// dentro do quadro segue o idioma da página que a mostra.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

for (const [path, lang] of [["/componentes/device-frame", "pt-BR"], ["/en/components/device-frame", "en"], ["/es/componentes/device-frame", "es"]] as const) {
  test(`quadro do DeviceFrame em ${path} mostra a home em ${lang}`, async ({ page }) => {
    await page.goto(new URL(path, site.url).href);
    const frame = page.locator("iframe[data-refy-device-frame]").first();
    await expect(frame).toBeAttached({ timeout: 20_000 });
    await expect.poll(() => frame.evaluate((el: HTMLIFrameElement) => el.contentDocument?.documentElement.lang ?? ""), { timeout: 20_000 }).toBe(lang);
    await expect(frame.contentFrame().locator("h1").first()).toBeVisible();
  });
}
