// Contrato do GuestPicker (curadoria lote 6, 20/12/2026): quantos hóspedes, num botão de resumo que
// abre um painel com uma linha por categoria (adultos, crianças, bebês, pets), como nos sites de
// aluguel por temporada. Web e Mobile implementam o mesmo contrato.

/** Kind of guest a GuestPicker counts. Each one gets a translated name, description and plural. */
export type GuestCategoryId = "adults" | "children" | "infants" | "pets";

/** How many of each row. A missing row counts as 0 (or as its `min`). Rows of the app, such as `rooms`, use their own id. */
export type GuestCounts = Partial<Record<GuestCategoryId | (string & {}), number>>;

/** One row of the GuestPicker panel. */
export interface GuestCategory {
  /** Which kind of guest the row counts. Another id (`"rooms"`, `"beds"`) makes a row of the app: give it `label` and `unit`. */
  id: GuestCategoryId | (string & {});
  /** Name of the row. Default from the locale messages ("Adults", "Children", "Infants", "Pets"). */
  label?: string;
  /** Short text under the name, e.g. "Ages 13 or above". Default from the locale messages. */
  description?: string;
  /** Word for the summary of a row of the app, singular and plural: `{ one: "room", other: "rooms" }`. The four guest kinds take it from the locale messages. */
  unit?: { one: string; other: string };
  /** Fewest allowed. Default 1 for adults, 0 for the others. */
  min?: number;
  /** Most allowed for this row. Default 16 for adults, 15 for children, 5 for infants and pets. */
  max?: number;
  /** Whether the row counts toward `maxTotal`. Default `true` for adults and children, `false` for infants and pets. */
  countsTowardTotal?: boolean;
  /** Whether adding one brings an adult along (with `requireAdult`). Default `true` for children, infants and pets, `false` for adults and rows of the app. */
  needsAdult?: boolean;
}

/** Props for the GuestPicker component. */
export interface GuestPickerCoreProps {
  /** Language and region the component formats dates and amounts with, such as "en-US", also in what it opens inside. On the web the default is the `LocaleProvider` locale and the texts keep coming from its messages; on mobile the default is "pt-BR", the texts are in Portuguese and the number counters keep their own format. */
  locale?: string;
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
