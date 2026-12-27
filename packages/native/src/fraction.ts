/**
 * Parte da tela: fração de 0 a 1 (`0.5`) ou porcentagem em texto (`"50%"`), presa entre 0 e 1.
 * Uma conta só para a altura do Drawer com `detents` e para larguras relativas à tela, como a do
 * painel lateral: quem precisar de porcentagem lê daqui, sem refazer a conversão.
 */
export type ScreenFraction = number | `${number}%`;

export function toFraction(value: ScreenFraction): number {
  const n = typeof value === "number" ? value : Number.parseFloat(value) / 100;
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), 1) : 0;
}

/** A parte `value` de `total` (em pt), arredondada. */
export function ofScreen(value: ScreenFraction, total: number): number {
  return Math.round(total * toFraction(value));
}
