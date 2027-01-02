import { test, expect } from "@playwright/test";

// Defeito que escapou (02/01/2027): com o dedo, a área de toque de 44 px do Chip passava da fileira,
// e uma fileira de chips com overflow-x: auto rolava 7 px para cima e para baixo. O ChipGroup com
// `scroll` guarda espaço para ela e para o anel de foco.
test.use({ isMobile: true, hasTouch: true });

test("fileira de chips que rola de lado não rola para cima e para baixo", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/iframe.html?id=components-atoms-chip--grupo-rolagem&viewMode=story");
  const row = page.locator("#storybook-root [role=radiogroup]");
  await expect(row).toBeVisible();
  const size = await row.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight, chip: el.querySelector("button")!.getBoundingClientRect().height }));
  expect(size.sw).toBeGreaterThan(size.cw);
  expect(size.sh).toBeLessThanOrEqual(size.ch);
  // A aparência do chip não muda: só a fileira guarda o espaço.
  expect(Math.round(size.chip)).toBe(30);
});

// Crítica da 1.61.0: as setas escolhiam um chip que ficava quase todo fora da vista, e o anel de foco
// do primeiro e do último chip era cortado nas laterais.
test("setas trazem o chip escolhido para a vista, com o anel inteiro", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/iframe.html?id=components-atoms-chip--grupo-rolagem&viewMode=story");
  const row = page.locator("#storybook-root [role=radiogroup]");
  await row.getByRole("radio").first().focus();
  for (let i = 0; i < 4; i += 1) await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(600);
  const view = await row.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const chip = el.querySelector<HTMLElement>("[aria-checked=true]")!.getBoundingClientRect();
    return { left: chip.left - box.left, right: box.right - chip.right };
  });
  // O anel de foco fica 5 px fora do chip (2 px a 3 px de distância).
  expect(view.left).toBeGreaterThanOrEqual(5);
  expect(view.right).toBeGreaterThanOrEqual(5);
});
