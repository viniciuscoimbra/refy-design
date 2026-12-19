// Contratos do lote 1 da curadoria (19/12/2026): peças presentes em GitHub, Pinterest, Uber,
// Alibaba, IBM, Shopify e Mantine que o refy não tinha. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

export type NumberInputSize = "sm" | "md";

/** Props for the NumberInput component. */
export interface NumberInputCoreProps {
  /** Visible label above the field, also its accessible name. E.g. "Quantity". */
  label: string;
  /** Hides `label` from the screen and keeps it for screen readers (e.g. inside a cart line). */
  hideLabel?: boolean;
  /** Controlled value. `null` is an empty field. */
  value?: number | null;
  /** Initial value (uncontrolled). Default `null`. */
  defaultValue?: number | null;
  /** Called with the new value: on each step, and when typing ends (blur or Enter). */
  onChange?: (value: number | null) => void;
  /** Lowest value. The − button turns off there. */
  min?: number;
  /** Highest value. The + button turns off there. */
  max?: number;
  /** How much each press changes. Default 1. PageUp and PageDown move 10 steps. */
  step?: number;
  /** Number format for the current locale, e.g. `{ style: "currency", currency: "BRL" }` or `{ maximumFractionDigits: 1 }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Text below the field. */
  hint?: string;
  /** Error below the field; colors the border. */
  error?: string;
  /** Turns off the field and the buttons. */
  disabled?: boolean;
  /** Shows the value without letting it change. */
  readOnly?: boolean;
  /** Field size. "sm" fits a cart line or a table. Default "md". */
  size?: NumberInputSize;
}

/** One item of a TreeView: a folder when it has `children` or `hasChildren`, a file otherwise. */
export interface TreeNode {
  /** Unique id in the whole tree. */
  id: string;
  /** Visible name, also used by type-ahead. */
  label: string;
  /** Icon before the name. Default: folder or file. */
  icon?: ReactNode;
  /** Short text after the name, e.g. size or count. */
  meta?: ReactNode;
  /** Children already known. */
  children?: TreeNode[];
  /** Has children to load later with `loadChildren`. */
  hasChildren?: boolean;
  /** Can be focused but not selected. */
  disabled?: boolean;
}

/** Props for the TreeView component. */
export interface TreeViewCoreProps {
  /** Accessible name of the tree. E.g. "Project files". */
  label: string;
  /** Top-level items. */
  items: TreeNode[];
  /** Controlled ids of the open folders. */
  expanded?: string[];
  /** Folders open at first (uncontrolled). */
  defaultExpanded?: string[];
  /** Called with the ids of the open folders. */
  onExpandedChange?: (ids: string[]) => void;
  /** Controlled id of the selected item. */
  selected?: string | null;
  /** Item selected at first (uncontrolled). */
  defaultSelected?: string | null;
  /** Called when an item is chosen (click, Enter or Space). */
  onSelect?: (id: string, node: TreeNode) => void;
  /** Loads the children of an item with `hasChildren` the first time it opens. */
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;
  /** Shows the folder and file icons. Default `true`. */
  showIcons?: boolean;
}

/** One action of the BulkActionBar. */
export interface BulkAction {
  /** Id returned by `onAction`. */
  id: string;
  /** Visible text. */
  label: string;
  /** Icon before the text. */
  icon?: ReactNode;
  /** "danger" for delete and other actions that cannot be undone. */
  tone?: "neutral" | "danger";
  /** Turns off this action. */
  disabled?: boolean;
}

export type BulkActionBarPlacement = "inline" | "floating";

/** Props for the BulkActionBar component. */
export interface BulkActionBarCoreProps {
  /** How many items are selected. The bar only shows when it is greater than 0. */
  count: number;
  /** How many items exist. With `onSelectAll`, offers "Select all N". */
  total?: number;
  /** Actions on the selected items. The first ones stay visible; the rest go to "More". */
  actions: BulkAction[];
  /** Called with the id of the chosen action. */
  onAction: (id: string) => void;
  /** Clears the selection. */
  onClear: () => void;
  /** Selects every item. */
  onSelectAll?: () => void;
  /** How many actions stay visible before "More". Default 3. */
  maxVisible?: number;
  /** "inline" above the list; "floating" fixed at the bottom of the screen, as in Gmail and Drive. Default "inline". */
  placement?: BulkActionBarPlacement;
  /** Accessible name of the toolbar. Default "Bulk actions". */
  label?: string;
}

export type MasonryGap = "sm" | "md" | "lg";

/** Props for the Masonry component. */
export interface MasonryCoreProps {
  /** Accessible name of the list. E.g. "Inspiration". */
  label: string;
  /** One child per item. Items keep this order for reading and focus. */
  children: ReactNode;
  /** Smallest column width in px; the number of columns follows the width. Default 220. */
  minColumnWidth?: number;
  /** Most columns. Default 5. */
  maxColumns?: number;
  /** Space between items. Default "md". */
  gap?: MasonryGap;
  /** Shows "Load more" at the end. */
  hasMore?: boolean;
  /** Loading more items: the button waits and the list is busy. */
  loading?: boolean;
  /** Called by "Load more". The first new item gets the focus. */
  onLoadMore?: () => void;
  /** Text of the button. Default "Load more". */
  loadMoreLabel?: string;
}
