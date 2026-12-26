import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off", locale: "en-US", viewport: { width: 1024, height: 720 } });
const story = (page: Page, id: string, mode = "light", extra = "", theme = "refy") =>
  page.goto(`/iframe.html?id=components-organisms-videocall--${id}&viewMode=story&globals=theme:${theme};mode:${mode};fonts:humanist${extra}`);
async function noAxeViolations(page: Page) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] }, resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const root = (page: Page) => page.locator("#storybook-root");

for (const [mode, theme] of [["light", "refy"], ["dark", "refy"], ["light", "cobalto"]]) {
  // interação: VideoCall
  test(`VideoCall: microfone e câmera controlados com aria-pressed, sair leva ao fim com foco, e axe (${mode}, ${theme})`, async ({ page }) => {
    await story(page, "padrao", mode, "", theme);
    const call = root(page).getByRole("region", { name: "Video call" });
    await expect(call.getByRole("group", { name: "Dr. Clara Mendes" })).toBeVisible();
    await expect(call.getByRole("group", { name: "Rui Tavares (you)" })).toBeVisible();
    const controls = call.getByRole("group", { name: "Call controls" });
    const mic = controls.getByRole("button", { name: "Microphone" });
    const cam = controls.getByRole("button", { name: "Camera", exact: true });
    await expect(mic).toHaveAttribute("aria-pressed", "true");
    await expect(cam).toHaveAttribute("aria-pressed", "true");
    await noAxeViolations(page);

    await mic.click();
    await expect(mic).toHaveAttribute("aria-pressed", "false");
    await expect(call.getByRole("group", { name: "Rui Tavares (you)" })).toContainText("Microphone off");
    await cam.click();
    await expect(cam).toHaveAttribute("aria-pressed", "false");
    await expect(call.getByRole("group", { name: "Rui Tavares (you)" })).toContainText("RT");
    await controls.getByRole("button", { name: "Switch camera" }).click();
    await expect(root(page).getByTestId("log")).toHaveText("Switch camera");
    await noAxeViolations(page);

    // Sair: os controles somem e o foco vai para a mensagem de fim, anunciada no status.
    await controls.getByRole("button", { name: "Leave call" }).focus();
    await page.keyboard.press("Enter");
    await expect(call.getByRole("status")).toHaveText("Call ended");
    await expect(call.getByRole("button")).toHaveCount(0);
    const ended = call.locator("[tabindex='-1']");
    await expect(ended).toHaveText("Call ended");
    await expect(ended).toBeFocused();
  });
}

// interação: VideoCall, Avatar
test("VideoCall: câmera desligada mostra as iniciais sem tirar o vídeo; microfone desligado tem ícone e texto", async ({ page }) => {
  await story(page, "camera-desligada");
  const doctor = root(page).getByRole("group", { name: "Dr. Clara Mendes" });
  await expect(doctor).toContainText("DM");
  await expect(doctor).toContainText("Camera off");
  await expect(doctor).toContainText("Microphone off");
  await expect(doctor.locator("[data-fake-video]")).toHaveCount(1);
  await expect(root(page).getByRole("button", { name: "Microphone", exact: true })).toHaveAttribute("aria-pressed", "false");
});

// interação: VideoCall
test("VideoCall: MediaStream vai para o srcObject, mudo só para a própria pessoa, e fica com a câmera desligada", async ({ page }) => {
  await story(page, "com-stream");
  const videos = root(page).locator("video");
  await expect(videos).toHaveCount(2);
  const info = await videos.evaluateAll((els) =>
    (els as HTMLVideoElement[]).map((v) => ({ stream: v.srcObject instanceof MediaStream, muted: v.muted, inline: v.playsInline, self: !!v.closest("[aria-label$='(you)']") })),
  );
  expect(info).toEqual([
    { stream: true, muted: false, inline: true, self: false },
    { stream: true, muted: true, inline: true, self: true },
  ]);
  // Câmera desligada: as iniciais cobrem o quadro e o <video> continua com o stream (o áudio vem nele).
  await story(page, "com-stream-camera-desligada");
  const doctor = root(page).getByRole("group", { name: "Dr. Clara Mendes" });
  await expect(doctor).toContainText("DM");
  const kept = await doctor.locator("video").evaluate((v) => ({ stream: (v as HTMLVideoElement).srcObject instanceof MediaStream, muted: (v as HTMLVideoElement).muted }));
  expect(kept).toEqual({ stream: true, muted: false });
});

for (const mode of ["light", "dark"]) {
  // interação: VideoCall
  test(`VideoCall: axe em cada estado (${mode})`, async ({ page }) => {
    for (const id of ["espera", "camera-desligada", "reconectando", "grupo", "encerrada", "previa"]) {
      await story(page, id, mode);
      await expect(root(page).getByRole("region")).toBeVisible();
      await noAxeViolations(page);
    }
  });
}

// interação: VideoCall
test("VideoCall: reconectando mostra o aviso e anuncia no status; espera mostra o EmptyState com a própria imagem", async ({ page }) => {
  await story(page, "reconectando");
  await expect(root(page).getByRole("status")).toHaveText("Connection lost. Reconnecting…");
  await expect(root(page).getByRole("button", { name: "Leave call" })).toBeVisible();

  await story(page, "espera");
  await expect(root(page).getByRole("heading", { name: "Your clinician will join soon" })).toBeVisible();
  await expect(root(page).getByRole("group", { name: "Rui Tavares (you)" })).toBeVisible();
  await expect(root(page).getByRole("button", { name: "Microphone", exact: true })).toBeVisible();

  await story(page, "previa");
  await expect(root(page).getByRole("button", { name: "Leave call" })).toHaveCount(0);
  await expect(root(page).getByRole("button", { name: "Settings" })).toBeVisible();
  await noAxeViolations(page);
});

// interação: VideoCall
test("VideoCall: a própria imagem fica no canto do fim da linha, também em RTL, e cabe em 320 px", async ({ page }) => {
  await story(page, "padrao");
  const stage = (await root(page).locator("[data-state] > div").nth(0).boundingBox())!;
  let self = (await root(page).getByRole("group", { name: "Rui Tavares (you)" }).boundingBox())!;
  expect(self.x + self.width).toBeGreaterThan(stage.x + stage.width - 40);
  expect(self.width).toBeLessThan(stage.width / 2);

  await story(page, "padrao", "light", ";dir:rtl");
  await expect(page.locator("html[dir=rtl], [dir=rtl]").first()).toBeAttached();
  const stageRtl = (await root(page).locator("[data-state] > div").nth(0).boundingBox())!;
  self = (await root(page).getByRole("group", { name: "Rui Tavares (you)" }).boundingBox())!;
  expect(self.x).toBeLessThan(stageRtl.x + 40);

  await page.setViewportSize({ width: 320, height: 640 });
  for (const id of ["padrao", "espera"]) {
    await story(page, id);
    await expect(root(page).getByRole("button", { name: "Leave call" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  }
  // Espera no celular: a própria imagem desce para baixo da mensagem, sem cobri-la.
  const msg = (await root(page).getByRole("heading", { name: "Your clinician will join soon" }).boundingBox())!;
  const mine = (await root(page).getByRole("group", { name: "Rui Tavares (you)" }).boundingBox())!;
  expect(mine.y).toBeGreaterThan(msg.y + msg.height);
  await story(page, "grupo");
  await expect(root(page).getByRole("group", { name: "Tomás Rui" })).toContainText("TR");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
