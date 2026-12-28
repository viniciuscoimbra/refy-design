import { test, expect, type Page } from "@playwright/test";

// Trocar o tema troca a interface inteira, e isso inclui a fonte dos títulos. Em 28/12, os temas de
// segmento mostraram dezenas de h1/h2 de template presos à fonte do corpo. O Terracota tem serifa no
// título e sem serifa no corpo, então qualquer título que esqueça var(--font-heading) aparece aqui.
test.use({ screenshot: "off", trace: "off" });
const base = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:terracota;mode:light";

async function templateIds(page: Page) {
  const nav = page.getByRole("navigation", { name: "Escolher template" });
  await expect(nav.locator("[data-block-target]").first()).toBeVisible({ timeout: 30000 });
  return nav.locator("[data-block-target]").evaluateAll((items) => items.map((item) => item.getAttribute("data-block-target")!).filter(Boolean));
}

test("todo título visível de template (h1, h2) usa a fonte de título do tema", async ({ page }) => {
  test.setTimeout(240000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(base);
  const root = page.getByTestId("playground");
  const ids = await templateIds(page);
  expect(ids.length).toBeGreaterThanOrEqual(20);
  const wrong: string[] = [];
  for (const id of ids) {
    await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
    const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
    await block.scrollIntoViewIfNeeded();
    const scope = block.locator("iframe").contentFrame().locator("[data-refy-scope]");
    await expect(scope).toHaveAttribute("data-theme", "light", { timeout: 15000 });
    await scope.evaluate(() => document.fonts.ready);
    const found = await scope.evaluate((el) => {
      const probe = document.createElement("span");
      probe.style.fontFamily = "var(--font-heading)";
      el.appendChild(probe);
      const heading = getComputedStyle(probe).fontFamily;
      probe.remove();
      return [...el.querySelectorAll("h1, h2")]
        .filter((h) => {
          const box = h.getBoundingClientRect();
          return box.width > 1 && box.height > 1 && getComputedStyle(h).visibility !== "hidden";
        })
        .filter((h) => getComputedStyle(h).fontFamily !== heading)
        .map((h) => `${h.tagName.toLowerCase()} "${h.textContent!.trim().slice(0, 40)}"`);
    });
    wrong.push(...found.map((item) => `${id}: ${item}`));
  }
  expect(wrong).toEqual([]);
});
