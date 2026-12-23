/**
 * Tokens de tamanho de texto que o AccessibilityPanel multiplica. tokens.css e o ThemeProvider
 * escrevem uma cópia de cada um em --refy-raw-*, e o comfort.css troca o token por
 * calc(cópia * --refy-text-scale) só quando o <html> tem data-refy-text-scale.
 */
export const COMFORT_SIZES = [
  "--text-display",
  "--text-h1",
  "--text-h2",
  "--text-h3",
  "--text-h4",
  "--text-h5",
  "--text-base",
  "--text-sm",
  "--text-xs",
  "--text-2xs",
  "--text-eyebrow",
  "--prose-size",
] as const;
