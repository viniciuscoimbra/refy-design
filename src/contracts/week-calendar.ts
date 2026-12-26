// Contrato do WeekCalendar (curadoria lote 6, 20/12/2026): grade de horários da semana com eventos
// posicionados pela hora, sobrepostos lado a lado, linha "agora", arrastar para mover e estender,
// e o mesmo por teclado. Web e Mobile implementam o mesmo contrato.

/** Color of an event, from the theme tokens. */
export type WeekCalendarTone = "primary" | "info" | "good" | "warning" | "critical" | "neutral";

/** A date and time: a `Date`, or text that `new Date()` reads, such as "2027-01-11T09:30". */
export type WeekCalendarDate = Date | string;

/** One event of a WeekCalendar. It shows on the day it starts, cut at `endHour`. */
export interface WeekCalendarEvent {
  /** Unique id. It is also what `onEventChange` and `onEventSelect` give back. */
  id: string;
  /** Visible title, also read aloud with the day and the time. */
  title: string;
  /** When it starts. Text without a time zone is local time. */
  start: WeekCalendarDate;
  /** When it ends. */
  end: WeekCalendarDate;
  /** Color from the theme. Default "primary". */
  tone?: WeekCalendarTone;
  /** Short second line, such as a room or a person. */
  detail?: string;
  /** Can be selected but not moved or resized. */
  locked?: boolean;
}

/** New start and end of a moved or resized event. */
export interface WeekCalendarChange {
  /** When it starts now. */
  start: Date;
  /** When it ends now. */
  end: Date;
}

/** Empty time the person picked by clicking a cell or pressing Enter on it. */
export interface WeekCalendarSlot {
  /** Start, at the step the person clicked. */
  start: Date;
  /** End, one hour later (cut at `endHour`). */
  end: Date;
}

/** Props for the WeekCalendar component. */
export interface WeekCalendarCoreProps {
  /** Language and region the component formats dates and amounts with, such as "en-US", also in what it opens inside. On the web the default is the `LocaleProvider` locale and the texts keep coming from its messages; on mobile the default is "pt-BR", the texts are in Portuguese and the number counters keep their own format. */
  locale?: string;
  /** Events to show. Update them in `onEventChange`; otherwise a moved event goes back. */
  events: WeekCalendarEvent[];
  /** First day shown. On the web, default the start of the current week in the `locale`; on mobile, the Monday of the current week. */
  weekStart?: WeekCalendarDate;
  /** How many days to show from `weekStart`. Default 7. */
  dayCount?: number;
  /** First hour of the grid, 0 to 23. Default 8. */
  startHour?: number;
  /** Hour where the grid ends, 1 to 24. Default 20. */
  endHour?: number;
  /** Minutes of each move or resize step, by drag or arrow key. Default 15. */
  step?: number;
  /** Current time for the "now" line. Default the device clock, updated every minute; `null` hides the line. */
  now?: WeekCalendarDate | null;
  /** Called when an event is dropped or confirmed with Enter, with its new start and end. */
  onEventChange?: (event: WeekCalendarEvent, change: WeekCalendarChange) => void;
  /** Called when an event is clicked or Enter is pressed on it without moving it. */
  onEventSelect?: (event: WeekCalendarEvent) => void;
  /** Called with the time of an empty cell that was clicked. Without it, empty cells do nothing. */
  onSlotSelect?: (slot: WeekCalendarSlot) => void;
  /** Accessible name of the calendar. Default from the locale messages ("Week calendar"). */
  label?: string;
}
