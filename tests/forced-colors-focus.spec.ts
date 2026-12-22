import { expect, test } from "@playwright/test";

// Alto contraste do Windows (forced-colors) apaga box-shadow e iguala as cores de borda: foco feito
// de sombra some. Em 21/12/2026, 37 das 170 famílias perdiam o foco do teclado assim (campos, Chip,
// Slider, Tabs, Otp, busca da Table). Cada parada de Tab precisa de contorno no próprio elemento,
// no invólucro (campo) ou no filho que desenha o foco (dia do Calendar, linha da TreeView).
const catalog = "/iframe.html?id=refy-site--componentes&viewMode=story&globals=theme:refy-site;mode:light";

test("foco do teclado tem contorno no alto contraste do Windows", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto(catalog);
    await expect(page.getByRole("combobox").first()).toBeVisible({ timeout: 60000 });
    const missing: string[] = [];
    for (let step = 0; step < 60; step += 1) {
      await page.keyboard.press("Tab");
      const stop = await page.evaluate(() => {
        const active = document.activeElement as HTMLElement | null;
        if (!active || active === document.body) return null;
        const drawn = (node: Element) => {
          const style = getComputedStyle(node);
          return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
        };
        let visible = [...active.children].some(drawn);
        for (let node: Element | null = active, depth = 0; node && depth < 4 && !visible; node = node.parentElement, depth += 1) visible = drawn(node);
        return visible ? "" : `${active.tagName.toLowerCase()}[${active.getAttribute("role") ?? ""}] ${active.getAttribute("aria-label") ?? active.textContent?.trim().slice(0, 30) ?? ""}`;
      });
      if (stop === null) break;
      if (stop) missing.push(stop);
    }
    expect(missing).toEqual([]);
});
