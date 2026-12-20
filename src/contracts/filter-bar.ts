// Contrato da FilterBar (curadoria lote 2, 20/12/2026): pílulas de filtro com "Mais filtros" em
// gaveta, como em Airbnb, Amazon e Booking. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

/** One pill of the FilterBar: a toggle, or a pill that opens `content` in a popover. */
export interface FilterBarItem {
  /** Id returned by `onToggle`. */
  id: string;
  /** Visible name. E.g. "Price". */
  label: string;
  /** The filter is on. A toggle pill reports it with `aria-pressed`. */
  active?: boolean;
  /** Chosen value, shown after the name: "Price: up to $500". Marks the pill as active. */
  value?: string;
  /** Content of the popover the pill opens, e.g. a price range. Without it, the pill is a toggle. */
  content?: ReactNode;
  /** Icon before the name. */
  icon?: ReactNode;
  /** Turns off this pill. */
  disabled?: boolean;
}

/** Props for the FilterBar component. */
export interface FilterBarCoreProps {
  /** Accessible name of the group of filters. E.g. "Filter stays". */
  label: string;
  /** Pills in order. The row scrolls sideways when they do not fit. */
  filters: FilterBarItem[];
  /** Called with the id of a toggle pill when it is pressed. */
  onToggle?: (id: string) => void;
  /** Full set of filters for the drawer. Without it, there is no "More filters" button. */
  moreFilters?: ReactNode;
  /** How many filters are on, shown on "More filters". Default: the pills with `active` or `value`. */
  activeCount?: number;
  /** Results with the current filters, for "Show N results" at the bottom of the drawer. */
  resultCount?: number;
  /** Turns every filter off. Shows "Clear" while a filter is on, and "Clear all" in the drawer. */
  onClear?: () => void;
  /** Called by "Show N results" before the drawer closes. */
  onApply?: () => void;
  /** Keeps the bar at the top while the page scrolls. Default `false`. */
  sticky?: boolean;
}
