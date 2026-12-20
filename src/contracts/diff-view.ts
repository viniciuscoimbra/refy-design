// Contrato do DiffView (curadoria lote 3, 20/12/2026): diferença de texto como no GitHub. O diff por
// linha e por palavra é próprio (src/components/DiffView/diff.ts), sem dependência. Web e Mobile
// implementam o mesmo contrato; no Mobile só existe o modo unified.

/** Kind of a diff line: unchanged, added or removed. */
export type DiffLineType = "context" | "add" | "remove";

/** One line of a diff. */
export interface DiffLine {
  /** Whether the line is unchanged, added or removed. */
  type: DiffLineType;
  /** Text of the line, without the line break. */
  text: string;
  /** Number in the old text. Absent on added lines; counted from the hunk start when missing. */
  oldNumber?: number;
  /** Number in the new text. Absent on removed lines; counted from the hunk start when missing. */
  newNumber?: number;
}

/** A precomputed hunk, as in `diff -u`: where it starts on each side and its lines. */
export interface DiffHunk {
  /** First line of the hunk in the old text. */
  oldStart: number;
  /** How many old lines the hunk covers. */
  oldLines: number;
  /** First line of the hunk in the new text. */
  newStart: number;
  /** How many new lines the hunk covers. */
  newLines: number;
  /** Lines of the hunk in order. */
  lines: DiffLine[];
}

/** `unified` shows one column with removed lines above added ones; `split` shows old and new side by side. */
export type DiffViewMode = "unified" | "split";

/** Props for the DiffView component. */
export interface DiffViewCoreProps {
  /** Text before the change. Used with `newText`; the diff is computed line by line. */
  oldText?: string;
  /** Text after the change. */
  newText?: string;
  /** Hunks already computed, e.g. from a server or `git diff`. Takes the place of `oldText` and `newText`. */
  hunks?: DiffHunk[];
  /** File name shown in the header, e.g. "src/app.ts". */
  filename?: string;
  /** Layout. Default "unified". Mobile has only "unified". */
  mode?: DiffViewMode;
  /** Unchanged lines kept around each change; longer runs fold into "Show N lines". Default 3. */
  context?: number;
  /** Marks the words that changed inside a changed line. Default true. */
  wordDiff?: boolean;
  /** Shows the line number columns. Default true. */
  lineNumbers?: boolean;
  /** Accessible name of the diff when there is no `filename`. Default "Changes". */
  label?: string;
}
