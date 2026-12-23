// Contratos do Calendar e do DatePicker: o que a web e o nativo implementam igual.

export type CalendarMode = "single" | "range";

/** Intervalo de datas (modo `range`). */
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

/** Color of the text under a day: "positive" marks the best option, such as the cheapest night. */
export type CalendarDayTone = "default" | "positive" | "muted";

/** Short content under the number of a day, such as the price per night. */
export interface CalendarDayInfo {
  /** Short text under the number, e.g. "R$ 420". Keep it to a few characters. */
  text: string;
  /** Joins the day's accessible name, e.g. "R$ 420 per night". Start it with `text`, so the name keeps what is on screen. Default: `text`. */
  label?: string;
  /** Color of the text. Default "default". */
  tone?: CalendarDayTone;
}

/** Props for the Calendar date picker. */
export interface CalendarCoreProps {
  /** Content under each day's number, such as the price per night. Return `undefined` for days without it. Without this prop the calendar keeps its usual size. */
  dayInfo?: (date: Date) => CalendarDayInfo | undefined;
  /** Turns off single days, such as sold-out nights or holidays. Return `true` for a day that cannot be picked: it stays focusable, is read as unavailable and is skipped when clicked. Works with `min` and `max`. */
  isDateDisabled?: (date: Date) => boolean;
  mode?: CalendarMode;
  value?: Date | null | DateRange;
  defaultValue?: Date | null | DateRange;
  onChange?: (value: Date | DateRange) => void;
  numberOfMonths?: 1 | 2;
  fixedWeeks?: boolean;
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  min?: Date;
  max?: Date;
  weekStartsOn?: 0 | 1;
  locale?: string;
  monthLabelStyle?: "long" | "compact";
}

/** Props for the DatePicker field. */
export interface DatePickerCoreProps {
  label: string;
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  min?: Date;
  max?: Date;
  /** Desliga dias avulsos no calendário, como fins de semana ou feriados. Devolva `true` para o dia que não pode ser escolhido. Vale junto com `min` e `max`. */
  isDateDisabled?: (date: Date) => boolean;
  disabled?: boolean;
}
