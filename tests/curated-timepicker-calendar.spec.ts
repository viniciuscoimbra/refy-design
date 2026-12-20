import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
// Fuso fixo e sem horário de verão: as contas de "aqui" não mudam com a estação.
test.use({ screenshot: "off", trace: "off", timezoneId: "America/Sao_Paulo" });
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const story = (page: Page, id: string, mode = "light") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:refy;mode:${mode}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
// O inglês do Chromium põe um espaço estreito (U+202F) antes de AM/PM.
const t = (text: string) => new RegExp(`^${text.replace(" ", "[\\s\\u202f]")}$`);

for (const mode of ["light", "dark"]) {
  test(`TimePicker: combobox com setas, Home/End, Enter e Esc (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-timepicker--padrao", mode);
    const field = page.getByRole("combobox", { name: "Start time" });
    await expect(field).toHaveValue(t("9:30 AM"));
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await field.focus();
    await page.keyboard.press("ArrowDown");
    await expect(field).toHaveAttribute("aria-expanded", "true");
    const list = page.getByRole("listbox", { name: "Start time" });
    const active = async () => page.locator(`#${await field.getAttribute("aria-activedescendant")}`);
    // Abre no horário atual, já selecionado.
    await expect(await active()).toHaveText(t("9:30 AM"));
    await expect(list.getByRole("option", { selected: true })).toHaveText(t("9:30 AM"));
    await expect(await active()).toBeInViewport();
    await page.keyboard.press("ArrowDown");
    await expect(await active()).toHaveText(t("9:45 AM"));
    await page.keyboard.press("PageDown");
    await expect(await active()).toHaveText(t("10:45 AM"));
    await noAxeViolations(page);
    await page.keyboard.press("End");
    await expect(await active()).toHaveText(t("11:45 PM"));
    await expect(await active()).toBeInViewport();
    await page.keyboard.press("Home");
    await expect(await active()).toHaveText(t("12:00 AM"));
    await page.keyboard.press("Escape");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(field).toHaveValue(t("9:30 AM"));
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(field).toHaveValue(t("9:45 AM"));
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(field).toBeFocused();
  });
}

// interação: TimePicker
test("TimePicker: aceita 9, 930, 9:30 e 21h; texto inválido volta ao valor", async ({ page }) => {
  await story(page, "components-molecules-timepicker--padrao");
  const field = page.getByRole("combobox", { name: "Start time" });
  for (const [typed, shown] of [["930", "9:30 AM"], ["21h", "9:00 PM"], ["9", "9:00 AM"], ["14:05", "2:05 PM"], ["7:30 pm", "7:30 PM"]]) {
    await field.fill(typed);
    await field.press("Enter");
    await expect(field).toHaveValue(t(shown));
  }
  // Ao digitar, a lista abre e destaca o primeiro horário a partir do digitado.
  await field.fill("16");
  await expect(field).toHaveAttribute("aria-expanded", "true");
  const active = page.locator(`#${await field.getAttribute("aria-activedescendant")}`);
  await expect(active).toHaveText(t("4:00 PM"));
  await expect(active).toBeInViewport();
  await field.fill("abc");
  await field.press("Enter");
  await expect(field).toHaveValue(t("7:30 PM"));
  // Clique numa opção escolhe o horário.
  await field.click();
  await page.getByRole("option", { name: t("7:45 PM") }).click();
  await expect(field).toHaveValue(t("7:45 PM"));
});

test("TimePicker: 12h com AM/PM em inglês e 24h em português e espanhol", async ({ page }) => {
  await story(page, "components-molecules-timepicker--idiomas");
  await expect(page.getByRole("combobox", { name: "English" })).toHaveValue(t("9:00 PM"));
  await expect(page.getByRole("combobox", { name: "Portuguese" })).toHaveValue("21:00");
  await expect(page.getByRole("combobox", { name: "Spanish" })).toHaveValue("21:00");
  await page.getByRole("combobox", { name: "Portuguese" }).fill("9pm");
  await page.getByRole("combobox", { name: "Portuguese" }).press("Enter");
  await expect(page.getByRole("combobox", { name: "Portuguese" })).toHaveValue("21:00");
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  test(`TimePicker: fuso com nome e GMT do Intl e o horário equivalente aqui (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-timepicker--com-fuso", mode);
    const zone = page.getByRole("combobox", { name: "Time zone" });
    await expect(zone.locator("option")).toHaveText([/^\(GMT-3\) /, /^\(GMT(\+1)?\) Lisbon$/, "(GMT+9) Tokyo", /^\(GMT-[45]\) /]);
    await zone.selectOption("Asia/Tokyo");
    await expect(page.getByText("14:00 · Asia/Tokyo", { exact: true })).toBeVisible();
    const field = page.getByRole("combobox", { name: "Meeting time" });
    const local = page.locator(`#${(await field.getAttribute("aria-describedby"))!.split(" ").pop()}`);
    await expect(local).toHaveAttribute("aria-live", "polite");
    await expect(local).toHaveText(/^2:00[\s\u202f]PM in Tokyo = 2:00[\s\u202f]AM here$/);
    // 8h em Tóquio ainda é a véspera em São Paulo.
    await field.fill("8am");
    await field.press("Enter");
    await expect(local).toHaveText(/^8:00[\s\u202f]AM in Tokyo = 8:00[\s\u202f]PM here \(previous day\)$/);
    await noAxeViolations(page);
    // No mesmo fuso do aparelho, o texto some.
    await zone.selectOption("America/Sao_Paulo");
    await expect(local).toHaveText("");
  });
}

test("TimePicker: min, max e step limitam a lista; fora do intervalo não vale", async ({ page }) => {
  await story(page, "components-molecules-timepicker--expediente");
  const field = page.getByRole("combobox", { name: "Pickup time" });
  await field.click();
  const options = page.getByRole("option");
  await expect(options).toHaveCount(21);
  await expect(options.first()).toHaveText(t("8:00 AM"));
  await expect(options.last()).toHaveText(t("6:00 PM"));
  await field.fill("7");
  await field.press("Enter");
  await expect(field).toHaveValue("");
  await field.fill("17:30");
  await field.press("Enter");
  await expect(field).toHaveValue(t("5:30 PM"));
});

test("TimePicker: estados com erro, desligado e compacto passam no axe", async ({ page }) => {
  await story(page, "components-molecules-timepicker--estados");
  const ends = page.getByRole("combobox", { name: "Ends at" });
  await expect(ends).toHaveAttribute("aria-invalid", "true");
  await expect(ends).toHaveAccessibleDescription("Must be after the start time");
  await expect(page.getByRole("combobox", { name: "Locked" })).toBeDisabled();
  const compact = (await page.getByRole("combobox", { name: "Compact" }).boundingBox())!;
  expect(compact.height).toBeGreaterThanOrEqual(24);
  await noAxeViolations(page);
});

for (const mode of ["light", "dark"]) {
  test(`Calendar dayInfo: preço no nome do dia, células iguais, intervalo e dias desligados (${mode})`, async ({ page }) => {
    await story(page, "components-molecules-calendar--price-per-night", mode);
    const december = page.getByRole("grid", { name: "December 2026" });
    const day = (n: number) => december.getByRole("gridcell", { name: new RegExp(`December ${n}, 2026`) });
    await expect(day(18)).toHaveAccessibleName(/^18, R\$\s380 per night, Friday, December 18, 2026$/);
    await expect(day(18)).toHaveAttribute("aria-selected", "true");
    await expect(day(4)).toBeDisabled();
    // Toda célula do mês tem a mesma altura, com ou sem texto, e é maior que sem a prop.
    const heights = await december.getByRole("gridcell").evaluateAll((cells) => [...new Set(cells.map((c) => Math.round(c.getBoundingClientRect().height)))]);
    expect(heights).toHaveLength(1);
    expect(heights[0]).toBeGreaterThan(40);
    // Novo intervalo: 23 → 26, com o mais barato destacado no meio.
    await day(23).click();
    await day(26).click();
    await expect(day(23)).toHaveAttribute("aria-selected", "true");
    await expect(day(26)).toHaveAttribute("aria-selected", "true");
    // As setas movem o dia tabulável (roving tabindex), como sem a prop.
    await day(26).focus();
    await page.keyboard.press("ArrowRight");
    await expect(day(27)).toHaveAttribute("tabindex", "0");
    await noAxeViolations(page);
  });
}

test("Calendar sem dayInfo: nada muda (sem nome extra, sem texto, célula baixa)", async ({ page }) => {
  await story(page, "components-molecules-calendar--range-single-month");
  const cells = page.getByRole("gridcell");
  await expect(cells.first()).not.toHaveAttribute("aria-label", /.*/);
  const box = (await cells.nth(10).boundingBox())!;
  expect(box.height).toBeLessThan(40);
  expect(await page.locator("#storybook-root [role=gridcell] span span").count()).toBe(0);
});
