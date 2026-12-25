// Contrato do JsonTreeView (curadoria lote 9, 25/12/2026): árvore de um valor JSON que abre e fecha,
// feita sobre o TreeView, com o caminho do item escolhido e um botão para copiá-lo. Web e Mobile
// implementam o mesmo contrato e o mesmo caminho.

/** Any value JSON can hold. */
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

/** How the path of the chosen item is written. */
export type JsonPathFormat = "js" | "pointer";

/** Props for the JsonTreeView component. */
export interface JsonTreeViewCoreProps {
  /** Accessible name of the tree, e.g. "Webhook payload". */
  label: string;
  /** The value to show: an object, an array or a single value. */
  data: JsonValue;
  /** Name the path starts from in `"js"`, e.g. `payload` gives `payload.items[0]`. Default `"data"`. */
  rootName?: string;
  /** How many levels start open. 0 starts closed. Default 1. */
  defaultExpandDepth?: number;
  /** `"js"` writes `data.items[0]["first-name"]`; `"pointer"` writes the JSON Pointer `/items/0/first-name`. Default `"js"`. */
  pathFormat?: JsonPathFormat;
  /** Text longer than this is cut with an ellipsis in the row; the copied path and `onSelect` get the whole value. Default 80. */
  maxStringLength?: number;
  /** Called when an item is chosen, with its path (in `pathFormat`) and its value. */
  onSelect?: (path: string, value: JsonValue) => void;
  /** Called with the path after the copy button is pressed. On the web the path is already in the clipboard; on mobile the app copies it (e.g. with expo-clipboard), and the button only shows when this is given. */
  onCopy?: (path: string) => void;
  /** Shows the bar with the chosen path and the copy button. Default `true`. */
  showPath?: boolean;
}
