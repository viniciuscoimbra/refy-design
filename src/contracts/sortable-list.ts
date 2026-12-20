// Contrato do SortableList (curadoria lote 4, 20/12/2026): reordenar arrastando, com teclado, como
// num quadro de tarefas ou numa playlist. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

/** One item in a SortableList. */
export interface SortableItem {
  /** Stable id. The new order comes back as items in `onReorder`. */
  id: string;
  /** Name shown and read aloud: "Reorder Write the brief", "moved to position 3 of 8". */
  label: string;
  /** Second line under the label. */
  description?: string;
  /** The item cannot be picked up. Other items can still move past it. */
  disabled?: boolean;
}

/** Where an item went: indexes from 0, in the order before the move. */
export interface SortableMove {
  /** Index the item left. */
  from: number;
  /** Index the item now has. */
  to: number;
}

export type SortableListOrientation = "vertical" | "horizontal";

/** Props for the SortableList component. */
export interface SortableListCoreProps {
  /** Accessible name of the list, e.g. "Tasks". */
  label: string;
  /** Items in their current order. When this changes, the list follows it. */
  items: SortableItem[];
  /** Called once per finished move with every item in the new order and the indexes of the move. */
  onReorder?: (items: SortableItem[], move: SortableMove) => void;
  /** Draws each item next to its handle. Default: the label and the description. */
  renderItem?: (item: SortableItem, index: number) => ReactNode;
  /** "horizontal" lays the items in a row and moves them with ← →. Default "vertical". */
  orientation?: SortableListOrientation;
  /** Turns off reordering for the whole list. */
  disabled?: boolean;
}
