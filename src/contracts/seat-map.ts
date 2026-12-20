// Contrato do SeatMap (curadoria lote 3, 20/12/2026): assentos de avião e de cinema, com
// corredores, categorias e preço. Web e Mobile implementam o mesmo contrato.

/** State of a seat that does not depend on the selection. Selected seats come from `value`. */
export type SeatStatus = "available" | "occupied" | "blocked";

/** One seat of a row. */
export interface Seat {
  /** Unique id. Returned in `onChange`. */
  id: string;
  /** Name shown and read, e.g. "12C". */
  label: string;
  /** Id of one of the `categories`. Sets the color and the price. */
  category?: string;
  /** "occupied" shows a cross and "blocked" a slash; neither can be picked. Default "available". */
  status?: SeatStatus;
  /** Price of this seat. Overrides the price of its category. */
  price?: number;
}

/** One row of seats. `null` marks an aisle. */
export interface SeatRow {
  /** Name of the row, shown at its side, e.g. "12" or "F". */
  label: string;
  /** Seats from left to right, with `null` where the aisle is. */
  seats: (Seat | null)[];
}

/** Color of a category in the map and in the legend. */
export type SeatCategoryTone = "neutral" | "primary" | "info" | "good" | "weak";

/** A kind of seat, such as standard, extra legroom or emergency exit. */
export interface SeatCategory {
  /** Id used by `Seat.category`. */
  id: string;
  /** Name shown in the legend and read with each seat, e.g. "Comfort". */
  label: string;
  /** Price of every seat of this category, unless the seat has its own. */
  price?: number;
  /** Color of the seats and of the legend. Default "neutral". */
  tone?: SeatCategoryTone;
}

/** Plane shows the nose at the top and window seats; cinema shows the screen at the top. */
export type SeatMapVariant = "plane" | "cinema";

/** Props for the SeatMap component. */
export interface SeatMapCoreProps {
  /** Rows from the front to the back. */
  rows: SeatRow[];
  /** Kinds of seat, shown in the legend with their price. */
  categories?: SeatCategory[];
  /** "plane" or "cinema". Default "plane". */
  variant?: SeatMapVariant;
  /** Ids of the selected seats, in controlled state. */
  value?: string[];
  /** Ids selected at first, in uncontrolled state. */
  defaultValue?: string[];
  /** Called with the ids of the selected seats whenever one is picked or dropped. */
  onChange?: (value: string[]) => void;
  /** Most seats that can be picked. With 1, picking another seat swaps them. Default: no limit. */
  max?: number;
  /** Turns a price into text, e.g. "$45". Default: the number in the locale format. */
  formatPrice?: (price: number) => string;
  /** Accessible name of the map. Default "Seat map". */
  label?: string;
}
