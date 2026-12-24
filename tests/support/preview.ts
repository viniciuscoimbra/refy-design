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
 * A janela cresce antes da espera, e o teste aguarda a página parar de travar. No
 * Tema Vidro, a parte da prévia que entra na tela ganha o vidro desenhado na hora (cópia do DOM num
 * canvas). No runner do GitHub, sem GPU, esse desenho prende a página por segundos (medido: 2,3 s
 * fora e 2,6 s dentro do iframe, com a CPU 6 vezes mais lenta). Quando o crescimento ficava dentro
 * da espera, uma só leitura gastava os 5 s dela e o teste caía sem ter visto nada errado (v1.20.0 e
 * v1.22.0 públicas, bento-01).
 *
 * Esta espera cobre a trava do Vidro, que é um bug da biblioteca, não do teste: o conserto é o
 * change fix-glass-resize-stall do OpenSpec (sem cópia durante o redimensionamento, vidro simples
 * sem GPU). Quando ele entrar, a espera de calma sai daqui, para o teste voltar a pegar a trava.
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
    // Espera 1 s seguido de quadros sem trava (nenhum intervalo acima de 100 ms). O vidro tira as
    // cópias uma depois da outra, a partir de 120 ms depois do crescimento: dois quadros não
    // bastavam (numa de quatro medições a trava veio depois deles), e com 1 s de calma nenhuma veio
    // depois em seis. Teto de 15 s: se os quadros nunca acalmarem, a espera abaixo decide.
    await iframe.evaluate(
      () =>
        new Promise<void>((done) => {
          const start = performance.now();
          let last = start;
          let calm = 0;
          const tick = (now: number) => {
            const gap = now - last;
            last = now;
            calm = gap > 100 ? 0 : calm + gap;
            if (calm >= 1000 || now - start > 15000) done();
            else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );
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
