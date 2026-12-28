import { test, expect } from "@playwright/test";
test.use({ screenshot: "off", trace: "off", locale: "en-US" });
const story = (id: string) => `/iframe.html?id=components-atoms-radiogroup--${id}&viewMode=story&globals=theme:refy;mode:light`;

// O teste de interação do RadioGroup vivia no quiz-01, que passou a usar ChoiceCard.
// interação: RadioGroup
test("RadioGroup: clique e setas trocam a escolha dentro do grupo e a opção desabilitada fica de fora", async ({ page }) => {
  await page.goto(story("ciclo-de-cobranca"));
  const group = page.getByRole("radiogroup", { name: "Billing cycle" });
  const monthly = group.getByRole("radio", { name: /Monthly/ });
  const yearly = group.getByRole("radio", { name: /Yearly/ });
  await expect(yearly).toBeChecked();
  // O círculo nativo fica escondido; o clique vai no rótulo, como a pessoa faz.
  await group.getByText("Monthly", { exact: true }).click();
  await expect(monthly).toBeChecked();
  await expect(yearly).not.toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(yearly).toBeChecked();
  await expect(yearly).toBeFocused();
  await page.goto(story("com-opcao-desabilitada"));
  const editing = page.getByRole("radio", { name: /Editing unavailable/ });
  await expect(editing).toBeDisabled();
  await page.getByText("Editing unavailable", { exact: true }).click({ force: true });
  await expect(page.getByRole("radio", { name: "Reading" })).toBeChecked();
});
