import { test, expect } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Padrões > Formulários: o exemplo vivo faz o que a página ensina. Erro só ao sair do campo,
// some enquanto a pessoa corrige, e ao enviar com erro o resumo recebe o foco e leva a cada campo.
let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

test("formulário: erro ao sair do campo, resumo com foco ao enviar, link leva ao campo", async ({ page }) => {
  await page.goto(new URL("/docs/formularios", site.url).href, { waitUntil: "networkidle" });
  const form = page.locator("#exemplo form");
  const email = form.getByRole("textbox", { name: "E-mail" });
  await email.fill("ana");
  await expect(form.getByText("Digite um e-mail com @")).toHaveCount(0);
  await email.blur();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(/Digite um e-mail com @/);
  await email.fill("ana@exemplo.com");
  await expect(email).not.toHaveAttribute("aria-invalid", "true");

  await form.getByRole("button", { name: "Criar conta" }).click();
  const summary = form.getByRole("alert");
  await expect(summary).toBeFocused();
  await expect(summary).toContainText("Corrija 1 campo para criar a conta");
  await summary.getByRole("link", { name: "Digite o seu nome." }).click();
  await expect(form.getByRole("textbox", { name: "Nome" })).toBeFocused();

  await form.getByRole("textbox", { name: "Nome" }).fill("Ana");
  await form.getByRole("button", { name: "Criar conta" }).click();
  await expect(form.getByRole("alert")).toHaveCount(0);
  await expect(form.getByRole("status")).toContainText("Conta criada");
});
