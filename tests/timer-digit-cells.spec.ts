import { test, expect } from "@playwright/test";

// O cronômetro grande põe cada algarismo numa célula própria. A célula media 0,55em, e em quase toda
// fonte de tema o "0" e o "8" passavam dela e encostavam no vizinho (28/12, treino do Fitness com os
// temas de segmento). Aqui cada fonte que um tema pode escolher passa pelos dez algarismos, e nenhum
// pode sair da célula nem da linha de base.
const FONTS = [
  "Manrope", "Inter", "DM Sans", "Space Grotesk", "Source Sans 3", "IBM Plex Sans", "IBM Plex Serif",
  "IBM Plex Mono", "JetBrains Mono", "Geist Mono", "Source Code Pro", "serif", "monospace",
];

test.use({ screenshot: "off", trace: "off" });

test("Timer grande: nenhum algarismo sai da célula nem da linha, em toda fonte de tema", async ({ page }) => {
  await page.goto("/iframe.html?id=components-molecules-timer--tamanhos&viewMode=story&globals=theme:refy;mode:light");
  const large = page.getByRole("timer").last();
  await expect(large).toBeVisible();
  const overflow: Record<string, number> = {};
  for (const font of FONTS) {
    overflow[font] = await large.evaluate(async (timer, family) => {
      (timer as HTMLElement).style.fontFamily = family.includes(" ") ? `"${family}"` : family;
      await document.fonts.load(`700 64px "${family}"`).catch(() => undefined);
      await document.fonts.ready;
      const cells = [...timer.querySelectorAll("span span")].filter((cell) => /\d/.test(cell.textContent ?? ""));
      // O separador marca a linha de base: um algarismo fora dela também conta como defeito.
      const colon = [...timer.querySelectorAll("span span")].find((cell) => !/\d/.test(cell.textContent ?? ""))!;
      const line = document.createRange();
      line.selectNodeContents(colon.firstChild!);
      const base = line.getBoundingClientRect().bottom;
      let worst = 0;
      for (const digit of "0123456789") {
        for (const cell of cells) {
          cell.firstChild!.textContent = digit;
          const range = document.createRange();
          range.selectNodeContents(cell.firstChild!);
          const glyph = range.getBoundingClientRect();
          const box = cell.getBoundingClientRect();
          worst = Math.max(worst, box.left - glyph.left, glyph.right - box.right, Math.abs(glyph.bottom - base));
        }
      }
      return Math.round(worst * 10) / 10;
    }, font);
  }
  expect(Object.entries(overflow).filter(([, px]) => px > 0.5)).toEqual([]);
});
