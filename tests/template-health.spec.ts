import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Saúde por indústria: encontrar médico, remédios do dia e metas. O texto do template fica em inglês
// na vitrine; datas e horas seguem o idioma da vitrine, que é o português.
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

// interação: Combobox, Chip, Segmented, KeyValueList, Callout, EmptyState
test("doctor-search-01: filtros mudam a lista, horário escolhido mostra o custo, vídeo troca o local e agendar confirma", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "doctor-search-01");
  const count = frame.getByRole("status").filter({ hasText: "doctor" });
  await expect(count).toHaveText("4 doctors");
  await frame.getByRole("button", { name: "Video visit" }).click();
  await expect(count).toHaveText("3 doctors");
  await frame.getByRole("button", { name: "This week" }).click();
  await expect(count).toHaveText("2 doctors");
  await expect(frame.getByRole("heading", { name: "Dr. Helena Prado" })).toHaveCount(0);

  // Especialidade sem ninguém que passe nos filtros: estado vazio com limpar.
  const specialty = frame.getByRole("combobox", { name: "Specialty" });
  await specialty.click();
  await frame.getByRole("option", { name: "Pediatrics" }).click();
  await expect(count).toHaveText("0 doctors");
  await frame.getByRole("button", { name: "Clear filters" }).click();
  await specialty.click();
  await frame.getByRole("option", { name: "General practice" }).click();
  await expect(count).toHaveText("4 doctors");

  // Horário de quem não aceita o plano: o painel diz o preço.
  await frame.getByRole("group", { name: "Free times with Dr. Helena Prado" }).getByRole("button").first().click();
  const booking = frame.getByRole("complementary", { name: "Booking" });
  await expect(booking.getByRole("heading", { name: "Dr. Helena Prado" })).toBeVisible();
  await expect(booking).toContainText("Not covered");
  await expect(booking).toContainText("R$ 250,00");

  // Quem atende dos dois jeitos: vídeo troca o local e o aviso.
  await frame.getByRole("group", { name: "Free times with Dr. Clara Mendes" }).getByRole("button", { name: /10:30/ }).click();
  await expect(booking).toContainText("Bosque Clinic, 410 Linden Avenue");
  await booking.getByRole("radio", { name: "Video" }).click();
  await expect(booking).toContainText("Video call, link sent by email");
  await expect(booking).toContainText("The link opens 10 minutes before");
  await booking.getByRole("button", { name: "Book this visit" }).click();
  await expect(booking.getByText("Visit booked")).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: Item, ProgressBar, Button, Card
test("medications-01: dose atrasada marcada, tomar anuncia e conta, desfazer volta, pular anuncia, reposição pedida", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "medications-01");
  const day = frame.getByRole("region", { name: "Doses of the day" });
  const progress = frame.getByRole("progressbar", { name: "2 of 5 doses taken" });
  await expect(progress).toBeVisible();
  const late = day.locator("li[data-late]");
  await expect(late).toHaveCount(1);
  await expect(late).toContainText("Vitamin D 2,000 IU");
  await expect(late).toContainText("Late");

  await day.getByRole("button", { name: /^Take Vitamin D/ }).click();
  await expect(frame.getByRole("status").filter({ hasText: "marked as taken" })).toHaveText("Vitamin D 2,000 IU marked as taken at 13:20");
  await expect(frame.getByRole("progressbar", { name: "3 of 5 doses taken" })).toBeVisible();
  await expect(day.locator("li[data-late]")).toHaveCount(0);
  await day.getByRole("button", { name: /^Undo Vitamin D/ }).click();
  await expect(frame.getByRole("progressbar", { name: "2 of 5 doses taken" })).toBeVisible();
  await expect(day.locator("li[data-late]")).toHaveCount(1);

  await day.getByRole("button", { name: /^Skip Atorvastatin/ }).click();
  await expect(frame.getByRole("status").filter({ hasText: "skipped" })).toContainText("Atorvastatin 20 mg skipped");
  await expect(day.locator("li[data-state=skipped]")).toContainText("Skipped");

  await frame.getByRole("button", { name: "Request a refill" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "Bosque Pharmacy" })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: Card, ProgressBar, Slider, Button, IconButton
test("health-goals-01: copo de água soma e chega à meta, meta trocada no controle deslizante, semana com dias seguidos", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "health-goals-01");
  await expect(frame.getByText("1 of 4 reached today")).toBeVisible();
  await expect(frame.locator("li[data-featured] [data-goal]")).toHaveAttribute("data-goal", "steps");
  await expect(frame.locator('[data-goal="active"]')).toContainText("Goal reached");
  const water = frame.locator('[data-goal="water"]');
  await expect(water).toContainText("5 glasses");
  for (let glass = 0; glass < 3; glass += 1) await water.getByRole("button", { name: "Add a glass" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "Water goal" })).toHaveText("Water goal reached");
  await expect(water).toContainText("Goal reached");
  await expect(frame.getByText("2 of 4 reached today")).toBeVisible();
  await water.getByRole("button", { name: "Take out a glass" }).click();
  await expect(water).toContainText("1 to go");

  const steps = frame.locator('[data-goal="steps"]');
  await steps.getByRole("button", { name: "Change the steps goal" }).click();
  const slider = steps.getByRole("slider", { name: "Steps goal" });
  await slider.focus();
  for (let press = 0; press < 4; press += 1) await slider.press("ArrowLeft");
  await steps.getByRole("button", { name: "Save" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "New steps goal" })).toHaveText("New steps goal: 6.000");
  await expect(steps).toContainText("Goal reached");
  // Com a meta em 6.000, hoje passa e conta junto com sexta, sábado e domingo; quinta (5.230) quebra.
  await expect(frame.getByText("3 days in a row at the goal")).toHaveCount(0);
  await expect(frame.getByText("4 days in a row at the goal")).toBeVisible();
  expect(errors).toEqual([]);
});

test("saúde no celular: sem rolagem lateral, e o horário escolhido abre o agendamento como tela seguinte", async ({ page }) => {
  for (const id of ["doctor-search-01", "medications-01", "health-goals-01"]) {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/block-preview.html?refy-block=${id}`);
    await expect(page.locator("[data-refy-scope]")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBeLessThanOrEqual(320);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/block-preview.html?refy-block=doctor-search-01");
  await expect(page.getByRole("heading", { name: "Find a doctor" })).toBeVisible();
  await page.getByRole("group", { name: "Free times with Dr. Bruno Lima" }).getByRole("button").first().click();
  await expect(page.getByRole("heading", { name: "Find a doctor" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Book this visit" })).toBeVisible();
  await page.getByRole("button", { name: "‹ All doctors" }).click();
  await expect(page.getByRole("heading", { name: "Find a doctor" })).toBeVisible();
});
