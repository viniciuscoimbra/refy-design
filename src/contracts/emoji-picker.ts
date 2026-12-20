// Contrato do EmojiPicker (curadoria lote 4, 20/12/2026): grade de emoji com busca, abas de
// categoria, recentes e tom de pele, como nos seletores de chat. Web e Mobile implementam o mesmo contrato.

/** One emoji of the picker. */
export interface EmojiItem {
  /** The emoji itself, e.g. "👍". Returned by `onSelect`. */
  emoji: string;
  /** English name, read aloud and searched, e.g. "thumbs up". */
  name: string;
  /** More words the search finds it by, e.g. ["like", "yes"]. */
  keywords?: string[];
  /** It takes a skin tone, e.g. hands and people. */
  skinTones?: boolean;
}

/** One tab of the picker, with its emoji in order. */
export interface EmojiCategory {
  /** Stable id, e.g. "food". */
  id: string;
  /** Name of the tab. Built-in categories take it from the locale. */
  label?: string;
  /** The emoji of the tab, in order. */
  emojis: EmojiItem[];
}

/** 0 is the default yellow; 1 to 5 go from light to dark. */
export type EmojiSkinTone = 0 | 1 | 2 | 3 | 4 | 5;

/** Props for the EmojiPicker component. */
export interface EmojiPickerCoreProps {
  /** Called with the chosen emoji, with the skin tone already applied. */
  onSelect: (emoji: string) => void;
  /** Your own set of tabs. Default: about 450 common emoji in eight categories. */
  categories?: EmojiCategory[];
  /** Saves recent emoji under this key in local storage. Without it, they last until the page reloads. */
  recentKey?: string;
  /** Shows the skin tone choice for hands and people. Default `false`. */
  skinTones?: boolean;
  /** Skin tone when the picker opens. Default 0 (yellow). */
  defaultSkinTone?: EmojiSkinTone;
  /** Emoji per row. Default 8. */
  columns?: number;
  /** Accessible name of the picker. Default "Emoji picker", from the locale. */
  label?: string;
  /** Puts the focus on the search field when it appears, e.g. inside a popover. Default `false`. */
  autoFocus?: boolean;
}
