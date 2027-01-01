// Selo "Feito com Refy" para o rodapé de quem usa o Refy. É HTML com o SVG dentro: não carrega nada
// do refy.design, não faz chamada de rede e não rastreia. As cores são atributos do próprio SVG, sem
// <style> nem id, para não colidir com o CSS do site que o recebe. O link leva à lista, no idioma do selo.
import type { Locale } from "./i18n";

export type BadgeScheme = "light" | "dark";

const text: Record<Locale, { label: string; href: string }> = {
  pt: { label: "Feito com Refy", href: "https://refy.design/feito-com-refy" },
  en: { label: "Made with Refy", href: "https://refy.design/en/built-with-refy" },
  es: { label: "Hecho con Refy", href: "https://refy.design/es/hecho-con-refy" },
};
const colors: Record<BadgeScheme, { fill: string; stroke: string; dot: string; ink: string }> = {
  light: { fill: "#ffffff", stroke: "#d4d8d7", dot: "#087f5b", ink: "#1b1e1d" },
  dark: { fill: "#161a19", stroke: "#3b4240", dot: "#63e6be", ink: "#eef1f0" },
};

export const badgeHref = (locale: Locale) => text[locale].href;
export const badgeLabel = (locale: Locale) => text[locale].label;

/** Só o desenho, para a prévia na página (sem link: o trecho copiável já leva o link). */
export function badgeSvg(locale: Locale, scheme: BadgeScheme) {
  const { label } = text[locale];
  const c = colors[scheme];
  // textLength fixa a largura do texto: com a fonte de sistema de quem cola, ele não passa da borda.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="132" height="28" viewBox="0 0 132 28" role="img" aria-label="${label}"><title>${label}</title><rect x="0.5" y="0.5" width="131" height="27" rx="6" fill="${c.fill}" stroke="${c.stroke}"/><circle cx="15" cy="14" r="5" fill="${c.dot}"/><text x="27" y="18" textLength="92" lengthAdjust="spacingAndGlyphs" font-family="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" font-size="12" font-weight="600" fill="${c.ink}">${label}</text></svg>`;
}

/** O trecho para colar no rodapé: um link com o SVG dentro; o nome acessível vem do SVG. */
export function badgeSnippet(locale: Locale, scheme: BadgeScheme) {
  return `<a href="${text[locale].href}" rel="noopener" style="display:inline-block;line-height:0">${badgeSvg(locale, scheme)}</a>`;
}
