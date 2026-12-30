import { test, expect } from "@playwright/test";
import { serveBuiltSite, siteMounted } from "./support/builtSite";

// Lote 9 (B9-04): a faixa em loop do Marquee anda sozinha e precisava de um jeito de parar que não
// dependesse do mouse em cima (WCAG 2.2.2). O botão Pausar fica escondido até o foco do teclado,
// no meio da faixa; um toque na faixa também pausa. O texto do botão segue o idioma da página.
// Lê o site montado (npm run build:site), como sai para o ar.

let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

for (const [path, pause, play] of [
  ["/docs/movimento", "Pausar a faixa", "Tocar a faixa"],
  ["/en/docs/movimento", "Pause the strip", "Play the strip"],
  ["/es/docs/movimento", "Pausar la franja", "Reproducir la franja"],
] as const) {
  test(`Marquee em ${path}: o botão aparece no foco, pausa a faixa e volta a tocar`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(new URL(path, site.url).href);
    await siteMounted(page);
    const strip = page.locator("[data-motion-marquee]").first();
    await strip.scrollIntoViewIfNeeded();
    const button = strip.getByRole("button", { name: pause });
    await expect(button).toHaveCount(1);
    // Fora do foco o botão não se vê, mas continua no Tab.
    expect(await button.evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
    await button.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    expect(await button.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");

    await page.keyboard.press("Enter");
    await expect(strip).toHaveAttribute("data-paused", "");
    await expect(strip.getByRole("button", { name: play })).toBeFocused();
    const track = strip.locator("[data-motion-marquee-track]");
    // Pausada pelo botão, a faixa fica parada também depois que o foco sai dela.
    await page.keyboard.press("Tab");
    expect(await track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");

    await strip.getByRole("button", { name: play }).focus();
    await page.keyboard.press("Enter");
    await expect(strip).not.toHaveAttribute("data-paused", /.*/);
    await expect(strip.getByRole("button", { name: pause })).toBeFocused();
  });
}
