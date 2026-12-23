// Regras do GuestPicker, sem React: limites de cada linha, máximo total e "criança, bebê e pet vão com
// um adulto". O nativo usa uma cópia idêntica (packages/native/src/pure/guests.ts).
// Tipos repetidos do contrato (src/contracts/guest-picker.ts), sem import: o arquivo é copiado igual para o nativo.
type GuestCategoryId = "adults" | "children" | "infants" | "pets";
// Linha própria do app (quartos, camas): qualquer outro id.
type GuestRowId = string;
type GuestCounts = Partial<Record<string, number>>;
interface GuestCategory {
  id: GuestRowId;
  label?: string;
  description?: string;
  unit?: { one: string; other: string };
  min?: number;
  max?: number;
  countsTowardTotal?: boolean;
  needsAdult?: boolean;
}

export type ResolvedGuestCategory = Required<Omit<GuestCategory, "label" | "description" | "unit">> & Pick<GuestCategory, "label" | "description" | "unit">;

type Defaults = { min: number; max: number; countsTowardTotal: boolean; needsAdult: boolean };
const DEFAULTS: Record<GuestCategoryId, Defaults> = {
  adults: { min: 1, max: 16, countsTowardTotal: true, needsAdult: false },
  children: { min: 0, max: 15, countsTowardTotal: true, needsAdult: true },
  infants: { min: 0, max: 5, countsTowardTotal: false, needsAdult: true },
  pets: { min: 0, max: 5, countsTowardTotal: false, needsAdult: true },
};
// Linha própria do app: não é hóspede, não conta no total e não pede adulto.
const CUSTOM: Defaults = { min: 0, max: 15, countsTowardTotal: false, needsAdult: false };

export const DEFAULT_GUEST_CATEGORIES: GuestCategoryId[] = ["adults", "children", "infants", "pets"];

/** Completa cada linha com os limites padrão da categoria. */
export function resolveGuestCategories(categories: Array<GuestCategoryId | GuestCategory> = DEFAULT_GUEST_CATEGORIES): ResolvedGuestCategory[] {
  return categories.map((entry) => {
    const category = typeof entry === "string" ? { id: entry } : entry;
    const base = (DEFAULTS as Record<string, Defaults>)[category.id] ?? CUSTOM;
    const min = Math.max(0, category.min ?? base.min);
    return {
      id: category.id,
      label: category.label,
      description: category.description,
      unit: category.unit,
      min,
      max: Math.max(min, category.max ?? base.max),
      countsTowardTotal: category.countsTowardTotal ?? base.countsTowardTotal,
      needsAdult: category.needsAdult ?? base.needsAdult,
    };
  });
}

/** Contagem de cada linha visível: a pedida, ou o mínimo dela. */
export function fillGuestCounts(categories: ResolvedGuestCategory[], counts: GuestCounts | undefined): Record<GuestRowId, number> {
  const out: Record<GuestRowId, number> = { adults: 0, children: 0, infants: 0, pets: 0 };
  for (const c of categories) out[c.id] = Math.min(c.max, Math.max(c.min, Math.round(counts?.[c.id] ?? c.min)));
  return out;
}

/** Soma das linhas que contam para `maxTotal`. */
export function countedGuests(categories: ResolvedGuestCategory[], counts: Record<GuestRowId, number>) {
  return categories.reduce((sum, c) => sum + (c.countsTowardTotal ? counts[c.id] : 0), 0);
}

export interface GuestRules {
  requireAdult: boolean;
  maxTotal?: number;
}

/** Menor e maior valor que uma linha aceita agora, dados os outros números. */
export function guestBounds(category: ResolvedGuestCategory, categories: ResolvedGuestCategory[], counts: Record<GuestRowId, number>, rules: GuestRules) {
  const hasAdults = categories.some((c) => c.id === "adults");
  let min = category.min;
  if (category.id === "adults" && rules.requireAdult && categories.some((c) => c.needsAdult && counts[c.id] > 0)) min = Math.max(1, min);
  let max = category.max;
  if (rules.maxTotal != null && category.countsTowardTotal) {
    let room = rules.maxTotal - countedGuests(categories, counts);
    // Sem adulto, a primeira criança traz um adulto junto: precisa de duas vagas.
    const adults = categories.find((c) => c.id === "adults");
    if (rules.requireAdult && hasAdults && category.needsAdult && counts.adults < 1 && adults?.countsTowardTotal) room -= 1;
    max = Math.min(max, counts[category.id] + Math.max(0, room));
  }
  if (rules.requireAdult && hasAdults && category.needsAdult && counts.adults < 1) {
    const adults = categories.find((c) => c.id === "adults")!;
    if (adults.max < 1) max = counts[category.id];
  }
  return { min, max: Math.max(min, max) };
}

/** Aplica um novo número a uma linha. `adultAdded` diz se um adulto entrou junto. */
export function setGuestCount(id: GuestRowId, next: number, categories: ResolvedGuestCategory[], counts: Record<GuestRowId, number>, rules: GuestRules) {
  const category = categories.find((c) => c.id === id);
  if (!category) return { counts, adultAdded: false };
  const { min, max } = guestBounds(category, categories, counts, rules);
  const out = { ...counts, [id]: Math.min(max, Math.max(min, Math.round(next))) };
  let adultAdded = false;
  if (rules.requireAdult && category.needsAdult && out[id] > counts[id] && out.adults < 1 && categories.some((c) => c.id === "adults")) {
    out.adults = 1;
    adultAdded = true;
  }
  return { counts: out, adultAdded };
}

/** Só as linhas visíveis, para o `onChange`. */
export function visibleGuestCounts(categories: ResolvedGuestCategory[], counts: Record<GuestRowId, number>): GuestCounts {
  const out: GuestCounts = {};
  for (const c of categories) out[c.id] = counts[c.id];
  return out;
}
