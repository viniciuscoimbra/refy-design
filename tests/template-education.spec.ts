import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Lote 4 por indústria, educação: trilha do curso, exercício com certo ou errado, curso com módulos e
// aula em vídeo. O texto do template fica em inglês na vitrine; o dos componentes segue o português.
// A lista de templates só aparece na largura de mesa; o celular é a largura da prévia, 375 px.
async function openTemplate(page: Page, id: string, phone = false) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  if (phone) {
    await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
    await page.waitForFunction((name) => {
      const region = [...document.querySelectorAll("section[aria-label]")].find((el) => el.getAttribute("aria-label") === name);
      const iframe = region?.querySelector("iframe");
      return !!iframe && Math.round(iframe.getBoundingClientRect().width) === 375;
    }, `Template: ${id}`);
  }
  return frame;
}

// interação: LessonPath, ProgressBar, Badge, Skeleton, EmptyState, Callout
test("course-01: trilha com o passo atual, resumo da atividade e os estados carregando, vazio e concluído", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "course-01");
  await expect(frame.getByRole("progressbar", { name: "Course progress" })).toHaveAttribute("aria-valuenow", "30");
  await expect(frame.getByText("2 skills went up")).toBeVisible();
  const path = frame.getByRole("navigation", { name: "Trilha do curso" });
  await expect(path.getByRole("button", { name: /Paying$/ })).toHaveAttribute("aria-current", "step");
  // Reabrir um passo concluído o torna o atual.
  await path.getByRole("button", { name: /Greetings$/ }).click();
  await expect(path.getByRole("button", { name: /Greetings$/ })).toHaveAttribute("aria-current", "step");
  // A tela do template não tem controle de demonstração: os estados vêm da prop, nas histórias.
  await expect(frame.getByRole("radiogroup", { name: "Preview" })).toHaveCount(0);
  const state = (id: string) => `/iframe.html?id=verification-education-states--${id}&viewMode=story&globals=theme:refy;mode:light`;
  await page.goto(state("carregando"));
  await expect(page.locator("[aria-busy=true]")).toBeVisible();
  await page.goto(state("sem-curso"));
  await expect(page.getByRole("heading", { name: "No course yet" })).toBeVisible();
  await page.goto(state("concluido"));
  await expect(page.getByRole("progressbar", { name: "Course progress" })).toHaveAttribute("aria-valuenow", "100");
  await expect(page.getByText("Course complete")).toBeVisible();
  // No curso concluído os passos reabrem para revisar.
  // Fora da vitrine em português, a trilha usa o nome padrão do componente, em inglês.
  await page.getByRole("navigation", { name: "Course path" }).getByRole("button", { name: /Greetings$/ }).click();
  await expect(page.getByRole("status")).toHaveText("Reviewing: Greetings");
  expect(errors).toEqual([]);
});

// interação: ChoiceCard, StickyFooter, Badge, Button
test("quiz-01: conferir espera a resposta, as opções marcam a certa e a escolhida, a barra diz certo ou errado e o fim conta os acertos", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "quiz-01", true);
  const check = frame.getByRole("button", { name: "Check" });
  await expect(check).toBeDisabled();
  await expect(frame.getByRole("heading", { level: 2, name: "How do you ask for the bill?" })).toBeVisible();
  // A foto da cena fica entre a pergunta e as respostas, com o crédito; a pergunta sem foto não deixa vão.
  await expect(frame.getByRole("img", { name: "A white mug on a café table" })).toBeVisible();
  await expect(frame.getByText("Photo: NordWood Themes, Unsplash")).toBeVisible();
  const answers = frame.getByRole("radiogroup", { name: "Choose an answer" });
  await answers.getByRole("radio", { name: /The bill, please/ }).click();
  await check.click();
  await expect(frame.getByRole("status").getByText("Right")).toBeVisible();
  await expect(answers.getByRole("radio", { name: /The bill, please/ })).toContainText("Right answer");
  // Depois de conferir, a escolha não muda.
  await answers.getByRole("radio", { name: /Good morning/ }).click();
  await expect(answers.getByRole("radio", { name: /The bill, please/ })).toHaveAttribute("aria-checked", "true");
  await frame.getByRole("button", { name: "Continue" }).click();
  await expect(frame.getByRole("img", { name: "A white mug on a café table" })).toHaveCount(0);
  const gap = await frame.locator("h2").evaluate((h) => {
    const group = document.querySelector('[role="radiogroup"]')!.getBoundingClientRect();
    return group.top - h.getBoundingClientRect().bottom;
  });
  expect(gap).toBeLessThan(64);
  await answers.getByRole("radio", { name: /Menu/ }).click();
  await frame.getByRole("button", { name: "Check" }).click();
  await expect(frame.getByRole("status").getByText("Answer: Latte")).toBeVisible();
  await expect(answers.getByRole("radio", { name: /Menu/ })).toContainText("Your answer");
  await expect(answers.getByRole("radio", { name: /Latte/ })).toContainText("Right answer");
  await frame.getByRole("button", { name: "Continue" }).click();
  await answers.getByRole("radio", { name: /Hello/ }).click();
  await frame.getByRole("button", { name: "Check" }).click();
  await frame.getByRole("button", { name: "Continue" }).click();
  await expect(frame.getByText("You got 2 of 3 right.")).toBeVisible();
});

// interação: Accordion, Item, ProgressBar
test("modules-01: abrir uma aula marca como feita e move o progresso do módulo e do curso", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "modules-01");
  await expect(frame.getByText("4 of 8 lessons done")).toBeVisible();
  await expect(frame.getByRole("progressbar", { name: "Course progress" })).toHaveAttribute("aria-valuenow", "50");
  await frame.getByText("Rows and columns").click();
  await expect(frame.getByText("5 of 8 lessons done")).toBeVisible();
  await expect(frame.getByRole("button", { name: /Module 2: Layout 2 of 3 done/ })).toBeVisible();
});

// interação: Video, TableOfContents, Prose
test("video-lesson-01: vídeo, transcrição em capítulos e a lista leva a cada um; sem rolagem lateral no celular", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "video-lesson-01");
  const toc = frame.getByRole("navigation", { name: "Chapters" });
  await toc.getByRole("link", { name: "Motion with care" }).click();
  await expect(frame.getByRole("heading", { name: "Motion with care" })).toBeInViewport();
  for (const id of ["video-lesson-01", "course-01", "quiz-01", "modules-01"]) {
    const narrow = await openTemplate(page, id, true);
    const overflow = await narrow.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow, id).toBeLessThanOrEqual(0);
  }
});
