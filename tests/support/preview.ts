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
 */
export async function showPreview(block: Locator) {
  const page = block.page();
  const iframe = block.locator("iframe");
  await iframe.waitFor();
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
