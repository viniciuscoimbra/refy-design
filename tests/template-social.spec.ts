import { test, expect, type Frame, type Page } from "@playwright/test";
import { axeSource } from "./support/axe";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const storyOf = (mode: "light" | "dark") => `/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:${mode}`;

// Social por indústria: feed de fotos, perfil com grade e notificações. O texto do template fica em
// inglês na vitrine; o dos componentes (comentários, abas) segue o português.
async function openTemplate(page: Page, id: string, mode: "light" | "dark" = "light") {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(storyOf(mode));
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator(`[data-block-target="${id}"]`).click();
  const block = root.getByRole("region", { name: `Template: ${id}`, exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: Card, IconButton, CommentThread, Segmented, Button, Avatar
test("feed-01: curtir soma um, dois cliques na foto curtem, comentários abrem no post e o filtro tira quem você não segue", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page, "feed-01");
  const post = frame.getByRole("article", { name: "Clara Nunes" });
  const like = post.getByRole("button", { name: "Like" });
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await expect(post.getByText(/^1[.,]204 likes$/)).toBeVisible();
  await like.click();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await expect(post.getByText(/^1[.,]205 likes$/)).toBeVisible();
  await like.click();
  await expect(post.getByText(/^1[.,]204 likes$/)).toBeVisible();
  // Dois cliques na foto curtem e não descurtem.
  await post.getByRole("img", { name: "Wet sand at low tide under a cloudy sky" }).dblclick();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await post.getByRole("img", { name: "Wet sand at low tide under a cloudy sky" }).dblclick();
  await expect(post.getByText(/^1[.,]205 likes$/)).toBeVisible();

  const save = post.getByRole("button", { name: "Save" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");

  // Os comentários abrem no próprio post, e um comentário novo entra na lista.
  await post.getByRole("button", { name: "View 2 comments" }).click();
  await expect(post.getByRole("button", { name: "Comment" })).toHaveAttribute("aria-expanded", "true");
  await expect(post.getByText("This light is unreal.")).toBeVisible();
  await post.getByRole("textbox").fill("Saving this for the next trip.");
  await post.getByRole("button", { name: "Comentar" }).click();
  await expect(post.getByText("Saving this for the next trip.")).toBeVisible();

  // Seguindo mostra só quem você segue; Para você mistura.
  // Os comentários também são article: conta só os posts, filhos diretos do feed.
  const posts = frame.getByRole("main").locator(":scope > article");
  await expect(posts).toHaveCount(3);
  await frame.getByRole("radio", { name: "Following" }).click();
  await expect(posts).toHaveCount(2);
  await expect(posts.filter({ has: frame.getByText("Downtown", { exact: false }) })).toHaveCount(0);

  const follow = frame.getByRole("button", { name: "Follow Marta Ruiz" });
  await follow.click();
  await expect(frame.getByRole("button", { name: "Following Marta Ruiz" })).toHaveAttribute("aria-pressed", "true");
  expect(errors).toEqual([]);
});

// interação: Tabs, Stat, Button
test("profile-01: seguir soma um seguidor e a aba Tagged troca a grade", async ({ page }) => {
  const frame = await openTemplate(page, "profile-01");
  const followers = frame.locator("[class*=counts] > *").filter({ hasText: "Followers" });
  await expect(followers).toContainText(/12[.,]480/);
  await frame.getByRole("button", { name: "Follow", exact: true }).click();
  await expect(followers).toContainText(/12[.,]481/);
  await expect(frame.getByRole("button", { name: "Following", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(frame.getByRole("list", { name: "Posts by Clara Nunes" }).getByRole("listitem")).toHaveCount(9);
  await frame.getByRole("tab", { name: "Tagged" }).click();
  await expect(frame.getByRole("list", { name: "Photos Clara Nunes is tagged in" }).getByRole("listitem")).toHaveCount(2);
});

// interação: ActivityItem, Segmented, Button
test("notifications-01: filtros, não lidas com palavra para o leitor de tela e seguir de volta na linha", async ({ page }) => {
  const frame = await openTemplate(page, "notifications-01");
  const unread = frame.locator("li[data-unread]");
  await expect(unread).toHaveCount(3);
  await expect(unread.first()).toContainText("Unread");
  await frame.getByRole("button", { name: "Mark all as read" }).click();
  await expect(unread).toHaveCount(0);
  await expect(frame.getByRole("button", { name: "Mark all as read" })).toBeDisabled();

  await frame.getByRole("button", { name: "Follow back: Marta Ruiz" }).click();
  await expect(frame.getByRole("button", { name: "Following: Marta Ruiz" })).toHaveAttribute("aria-pressed", "true");

  await frame.getByRole("radio", { name: "Mentions" }).click();
  await expect(frame.locator("li")).toHaveCount(1);
  await expect(frame.getByText("mentioned you in a comment:")).toBeVisible();
  await frame.getByRole("radio", { name: "My posts" }).click();
  await expect(frame.locator("li")).toHaveCount(4);
  await expect(frame.getByRole("heading", { name: "Earlier" })).toBeVisible();
});

async function axeViolations(page: Page, id: string) {
  const handle = await page.getByTestId("playground").getByRole("region", { name: `Template: ${id}`, exact: true }).locator("iframe").elementHandle();
  const frame = (await handle!.contentFrame()) as Frame;
  await frame.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await frame.addScriptTag({ content: axeSource });
  return frame.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Element, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const result = await axe.run(document.body, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } });
    return result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  });
}

for (const mode of ["light", "dark"] as const) {
  test(`social sem violações do axe (${mode})`, async ({ page }) => {
    test.setTimeout(90000);
    for (const id of ["feed-01", "profile-01", "notifications-01"]) {
      const frame = await openTemplate(page, id, mode);
      expect(await axeViolations(page, id), id).toEqual([]);
      if (id === "feed-01") {
        await frame.getByRole("article", { name: "Clara Nunes" }).getByRole("button", { name: "View 2 comments" }).click();
        expect(await axeViolations(page, id), "comentários abertos").toEqual([]);
      }
    }
  });
}
