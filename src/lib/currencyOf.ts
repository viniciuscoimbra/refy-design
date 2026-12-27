// Moeda da região do idioma: "en" vira en-US (USD), "es" vira es-ES (EUR), "pt" vira pt-BR (BRL).
// Região fora da tabela cai em USD; passe a moeda à mão quando o produto vende numa moeda só.
const EURO = ["AT", "BE", "BG", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK"];
const BY_REGION: Record<string, string> = {
  ...Object.fromEntries(EURO.map((region) => [region, "EUR"])),
  BR: "BRL", US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", IN: "INR", JP: "JPY", CN: "CNY", KR: "KRW",
  MX: "MXN", AR: "ARS", CL: "CLP", CO: "COP", PE: "PEN", UY: "UYU", PY: "PYG", BO: "BOB", AO: "AOA", MZ: "MZN",
  CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", CZ: "CZK", ZA: "ZAR",
};

/** Código ISO 4217 da moeda da região do idioma (`"pt-BR"` → `"BRL"`, `"en"` → `"USD"`, `"es"` → `"EUR"`). */
export function currencyOf(locale: string): string {
  try {
    const region = new Intl.Locale(locale).maximize().region;
    return (region && BY_REGION[region]) || "USD";
  } catch {
    return "USD";
  }
}
