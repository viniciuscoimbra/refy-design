import type { Page } from "@playwright/test";

/**
 * Espera o que ainda muda o tamanho das coisas depois que o texto aparece: a fonte do tema e as
 * fotos. Use antes de medir largura, altura ou posição que o teste vai comparar com outra medida.
 * Sob a carga da suíte no Linux, a fonte do tema chegava entre duas medidas e a caixa crescia sem
 * o produto ter mudado nada (Countdown no Linux 2× da 1.23.0: 63,7 px antes, 67 px depois).
 * Foto com loading="lazy" fora da tela não carrega e fica de fora.
 */
export async function settled(page: Page) {
  await page.evaluate(() =>
    Promise.all([
      document.fonts.ready,
      ...[...document.images]
        .filter((img) => img.loading !== "lazy" && !img.complete)
        .map((img) => img.decode().catch(() => undefined)),
    ]),
  );
}
