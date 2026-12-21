// Contrato do SlashMenu (curadoria lote 5, 20/12/2026): "/" no começo da linha abre um menu de
// blocos, como nos editores de documentos. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

/** Block a slash item can turn the current line into. Inside RichTextEditor the editor applies it; over a plain textarea it becomes markdown. */
export type SlashBlock = "paragraph" | "heading" | "subheading" | "bulletList" | "orderedList" | "quote" | "divider";

/** One entry of the slash menu. */
export interface SlashMenuItem {
  /** Stable id, returned by `onSelect`. */
  id: string;
  /** Name shown in the list and matched by the search, e.g. "Heading". */
  label: string;
  /** Second line in the list, e.g. "Big section title". Also matched by the search. */
  description?: string;
  /** Extra words the search matches, e.g. "title h2". */
  keywords?: string;
  /** Section title; items with the same `group` stay together. */
  group?: string;
  /** Icon on the left. It is decorative: the name comes from `label`. */
  icon?: ReactNode;
  /** Block applied when chosen. Without it, choosing only removes "/text" and calls `onSelect`. */
  block?: SlashBlock;
  /** Text put in place of "/text" over a plain textarea. Default: the markdown of `block`, e.g. "## " for a heading. */
  insert?: string;
}

/** Props for the SlashMenu component over a plain textarea. */
export interface SlashMenuCoreProps {
  /** Visible label above the field, also its accessible name. E.g. "Notes". */
  label: string;
  /** Entries offered after "/", filtered by what is typed after it, ignoring accents and case. */
  items: SlashMenuItem[];
  /** Called with the chosen entry, after "/text" was replaced. */
  onSelect?: (item: SlashMenuItem) => void;
  /** Controlled text. */
  value?: string;
  /** Initial text (uncontrolled). */
  defaultValue?: string;
  /** Called on every change with the text. */
  onChange?: (value: string) => void;
  /** Most entries shown at once. Default 8. */
  maxResults?: number;
  /** Visible lines before the field scrolls. Default 4. */
  rows?: number;
  /** Text shown while the field is empty. */
  placeholder?: string;
  /** Text below the field. */
  hint?: string;
  /** Turns off the field. */
  disabled?: boolean;
}
