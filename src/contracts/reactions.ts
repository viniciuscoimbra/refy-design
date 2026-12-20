// Contrato das Reactions (curadoria lote 2, 20/12/2026): emoji com contagem, como em Slack e
// GitHub. Web e Mobile implementam o mesmo contrato.

/** One reaction: an emoji, how many people used it and whether the current person did. */
export interface Reaction {
  /** The emoji itself. Also the id returned by `onToggle`. */
  emoji: string;
  /** How many people reacted with it. */
  count: number;
  /** The current person reacted with it. The button shows as pressed. */
  reacted?: boolean;
  /** Name read instead of the emoji, e.g. "thumbs up". */
  label?: string;
  /** Who reacted, for the tooltip: "Ana, Bruno and 3 more". */
  users?: string[];
}

export type ReactionsSize = "sm" | "md";
export type ReactionsPicker = "grid" | "full";

/** Props for the Reactions component. */
export interface ReactionsCoreProps {
  /** Reactions in order. Each one is a toggle button. */
  reactions: Reaction[];
  /** Called with the emoji when the person adds or removes their reaction. */
  onToggle?: (emoji: string) => void;
  /** Called with the emoji picked in "Add reaction". Without it, there is no add button. */
  onAdd?: (emoji: string) => void;
  /** Emojis offered by "Add reaction". Default: 12 common ones. */
  options?: string[];
  /** What "Add reaction" opens: "grid" shows `options`; "full" opens the EmojiPicker, with search, tabs and recent emoji. Default "grid". */
  picker?: ReactionsPicker;
  /** How many reactions show before "+N". Default: all. */
  max?: number;
  /** Accessible name of the group. Default "Reactions". */
  label?: string;
  /** Turns off every button: the reactions are only read. */
  disabled?: boolean;
  /** Button size. "sm" fits a dense chat. Default "md". */
  size?: ReactionsSize;
}
