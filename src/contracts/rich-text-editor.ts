// Contrato do RichTextEditor (curadoria lote 5, 20/12/2026): texto com negrito, itálico, listas,
// link e @menção, com saída em HTML limpo e em markdown. Web e Mobile implementam o mesmo contrato.
import type { MentionOption } from "./mentions";
import type { SlashMenuItem } from "./slash-menu";

/** A button of the formatting toolbar. */
export type RichTextFormat = "bold" | "italic" | "bulletList" | "orderedList" | "link";

/** The text in the two formats the editor gives back. */
export interface RichTextValue {
  /** Clean HTML: only p, br, strong, em, ul, ol, li, a (http, https and mailto links), h2, h3, blockquote, hr and mention spans. Safe to store and show. */
  html: string;
  /** The same text in markdown: **bold**, _italic_, "- " and "1. " lists, [text](url) links and @Name mentions. */
  markdown: string;
}

/** Props for the RichTextEditor component. */
export interface RichTextEditorCoreProps {
  /** Visible label above the editor, also its accessible name. E.g. "Description". */
  label: string;
  /** Controlled HTML. It is cleaned before it is shown. */
  value?: string;
  /** Initial HTML (uncontrolled). It is cleaned before it is shown. */
  defaultValue?: string;
  /** Called on every change with the clean HTML and the markdown. */
  onChange?: (value: RichTextValue) => void;
  /** Toolbar buttons, in order. Default: all of bold, italic, bulletList, orderedList and link. */
  formats?: RichTextFormat[];
  /** People offered after "@". The chosen name becomes a mention. */
  mentionOptions?: MentionOption[];
  /** Entries offered after "/" at the start of a line, as in SlashMenu. Entries with `block` change the line. */
  slashItems?: SlashMenuItem[];
  /** Called with the slash entry the person chose. */
  onSlashSelect?: (item: SlashMenuItem) => void;
  /** Text shown while the editor is empty. */
  placeholder?: string;
  /** Visible lines before the editor grows. Default 4. */
  rows?: number;
  /** Text below the editor. */
  hint?: string;
  /** Error below the editor; colors the border. */
  error?: string;
  /** Shows the text without letting it be changed; the toolbar is hidden. */
  readOnly?: boolean;
  /** Turns off the editor and the toolbar. */
  disabled?: boolean;
}
