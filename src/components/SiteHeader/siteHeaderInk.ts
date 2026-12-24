// Lógica pura do SiteHeader: diz se uma cor de fundo é escura. Aceita #rgb, #rrggbb e rgb()/rgba();
// o componente converte antes as outras notações (oklch, color()) pelo próprio navegador.

function channels(color: string): [number, number, number] | null {
  const value = color.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(value);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split("").map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
  }
  const rgb = /^rgba?\(([^)]+)\)$/.exec(value);
  if (!rgb) return null;
  const parts = rgb[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  if (parts.length < 3 || parts.slice(0, 3).some((n) => Number.isNaN(n))) return null;
  if (parts.length > 3 && parts[3] === 0) return null;
  return [parts[0], parts[1], parts[2]];
}

/** Luminância relativa (WCAG) de canais 0–255, de 0 a 1. */
function channelLuminance(c: [number, number, number]): number {
  const [r, g, b] = c.map((n) => {
    const s = n / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Luminância relativa (WCAG) da cor, de 0 a 1; null quando não dá para ler. */
export function luminance(color: string): number | null {
  const c = channels(color);
  return c ? channelLuminance(c) : null;
}

/** Escura quando o texto branco tem mais contraste sobre ela que o preto. */
export function isDarkChannels(r: number, g: number, b: number): boolean {
  return channelLuminance([r, g, b]) < 0.179;
}

/** Escura quando o texto branco tem mais contraste sobre ela que o preto. */
export function isDarkColor(color: string): boolean | null {
  const l = luminance(color);
  return l === null ? null : l < 0.179;
}
