import { test, expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { layoutDay, moveEvent, resizeEvent, startOfWeek } from "../src/components/WeekCalendar/weekMath";
import { guestBounds, fillGuestCounts, resolveGuestCategories, setGuestCount } from "../src/components/GuestPicker/guests";
test.use({ screenshot: "off", trace: "off" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
async function noPageScrollX(page: Page) {
  const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, view: window.innerWidth }));
  expect(widths.doc).toBeLessThanOrEqual(widths.view);
}
/** Nome exato, com qualquer espaço onde o texto tem espaço: o Intl usa espaço fino e inseparável nas horas. */
const exactly = (text: string) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/, /g, "\u0000").replace(/ /g, "\\s").replace(/\u0000/g, "\\s*,\\s+")}$`);
const box = async (locator: Locator) => (await locator.boundingBox())!;

test.describe("WeekCalendar e GuestPicker (funções puras)", () => {
  test("colunas de eventos que se cruzam, mover e estender dentro dos limites", () => {
    const placed = layoutDay([
      { id: "a", start: 0, end: 60 },
      { id: "b", start: 30, end: 120 },
      { id: "c", start: 60, end: 90 },
      { id: "d", start: 180, end: 240 },
    ]);
    const by = Object.fromEntries(placed.map((p) => [p.id, `${p.column}/${p.columns}`]));
    expect(by).toEqual({ a: "0/2", b: "1/2", c: "0/2", d: "0/1" });
    const bounds = { weekStart: new Date(2027, 0, 11), dayCount: 7, startHour: 8, endHour: 18, step: 15 };
    const start = new Date(2027, 0, 11, 9, 0);
    const end = new Date(2027, 0, 11, 10, 0);
    expect(moveEvent(start, end, 1, 30, bounds)).toEqual({ start: new Date(2027, 0, 12, 9, 30), end: new Date(2027, 0, 12, 10, 30) });
    // Para na borda: antes das 8h, depois das 18h e fora dos dias visíveis.
    expect(moveEvent(start, end, -3, -120, bounds).start).toEqual(new Date(2027, 0, 11, 8, 0));
    expect(moveEvent(start, end, 9, 600, bounds)).toEqual({ start: new Date(2027, 0, 17, 17, 0), end: new Date(2027, 0, 17, 18, 0) });
    expect(resizeEvent(start, end, -120, bounds).end).toEqual(new Date(2027, 0, 11, 9, 15));
    expect(resizeEvent(start, end, 600, bounds).end).toEqual(new Date(2027, 0, 11, 18, 0));
    expect(startOfWeek(new Date(2027, 0, 13), 1)).toEqual(new Date(2027, 0, 11));
    expect(startOfWeek(new Date(2027, 0, 13), 7)).toEqual(new Date(2027, 0, 10));
  });
  test("hóspedes: adulto junto, máximo total e limites de cada linha", () => {
    const categories = resolveGuestCategories([{ id: "adults", min: 0 }, "children", "infants", "pets"]);
    const zero = fillGuestCounts(categories, {});
    const withInfant = setGuestCount("infants", 1, categories, zero, { requireAdult: true });
    expect(withInfant).toEqual({ counts: { adults: 1, children: 0, infants: 1, pets: 0 }, adultAdded: true });
    expect(guestBounds(categories[0], categories, withInfant.counts, { requireAdult: true }).min).toBe(1);
    expect(guestBounds(categories[0], categories, withInfant.counts, { requireAdult: false }).min).toBe(0);
    const full = fillGuestCounts(categories, { adults: 4, children: 2 });
    expect(guestBounds(categories[1], categories, full, { requireAdult: true, maxTotal: 6 }).max).toBe(2);
    // Bebês e pets não contam para o total.
    expect(guestBounds(categories[2], categories, full, { requireAdult: true, maxTotal: 6 }).max).toBe(5);
    // Sem adulto e com uma vaga só, a criança não cabe: ela traria um adulto junto.
    expect(guestBounds(categories[1], categories, fillGuestCounts(categories, {}), { requireAdult: true, maxTotal: 1 }).max).toBe(0);
  });
});

for (const mode of ["light", "dark"]) {
  // interação: GuestPicker
  test(`GuestPicker: resumo no botão, painel com NumberInput por linha, setas mudam, Esc fecha e devolve o foco (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-guestpicker--padrao", mode);
    const trigger = page.locator("#storybook-root button[aria-haspopup='dialog']");
    await expect(trigger).toHaveAccessibleName("Guests 2 adults, 1 child, 1 pet");
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Tab");
    await expect(trigger).toBeFocused();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Who's coming" });
    await expect(dialog).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const adults = dialog.getByRole("spinbutton", { name: "Adults" });
    await expect(adults).toBeFocused();
    await expect(adults).toHaveAccessibleDescription("Ages 13 or above");
    await expect(dialog.getByRole("spinbutton", { name: "Pets" })).toHaveAccessibleDescription("Dogs, cats and other small animals");
    await page.keyboard.press("ArrowUp");
    await expect(adults).toHaveAttribute("aria-valuenow", "3");
    await expect(trigger).toHaveAccessibleName("Guests 3 adults, 1 child, 1 pet");
    await page.keyboard.press("Tab");
    const children = dialog.getByRole("spinbutton", { name: "Children" });
    await expect(children).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(trigger).toHaveAccessibleName("Guests 3 adults, 1 pet");
    // − e + com alvo de toque de pelo menos 24 px.
    for (const button of await dialog.getByRole("button", { name: /^(Increase|Decrease) / }).all()) {
      const b = await box(button);
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(24);
    }
    await noAxeViolations(page);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    // Foco visível no botão.
    const outline = await trigger.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe("none");
    // "Pronto" também fecha.
    await page.keyboard.press("Space");
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

// interação: GuestPicker
test("GuestPicker: bebê traz um adulto e anuncia, máximo total desliga os + e é dito na região live", async ({ page }) => {
  await story(page, "components-molecules-guestpicker--controlado");
  const trigger = page.locator("#storybook-root button[aria-haspopup='dialog']");
  await expect(trigger).toHaveAccessibleName("Guests Add guests");
  const status = page.locator("#storybook-root [role='status']");
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Who's coming" });
  await dialog.getByRole("spinbutton", { name: "Infants" }).focus();
  await page.keyboard.press("ArrowUp");
  await expect(trigger).toHaveAccessibleName("Guests 1 adult, 1 infant");
  await expect(status.first()).toHaveText("An adult was added: children, infants and pets come with an adult.");
  await expect(page.getByText("Adults 1 · children 0 · infants 1 · pets 0")).toBeVisible();
  const adults = dialog.getByRole("spinbutton", { name: "Adults" });
  await expect(adults).toHaveAttribute("aria-valuemin", "1");
  await expect(dialog.getByRole("button", { name: "Decrease Adults" })).toBeDisabled();
  await noAxeViolations(page);

  await story(page, "components-molecules-guestpicker--maximo-total");
  const cabin = page.locator("#storybook-root button[aria-haspopup='dialog']");
  await expect(cabin).toHaveAccessibleName("Who's staying 4 adults, 1 child");
  await cabin.click();
  const panel = page.getByRole("dialog", { name: "Who's coming" });
  await expect(panel.getByText("Up to 6 guests.")).toBeVisible();
  await panel.getByRole("button", { name: "Increase Children" }).click();
  await expect(cabin).toHaveAccessibleName("Who's staying 4 adults, 2 children");
  await expect(page.locator("#storybook-root [role='status']")).toHaveText("Up to 6 guests.");
  await expect(panel.getByRole("button", { name: "Increase Children" })).toBeDisabled();
  await expect(panel.getByRole("button", { name: "Increase Adults" })).toBeDisabled();
  // Bebês e pets não contam para o total.
  await expect(panel.getByRole("button", { name: "Increase Infants" })).toBeEnabled();
  await panel.getByRole("spinbutton", { name: "Adults" }).focus();
  await page.keyboard.press("ArrowUp");
  await expect(panel.getByRole("spinbutton", { name: "Adults" })).toHaveAttribute("aria-valuenow", "4");
});

// interação: GuestPicker
test("GuestPicker: plural e textos no pt-BR, linhas configuráveis, desligado e 375 px sem rolagem de lado", async ({ page }) => {
  await story(page, "components-molecules-guestpicker--localizado");
  const trigger = page.locator("#storybook-root button[aria-haspopup='dialog']");
  await expect(trigger).toHaveAccessibleName("Hóspedes 1 adulto, 2 crianças, 1 bebê");
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Quem vai" });
  await expect(dialog.getByRole("spinbutton", { name: "Adultos" })).toHaveAccessibleDescription("13 anos ou mais");
  await expect(dialog.getByRole("spinbutton", { name: "Bebês" })).toHaveAccessibleDescription("Menos de 2 anos");
  await dialog.getByRole("spinbutton", { name: "Adultos" }).focus();
  await page.keyboard.press("ArrowUp");
  await expect(trigger).toHaveAccessibleName("Hóspedes 2 adultos, 2 crianças, 1 bebê");

  await story(page, "components-molecules-guestpicker--so-adultos-e-criancas");
  const travelers = page.getByRole("button", { name: "Travelers 1 adult" });
  await travelers.click();
  await expect(page.getByRole("dialog").getByRole("spinbutton")).toHaveCount(2);
  await expect(page.getByRole("spinbutton", { name: "Children" })).toHaveAccessibleDescription("Ages 2 to 11");

  await story(page, "components-molecules-guestpicker--desligado");
  await expect(page.getByRole("button", { name: /^Guests / })).toBeDisabled();

  await page.setViewportSize({ width: 375, height: 760 });
  await story(page, "components-molecules-guestpicker--padrao");
  await page.getByRole("button", { name: /^Guests / }).click();
  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();
  const p = await box(panel);
  expect(p.x).toBeGreaterThanOrEqual(0);
  expect(p.x + p.width).toBeLessThanOrEqual(375);
  await noPageScrollX(page);
});

const LUNCH = "Lunch with Ana, 12:00 – 1:00 PM, Tuesday, January 12";
for (const mode of ["light", "dark"]) {
  // interação: WeekCalendar
  test(`WeekCalendar: eventos com nome completo, setas movem, Shift estende, Enter confirma, Esc cancela e região live anuncia (${mode})`, async ({ page }) => {
    await story(page, "components-organisms-weekcalendar--padrao", mode);
    const calendar = page.getByRole("group", { name: "Team calendar" });
    const status = calendar.locator("[role='status']");
    const log = page.getByTestId("week-calendar-log");
    await expect(calendar.getByRole("button", { name: exactly("Design review, 10:00 – 11:30 AM, Room 2, Monday, January 11") })).toBeVisible();
    await expect(calendar.getByRole("button", { name: exactly("Release window, 3:00 – 5:00 PM, Thursday, January 14, locked") })).toBeVisible();
    const standup = calendar.getByRole("button", { name: /^Team standup\s*,/ });
    await expect(standup).toHaveAccessibleDescription("Arrow keys move it, Shift and arrow keys change its end, Enter confirms, Escape cancels.");

    // Tab entra pelo primeiro evento da semana.
    await page.keyboard.press("Tab");
    await expect(standup).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(status).toHaveText(exactly("Monday, January 11, 9:15 – 9:45 AM. Enter confirms, Escape cancels."));
    await page.keyboard.press("Enter");
    await expect(log).toHaveText("Changed: Team standup");
    await expect(status).toHaveText(exactly("Team standup moved to Monday, January 11, 9:15 – 9:45 AM."));
    await expect(standup).toHaveAccessibleName(exactly("Team standup, 9:15 – 9:45 AM, Monday, January 11"));
    await expect(standup).toBeFocused();

    // Para o lado muda o dia; Esc volta ao horário confirmado.
    await page.keyboard.press("ArrowRight");
    await expect(status).toHaveText(exactly("Tuesday, January 12, 9:15 – 9:45 AM. Enter confirms, Escape cancels."));
    await page.keyboard.press("Escape");
    await expect(status).toHaveText("Change to Team standup cancelled.");
    await expect(standup).toHaveAccessibleName(exactly("Team standup, 9:15 – 9:45 AM, Monday, January 11"));

    // Shift + seta estende o fim, um passo por vez.
    await page.keyboard.press("Shift+ArrowDown");
    await page.keyboard.press("Shift+ArrowDown");
    await page.keyboard.press("Space");
    await expect(standup).toHaveAccessibleName(exactly("Team standup, 9:15 – 10:15 AM, Monday, January 11"));

    // Enter sem mudança abre o evento; o travado não se move.
    await page.keyboard.press("Enter");
    await expect(log).toHaveText("Opened: Team standup");
    const locked = calendar.getByRole("button", { name: /^Release window\s*,/ });
    await locked.focus();
    await page.keyboard.press("ArrowDown");
    await expect(locked).toHaveAccessibleName(exactly("Release window, 3:00 – 5:00 PM, Thursday, January 14, locked"));
    expect(await locked.getAttribute("aria-describedby")).toBeNull();

    // Foco visível no evento.
    await standup.focus();
    expect(await standup.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    await noAxeViolations(page);
  });
}

// interação: WeekCalendar
test("WeekCalendar: sobrepostos em cascata, linha agora no dia de hoje, arrastar move e a borda estende", async ({ page }) => {
  await story(page, "components-organisms-weekcalendar--padrao");
  const calendar = page.getByRole("group", { name: "Team calendar" });
  const log = page.getByTestId("week-calendar-log");
  // Entrevista (10–11) e planejamento (10:30–12) em cascata: o planejamento recua 24 px e fica por cima,
  // abaixo do título da entrevista; os dois quase na largura do dia.
  const interview = await box(calendar.getByRole("button", { name: /^Interview\s*,/ }));
  const planning = await box(calendar.getByRole("button", { name: /^Sprint planning\s*,/ }));
  expect(Math.abs(planning.x - interview.x - 24)).toBeLessThan(2);
  expect(planning.y).toBeGreaterThan(interview.y + 20);
  expect(Math.abs(interview.width - planning.width)).toBeLessThan(2);
  // Linha "agora" às 10:40: no meio da entrevista, na coluna da quarta.
  const now = await box(calendar.locator("[title^='Now']"));
  expect(now.y).toBeGreaterThan(interview.y + interview.height / 2);
  expect(now.y).toBeLessThan(interview.y + interview.height);
  expect(Math.abs(now.x - interview.x)).toBeLessThan(4);

  // Arrastar o almoço uma coluna para a direita e uma hora para baixo.
  const cell = await box(calendar.getByRole("gridcell").first());
  const lunch = calendar.getByRole("button", { name: exactly(LUNCH) });
  const l = await box(lunch);
  await page.mouse.move(l.x + l.width / 2, l.y + 10);
  await page.mouse.down();
  await page.mouse.move(l.x + l.width / 2 + cell.width / 2, l.y + 10 + cell.height / 2, { steps: 4 });
  await page.mouse.move(l.x + l.width / 2 + cell.width, l.y + 10 + cell.height, { steps: 4 });
  await page.mouse.up();
  await expect(log).toHaveText("Changed: Lunch with Ana");
  const moved = calendar.getByRole("button", { name: exactly("Lunch with Ana, 1:00 – 2:00 PM, Wednesday, January 13") });
  await expect(moved).toBeVisible();
  await expect(calendar.locator("[role='status']")).toHaveText(exactly("Lunch with Ana moved to Wednesday, January 13, 1:00 – 2:00 PM."));

  // A borda de baixo estende meia hora.
  const handle = calendar.locator("[data-event-id='lunch'] > span").last();
  const h = await box(handle);
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2 + cell.height / 4, { steps: 3 });
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2 + cell.height / 2, { steps: 3 });
  await page.mouse.up();
  await expect(calendar.getByRole("button", { name: exactly("Lunch with Ana, 1:00 – 2:30 PM, Wednesday, January 13") })).toBeVisible();

  // Clique sem arrastar abre o evento.
  await calendar.getByRole("button", { name: /^Customer demo\s*,/ }).click();
  await expect(log).toHaveText("Opened: Customer demo");
});

// interação: WeekCalendar
test("WeekCalendar: células vazias por clique e por teclado, somente leitura sem mover", async ({ page }) => {
  await story(page, "components-organisms-weekcalendar--padrao");
  const calendar = page.getByRole("group", { name: "Team calendar" });
  const log = page.getByTestId("week-calendar-log");
  const grid = calendar.getByRole("grid", { name: "Time slots" });
  await expect(grid.locator("[role='gridcell'][tabindex='0']")).toHaveCount(1);
  const first = grid.getByRole("gridcell", { name: exactly("Monday, January 11, 8:00 AM") });
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  const target = grid.getByRole("gridcell", { name: exactly("Tuesday, January 12, 9:00 AM") });
  await expect(target).toBeFocused();
  await expect(grid.locator("[role='gridcell'][tabindex='0']")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(log).toHaveText(exactly("New event at 9:00 AM"));
  // Clique na metade de baixo da célula das 16h da sexta: 16:30, no passo de 15 minutos.
  const cell = grid.getByRole("gridcell", { name: exactly("Saturday, January 16, 4:00 PM") });
  const c = await box(cell);
  await page.mouse.click(c.x + c.width / 2, c.y + c.height * 0.55);
  await expect(log).toHaveText(exactly("New event at 4:30 PM"));

  await story(page, "components-organisms-weekcalendar--somente-leitura");
  const readOnly = page.getByRole("group", { name: "Team calendar" });
  await expect(readOnly.getByRole("grid")).toHaveCount(0);
  const review = readOnly.getByRole("button", { name: /^Design review\s*,/ });
  expect(await review.getAttribute("aria-describedby")).toBeNull();
  await review.focus();
  await page.keyboard.press("ArrowDown");
  await expect(review).toHaveAccessibleName(exactly("Design review, 10:00 – 11:30 AM, Room 2, Monday, January 11"));
  await noAxeViolations(page);
});

// interação: WeekCalendar
test("WeekCalendar: em 375 px a grade rola de lado com horas e dias fixos; pt-BR e movimento reduzido", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await story(page, "components-organisms-weekcalendar--celular");
  const calendar = page.getByRole("group", { name: "Team calendar" });
  await expect(calendar).toBeVisible();
  await noPageScrollX(page);
  const scroller = calendar.locator("> div").first();
  expect(await scroller.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  // Hoje (quarta) já aparece sem rolar a mão.
  await expect(calendar.getByRole("button", { name: /^Interview\s*,/ })).toBeInViewport();
  const hour = calendar.getByText("8 AM", { exact: true });
  const weekday = calendar.getByText("Wed", { exact: true });
  const before = { hour: (await box(hour)).x, weekday: (await box(weekday)).y };
  await scroller.evaluate((el) => { el.scrollLeft = el.scrollWidth; el.scrollTop = 200; });
  await expect.poll(async () => Math.round((await box(hour)).x)).toBe(Math.round(before.hour));
  expect(Math.round((await box(calendar.getByText("Sun", { exact: true }))).y)).toBe(Math.round(before.weekday));
  // Cada evento tem pelo menos 24 px de altura para o toque.
  for (const event of await calendar.locator("[data-event-id]").all()) expect((await box(event)).height).toBeGreaterThanOrEqual(24);
  await noPageScrollX(page);
  await noAxeViolations(page);

  await page.setViewportSize({ width: 1100, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await story(page, "components-organisms-weekcalendar--localizado");
  const pt = page.getByRole("group", { name: "Calendário da semana" });
  const review = pt.getByRole("button", { name: exactly("Design review, 10:00 – 11:30, Room 2, segunda-feira, 11 de janeiro") });
  await expect(review).toBeVisible();
  // Sem transição de posição: a duração some (0s, ou o 1e-6s do reset global do refy).
  expect(Math.max(...(await review.evaluate((el) => getComputedStyle(el).transitionDuration)).split(",").map(parseFloat))).toBeLessThan(0.01);
  await review.focus();
  await page.keyboard.press("ArrowUp");
  await expect(pt.locator("[role='status']")).toHaveText(exactly("segunda-feira, 11 de janeiro, 09:45 – 11:15. Enter confirma, Esc cancela."));
  await page.keyboard.press("Escape");
  await expect(pt.locator("[role='status']")).toHaveText("Mudança em Design review cancelada.");
});
