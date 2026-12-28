import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { axeSource } from "./support/axe";
test.use({ screenshot: "off", trace: "off" });
const axe = axeSource;
const story = (page: Page, name: string, mode = "light", extra = "") =>
  page.goto(`/iframe.html?id=components-organisms-deliverytracker--${name}&viewMode=story&globals=theme:refy;mode:${mode}${extra}`);
async function noAxeViolations(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: { run: (el: Element, opts: object) => Promise<{ violations: { id: string; nodes: unknown[] }[] }> } }).axe.run(document.querySelector("#storybook-root")!, { resultTypes: ["violations"] });
    return result.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
  expect(violations).toEqual([]);
}
const tracker = (page: Page) => page.getByRole("region", { name: "Delivery tracking" });
const live = (page: Page) => page.locator("[data-delivery-live]");
const stageList = (page: Page) => page.getByRole("list", { name: "Delivery stages" });

for (const mode of ["light", "dark"]) {
  // interação: DeliveryTracker
  test(`DeliveryTracker: etapas com hora e atual marcada, previsão no idioma, marcadores focáveis e lidos, alternativa textual e axe (${mode})`, async ({ page }) => {
    await page.setViewportSize({ width: 960, height: 760 });
    await story(page, "padrao", mode);
    const root = tracker(page);
    await expect(root).toBeVisible();
    await expect(root.getByText("Arrives between 7:40 PM and 7:50 PM")).toBeVisible();
    const items = stageList(page).getByRole("listitem");
    await expect(items).toHaveCount(5);
    // Uma só etapa atual, e o leitor de tela ouve o estado de cada uma.
    await expect(stageList(page).locator("[aria-current]")).toHaveCount(1);
    await expect(items.nth(2)).toHaveAttribute("aria-current", "step");
    await expect(items.nth(2)).toContainText("Out for delivery, current stage");
    await expect(items.nth(0)).toContainText("Order placed, done");
    await expect(items.nth(3)).toContainText("Arriving, not started");
    await expect(items.nth(0).locator("time")).toHaveText("7:02 PM");
    await expect(items.nth(0).locator("time")).toHaveAttribute("datetime", "2027-03-12T22:02:00.000Z");
    // O mapa tem alternativa em texto visível e no nome da figura.
    await expect(root.getByText("Sam is 800 m from 12 Garden Street.")).toBeVisible();
    await expect(root.getByRole("img", { name: /Delivery map\. Sam is 800 m from 12 Garden Street\./ })).toBeAttached();
    // Marcadores: botões reais por cima do mapa, com nome, alvo ≥ 24 px e foco visível pelo Tab.
    const courier = root.getByRole("button", { name: "Sam, 800 m from the destination" });
    const destination = root.getByRole("button", { name: "12 Garden Street, destination" });
    for (const marker of [courier, destination]) {
      const box = (await marker.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
    }
    await destination.focus();
    await page.keyboard.press("Tab");
    await expect(courier).toBeFocused();
    expect(await courier.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
    // A região live existe desde o início e começa vazia: nada é anunciado ao abrir.
    await expect(live(page)).toHaveAttribute("role", "status");
    await expect(live(page)).toHaveText("");
    await noAxeViolations(page);
  });
}

// interação: DeliveryTracker
test("DeliveryTracker ao vivo: cada mudança de etapa é anunciada uma vez e a etapa atual anda", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 760 });
  await story(page, "ao-vivo");
  const root = tracker(page);
  await expect(live(page)).toHaveText("");
  const next = page.getByRole("button", { name: "Next stage" });
  await next.click();
  await expect(live(page)).toHaveText("Arriving. Arrives between 7:40 PM and 7:50 PM");
  await expect(stageList(page).getByRole("listitem").nth(3)).toHaveAttribute("aria-current", "step");
  await expect(stageList(page).getByRole("listitem").nth(3).locator("time")).toHaveText("7:38 PM");
  await expect(root.getByRole("button", { name: /^Sam, \d+ m from the destination$/ })).toBeVisible();
  // Um novo render sem mudança (foco no botão) não repete o aviso.
  await page.getByRole("button", { name: "Start over" }).hover();
  await expect(live(page)).toHaveText("Arriving. Arrives between 7:40 PM and 7:50 PM");
  await next.click();
  await expect(live(page)).toHaveText("Delivered at 7:47 PM");
  await expect(root.getByText("Delivered at 7:47 PM", { exact: true }).first()).toBeVisible();
  await expect(root.getByText("Delivered", { exact: true }).first()).toBeVisible();
  // Entregue: o entregador sai do mapa e todas as etapas fecham.
  await expect(root.locator("[data-marker=courier]")).toHaveCount(0);
  await expect(stageList(page).getByRole("listitem").nth(4)).toContainText("Delivered, done");
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(live(page)).toHaveText("Out for delivery. Arrives between 7:40 PM and 7:50 PM");
  await noAxeViolations(page);
});

// interação: DeliveryTracker
test("DeliveryTracker: atrasado, cancelado e entregue com texto além da cor, e axe", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 760 });
  await story(page, "atrasado");
  let root = tracker(page);
  await expect(root.getByText("Delayed", { exact: true })).toBeVisible();
  await expect(root.getByText("Now arrives between 7:55 PM and 8:10 PM")).toBeVisible();
  await expect(root.getByText("Heavy traffic on the way. Sorry for the wait.")).toBeVisible();
  await noAxeViolations(page);

  await story(page, "cancelado");
  root = tracker(page);
  await expect(root.getByText("Cancelled", { exact: true })).toBeVisible();
  await expect(root.getByText("This order was cancelled")).toBeVisible();
  await expect(root.getByText(/Arrives between/)).toHaveCount(0);
  await expect(root.locator("[data-marker=courier]")).toHaveCount(0);
  await expect(root.getByRole("button", { name: "12 Garden Street, destination" })).toBeVisible();
  await expect(stageList(page).getByRole("listitem").nth(1)).toHaveAttribute("aria-current", "step");
  await expect(stageList(page).getByRole("listitem").nth(2)).toContainText("Out for delivery, not reached");
  await noAxeViolations(page);

  await story(page, "entregue", "dark");
  root = tracker(page);
  await expect(root.getByText("Delivered at 7:47 PM")).toBeVisible();
  await expect(stageList(page).getByRole("listitem").nth(4)).toHaveAttribute("aria-current", "step");
  await expect(root.locator("[data-marker=courier]")).toHaveCount(0);
  await noAxeViolations(page);
});

test("DeliveryTracker sem mapa, no celular e com horas no locale pedido", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await story(page, "sem-mapa");
  const root = tracker(page);
  await expect(root.getByRole("img")).toHaveCount(0);
  await expect(root.getByText("Arrives between 3:00 PM and 6:00 PM")).toBeVisible();
  await expect(stageList(page).getByRole("listitem").nth(2)).toContainText("Handed to the carrier, not started");
  // Nada passa da largura do celular.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await noAxeViolations(page);
  // Mesmas horas em outro idioma: o Intl decide o formato.
  await story(page, "padrao", "light", "&args=locale:pt-BR");
  await expect(tracker(page).getByText("Arrives between 19:40 and 19:50")).toBeVisible();
  await expect(stageList(page).getByRole("listitem").nth(0).locator("time")).toHaveText("19:02");
});

// interação: DeliveryTracker
test("DeliveryTracker: ruas e áreas ficam sob a rota, fora do enquadramento e da tabela", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 760 });
  const read = async (name: string) => {
    await story(page, name);
    const root = tracker(page);
    await expect(root.getByRole("button", { name: "12 Garden Street, destination" })).toBeVisible();
    return root.evaluate((el) => {
      const svg = el.querySelector('svg[role="img"]')!;
      const paths = [...svg.querySelectorAll("path")];
      const kind = (p: Element) => (p.getAttribute("class") ?? "").match(/_(street|area|route)_/)?.[1] ?? "";
      const rows = el.querySelectorAll("table tbody tr").length;
      const at = (n: string) => (el.querySelector(`[data-marker="${n}"]`) as HTMLElement).style.cssText;
      return { order: paths.map(kind).filter(Boolean), areaD: paths.filter((p) => kind(p) === "area").map((p) => p.getAttribute("d") ?? ""), rows, courier: at("courier"), destination: at("destination") };
    });
  };
  const plain = await read("padrao");
  const full = await read("com-ruas");
  expect(plain.order).toEqual(["route"]);
  // Duas áreas, depois as ruas, e a rota por último, por cima de tudo.
  expect(full.order.slice(0, 2)).toEqual(["area", "area"]);
  expect(full.order.at(-1)).toBe("route");
  expect(full.order.filter((k) => k === "street").length).toBeGreaterThan(4);
  expect(full.areaD.every((d) => d.startsWith("M") && d.endsWith("Z"))).toBe(true);
  // Os marcadores não saem do lugar e a tabela do mapa não ganha linhas.
  expect(full.courier).toBe(plain.courier);
  expect(full.destination).toBe(plain.destination);
  expect(full.rows).toBe(plain.rows);
});
