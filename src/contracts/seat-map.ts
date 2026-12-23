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

/** A traveler who gets one seat of the map. */
export interface SeatPassenger {
  /** Unique id. Key of `assignments`. */
  id: string;
  /** Name shown in the list of travelers and read with the seat, e.g. "Ana Souza". */
  name: string;
}

/** Seat of each traveler: the traveler id points to the seat id. A traveler without a seat is left out. */
export type SeatAssignments = Record<string, string>;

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
  /** Keeps the picked seats side by side in one row, with no aisle between them. A seat away from the block starts the selection again from it, and dropping a seat in the middle keeps the longer side. Not used with `passengers`. Default false. */
  adjacent?: boolean;
  /** Turns a price into text, e.g. "$45". Default: the number in the locale format. */
  formatPrice?: (price: number) => string;
  /** Accessible name of the map. Default "Seat map". */
  label?: string;
  /** Travelers, one seat each. The map then shows who sits where, a list to switch the traveler being seated, and announces each change ("Seat 12C assigned to Ana"). The limit becomes the number of travelers: once everyone has a seat, picking another seat moves the active traveler. Without this prop the map works as before. */
  passengers?: SeatPassenger[];
  /** Seat of each traveler, in controlled state. Used with `passengers`. */
  assignments?: SeatAssignments;
  /** Seat of each traveler at first, in uncontrolled state. Used with `passengers`. */
  defaultAssignments?: SeatAssignments;
  /** Called with the seat of each traveler whenever one changes. `onChange` still gets the seat ids, in the order of the travelers. */
  onAssignmentsChange?: (assignments: SeatAssignments) => void;
  /** Id of the traveler who gets the next seat, in controlled state. Default: the first traveler without a seat. */
  activePassenger?: string;
  /** Called when the traveler being seated changes: picked in the list, or the next one after a seat is assigned. */
  onActivePassengerChange?: (id: string) => void;
}
