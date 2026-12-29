import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Educação como escola online: meus cursos, teste do módulo, página do curso e área do aluno, todos
// do mesmo curso de cerâmica. O texto do template fica em inglês na vitrine; o dos componentes segue o português.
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

// interação: ProgressBar, Badge, Button, Chip, EntityCard, Rating, Skeleton, EmptyState, PageHeader
test("course-01: continuar de onde parou, cursos em andamento, catálogo filtrado por tema e os estados carregando e vazio", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "course-01");
  await expect(frame.getByRole("heading", { level: 1, name: "My courses" })).toBeVisible();
  await expect(frame.getByText("Continue where you stopped")).toBeVisible();
  await expect(frame.getByRole("heading", { name: "Opening and pulling the walls" })).toBeVisible();
  await expect(frame.getByRole("progressbar", { name: "Course progress" })).toHaveAttribute("aria-valuenow", "29");
  await frame.getByRole("button", { name: "Resume lesson" }).click();
  await expect(frame.getByRole("status")).toContainText("Opening and pulling the walls");
  // O tema filtra o catálogo; um tema sem curso novo mostra o estado vazio com saída.
  const catalog = frame.getByRole("region", { name: "Explore the school" });
  await expect(catalog.getByRole("button", { name: "See course" })).toHaveCount(4);
  await frame.getByRole("radio", { name: "Cooking" }).click();
  await expect(catalog.getByText("Nothing new in this topic")).toBeVisible();
  await catalog.getByRole("button", { name: "See all topics" }).click();
  await expect(catalog.getByRole("button", { name: "See course" })).toHaveCount(4);
  await expect(frame.getByRole("radiogroup", { name: "Preview" })).toHaveCount(0);
  const state = (id: string) => `/iframe.html?id=verification-education-states--${id}&viewMode=story&globals=theme:refy;mode:light`;
  await page.goto(state("carregando"));
  await expect(page.locator("[aria-busy=true]")).toBeVisible();
  await page.goto(state("sem-curso"));
  await expect(page.getByRole("heading", { name: "No course yet" })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: ChoiceCard, StickyFooter, Badge, Button
test("quiz-01: conferir espera a resposta, as opções marcam a certa e a escolhida, a barra diz certo ou errado com o porquê e o fim conta os acertos", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "quiz-01", true);
  const check = frame.getByRole("button", { name: "Check" });
  await expect(check).toBeDisabled();
  await expect(frame.getByText("Ceramics from scratch · Module 2 quiz")).toBeVisible();
  await expect(frame.getByRole("heading", { level: 2, name: "What is missing?" })).toBeVisible();
  await expect(frame.getByRole("img", { name: "A hand pressing clay flat on a turning wheel" })).toBeVisible();
  const answers = frame.getByRole("radiogroup", { name: "Choose an answer" });
  await answers.getByRole("radio", { name: /Centering the clay/ }).click();
  await check.click();
  await expect(frame.getByRole("status").getByText("Right", { exact: true })).toBeVisible();
  await expect(frame.getByRole("status")).toContainText("Press it into a cone");
  await expect(answers.getByRole("radio", { name: /Centering the clay/ })).toContainText("Right answer");
  // Depois de conferir, a escolha não muda.
  await answers.getByRole("radio", { name: /A faster wheel/ }).click();
  await expect(answers.getByRole("radio", { name: /Centering the clay/ })).toHaveAttribute("aria-checked", "true");
  await frame.getByRole("button", { name: "Continue" }).click();
  await answers.getByRole("radio", { name: /As thin as a coin/ }).click();
  await frame.getByRole("button", { name: "Check" }).click();
  await expect(frame.getByRole("status")).toContainText("Thinner than a finger");
  await expect(answers.getByRole("radio", { name: /As thin as a coin/ })).toContainText("Your answer");
  await expect(answers.getByRole("radio", { name: /About a little finger/ })).toContainText("Right answer");
  await frame.getByRole("button", { name: "Continue" }).click();
  await answers.getByRole("radio", { name: /Trim the foot ring/ }).click();
  await frame.getByRole("button", { name: "Check" }).click();
  await frame.getByRole("button", { name: "Continue" }).click();
  await expect(frame.getByText("You got 2 of 3 right.")).toBeVisible();
  // O fim diz o que errou, onde rever e leva ao próximo módulo.
  await expect(frame.getByRole("heading", { level: 2, name: "Module 2 quiz done" })).toBeVisible();
  await expect(frame.getByText("Answer: About a little finger")).toBeVisible();
  await expect(frame.getByRole("button", { name: "Review the lesson “Opening and pulling the walls”" })).toBeVisible();
  await expect(frame.getByRole("button", { name: "Go to module 3" })).toBeVisible();
  await frame.getByRole("button", { name: "Do it again" }).click();
  await expect(frame.getByRole("heading", { level: 2, name: "What is missing?" })).toBeVisible();
});

// interação: Accordion, Rating, Avatar, Badge, Button, StickyFooter
test("modules-01: página do curso com conteúdo por módulo, compra ao lado na mesa e no rodapé no celular", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "modules-01");
  await expect(frame.getByRole("heading", { level: 1, name: "Ceramics from scratch" })).toBeVisible();
  await expect(frame.getByText("4 modules · 14 lessons · 3 h 30 min")).toBeVisible();
  // O conteúdo abre por módulo, com as aulas e a duração.
  await frame.getByRole("button", { name: /At the wheel/ }).click();
  await expect(frame.getByText("Opening and pulling the walls")).toBeVisible();
  // Na mesa a compra fica ao lado do conteúdo; o rodapé de compra só aparece no celular.
  const buy = frame.getByRole("complementary", { name: "Buy the course" });
  const side = await buy.evaluate((el) => el.getBoundingClientRect().left > document.querySelector("h1")!.getBoundingClientRect().right);
  expect(side).toBe(true);
  await buy.getByRole("button", { name: "Buy course" }).click();
  await expect(buy.getByRole("button", { name: "In your courses" })).toBeVisible();
  await expect(frame.getByRole("status")).toHaveText("Course added to My courses");
  const phone = await openTemplate(page, "modules-01", true);
  await expect(phone.getByRole("complementary", { name: "Buy the course" })).toBeHidden();
  await expect(phone.getByRole("button", { name: "Buy course" })).toBeVisible();
});

// interação: Video, Tabs, ProgressBar, Badge, Button, Prose
test("video-lesson-01: player, aula atual marcada na lista, concluir leva à próxima, materiais; sem rolagem lateral no celular", async ({ page }) => {
  test.setTimeout(120000);
  const frame = await openTemplate(page, "video-lesson-01");
  const list = frame.getByRole("complementary", { name: "Course content" });
  await expect(list.locator("[aria-current=step]")).toContainText("Opening and pulling the walls");
  await expect(frame.getByRole("progressbar").first()).toHaveAttribute("aria-valuenow", "29");
  await frame.getByRole("button", { name: "Finish and go to next" }).click();
  await expect(frame.getByRole("heading", { level: 1, name: "A cylinder that stands" })).toBeVisible();
  // A descrição é a da aula aberta, não a da anterior.
  await expect(frame.getByText("A cylinder with straight walls of even thickness")).toBeVisible();
  await expect(list.locator("[aria-current=step]")).toContainText("A cylinder that stands");
  await expect(list.getByRole("button", { name: /Opening and pulling the walls\s*, done/ })).toBeVisible();
  await frame.getByRole("tab", { name: "Materials (2)" }).click();
  await expect(frame.getByText("Wall thickness guide")).toBeVisible();
  // Uma aula da lista abre no player.
  await list.getByRole("button", { name: /Glazes without fear/ }).click();
  await expect(frame.getByRole("heading", { level: 1, name: "Glazes without fear" })).toBeVisible();
  for (const id of ["video-lesson-01", "course-01", "quiz-01", "modules-01"]) {
    const narrow = await openTemplate(page, id, true);
    const overflow = await narrow.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow, id).toBeLessThanOrEqual(0);
  }
});
