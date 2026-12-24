import { expect } from "@playwright/test";
import type { Locator } from "@playwright/test";

/**
 * Deixa a prévia (o iframe do bloco) inteira na tela da página de fora, de um jeito que nenhuma
 * rolagem de fora a tire de lá.
 *
 * Gaveta, modal, menu e calendário são fixos dentro do iframe, e o Playwright não rola a página de
 * fora para alcançar um elemento fixo lá dentro: quando a página de fora rolava depois de abrir (ela
 * ainda cresce enquanto o template carrega), o clique repetia "element is outside of the viewport"
 * até estourar o tempo. Rolar até a prévia não bastava (a rolagem voltava). Aqui a página volta ao
 * topo e a janela do teste cresce até o fim do iframe; a rolagem que sobra na página (menor que a
 * distância do topo ao iframe) não o tira mais da tela. A largura não muda, então o layout que o
 * teste confere continua o mesmo.
 *
 * O Tema Vidro sem GPU prendia a página por segundos quando a janela crescia (v1.20.0 e v1.22.0
 * públicas, bento-01) e o teste esperava a calma aqui. Desde o change fix-glass-resize-stall, o vidro
 * sem GPU é de CSS e não copia o DOM: a espera saiu, e uma trava nova volta a derrubar o teste.
 */
export async function showPreview(block: Locator) {
  const page = block.page();
  const iframe = block.locator("iframe");
  await iframe.waitFor();
  // Até três rodadas: a página de fora ainda pode crescer enquanto o template carrega.
  for (let round = 0; round < 3; round++) {
    const { width, height } = page.viewportSize()!;
    const bottom = await iframe.evaluate((el) => {
      scrollTo(0, 0);
      return Math.ceil(el.getBoundingClientRect().bottom);
    });
    if (bottom + 40 <= height) break;
    await page.setViewportSize({ width, height: bottom + 40 });
  }
  await expect
    .poll(async () => {
      const { width, height } = page.viewportSize()!;
      const bottom = await iframe.evaluate((el) => {
        scrollTo(0, 0);
        return Math.ceil(el.getBoundingClientRect().bottom);
      });
      if (bottom + 40 > height) await page.setViewportSize({ width, height: bottom + 40 });
      return iframe.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight;
      });
    })
    .toBe(true);
}
