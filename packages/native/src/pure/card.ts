// Pure card helpers for PaymentCardInput: brand by prefix, Luhn, grouping and expiry checks.
// Local only: nothing here stores, sends or looks up a card. Self-contained (no imports, erasable
// TypeScript) so `node --test` loads it directly and packages/native keeps an identical copy.

export type CardBrand = "visa" | "mastercard" | "amex" | "elo" | "hipercard" | "discover" | "diners" | "unknown";

export interface CardBrandSpec {
  /** Display name, e.g. "Mastercard". */
  name: string;
  /** Short text on the neutral badge, e.g. "MC". */
  short: string;
  /** Accepted lengths, in digits. */
  lengths: number[];
  /** Positions where a space goes, e.g. [4, 10] for Amex (4-6-5). */
  gaps: number[];
  /** Digits of the security code. */
  cvcLength: number;
}

export const cardBrands: Record<CardBrand, CardBrandSpec> = {
  visa: { name: "Visa", short: "VISA", lengths: [13, 16, 19], gaps: [4, 8, 12], cvcLength: 3 },
  mastercard: { name: "Mastercard", short: "MC", lengths: [16], gaps: [4, 8, 12], cvcLength: 3 },
  amex: { name: "American Express", short: "AMEX", lengths: [15], gaps: [4, 10], cvcLength: 4 },
  elo: { name: "Elo", short: "ELO", lengths: [16], gaps: [4, 8, 12], cvcLength: 3 },
  hipercard: { name: "Hipercard", short: "HIPER", lengths: [16, 19], gaps: [4, 8, 12], cvcLength: 3 },
  discover: { name: "Discover", short: "DISC", lengths: [16, 19], gaps: [4, 8, 12], cvcLength: 3 },
  diners: { name: "Diners Club", short: "DC", lengths: [14, 16], gaps: [4, 10], cvcLength: 3 },
  unknown: { name: "", short: "", lengths: [16, 17, 18, 19], gaps: [4, 8, 12], cvcLength: 3 },
};

// Elo shares ranges with Visa and Discover, so its 6-digit BINs are checked first.
const ELO: Array<[number, number]> = [
  [401178, 401179], [431274, 431274], [438935, 438935], [451416, 451416], [457393, 457393], [457631, 457632],
  [504175, 504175], [506699, 506778], [509000, 509999], [627780, 627780], [636297, 636297], [636368, 636368],
  [650031, 650033], [650035, 650051], [650405, 650439], [650485, 650538], [650541, 650598], [650700, 650718],
  [650720, 650727], [650901, 650978], [651652, 651679], [655000, 655019], [655021, 655058],
];
const HIPERCARD: Array<[number, number]> = [[606282, 606282], [384100, 384100], [384140, 384140], [384160, 384160]];

const inRanges = (bin: number, ranges: Array<[number, number]>) => ranges.some(([a, b]) => bin >= a && bin <= b);
const prefixBetween = (digits: string, len: number, a: number, b: number) =>
  digits.length >= len && Number(digits.slice(0, len)) >= a && Number(digits.slice(0, len)) <= b;

/** Keeps only the digits of what was typed or pasted. */
export const onlyDigits = (text: string): string => text.replace(/\D/g, "");

/** Brand from the first digits. Returns "unknown" until a prefix matches. */
export function detectBrand(input: string): CardBrand {
  const d = onlyDigits(input);
  if (d.length >= 6) {
    const bin = Number(d.slice(0, 6));
    if (inRanges(bin, ELO)) return "elo";
    if (inRanges(bin, HIPERCARD)) return "hipercard";
  }
  if (/^3[47]/.test(d)) return "amex";
  if (/^3(0[0-5]|[689])/.test(d) && !/^3841[046]0/.test(d)) return "diners";
  if (/^(6011|64[4-9]|65)/.test(d) || prefixBetween(d, 6, 622126, 622925)) return "discover";
  if (/^5[1-5]/.test(d) || prefixBetween(d, 4, 2221, 2720)) return "mastercard";
  if (/^4/.test(d)) return "visa";
  return "unknown";
}

/** Luhn (mod 10) check of a card number. */
export function luhn(input: string): boolean {
  const d = onlyDigits(input);
  if (d.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = d.charCodeAt(d.length - 1 - i) - 48;
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** Longest number the brand accepts. */
export const maxCardLength = (brand: CardBrand): number => Math.max(...cardBrands[brand].lengths);

/** Groups the digits as the brand prints them: "4242 4242 4242 4242", Amex "3782 822463 10005". */
export function formatCardNumber(input: string, brand: CardBrand = detectBrand(input)): string {
  const d = onlyDigits(input).slice(0, maxCardLength(brand));
  let out = "";
  for (let i = 0; i < d.length; i++) {
    if (i > 0 && cardBrands[brand].gaps.includes(i)) out += " ";
    out += d[i];
  }
  return out;
}

export type CardNumberError = "incomplete" | "invalid";

/** Error of a card number, or null when it is complete and passes Luhn. */
export function cardNumberError(input: string): CardNumberError | null {
  const d = onlyDigits(input);
  const brand = detectBrand(d);
  const lengths = cardBrands[brand].lengths;
  if (!lengths.includes(d.length)) return "incomplete";
  return luhn(d) ? null : "invalid";
}

/** Formats expiry typing as "MM/YY". A first digit above 1 becomes "0X" (4 → 04). */
export function formatExpiry(input: string): string {
  // Autofill may bring "12/2030" or "12 / 30": keep the month and the last two digits of the year.
  const full = /^\s*(\d{1,2})\s*\/\s*(\d{4})\s*$/.exec(input);
  if (full) return `${full[1].padStart(2, "0")}/${full[2].slice(2)}`;
  let d = onlyDigits(input).slice(0, 4);
  if (d.length === 1 && d > "1") d = `0${d}`;
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export type ExpiryError = "incomplete" | "invalid" | "expired";

/** Error of an "MM/YY" expiry, or null. The card is valid through the last day of its month. */
export function expiryError(input: string, now: Date = new Date()): ExpiryError | null {
  const d = onlyDigits(input);
  if (d.length < 4) return "incomplete";
  const month = Number(d.slice(0, 2));
  if (month < 1 || month > 12) return "invalid";
  const year = 2000 + Number(d.slice(2, 4));
  const current = now.getFullYear() * 12 + now.getMonth();
  const card = year * 12 + (month - 1);
  if (card < current) return "expired";
  if (card > current + 12 * 20) return "invalid";
  return null;
}

/** Error of a security code for the brand, or null. */
export function cvcError(input: string, brand: CardBrand): "incomplete" | null {
  return onlyDigits(input).length < cardBrands[brand].cvcLength ? "incomplete" : null;
}
