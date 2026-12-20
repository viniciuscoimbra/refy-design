// Contrato do Gantt (curadoria lote 3, 20/12/2026): roadmap com barras de início a fim, como no
// Linear, Jira e GitHub Projects. Web e Mobile implementam o mesmo contrato.

/** How wide each column of the timeline is: one week, one month or one quarter. */
export type GanttScale = "week" | "month" | "quarter";

/** Where an item stands. It sets the color of the bar and is read in its name. */
export type GanttStatus = "planned" | "on-track" | "at-risk" | "late" | "done";

/** One row of the roadmap: a bar from `start` to `end`, or a diamond when it is a milestone. */
export interface GanttItem {
  /** Unique id. Also used by `dependsOn` and returned by `onItemClick`. */
  id: string;
  /** Name shown in the list and read first, e.g. "Beta launch". */
  label: string;
  /** First day, as "YYYY-MM-DD". */
  start: string;
  /** Last day, included, as "YYYY-MM-DD". A milestone uses the same day as `start`. */
  end: string;
  /** Name of the group the item belongs to. Items with the same group sit under one row that opens and closes. */
  group?: string;
  /** How much is done, from 0 to 100. Fills part of the bar. */
  progress?: number;
  /** Where the item stands. Default "planned". */
  status?: GanttStatus;
  /** Draws a diamond on `end` instead of a bar. */
  milestone?: boolean;
  /** Ids of the items that must end before this one starts. Draws an arrow from each of them. */
  dependsOn?: string[];
  /** Person responsible, shown next to the name. */
  owner?: string;
}

/** First and last day the timeline shows, as "YYYY-MM-DD". */
export interface GanttRange {
  /** First day shown. */
  start: string;
  /** Last day shown. */
  end: string;
}

/** Props for the Gantt component. */
export interface GanttCoreProps {
  /** Items in order. Groups appear in the order of their first item. */
  items: GanttItem[];
  /** Width of each column of the timeline. Default "month". */
  scale?: GanttScale;
  /** Days the timeline shows. Default: from the first start to the last end, rounded to whole columns. */
  range?: GanttRange;
  /** Day of the "Today" line, as "YYYY-MM-DD". Default: the current day. `null` hides the line. */
  today?: string | null;
  /** Called with the item when the person clicks its row or presses Enter on it. */
  onItemClick?: (item: GanttItem) => void;
  /** Groups that start closed. */
  defaultCollapsed?: string[];
  /** Id of the item that is open somewhere else, such as in a drawer. Its row is marked as selected. */
  selectedId?: string;
  /** Accessible name of the roadmap. Default "Roadmap". */
  label?: string;
}
