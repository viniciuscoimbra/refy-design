// Contrato do LogViewer (curadoria lote 6, 20/12/2026): log de build ou de servidor em streaming, como
// nos painéis de deploy e de CI: milhares de linhas, nível por linha, busca, filtro, seguir o fim e
// grupos recolhíveis. Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

export type LogLevel = "debug" | "info" | "warn" | "error";

/** One line of the log. */
export interface LogEntry {
  /** The text of the line. ANSI color codes (as printed by a terminal) become theme colors. */
  text: string;
  /** Level of the line. Shown as a word and a color; when missing, it is read from the start of the text ("ERROR", "[warn]"). */
  level?: LogLevel;
  /** When the line was written. Shown in the `locale` when `showTimestamps` is on. */
  time?: Date | number | string;
  /** Id of the group (step) the line belongs to, from `groups`. */
  group?: string;
}

/** A step that folds its lines away, as in a CI run. */
export interface LogGroup {
  /** Id that the lines point to in `group`. */
  id: string;
  /** Title of the step, e.g. "Install dependencies". */
  title: string;
  /** Whether the step starts open. Default `true`. */
  defaultOpen?: boolean;
  /** Short text at the end of the step's header, e.g. "12s". */
  meta?: string;
}

/** Props for the LogViewer component. */
export interface LogViewerCoreProps {
  /** Language and region the component formats dates and amounts with, such as "en-US", also in what it opens inside. On the web the default is the `LocaleProvider` locale and the texts keep coming from its messages; on mobile the default is "pt-BR", the texts are in Portuguese and the number counters keep their own format. Line numbers are not formatted. */
  locale?: string;
  /** Lines as plain text. The level of each one is read from its start. Use `entries` for level, time and group. */
  lines?: readonly string[];
  /** Lines with level, time and group. Takes the place of `lines`. */
  entries?: readonly LogEntry[];
  /** Name of the log for screen readers, e.g. "Build log". */
  label: string;
  /** New lines are still arriving. Shows a live marker and keeps following the end. */
  streaming?: boolean;
  /** Whether the view sticks to the last line (controlled). Scrolling up turns it off and shows "Jump to end". */
  follow?: boolean;
  /** Whether the view starts stuck to the last line when `follow` is not controlled. Default `true`. */
  defaultFollow?: boolean;
  /** Called when following turns on or off, by scrolling, by "Jump to end" or by the follow button. */
  onFollowChange?: (follow: boolean) => void;
  /** Levels shown (controlled). The filter buttons turn each one on and off. */
  levels?: readonly LogLevel[];
  /** Levels shown at first when `levels` is not controlled. Default: all four. */
  defaultLevels?: readonly LogLevel[];
  /** Called with the levels shown when a filter button is pressed. */
  onLevelsChange?: (levels: LogLevel[]) => void;
  /** Which level filter buttons the toolbar shows, such as `["info", "warn", "error"]` to leave debug out. `false` hides them when the screen has its own filter. Default: all four. */
  levelFilters?: readonly LogLevel[] | false;
  /** Names of the levels on the filter buttons, such as `{ error: "Critical" }`. Default: the locale names. */
  levelLabels?: Partial<Record<LogLevel, string>>;
  /** Height of the scrolling area in px. Default 400. */
  height?: number;
  /** Shows the time of each line that has one. Default `true`. */
  showTimestamps?: boolean;
  /** `Intl.DateTimeFormat` options for the time. Default: hours, minutes and seconds. */
  timeFormat?: Intl.DateTimeFormatOptions;
  /** Wraps long lines instead of scrolling sideways (controlled). */
  wrap?: boolean;
  /** Whether long lines start wrapped when `wrap` is not controlled. Default `false`. */
  defaultWrap?: boolean;
  /** Called when the wrap button is pressed. */
  onWrapChange?: (wrap: boolean) => void;
  /** Shows the search field, with the matches marked and "3 of 12". Default `true`. */
  searchable?: boolean;
  /** Titles of the steps that lines point to with `group`. Each step opens and closes. */
  groups?: readonly LogGroup[];
  /** Address of a line, copied by "Copy link to line". Default: the page address with `#L12`. */
  lineHref?: (line: number) => string;
  /** Called after a line or its link is copied. */
  onCopy?: (text: string, kind: "line" | "link") => void;
  /** Shown when there are no lines yet. */
  emptyState?: ReactNode;
  /** Number of the selected line (1 for the first), marked in the list. Use with `onLineSelect` to show its detail beside the log. */
  selectedLine?: number;
  /** Turns on selecting a line by click, Enter or tap, and is called with its number (1 for the first, the index in `lines` or `entries` plus 1). */
  onLineSelect?: (line: number) => void;
}
