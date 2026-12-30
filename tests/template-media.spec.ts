import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Lote 5 por indústria, mídia: início com trilhos, título com episódios, player de vídeo e quem está
// assistindo, só com componentes que já existem. O texto do template fica em inglês na vitrine.
// A lista de templates só aparece na largura de mesa; o celular é a largura da prévia, 375 px.
async function openTemplate(page: Page, id: string, phone = false) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]").first()).toBeVisible({ timeout: 15000 });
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

// interação: MediaRail, Chip, Button, Skeleton, EmptyState
test("streaming-home-01: trilhos filtram por tipo, minha lista guarda pelo título e os estados carregando e vazio", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "streaming-home-01");
  const trending = frame.getByRole("list", { name: "Trending now" });
  await expect(trending.getByRole("listitem")).toHaveCount(12);
  // Minha lista guarda pelo id; o título do destaque entra na lista.
  await frame.getByRole("button", { name: "My list" }).click();
  await expect(frame.getByRole("button", { name: "In my list" })).toHaveAttribute("aria-pressed", "true");
  await expect(frame.getByRole("list", { name: "My list" }).getByRole("listitem")).toHaveCount(5);
  await frame.getByRole("radio", { name: "Documentaries" }).click();
  await expect(trending.getByRole("listitem")).toHaveCount(3);
  // Sem nenhum título com progresso entre os documentários, o trilho de continuar some.
  await expect(frame.getByRole("list", { name: "Continue watching" })).toHaveCount(0);
  await trending.getByRole("button", { name: /Thin air/ }).click();
  await expect(frame.getByRole("status")).toHaveText("Opening: Thin air");
  await frame.getByRole("button", { name: "Search" }).click();
  await expect(frame.getByRole("status")).toHaveText("Search opens here.");
  // Todos os trilhos seguem o filtro, também Minha lista: sobram só os três documentários salvos.
  await expect(frame.getByRole("list", { name: "My list" }).getByRole("listitem")).toHaveCount(3);
  // O destaque é um filme: entre os filmes, Minha lista tem só ele, e tirá-lo deixa o trilho vazio.
  await frame.getByRole("radio", { name: "Films" }).click();
  await expect(frame.getByRole("list", { name: "My list" }).getByRole("listitem")).toHaveCount(1);
  await frame.getByRole("button", { name: "In my list" }).click();
  await expect(frame.getByText("No saved titles of this kind.")).toBeVisible();
  // A tela não tem controle de demonstração: os estados vêm da prop, nas histórias.
  await expect(frame.getByRole("radiogroup", { name: "Preview" })).toHaveCount(0);
  const state = (id: string) => `/iframe.html?id=verification-media-states--${id}&viewMode=story&globals=theme:refy;mode:light`;
  await page.goto(state("carregando"));
  await expect(page.getByRole("status", { name: "Loading the home" })).toBeVisible();
  await page.goto(state("sem-titulos"));
  await expect(page.getByRole("heading", { name: "Nothing to watch yet" })).toBeVisible();
  // O app de vídeo abre no escuro, com o tema do produto: o escopo do bloco é escuro mesmo com a página clara.
  await expect(page.locator('[data-refy-scope][data-theme="dark"]').first()).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: Tabs, Select, Button
test("title-01: a temporada troca os episódios, o episódio em andamento mostra quanto foi visto e os detalhes abrem na aba", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "title-01");
  await frame.getByRole("button", { name: "Resume S1:E3" }).click();
  await expect(frame.getByRole("status")).toHaveText("Playing S1:E3, The steps, from minute 22");
  const episodes = frame.getByRole("list", { name: "Season 1 episodes" });
  await expect(episodes.getByRole("listitem")).toHaveCount(4);
  await expect(frame.getByText("55 min · 40% watched")).toBeVisible();
  await frame.getByRole("combobox", { name: "Season" }).selectOption("2");
  await expect(frame.getByRole("list", { name: "Season 2 episodes" }).getByRole("listitem")).toHaveCount(2);
  await frame.getByRole("button", { name: "Play episode 2, Low tide" }).click();
  await expect(frame.getByRole("status")).toHaveText("Playing S2:E2, Low tide");
  await frame.getByRole("tab", { name: "Details" }).click();
  await expect(frame.getByText("Iris Duarte")).toBeVisible();
});

// interação: Video, PageHeader
test("player-01: escolher um episódio em seguida troca o vídeo e anda a fila até o último", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page, "player-01");
  await expect(frame.getByRole("heading", { name: "The steps" })).toBeVisible();
  // A prévia de 10 s acaba e a tela oferece o próximo, em vez de parar no último quadro.
  await frame.getByRole("button", { name: /10-second preview of S1:E3/ }).click();
  await expect(frame.getByRole("status")).toContainText("Preview over. Next: S1:E4, Nets", { timeout: 20000 });
  await frame.getByRole("button", { name: "Go to S1:E4" }).click();
  await expect(frame.getByRole("heading", { name: "Nets" })).toBeVisible();
  await frame.getByRole("button", { name: "Play S2:E1, Open sea" }).click();
  await expect(frame.getByRole("heading", { name: "Open sea" })).toBeVisible();
  await expect(frame.getByRole("button", { name: /^Play S1:E4/ })).toHaveCount(0);
  await frame.getByRole("button", { name: "Play S2:E2, Low tide" }).click();
  await expect(frame.getByText("This is the last episode for now.")).toBeVisible();
  await frame.getByRole("button", { name: "Back to The far coast" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "Back to The far coast." })).toBeVisible();
});

// interação: Avatar, Badge, Button
test("profiles-01: cada perfil é um botão com o nome, o modo de gerenciar troca o nome dos botões e o retorno aparece perto; sem rolagem lateral no celular", async ({ page }) => {
  test.setTimeout(120000);
  const frame = await openTemplate(page, "profiles-01", true);
  await frame.getByRole("button", { name: /^Bruno$/ }).click();
  await expect(frame.getByRole("status")).toHaveText("Loading Bruno's home.");
  await frame.getByRole("button", { name: "Manage profiles" }).click();
  await expect(frame.getByRole("heading", { name: "Manage profiles" })).toBeVisible();
  await frame.getByRole("button", { name: "Edit Ana" }).click();
  await expect(frame.getByRole("status")).toHaveText("Editing Ana.");
  await expect(frame.getByRole("status")).toBeInViewport();
  for (const id of ["streaming-home-01", "title-01", "player-01", "profiles-01"]) {
    const narrow = await openTemplate(page, id, true);
    const overflow = await narrow.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow, id).toBeLessThanOrEqual(0);
  }
});
