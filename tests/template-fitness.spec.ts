import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Fitness por indústria: Treino em andamento e Atividade com mapa e parciais. O texto do template fica
// em inglês na vitrine; o dos componentes (cronômetro, tabela, gráfico) segue o português.
async function openTemplate(page: Page, id: string) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: Timer, IconButton, Button, Callout, ProgressBar, Badge
test("workout-01: voltas viram quilômetros, ritmo, faixa alvo e meta seguem as voltas, encerrar mostra o resumo", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.install({ time: new Date(2027, 0, 10, 7, 0, 0) });
  const frame = await openTemplate(page, "workout-01");
  // Relógio parado: só runFor anda. Instalado e solto, ele também contava o tempo real entre um clique e
  // o runFor seguinte, e no CI público, mais lento, 0,4 s a mais viravam 16:01 no resumo.
  await page.clock.pauseAt(new Date(2027, 0, 10, 7, 1, 0));
  const metric = (label: string) => frame.locator("dl > div").filter({ has: frame.locator("dt", { hasText: new RegExp(`^${label}$`) }) });
  await expect(frame.getByRole("button", { name: "Finish after the first kilometer" })).toBeDisabled();
  await expect(frame.getByRole("button", { name: "Lap" })).toBeDisabled();
  await expect(frame.getByText("To go: 12 km")).toBeVisible();
  await expect(frame.getByText("Ready")).toBeVisible();

  // Primeiro km em 5:30, segundo em 5:10: a média é 5:20, e o último é mais rápido que ela.
  await frame.getByRole("button", { name: "Start" }).click();
  await expect(frame.getByText("Running")).toBeVisible();
  await page.clock.runFor(330_000);
  await frame.getByRole("button", { name: "Lap" }).click();
  await expect(metric("Distance")).toContainText("1");
  await expect(metric("Avg pace")).toContainText("5:30");
  await expect(frame.getByText("Last km in zone")).toBeVisible();
  // 5:10,6: o ritmo corta os segundos como o cronômetro, e os dois dizem 5:10.
  await page.clock.runFor(310_600);
  await frame.getByRole("button", { name: "Lap" }).click();
  await expect(metric("Distance")).toContainText("2");
  await expect(metric("Avg pace")).toContainText("5:20");
  await expect(metric("Last km")).toContainText("5:10");
  await expect(metric("Last km")).toContainText("10 s faster");
  await expect(frame.getByText("Last km too fast")).toBeVisible();
  await expect(frame.getByRole("img", { name: "2 of 5 km of the plan" })).toBeVisible();
  const splits = frame.getByRole("list", { name: "Splits" }).getByRole("listitem");
  await expect(splits).toHaveCount(2);
  await expect(splits.nth(0)).toContainText("5:30");
  await expect(splits.nth(1)).toContainText("5:10");
  await expect(splits.nth(1)).toContainText("fastest");
  await expect(frame.getByText("To go: 10 km")).toBeVisible();
  await expect(frame.getByLabel("Weekly goal: 20 of 30 km")).toBeVisible();

  // Pausar para o tempo: um minuto parado não entra no próximo quilômetro.
  await frame.getByRole("button", { name: "Pause" }).click();
  await expect(frame.getByText("Paused")).toBeVisible();
  await page.clock.runFor(60_000);
  await frame.getByRole("button", { name: "Resume" }).click();
  await page.clock.runFor(320_000);
  await frame.getByRole("button", { name: "Lap" }).click();
  await expect(splits.nth(2)).toContainText("5:20");

  // Encerrar para o cronômetro e anuncia o resumo na região de status, que já estava na página.
  const region = frame.locator('[role="status"][class*="status"]');
  await expect(region).toBeEmpty();
  expect(await region.evaluate((el) => getComputedStyle(el).display)).not.toBe("none");
  await frame.getByRole("button", { name: "Finish run" }).click();
  const status = frame.getByRole("status").filter({ hasText: "Run saved" });
  await expect(status).toContainText("3 km in 16:00, 5:20 per kilometer. 21 of 30 km this week.");
  await expect(frame.getByRole("button", { name: /^(Start|Resume|Pause|Lap)$/ })).toHaveCount(0);

  // Outra corrida começa do zero, e a semana guarda os 3 km da corrida salva.
  await frame.getByRole("button", { name: "Start another run" }).click();
  await expect(region).toBeEmpty();
  await expect(metric("Distance")).toContainText("0");
  await expect(frame.getByText("To go: 9 km")).toBeVisible();
  await expect(frame.getByRole("button", { name: "Start" })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: Button, Segmented, Table, Charts, Stat
test("activity-01: totais das parciais, km mais rápido, aplauso e ranking entre todos ou quem você segue", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "activity-01");
  const stat = (label: string) => frame.locator("[class*=stats] > *").filter({ hasText: label }).first();
  await expect(stat("Distance")).toContainText(/12[.,]0/);
  await expect(stat("Moving time")).toContainText("1:02:12");
  await expect(stat("Average pace")).toContainText("5:11");
  await expect(stat("Elevation gain")).toContainText("71");
  await expect(frame.getByRole("img", { name: /^Route of 12 km/ })).toBeVisible();

  const splits = frame.getByRole("list", { name: "Pace and climb of each kilometer" }).getByRole("listitem");
  // Collapsed: the first five kilometers and the fastest one, the 12th.
  await expect(splits).toHaveCount(6);
  await expect(splits.last()).toContainText("Fastest");
  await frame.getByRole("button", { name: "Show all 12 km" }).click();
  await expect(splits).toHaveCount(12);
  await expect(frame.getByRole("button", { name: "Show all 12 km" })).toHaveCount(0);
  await expect(splits.filter({ hasText: "Fastest" })).toHaveCount(1);
  await expect(splits.filter({ hasText: "Fastest" })).toContainText("4:55 /km");
  await expect(splits.nth(6)).toContainText("+22 m");

  const kudos = frame.getByRole("button", { name: /^Kudos/ });
  await expect(kudos).toHaveText("Kudos · 12");
  await expect(kudos).toHaveAttribute("aria-pressed", "false");
  await kudos.click();
  await expect(kudos).toHaveText("Kudos · 13");
  await expect(kudos).toHaveAttribute("aria-pressed", "true");

  const board = frame.getByRole("table", { name: "Best times on the Park Hill climb" }).getByRole("row");
  await expect(board).toHaveCount(9);
  await expect(frame.getByText("You placed 6 of 8 in 5:01.")).toBeVisible();
  await frame.getByRole("radiogroup", { name: "Ranking" }).getByRole("radio", { name: "Following" }).click();
  await expect(board).toHaveCount(5);
  await expect(board.nth(1)).toContainText("Ana Lima");
  await expect(frame.getByText("You placed 2 of 4 in 5:01.")).toBeVisible();
  await expect(board.filter({ hasText: "You" }).first()).toContainText("2");
  expect(errors).toEqual([]);
});

test("activity-01 e workout-01 no celular: sem rolagem lateral", async ({ page }) => {
  for (const id of ["activity-01", "workout-01"]) {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/block-preview.html?refy-block=${id}`);
    await expect(page.locator("[data-refy-scope]")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBeLessThanOrEqual(320);
  }
});
