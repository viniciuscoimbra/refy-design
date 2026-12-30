"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import styles from "./Calendar.module.css";

import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import type { CalendarDayInfo, CalendarDayTone } from "../../contracts/calendar";
import { inlineKey } from "../../lib/direction";
export type { CalendarDayInfo, CalendarDayTone };
export type CalendarMode = "single" | "range";

/** Intervalo de datas (modo `range`). */
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

/** Props for the Calendar date picker. */
export interface CalendarProps {
  /** `single` (one date) or `range` (start → end, e.g. round trip). */
  mode?: CalendarMode;
  /** Controlled value. `Date | null` in single mode; `DateRange` in range mode. */
  value?: Date | null | DateRange;
  /** Initial value (uncontrolled). */
  defaultValue?: Date | null | DateRange;
  /** Fired on each selection. `Date` in single, `DateRange` in range. */
  onChange?: (value: Date | DateRange) => void;
  /** How many months side by side (useful in range). Default 1. */
  numberOfMonths?: 1 | 2;
  /** Keeps six weeks for a fixed height; false uses the month's weeks. */
  fixedWeeks?: boolean;
  /** Controlled visible month (1st day of the month). */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** Selection limits. */
  min?: Date;
  max?: Date;
  /** 0 = Sunday (default), 1 = Monday. */
  weekStartsOn?: 0 | 1;
  locale?: string;
  /** Month label: "long" uses the language format ("October 2026"); "compact" joins only month and year ("October 2026"). Default "long". */
  monthLabelStyle?: "long" | "compact";
  /** Content under each day's number, such as the price per night. Return `undefined` for days without it. Without this prop the calendar keeps its usual size. */
  dayInfo?: (date: Date) => CalendarDayInfo | undefined;
  /** Turns off single days, such as sold-out nights or holidays. Return `true` for a day that cannot be picked: it stays focusable, is read as unavailable and is skipped when clicked. Works with `min` and `max`. */
  isDateDisabled?: (date: Date) => boolean;
  className?: string;
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const firstOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
const sameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const isRange = (v: unknown): v is DateRange =>
  !!v && typeof v === "object" && "start" in (v as object);

/**
 * Calendar — date picker funcional e isolado (átomo composto → molécula).
 *
 * Modo `single`: clique seleciona um dia. Modo `range`: 1º clique fixa o início,
 * 2º clique ≥ início fixa o fim (com preview no hover). Navegação por mês
 * (botões + PageUp/Down), teclado (setas + Enter/Espaço) e limites min/max.
 * Controlado via `value`/`onChange` ou não-controlado via `defaultValue`.
 *
 *   <Calendar mode="range" numberOfMonths={2} onChange={setPeriodo} />
 */
export function Calendar({
  mode = "single",
  value,
  defaultValue,
  onChange,
  numberOfMonths = 1,
  fixedWeeks = true,
  month,
  defaultMonth,
  onMonthChange,
  min,
  max,
  weekStartsOn = 0,
  locale: localeProp,
  monthLabelStyle = "long",
  dayInfo,
  isDateDisabled,
  className,
}: CalendarProps) {
  const m = useComponentMessages("calendar", enMessages.calendar);
  const contextLocale = useLocale();
  const locale = localeProp ?? contextLocale;
  const emptyRange: DateRange = { start: null, end: null };

  // ----- estado de seleção (single ou range) -----
  const [singleInternal, setSingleInternal] = useState<Date | null>(
    mode === "single" && defaultValue instanceof Date ? defaultValue : null
  );
  const [rangeInternal, setRangeInternal] = useState<DateRange>(
    mode === "range" && isRange(defaultValue) ? defaultValue : emptyRange
  );
  const single = value !== undefined && value instanceof Date ? value : value === null ? null : singleInternal;
  const range = value !== undefined && isRange(value) ? value : rangeInternal;

  const [hover, setHover] = useState<Date | null>(null);

  // ----- mês visível -----
  const anchor = mode === "range" ? range.start : single;
  // O dia ativo nasce dentro de min/max: com `min` depois de hoje, nascer em hoje deixava a grade só com um dia
  // disabled focável, e o Tab pulava o calendário.
  const startDay = () => {
    const d = startOfDay(anchor ?? new Date());
    if (min && d < startOfDay(min)) return startOfDay(min);
    if (max && d > startOfDay(max)) return startOfDay(max);
    return d;
  };
  const [viewInternal, setViewInternal] = useState<Date>(() => firstOfMonth(defaultMonth ?? startDay()));
  const view = month ? firstOfMonth(month) : viewInternal;

  const [focused, setFocused] = useState<Date>(startDay);
  // As setas mudam o dia ativo; depois da pintura o foco do teclado vai junto (senão ficava no dia anterior).
  const wrapRef = useRef<HTMLDivElement>(null);
  const keyMoved = useRef(false);
  useEffect(() => {
    if (!keyMoved.current) return;
    keyMoved.current = false;
    // Com dois meses, o mesmo dia aparece apagado no fim do 1º mês: o foco vai para o do mês dele.
    const cells = [...(wrapRef.current?.querySelectorAll<HTMLElement>('[role="gridcell"][tabindex="0"]') ?? [])];
    (cells.find((cell) => !cell.classList.contains(styles.outside)) ?? cells[0])?.focus();
  }, [focused]);

  // Trocar o mês pelos botões não move o dia ativo: se ele saiu da vista, o Tab entra pelo dia
  // escolhido (quando está à vista) ou pelo dia 1, para o calendário nunca ficar sem dia focável.
  const inView = (d: Date) => d >= view && d < addMonths(view, numberOfMonths);
  const today = startOfDay(new Date());
  const minD = min ? startOfDay(min) : null;
  const maxD = max ? startOfDay(max) : null;
  const outOfRange = (d: Date) => (minD && d < minD) || (maxD && d > maxD) || false;
  // Dia desligado pelo consumidor: continua focável (aria-disabled), ao contrário de min/max (disabled nativo).
  const isOff = (d: Date) => !!isDateDisabled?.(startOfDay(d));
  const isDisabled = (d: Date) => outOfRange(d) || isOff(d);
  // Sem dia ativo nem escolha à vista, o Tab entra pelo dia 1, preso ao limite: o dia 1 antes de `min` é disabled e a grade ficava sem dia focável.
  const clampToRange = (d: Date) => (minD && d < minD ? minD : maxD && d > maxD ? maxD : d);
  const tabDay = inView(focused) ? focused : anchor && inView(anchor) ? anchor : clampToRange(view);

  const weekdays = useMemo(() => {
    const base = new Date(2024, 0, 7); // domingo
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + ((i + weekStartsOn) % 7));
      return new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(d);
    });
  }, [locale, weekStartsOn]);

  // Só com `dayInfo`: o nome do dia começa pelo que se vê (número e conteúdo, WCAG 2.5.3) e termina na data por extenso.
  const hasInfo = typeof dayInfo === "function";
  const dayName = useMemo(
    () => (hasInfo ? new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : null),
    [locale, hasInfo]
  );
  const toneClass: Record<CalendarDayTone, string | undefined> = {
    default: undefined,
    positive: styles.infoPositive,
    muted: styles.infoMuted,
  };

  function setView(next: Date) {
    if (!month) setViewInternal(next);
    onMonthChange?.(next);
  }

  function select(d: Date) {
    if (isDisabled(d)) return;
    const day = startOfDay(d);
    setFocused(day);

    if (mode === "single") {
      if (value === undefined) setSingleInternal(day);
      onChange?.(day);
      return;
    }
    // range
    let next: DateRange;
    if (!range.start || (range.start && range.end)) {
      next = { start: day, end: null }; // (re)inicia
    } else if (day < range.start) {
      next = { start: day, end: null }; // clicou antes → novo início
    } else {
      next = { start: range.start, end: day }; // fecha intervalo
    }
    if (value === undefined) setRangeInternal(next);
    onChange?.(next);
  }

  // O dia ativo não sai de min/max: dia fora do limite é disabled nativo, não recebe foco, e o foco caía no body.
  const clampDay = clampToRange;
  // As setas de mês param no limite: uma vista só com dias fora de min/max deixava a grade sem dia focável.
  const canPrev = !minD || view > firstOfMonth(minD);
  const canNext = !maxD || addMonths(view, numberOfMonths) <= maxD;
  function moveFocus(deltaDays: number) {
    const raw = new Date(focused);
    raw.setDate(focused.getDate() + deltaDays);
    const next = clampDay(raw);
    keyMoved.current = true;
    setFocused(next);
    // Avançando, o mês do dia fica por último na vista: com dois meses e `max` no meio, o seguinte seria todo desligado.
    if (next < firstOfMonth(view)) setView(firstOfMonth(next));
    else if (next >= addMonths(view, numberOfMonths)) setView(addMonths(firstOfMonth(next), 1 - numberOfMonths));
  }
  // PageUp e PageDown levam o dia ativo um mês, no mesmo número quando o mês o tem (31 de janeiro vai a 28 de
  // fevereiro). Trocar só a vista deixava o foco numa célula que sumiu.
  function moveMonth(delta: number) {
    const target = addMonths(firstOfMonth(focused), delta);
    const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    const next = clampDay(new Date(target.getFullYear(), target.getMonth(), Math.min(focused.getDate(), last)));
    keyMoved.current = true;
    setFocused(next);
    if (next < firstOfMonth(view) || next >= addMonths(view, numberOfMonths)) setView(firstOfMonth(next) < view ? firstOfMonth(next) : addMonths(firstOfMonth(next), 1 - numberOfMonths));
  }
  function onKeyDown(e: React.KeyboardEvent) {
    const key = inlineKey(e);
    switch (key) {
      case "ArrowLeft": e.preventDefault(); moveFocus(-1); break;
      case "ArrowRight": e.preventDefault(); moveFocus(1); break;
      case "ArrowUp": e.preventDefault(); moveFocus(-7); break;
      case "ArrowDown": e.preventDefault(); moveFocus(7); break;
      case "PageUp": e.preventDefault(); moveMonth(-1); break;
      case "PageDown": e.preventDefault(); moveMonth(1); break;
      case "Enter": case " ": e.preventDefault(); select(focused); break;
    }
  }

  // preview do fim do intervalo enquanto passa o mouse
  const previewEnd = mode === "range" && range.start && !range.end ? hover : null;

  function dayState(d: Date) {
    if (mode === "single") {
      return { isSel: sameDay(d, single), isStart: false, isEnd: false, inBand: false };
    }
    const { start, end } = range;
    const effEnd = end ?? previewEnd;
    const lo = start;
    const hi = effEnd && start && effEnd < start ? start : effEnd;
    const isStart = sameDay(d, start);
    const isEnd = sameDay(d, end) || (!end && sameDay(d, previewEnd));
    const inBand = !!lo && !!hi && d > startOfDay(lo) && d < startOfDay(hi);
    return { isSel: isStart || isEnd, isStart, isEnd, inBand };
  }

  function renderMonth(base: Date, mi: number) {
    const monthLabel = (() => {
      const format = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
      const s = monthLabelStyle === "compact"
        ? format.formatToParts(base).filter((part) => part.type === "month" || part.type === "year").map((part) => part.value).join(" ")
        : format.format(base);
      return s.charAt(0).toUpperCase() + s.slice(1);
    })();
    const first = firstOfMonth(base);
    const offset = (first.getDay() - weekStartsOn + 7) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - offset);
    const daysInMonth = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    const cellCount = fixedWeeks ? 42 : Math.ceil((offset + daysInMonth) / 7) * 7;
    const cells = Array.from({ length: cellCount }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });

    return (
      <div className={styles.month} key={mi}>
        <div className={styles.head}>
          {mi === 0 ? (
            <button type="button" className={styles.nav} aria-label={m.previousMonth} aria-disabled={!canPrev || undefined} onClick={() => canPrev && setView(addMonths(view, -1))}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            </button>
          ) : <span className={styles.navSpacer} />}
          <span className={styles.monthLabel}>{monthLabel}</span>
          {mi === numberOfMonths - 1 ? (
            <button type="button" className={styles.nav} aria-label={m.nextMonth} aria-disabled={!canNext || undefined} onClick={() => canNext && setView(addMonths(view, 1))}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          ) : <span className={styles.navSpacer} />}
        </div>

        <div className={styles.weekRow} aria-hidden="true">
          {weekdays.map((w, i) => <span key={i} className={styles.weekday}>{w}</span>)}
        </div>

        <div className={styles.grid} role="grid" aria-label={monthLabel} onKeyDown={onKeyDown}>
          {Array.from({ length: cells.length / 7 }, (_, row) => row).map((row) => {
          // Side by side, a week made only of the next month's days stays in place, so both grids keep
          // six rows and the card does not jump, but it is hidden as a whole: a row with no visible
          // cell broke the grid for a screen reader.
          const empty = numberOfMonths > 1 && !cells.slice(row * 7, row * 7 + 7).some((d) => d.getMonth() === base.getMonth());
          return (
          <div key={row} role={empty ? "presentation" : "row"} aria-hidden={empty || undefined} className={styles.row}>
          {cells.slice(row * 7, row * 7 + 7).map((d) => {
            const outside = d.getMonth() !== base.getMonth();
            const disabled = outOfRange(d);
            const off = !disabled && isOff(d);
            const isToday = sameDay(d, today);
            const isFocused = sameDay(d, tabDay);
            const { isSel, isStart, isEnd, inBand } = dayState(d);
            const info = dayInfo && !outside ? dayInfo(d) : undefined;
            return (
              <button
                key={d.toISOString()}
                type="button"
                role="gridcell"
                tabIndex={isFocused ? 0 : -1}
                aria-selected={isSel}
                aria-current={isToday ? "date" : undefined}
                aria-label={dayName ? (info ? `${d.getDate()}, ${info.label ?? info.text}, ${dayName.format(d)}` : dayName.format(d)) : undefined}
                disabled={disabled}
                aria-disabled={off || undefined}
                className={cn(
                  styles.day,
                  outside && styles.outside,
                  outside && numberOfMonths > 1 && styles.outsideHidden,
                  inBand && styles.inBand,
                  isSel && styles.selected,
                  isStart && mode === "range" && styles.rangeStart,
                  isEnd && mode === "range" && styles.rangeEnd,
                  isToday && !isSel && styles.today,
                  (disabled || off) && styles.disabled,
                  off && styles.unavailable
                )}
                onClick={() => select(d)}
                onMouseEnter={() => mode === "range" && setHover(off ? null : d)}
                onFocus={() => setFocused(d)}
              >
                {hasInfo ? (
                  <span className={cn(styles.dayNum, styles.dayNumInfo)}>
                    <span>{d.getDate()}</span>{" "}
                    <span className={cn(styles.info, info && toneClass[info.tone ?? "default"])} aria-hidden="true">
                      {info?.text}
                    </span>
                  </span>
                ) : (
                  <span className={styles.dayNum}>{d.getDate()}</span>
                )}
              </button>
            );
          })}
          </div>
          );
          })}
        </div>
      </div>
    );
  }

  const months = Array.from({ length: numberOfMonths }, (_, i) => addMonths(view, i));

  return (
    <div
      ref={wrapRef}
      className={cn(styles.wrap, numberOfMonths > 1 && styles.wrapMulti, hasInfo && styles.withInfo, className)}
      onMouseLeave={() => setHover(null)}
    >
      {months.map((m, i) => renderMonth(m, i))}
    </div>
  );
}
