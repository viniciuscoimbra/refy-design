// Contrato do GuestPicker (curadoria lote 6, 20/12/2026): quantos hóspedes, num botão de resumo que
// abre um painel com uma linha por categoria (adultos, crianças, bebês, pets), como nos sites de
// aluguel por temporada. Web e Mobile implementam o mesmo contrato.

/** Kind of guest a GuestPicker counts. Each one gets a translated name, description and plural. */
export type GuestCategoryId = "adults" | "children" | "infants" | "pets";

/** How many guests of each kind. A missing kind counts as 0 (or as its `min`). */
export type GuestCounts = Partial<Record<GuestCategoryId, number>>;

/** One row of the GuestPicker panel. */
export interface GuestCategory {
  /** Which kind of guest the row counts. */
  id: GuestCategoryId;
  /** Name of the row. Default from the locale messages ("Adults", "Children", "Infants", "Pets"). */
  label?: string;
  /** Short text under the name, e.g. "Ages 13 or above". Default from the locale messages. */
  description?: string;
  /** Fewest allowed. Default 1 for adults, 0 for the others. */
  min?: number;
  /** Most allowed for this row. Default 16 for adults, 15 for children, 5 for infants and pets. */
  max?: number;
  /** Whether the row counts toward `maxTotal`. Default `true` for adults and children, `false` for infants and pets. */
  countsTowardTotal?: boolean;
}

/** Props for the GuestPicker component. */
export interface GuestPickerCoreProps {
  /** Name shown above the button and read with the summary. Default from the locale messages ("Guests"). */
  label?: string;
  /** Counts of each kind. Use with `onChange`. */
  value?: GuestCounts;
  /** Starting counts when `value` is not controlled. Default: the `min` of each row. */
  defaultValue?: GuestCounts;
  /** Called with every count after each change. */
  onChange?: (value: GuestCounts) => void;
  /** Rows to show, in order, with their limits. Pass ids ("adults") or objects. Default adults, children, infants and pets. */
  categories?: Array<GuestCategoryId | GuestCategory>;
  /** Largest sum of the rows that count toward the total (adults and children by default). The + buttons turn off there. */
  maxTotal?: number;
  /** Children, infants and pets need at least one adult: adding one when there are no adults adds an adult too. Default `true`. */
  requireAdult?: boolean;
  /** Turns off the button. */
  disabled?: boolean;
}
