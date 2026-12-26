import { test, expect, type Page } from "@playwright/test";
import { showPreview } from "./support/preview";
test.use({ screenshot: "off", trace: "off" });
const story = "/iframe.html?id=fundamentos-playground--blocks&viewMode=story&globals=theme:refy;mode:light";

// Abre o template na vitrine e devolve o documento do iframe. O texto do template fica em inglês, e o
// dos componentes (VideoCall, EmptyState) segue o idioma da vitrine, que é o português.
async function openTemplate(page: Page) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(story);
  const root = page.getByTestId("playground");
  await root.getByRole("navigation", { name: "Escolher template" }).locator('[data-block-target="telehealth-01"]').click();
  const block = root.getByRole("region", { name: "Template: telehealth-01", exact: true });
  const frame = block.locator("iframe").contentFrame();
  await expect(frame.locator("[data-refy-scope]")).toBeVisible({ timeout: 15000 });
  await showPreview(block);
  return frame;
}

// interação: VideoCall, EmptyState, KeyValueList, Button
test("telehealth-01: permitir, sala de espera, chamada com reconexão e resumo no fim", async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const frame = await openTemplate(page);
  const preview = frame.getByRole("region", { name: "Camera preview" });
  // Antes de permitir, a câmera está desligada e não há botão de sair.
  await expect(preview.getByRole("button", { name: "Câmera", exact: true })).toHaveAttribute("aria-pressed", "false");
  await expect(preview.getByRole("button", { name: "Sair da chamada" })).toHaveCount(0);
  await frame.getByRole("button", { name: "Allow camera and microphone" }).click();
  await expect(preview.getByRole("button", { name: "Câmera", exact: true })).toHaveAttribute("aria-pressed", "true");

  await frame.getByRole("button", { name: "Join the waiting area" }).click();
  await expect(frame.getByRole("heading", { name: "Dr. Clara Mendes will join soon" })).toBeVisible();
  await expect(frame.getByRole("group", { name: "Rui Tavares (você)" })).toBeVisible();
  await frame.getByRole("button", { name: "Start the call (demo)" }).click();

  const call = frame.getByRole("region", { name: "Chamada de vídeo" });
  await expect(call.getByRole("group", { name: "Dr. Clara Mendes" })).toBeVisible();
  await call.getByRole("button", { name: "Microfone", exact: true }).click();
  await expect(call.getByRole("button", { name: "Microfone", exact: true })).toHaveAttribute("aria-pressed", "false");
  await frame.getByRole("button", { name: "Drop the connection (demo)" }).click();
  await expect(call.getByRole("status")).toHaveText("A conexão caiu. Reconectando…");
  await frame.getByRole("button", { name: "Bring the connection back (demo)" }).click();
  await expect(call.getByRole("status")).toHaveText("");

  await call.getByRole("button", { name: "Sair da chamada" }).click();
  await expect(frame.getByRole("heading", { name: "Consultation ended" })).toBeFocused();
  await expect(frame.getByText("Blood test, then a follow-up in 30 days")).toBeVisible();
  await frame.getByRole("button", { name: "Back to the start" }).click();
  await expect(frame.getByRole("button", { name: "Allow camera and microphone" })).toBeVisible();
  expect(errors).toEqual([]);
});

// interação: VideoCall, Callout, Segmented
test("telehealth-01: acesso bloqueado diz como liberar sem citar navegador; sem câmera entra só com áudio; sair da espera volta ao começo; celular", async ({ page }) => {
  test.setTimeout(90000);
  const frame = await openTemplate(page);
  await page.getByRole("radiogroup", { name: "Largura da prévia", exact: true }).getByRole("radio", { name: "Celular", exact: true }).click();
  await page.waitForFunction((name) => {
    const region = [...document.querySelectorAll("section[aria-label]")].find((el) => el.getAttribute("aria-label") === name);
    const iframe = region?.querySelector("iframe");
    return !!iframe && Math.round(iframe.getBoundingClientRect().width) === 375;
  }, "Template: telehealth-01");
  await frame.getByRole("radio", { name: "Blocked" }).click();
  await frame.getByRole("button", { name: "Allow camera and microphone" }).click();
  const blocked = frame.getByRole("alert");
  await expect(blocked).toContainText("Camera and microphone are blocked");
  await expect(blocked).toContainText("Open the site settings in your browser");
  await expect(blocked).not.toContainText(/Chrome|Safari|Firefox|Edge/);
  await expect(frame.getByRole("button", { name: "Join the waiting area" })).toHaveCount(0);

  await frame.getByRole("radio", { name: "No camera" }).click();
  await frame.getByRole("button", { name: "Try again" }).click();
  await expect(frame.getByRole("status").filter({ hasText: "No camera found" })).toBeVisible();
  const preview = frame.getByRole("region", { name: "Camera preview" });
  await expect(preview.getByRole("button", { name: "Câmera", exact: true })).toHaveAttribute("aria-pressed", "false");
  await expect(preview.getByRole("button", { name: "Microfone", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(preview.getByRole("group", { name: "Rui Tavares (você)" })).toContainText("RT");
  await expect(frame.getByRole("button", { name: "Join the waiting area" })).toBeVisible();
  expect(await frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);

  // Sair da sala de espera volta ao começo: não houve consulta, então não há resumo.
  await frame.getByRole("button", { name: "Join the waiting area" }).click();
  await expect(frame.getByRole("button", { name: "Start the call (demo)" })).toBeVisible();
  expect(await frame.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  await frame.getByRole("button", { name: "Sair da chamada" }).click();
  await expect(frame.getByRole("heading", { name: "Consultation ended" })).toHaveCount(0);
  await expect(frame.getByRole("button", { name: "Allow camera and microphone" })).toBeVisible();
});
