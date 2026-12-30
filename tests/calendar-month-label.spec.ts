import { expect, test } from "@playwright/test";

// O rótulo compacto mostra "Outubro 2026", sem o "de" do formato longo.
test("monthLabelStyle compact mostra só mês e ano; o padrão segue o idioma", async ({ page }) => {
  await page.goto("/iframe.html?id=components-molecules-calendar--compact-month-label&viewMode=story");
  await expect(page.getByText("Outubro 2026", { exact: true })).toBeVisible();
  await expect(page.getByText("Outubro de 2026", { exact: true })).toHaveCount(0);
  await page.goto("/iframe.html?id=components-molecules-calendar--single-default&viewMode=story");
  await expect(page.getByText(/^[A-Z][a-z]+ \d{4}$/).first()).toBeVisible();
});

// PageDown e PageUp levam o dia ativo um mês adiante ou atrás, e o foco vai junto (antes caía no body).
async function pageKeys(page: import("@playwright/test").Page, id: string) {
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  const start = page.locator('[role="gridcell"][tabindex="0"]').first();
  await start.focus();
  // Sem `dayInfo` o dia não tem aria-label: a chave é o mês da grade mais o número do dia.
  const active = () =>
    page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      const grid = el?.closest('[role="grid"]');
      const label = grid?.getAttribute("aria-label") ?? document.getElementById(grid?.getAttribute("aria-labelledby") ?? "")?.textContent;
      return [el?.getAttribute("role"), `${label} ${el?.textContent?.trim()}`];
    });
  const [, before] = await active();
  await page.keyboard.press("PageDown");
  const [role, after] = await active();
  expect(role).toBe("gridcell");
  expect(after).not.toBe(before);
  await page.keyboard.press("PageUp");
  expect(await active()).toEqual(["gridcell", before]);
}

// interação: Calendar
test("Calendar de um mês: PageDown e PageUp movem o foco um mês, sem perder o foco", async ({ page }) => {
  await pageKeys(page, "components-molecules-calendar--single-default");
});

test("Calendar de dois meses: PageDown e PageUp movem o foco um mês, sem perder o foco", async ({ page }) => {
  await pageKeys(page, "components-molecules-calendar--range-dual-month");
});

// Com `min`, PageUp e a seta de mês anterior param no limite; antes a vista ia para um mês todo desligado e o foco caía no body.
// interação: Calendar
test("Calendar com min: PageUp e a seta anterior não passam do limite e o foco fica num dia", async ({ page }) => {
  await page.goto("/iframe.html?id=components-molecules-calendar--min-limit&viewMode=story");
  const prev = page.getByRole("button", { name: /previous month|mês anterior|mes anterior/i });
  await expect(prev).toHaveAttribute("aria-disabled", "true");
  const label = page.locator('[role="grid"]').first();
  const before = await label.getAttribute("aria-label");
  await prev.click({ force: true });
  expect(await label.getAttribute("aria-label")).toBe(before);
  await expect(prev).toBeFocused();
  const day = page.locator('[role="gridcell"][tabindex="0"]').first();
  await day.focus();
  await page.keyboard.press("PageUp");
  await page.keyboard.press("PageUp");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("role"))).toBe("gridcell");
  expect(await page.evaluate(() => (document.activeElement as HTMLButtonElement).disabled)).toBe(false);
  await page.keyboard.press("ArrowLeft");
  expect(await page.evaluate(() => (document.activeElement as HTMLButtonElement).disabled)).toBe(false);
});

// Voltando ao mês de `min` pela seta, o Tab entrava pelo dia 1, que é disabled: a grade ficava sem dia focável.
test("Calendar com min: depois de avançar e voltar pela seta, a grade ainda tem um dia focável", async ({ page }) => {
  await page.goto("/iframe.html?id=components-molecules-calendar--min-limit&viewMode=story");
  await page.locator('[role="gridcell"][tabindex="0"]').first().focus();
  await page.keyboard.press("PageDown");
  await page.getByRole("button", { name: /previous month|mês anterior|mes anterior/i }).click();
  const entry = page.locator('[role="gridcell"][tabindex="0"]');
  await expect(entry).toHaveCount(1);
  expect(await entry.evaluate((el) => (el as HTMLButtonElement).disabled)).toBe(false);
});

// Com `min` depois de hoje, o dia ativo nascia em hoje, que é disabled: a grade não tinha dia focável ao abrir.
test("Calendar com min depois de hoje: ao abrir, o dia focável é o primeiro permitido", async ({ page }) => {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  await page.goto("/iframe.html?id=components-molecules-calendar--min-ahead&viewMode=story");
  const entry = page.locator('[role="gridcell"][tabindex="0"]');
  await expect(entry).toHaveCount(1);
  expect(await entry.evaluate((el) => (el as HTMLButtonElement).disabled)).toBe(false);
  await expect(entry).toHaveText(new RegExp(`^${d.getDate()}`));
});
