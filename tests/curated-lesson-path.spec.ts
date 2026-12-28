import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off", locale: "en-US", viewport: { width: 1024, height: 900 } });
const story = (page: Page, id: string, mode = "light", theme = "refy", args = "") =>
  page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};mode:${mode}${args ? `&args=${args}` : ""}`);
const root = (page: Page) => page.locator("#storybook-root");
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}

// O nome do passo leva o nível quando ele existe ("..., Mastered"), para o leitor de tela distinguir.
for (const [theme, mode] of [["refy", "light"], ["refy", "dark"], ["refy-site", "light"]]) {
  // interação: LessonPath
  test(`LessonPath: passo nomeado com tipo, posição e estado, atual marcado e axe (${theme} ${mode})`, async ({ page }) => {
    await story(page, "components-organisms-lessonpath--padrao", mode, theme);
    const nav = root(page).getByRole("navigation", { name: "Course path" });
    await expect(nav.getByRole("button", { name: "Lesson 1 of 6, completed: Greetings, Mastered" })).toBeVisible();
    await expect(nav.getByRole("button", { name: /^Lesson 4 of 6, current: Paying, Attempted$/ })).toHaveAttribute("aria-current", "step");
    await expect(nav.getByRole("button", { name: "Test 6 of 6, locked: Unit test" })).toHaveAttribute("aria-disabled", "true");
    await noAxeViolations(page);
  });
}

test("LessonPath: concluído reabre, bloqueado não muda o atual", async ({ page }) => {
  await story(page, "components-organisms-lessonpath--controlado");
  await root(page).getByRole("button", { name: /: Greetings,/ }).click();
  await expect(root(page).getByText("Open step: s1")).toBeVisible();
  await root(page).getByRole("button", { name: /locked: Unit test$/ }).first().click({ force: true });
  await expect(root(page).getByText("Open step: s1")).toBeVisible();
  await expect(root(page).getByRole("button", { name: /current: Greetings, Mastered$/ })).toHaveAttribute("aria-current", "step");
});

test("LessonPath: setas, Home e End andam pelos passos na ordem da trilha", async ({ page }) => {
  await story(page, "components-organisms-lessonpath--padrao");
  const first = root(page).getByRole("button", { name: /: Greetings,/ });
  await first.focus();
  await page.keyboard.press("ArrowDown");
  await expect(root(page).getByRole("button", { name: /: The menu,/ })).toBeFocused();
  await page.keyboard.press("End");
  await expect(root(page).getByRole("button", { name: "Test 4 of 4, locked: Unit test" })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(first).toBeFocused();
});

test("LessonPath: o botão de voltar aparece quando o passo atual sai da tela e o traz de volta com foco", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 420 });
  await story(page, "components-organisms-lessonpath--padrao");
  const resume = root(page).getByRole("button", { name: "Back to where I left off" });
  const current = root(page).getByRole("button", { name: /current: Paying, Attempted$/ });
  await current.scrollIntoViewIfNeeded();
  await expect(resume).toHaveCount(0);
  await page.mouse.wheel(0, 2000);
  await expect(resume).toBeVisible();
  // Redondo e no canto inicial: não cobre o círculo nem o nome de nenhum passo, em várias rolagens.
  for (const y of [0, 120, 240]) {
    await page.mouse.wheel(0, y ? -120 : 0);
    if (!(await resume.isVisible())) continue;
    const hits = await page.evaluate(() => {
      const button = document.querySelector<HTMLElement>("button[title]")!.getBoundingClientRect();
      const overlaps = (r: DOMRect) => r.right > button.left && r.left < button.right && r.bottom > button.top && r.top < button.bottom;
      return [...document.querySelectorAll<HTMLElement>("[data-lesson-step], [data-lesson-step] + span")].filter((el) => overlaps(el.getBoundingClientRect())).length;
    });
    expect(hits, `rolagem ${y}`).toBe(0);
  }
  await resume.click();
  await expect(current).toBeFocused();
  await expect(current).toBeInViewport();
  await expect(resume).toHaveCount(0);
});

test("LessonPath: a lista mostra nome, estado e nível, sem zigue-zague", async ({ page }) => {
  await story(page, "components-organisms-lessonpath--lista");
  await expect(root(page).getByText("completed · Proficient")).toBeVisible();
  const offsets = await root(page).locator("li").evaluateAll((items) => items.map((li) => getComputedStyle(li).transform));
  expect(new Set(offsets)).toEqual(new Set(["none"]));
});

// Em altura de celular, o passo focado pelo teclado não fica atrás do botão flutuante de voltar.
test("LessonPath: em 390x420 o passo focado pelas setas fica visível e fora do botão de voltar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 420 });
  await story(page, "components-organisms-lessonpath--padrao");
  await root(page).getByRole("button", { name: /: Greetings,/ }).focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  const focused = root(page).getByRole("button", { name: /: Review,/ });
  await expect(focused).toBeFocused();
  await expect(focused).toBeInViewport();
  await expect
    .poll(() =>
      focused.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      }),
    )
    .toBe(true);
});
