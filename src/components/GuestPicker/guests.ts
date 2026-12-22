// Regras do GuestPicker, sem React: limites de cada linha, máximo total e "criança, bebê e pet vão com
// um adulto". O nativo usa uma cópia idêntica (packages/native/src/pure/guests.ts).
// Tipos repetidos do contrato (src/contracts/guest-picker.ts), sem import: o arquivo é copiado igual para o nativo.
type GuestCategoryId = "adults" | "children" | "infants" | "pets";
type GuestCounts = Partial<Record<GuestCategoryId, number>>;
interface GuestCategory {
  id: GuestCategoryId;
  label?: string;
  description?: string;
  min?: number;
  max?: number;
  countsTowardTotal?: boolean;
}

export type ResolvedGuestCategory = Required<Omit<GuestCategory, "label" | "description">> & Pick<GuestCategory, "label" | "description">;

const DEFAULTS: Record<GuestCategoryId, { min: number; max: number; countsTowardTotal: boolean }> = {
  adults: { min: 1, max: 16, countsTowardTotal: true },
  children: { min: 0, max: 15, countsTowardTotal: true },
  infants: { min: 0, max: 5, countsTowardTotal: false },
  pets: { min: 0, max: 5, countsTowardTotal: false },
};

export const DEFAULT_GUEST_CATEGORIES: GuestCategoryId[] = ["adults", "children", "infants", "pets"];

/** Completa cada linha com os limites padrão da categoria. */
export function resolveGuestCategories(categories: Array<GuestCategoryId | GuestCategory> = DEFAULT_GUEST_CATEGORIES): ResolvedGuestCategory[] {
  return categories.map((entry) => {
    const category = typeof entry === "string" ? { id: entry } : entry;
    const base = DEFAULTS[category.id];
    const min = Math.max(0, category.min ?? base.min);
    return {
      id: category.id,
      label: category.label,
      description: category.description,
      min,
      max: Math.max(min, category.max ?? base.max),
      countsTowardTotal: category.countsTowardTotal ?? base.countsTowardTotal,
    };
  });
}

/** Contagem de cada linha visível: a pedida, ou o mínimo dela. */
export function fillGuestCounts(categories: ResolvedGuestCategory[], counts: GuestCounts | undefined): Record<GuestCategoryId, number> {
  const out = { adults: 0, children: 0, infants: 0, pets: 0 } as Record<GuestCategoryId, number>;
  for (const c of categories) out[c.id] = Math.min(c.max, Math.max(c.min, Math.round(counts?.[c.id] ?? c.min)));
  return out;
}

/** Soma das linhas que contam para `maxTotal`. */
export function countedGuests(categories: ResolvedGuestCategory[], counts: Record<GuestCategoryId, number>) {
  return categories.reduce((sum, c) => sum + (c.countsTowardTotal ? counts[c.id] : 0), 0);
}

export interface GuestRules {
  requireAdult: boolean;
  maxTotal?: number;
}

/** Menor e maior valor que uma linha aceita agora, dados os outros números. */
export function guestBounds(category: ResolvedGuestCategory, categories: ResolvedGuestCategory[], counts: Record<GuestCategoryId, number>, rules: GuestRules) {
  const hasAdults = categories.some((c) => c.id === "adults");
  let min = category.min;
  if (category.id === "adults" && rules.requireAdult && categories.some((c) => c.id !== "adults" && counts[c.id] > 0)) min = Math.max(1, min);
  let max = category.max;
  if (rules.maxTotal != null && category.countsTowardTotal) {
    let room = rules.maxTotal - countedGuests(categories, counts);
    // Sem adulto, a primeira criança traz um adulto junto: precisa de duas vagas.
    const adults = categories.find((c) => c.id === "adults");
    if (rules.requireAdult && hasAdults && category.id !== "adults" && counts.adults < 1 && adults?.countsTowardTotal) room -= 1;
    max = Math.min(max, counts[category.id] + Math.max(0, room));
  }
  if (rules.requireAdult && hasAdults && category.id !== "adults" && counts.adults < 1) {
    const adults = categories.find((c) => c.id === "adults")!;
    if (adults.max < 1) max = counts[category.id];
  }
  return { min, max: Math.max(min, max) };
}

/** Aplica um novo número a uma linha. `adultAdded` diz se um adulto entrou junto. */
export function setGuestCount(id: GuestCategoryId, next: number, categories: ResolvedGuestCategory[], counts: Record<GuestCategoryId, number>, rules: GuestRules) {
  const category = categories.find((c) => c.id === id);
  if (!category) return { counts, adultAdded: false };
  const { min, max } = guestBounds(category, categories, counts, rules);
  const out = { ...counts, [id]: Math.min(max, Math.max(min, Math.round(next))) };
  let adultAdded = false;
  if (rules.requireAdult && id !== "adults" && out[id] > counts[id] && out.adults < 1 && categories.some((c) => c.id === "adults")) {
    out.adults = 1;
    adultAdded = true;
  }
  return { counts: out, adultAdded };
}

/** Só as linhas visíveis, para o `onChange`. */
export function visibleGuestCounts(categories: ResolvedGuestCategory[], counts: Record<GuestCategoryId, number>): GuestCounts {
  const out: GuestCounts = {};
  for (const c of categories) out[c.id] = counts[c.id];
  return out;
}
