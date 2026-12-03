import { test, expect, type Page } from "@playwright/test";

// VoiceRecorder variant="compact": gravando vira uma linha no lugar do compositor.
test.use({ screenshot: "off", trace: "off", viewport: { width: 360, height: 640 } });
const base = process.env.REFY_FAMILY_STORYBOOK_URL ?? `http://127.0.0.1:${process.env.REFY_STORYBOOK_PORT || 6006}`;
const story = (id: string, locale = "pt") =>
  `${base}/iframe.html?id=components-molecules-voicerecorder--${id}&viewMode=story&globals=theme:refy-site;mode:light;locale:${locale}`;

async function open(page: Page, id: string) {
  await page.goto(story(id));
  const group = page.getByRole("group").filter({ has: page.locator("time") }).first();
  await expect(group).toBeVisible();
  return group;
}

test("gravando: uma linha só, até 56 px de altura em 360 px, sem título nem dica", async ({ page }) => {
  const group = await open(page, "compact-listening");
  await expect(group).toHaveAttribute("aria-label", /Gravando áudio|Recording audio|Grabando audio/);
  const box = await group.boundingBox();
  expect(box!.height).toBeLessThanOrEqual(56);
  expect(box!.width).toBeLessThanOrEqual(360);
  await expect(page.getByText(/Escutando você|Listening to you/)).toHaveCount(0);
  await expect(page.getByText(/Fale normalmente|Speak normally/)).toHaveCount(0);
  await expect(group.locator("[data-voice-bar]")).toHaveCount(16);
});

test("descartar chama onCancel e enviar chama onFinish", async ({ page }) => {
  const group = await open(page, "compact-listening");
  await group.getByRole("button", { name: /Descartar|Discard/ }).click();
  await expect(page.getByRole("status")).toContainText("discarded");
  const again = await open(page, "compact-listening");
  await again.getByRole("button", { name: /Enviar|Send/ }).click();
  await expect(page.getByRole("status")).toContainText("done");
});

test("pausar só aparece quando onPause vem", async ({ page }) => {
  const withPause = await open(page, "compact-listening");
  await expect(withPause.getByRole("button", { name: /Pausar|Pause/ })).toHaveCount(1);
  const withoutPause = await open(page, "compact-listening-no-pause");
  await expect(withoutPause.getByRole("button", { name: /Pausar|Pause|Retomar|Resume/ })).toHaveCount(0);
  await expect(withoutPause.getByRole("button")).toHaveCount(2);
});

test("pausado: rótulo do grupo muda e o ponto sai do --critical", async ({ page }) => {
  const group = await open(page, "compact-paused");
  await expect(group).toHaveAttribute("aria-label", /Gravação pausada|Recording paused|Grabación en pausa/);
  const dot = group.locator("[data-voice-dot]");
  const colors = await dot.evaluate((node) => {
    const probe = document.createElement("span");
    node.parentElement!.appendChild(probe);
    probe.style.color = "var(--ink-3)";
    const ink3 = getComputedStyle(probe).color;
    probe.remove();
    return { dot: getComputedStyle(node).backgroundColor, ink3 };
  });
  expect(colors.dot).toBe(colors.ink3);
  await expect(group.getByRole("button", { name: /Retomar|Resume/ })).toHaveCount(1);
});

test("com prefers-reduced-motion nada pisca nem anima", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const group = await open(page, "compact-listening");
  const names = await group.evaluate((node) =>
    [...node.querySelectorAll("[data-voice-dot], [data-voice-bar]")].map((el) => getComputedStyle(el).animationName));
  expect(names.length).toBe(17);
  for (const name of names) expect(name).toBe("none");
});

test("sem redução de movimento o ponto pisca enquanto grava", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const group = await open(page, "compact-listening");
  expect(await group.locator("[data-voice-dot]").evaluate((node) => getComputedStyle(node).animationName)).not.toBe("none");
});
