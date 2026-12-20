// Contrato da VirtualList (curadoria lote 4, 20/12/2026): lista longa que desenha só as linhas
// visíveis, como em caixas de entrada, logs e catálogos grandes. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

/** Key of an item: what `getKey` returns and what `selectedKey` holds. */
export type VirtualListKey = string | number;

/** Where the row lands in the view after `scrollToIndex`. "auto" scrolls only as much as needed. */
export type VirtualListAlign = "start" | "center" | "end" | "auto";

/** Options of `scrollToIndex`. */
export interface VirtualListScrollOptions {
  /** Where the row lands in the view. Default "auto". */
  align?: VirtualListAlign;
  /** Animates the scroll. Default `true`; with reduced motion it always jumps. */
  smooth?: boolean;
}

/** What the ref of the list gives back. */
export interface VirtualListHandle {
  /** Scrolls until the row at `index` is in view, even if it was never drawn. */
  scrollToIndex: (index: number, options?: VirtualListScrollOptions) => void;
}

/** Props for the VirtualList component. */
export interface VirtualListCoreProps<T> {
  /** All items, even the thousands that are not drawn. */
  items: T[];
  /** Draws one row. Only the rows in view, plus `overscan`, are drawn. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Stable key of each item. Default: the index. */
  getKey?: (item: T, index: number) => VirtualListKey;
  /** Accessible name of the list, e.g. "Messages". */
  label: string;
  /** Height of every row in px. When rows differ, leave it out: each row is measured. */
  itemHeight?: number;
  /** Height in px assumed for a row before it is measured. Default 48. */
  estimateHeight?: number;
  /** Rows drawn above and below the view so that scrolling never shows a gap. Default 4. */
  overscan?: number;
  /** Height of the visible area in px. Default 400. */
  height?: number;
  /** Turns the list into a single-choice list: a click, `Enter` or `Space` picks the row. */
  selectable?: boolean;
  /** Key of the picked row, when the parent controls it. `null` picks none. */
  selectedKey?: VirtualListKey | null;
  /** Row picked at first, when the parent does not control it. */
  defaultSelectedKey?: VirtualListKey | null;
  /** Called with the item, its key and its index when a row is picked. */
  onSelect?: (item: T, key: VirtualListKey, index: number) => void;
  /** Called once per length of `items` when the view gets near the end. Load the next page here. */
  onEndReached?: () => void;
  /** How many rows before the end call `onEndReached`. Default 5. */
  endReachedThreshold?: number;
  /** More items are coming: shows and announces "Loading more…" at the end. */
  loading?: boolean;
  /** `false` when there is nothing left to load: `onEndReached` stops. Default `true`. */
  hasMore?: boolean;
  /** Shown instead of the list when `items` is empty. Default "Nothing here yet", from the locale. */
  emptyState?: ReactNode;
}
