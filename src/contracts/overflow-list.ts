// Contrato do OverflowList (curadoria lote 4, 20/12/2026): itens numa linha, e o que não cabe vira
// um botão "+N" com menu, como nas barras de ação do Gmail e do GitHub. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

/** One item in an OverflowList, such as an action, a tag or a breadcrumb. */
export interface OverflowListItem {
  /** Id returned by `onSelect`. */
  id: string;
  /** Text of the item, in the row and in the menu. */
  label: string;
  /** Icon shown before the label. */
  icon?: ReactNode;
  /** Link target. In the row the item is a link; in the menu, it opens the link. */
  href?: string;
  /** Turns off this item, in the row and in the menu. */
  disabled?: boolean;
  /** Called when the item is pressed, in the row or in the menu. */
  onSelect?: () => void;
}

export type OverflowListCollapse = "start" | "end";

/** Props for the OverflowList component. */
export interface OverflowListCoreProps {
  /** The items, in order. Those that do not fit go into the "+N" menu. */
  items: OverflowListItem[];
  /** Side that collapses first. "end" keeps the first items (actions); "start" keeps the last ones (breadcrumbs). Default "end". */
  collapseFrom?: OverflowListCollapse;
  /** Items that always stay in the row, even when they do not fit. Default 0. */
  minVisible?: number;
  /** Upper limit of items in the row, even when there is room. On mobile it sets how many show. */
  maxVisible?: number;
  /** Draws one item in the row. Default: a quiet button, or a link with `href`. */
  renderItem?: (item: OverflowListItem, index: number) => ReactNode;
  /** Draws the overflow control in place of the "+N" button and its menu. Receives the hidden items. */
  renderOverflow?: (hidden: OverflowListItem[]) => ReactNode;
  /** Called with the `id` of the item pressed, in the row or in the menu. */
  onSelect?: (id: string) => void;
  /** Called with the hidden items whenever they change. */
  onOverflowChange?: (hidden: OverflowListItem[]) => void;
  /** Accessible name of the list, e.g. "Actions". */
  label?: string;
  /** For items that are not actions, such as the tags of a product: the items are plain text and "+N" opens a list of the hidden ones to read, with nothing to press. Default false. */
  readOnly?: boolean;
}
