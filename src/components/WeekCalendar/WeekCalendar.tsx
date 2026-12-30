"use client";
import { forwardRef, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, KeyboardEvent, MouseEvent, PointerEvent } from "react";
import type {
  WeekCalendarChange,
  WeekCalendarCoreProps,
  WeekCalendarDate,
  WeekCalendarEvent,
  WeekCalendarSlot,
  WeekCalendarTone,
} from "../../contracts/week-calendar";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale, LocaleOverride } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import {
  addDays,
  addMinutes,
  daysBetween,
  layoutDay,
  localeFirstDay,
  minutesOfDay,
  moveEvent,
  resizeEvent,
  sameDay,
  snap,
  startOfDay,
  startOfWeek,
  toDate,
} from "./weekMath";
import type { WeekBounds } from "./weekMath";
import styles from "./WeekCalendar.module.css";

export type { WeekCalendarChange, WeekCalendarDate, WeekCalendarEvent, WeekCalendarSlot, WeekCalendarTone };

/** Props for the WeekCalendar component. */
export interface WeekCalendarProps extends WeekCalendarCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {}

type Preview = { id: string; start: Date; end: Date; source: "pointer" | "keyboard" };
type Drag = { id: string; mode: "move" | "resize"; pointerId: number; x: number; y: number; start: Date; end: Date; moved: boolean; cancelled: boolean };

/** Relógio do dispositivo, de minuto em minuto, só quando `now` não vem de fora. */
function useClock(enabled: boolean) {
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => setClock(new Date()), 60000);
    return () => clearInterval(timer);
  }, [enabled]);
  return clock;
}

/**
 * WeekCalendar: grade de horários da semana, um dia por coluna e uma linha por hora. Eventos ficam
 * na hora de início e fim, os que se cruzam ficam em cascata, e a linha "agora" marca a
 * hora no dia de hoje. Arrastar move (dia e hora) e a borda de baixo estende, no passo de `step`; no
 * teclado, as setas movem, Shift + setas estendem, Enter confirma e Esc cancela, com o novo horário
 * anunciado numa região live. Em tela estreita a grade rola de lado com o cabeçalho e as horas fixos.
 */
export const WeekCalendar = forwardRef<HTMLDivElement, WeekCalendarProps>(function WeekCalendar(props, ref) {
  return (
    <LocaleOverride locale={props.locale}>
      <WeekCalendarScoped {...props} ref={ref} />
    </LocaleOverride>
  );
});

/** O corpo do WeekCalendar, já dentro do idioma da prop `locale`. */
const WeekCalendarScoped = forwardRef<HTMLDivElement, WeekCalendarProps>(function WeekCalendarScoped(
  { locale: _locale,
    events,
    weekStart: weekStartProp,
    dayCount = 7,
    startHour: startHourProp = 8,
    endHour: endHourProp = 20,
    step = 15,
    now: nowProp,
    onEventChange,
    onEventSelect,
    onSlotSelect,
    label,
    className,
    style,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("weekCalendar", enMessages.weekCalendar);
  const locale = useLocale();
  const id = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [activeSlot, setActiveSlot] = useState<{ row: number; col: number }>({ row: 0, col: 0 });

  const startHour = Math.max(0, Math.min(23, Math.floor(startHourProp)));
  const endHour = Math.max(startHour + 1, Math.min(24, Math.ceil(endHourProp)));
  const hours = endHour - startHour;
  const days = Math.max(1, Math.floor(dayCount));
  const clock = useClock(nowProp === undefined);
  const now = nowProp === null ? null : nowProp === undefined ? clock : toDate(nowProp);
  const weekStart = useMemo(
    () => startOfDay(weekStartProp != null ? toDate(weekStartProp) : startOfWeek(now ?? new Date(), localeFirstDay(locale))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [weekStartProp instanceof Date ? weekStartProp.getTime() : weekStartProp, locale],
  );
  const bounds: WeekBounds = { weekStart, dayCount: days, startHour, endHour, step };
  const dayList = Array.from({ length: days }, (_, i) => addDays(weekStart, i));
  const todayIndex = now ? dayList.findIndex((d) => sameDay(d, now)) : -1;

  const fmt = useMemo(() => {
    const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
    const hour = new Intl.DateTimeFormat(locale, { hour: "numeric" });
    return {
      time,
      hour,
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      dayNumber: new Intl.DateTimeFormat(locale, { day: "numeric" }),
      dayLong: new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }),
      range: (a: Date, b: Date) => {
        const ranged = time as Intl.DateTimeFormat & { formatRange?: (from: Date, to: Date) => string };
        return ranged.formatRange ? ranged.formatRange(a, b) : `${time.format(a)} – ${time.format(b)}`;
      },
    };
  }, [locale]);

  const parsed = useMemo(
    () =>
      events.map((event) => {
        const start = toDate(event.start);
        const end = toDate(event.end);
        return { event, start, end: end > start ? end : addMinutes(start, step) };
      }),
    [events, step],
  );
  const timesOf = (eventId: string) => {
    if (preview?.id === eventId) return { start: preview.start, end: preview.end };
    const found = parsed.find((p) => p.event.id === eventId)!;
    return { start: found.start, end: found.end };
  };

  // Cada evento: dia, minutos na grade e coluna entre os que se cruzam no mesmo dia.
  const placed = useMemo(() => {
    const byDay = new Map<number, { id: string; start: number; end: number }[]>();
    for (const p of parsed) {
      const { start, end } = preview?.id === p.event.id ? preview : p;
      const day = daysBetween(weekStart, start);
      if (day < 0 || day >= days) continue;
      const from = Math.max(0, minutesOfDay(start) - startHour * 60);
      const sameDayEnd = sameDay(start, end) ? minutesOfDay(end) : 24 * 60;
      const to = Math.min(hours * 60, sameDayEnd - startHour * 60);
      if (to <= 0 || from >= hours * 60) continue;
      const list = byDay.get(day) ?? [];
      list.push({ id: p.event.id, start: from, end: Math.max(to, from + 1) });
      byDay.set(day, list);
    }
    const out = new Map<string, { day: number; start: number; end: number; column: number; columns: number }>();
    for (const [day, list] of byDay) for (const item of layoutDay(list)) out.set(item.id, { ...item, day });
    return out;
  }, [parsed, preview, weekStart, days, startHour, hours]);

  const ordered = parsed
    .filter((p) => placed.has(p.event.id))
    .sort((a, b) => {
      const pa = placed.get(a.event.id)!;
      const pb = placed.get(b.event.id)!;
      return pa.day - pb.day || pa.start - pb.start || pa.column - pb.column;
    });

  const movable = (event: WeekCalendarEvent) => Boolean(onEventChange) && !event.locked;

  const commit = (event: WeekCalendarEvent, next: { start: Date; end: Date }) => {
    const original = parsed.find((p) => p.event.id === event.id)!;
    setPreview(null);
    if (next.start.getTime() === original.start.getTime() && next.end.getTime() === original.end.getTime()) return;
    onEventChange?.(event, { start: next.start, end: next.end });
    setAnnouncement(m.moved(event.title, fmt.dayLong.format(next.start), fmt.range(next.start, next.end)));
  };
  const cancel = (event: WeekCalendarEvent) => {
    setPreview(null);
    setAnnouncement(m.cancelled(event.title));
  };

  // Arrastar: o ponteiro fica preso ao evento; minutos e dias saem da distância andada, no passo.
  const onPointerDown = (event: WeekCalendarEvent, mode: Drag["mode"]) => (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || !movable(event)) return;
    const button = (e.currentTarget.closest("[data-event-id]") as HTMLElement | null) ?? e.currentTarget;
    // No toque, só arrasta o evento já em foco (primeiro toque escolhe): o resto da grade rola.
    if (e.pointerType === "touch" && document.activeElement !== button) return;
    e.stopPropagation();
    const { start, end } = timesOf(event.id);
    drag.current = { id: event.id, mode, pointerId: e.pointerId, x: e.clientX, y: e.clientY, start, end, moved: false, cancelled: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (event: WeekCalendarEvent) => (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    const box = area.current?.getBoundingClientRect();
    if (!d || d.id !== event.id || d.cancelled || d.pointerId !== e.pointerId || !box) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    d.moved = true;
    const hourPx = box.height / hours;
    const minutes = snap((dy / hourPx) * 60, step);
    const next =
      d.mode === "resize"
        ? resizeEvent(d.start, d.end, minutes, bounds)
        : moveEvent(d.start, d.end, Math.round(dx / (box.width / days)), minutes, bounds);
    setPreview({ id: event.id, ...next, source: "pointer" });
  };
  const onPointerUp = (event: WeekCalendarEvent) => (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.id || d.pointerId !== e.pointerId) return;
    drag.current = null;
    if (d.moved) {
      suppressClick.current = true;
      if (!d.cancelled && preview?.id === event.id) commit(event, preview);
      else setPreview(null);
    }
  };
  const onPointerCancel = () => {
    drag.current = null;
    setPreview((p) => (p?.source === "pointer" ? null : p));
  };

  const onKeyDown = (event: WeekCalendarEvent) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const pending = preview?.id === event.id ? preview : null;
    if (e.key === "Escape") {
      if (drag.current?.id === event.id) {
        drag.current.cancelled = true;
        e.preventDefault();
        cancel(event);
      } else if (pending) {
        e.preventDefault();
        cancel(event);
      }
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (pending) commit(event, pending);
      else onEventSelect?.(event);
      return;
    }
    const arrows: Record<string, [number, number]> = { ArrowUp: [0, -step], ArrowDown: [0, step], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const move = arrows[e.key];
    if (!move || !movable(event) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const dayStep = rtl ? -move[0] : move[0];
    const { start, end } = timesOf(event.id);
    let next: { start: Date; end: Date };
    if (e.shiftKey) {
      if (!move[1]) return;
      next = resizeEvent(start, end, move[1], bounds);
    } else next = moveEvent(start, end, dayStep, move[1], bounds);
    setPreview({ id: event.id, ...next, source: "keyboard" });
    setAnnouncement(m.preview(fmt.dayLong.format(next.start), fmt.range(next.start, next.end)));
  };

  const onClick = (event: WeekCalendarEvent) => (e: MouseEvent<HTMLButtonElement>) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (e.detail === 0) return; // Enter e Espaço já tratados no onKeyDown.
    onEventSelect?.(event);
  };

  // Célula vazia: clique na hora (no passo) ou Enter na célula em foco.
  const slotAt = (col: number, row: number, offsetMinutes = 0): WeekCalendarSlot => {
    const start = addMinutes(dayList[col], (startHour + row) * 60 + offsetMinutes);
    const limit = addMinutes(dayList[col], endHour * 60);
    const end = addMinutes(start, 60);
    return { start, end: end > limit ? limit : end };
  };
  const focusSlot = (row: number, col: number) => {
    setActiveSlot({ row, col });
    area.current?.querySelector<HTMLElement>(`[data-slot="${row}-${col}"]`)?.focus();
  };
  const onSlotKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const { row, col } = activeSlot;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const keys: Record<string, [number, number]> = {
      ArrowUp: [row - 1, col],
      ArrowDown: [row + 1, col],
      ArrowLeft: [row, col + (rtl ? 1 : -1)],
      ArrowRight: [row, col + (rtl ? -1 : 1)],
      Home: [row, 0],
      End: [row, days - 1],
      PageUp: [0, col],
      PageDown: [hours - 1, col],
    };
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSlotSelect?.(slotAt(col, row));
      return;
    }
    const target = keys[e.key];
    if (!target) return;
    e.preventDefault();
    focusSlot(Math.max(0, Math.min(hours - 1, target[0])), Math.max(0, Math.min(days - 1, target[1])));
  };

  // Primeira pintura: rola até a hora atual (uma hora antes) e até a coluna de hoje.
  useLayoutEffect(() => {
    const el = scroller.current;
    const grid = area.current;
    if (!el || !grid || !now) return;
    const minutes = minutesOfDay(now) - startHour * 60;
    if (todayIndex >= 0 && minutes > 0 && minutes < hours * 60) {
      const hourPx = grid.offsetHeight / hours;
      const y = grid.offsetTop + ((minutes - 60) / 60) * hourPx;
      if (y > el.clientHeight / 2) el.scrollTop = Math.max(0, y);
    }
    if (todayIndex > 0) {
      const col = grid.querySelector<HTMLElement>(`[data-day-col="${todayIndex}"]`);
      const timeWidth = el.querySelector<HTMLElement>(`.${styles.corner}`)?.offsetWidth ?? 0;
      if (col && col.offsetLeft + col.offsetWidth > el.clientWidth - timeWidth) el.scrollLeft = col.offsetLeft;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart.getTime()]);

  const nowTop = now && todayIndex >= 0 ? minutesOfDay(now) - startHour * 60 : null;
  const slotsInteractive = Boolean(onSlotSelect);
  const name = label ?? m.label;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={name}
      className={cn(styles.root, className)}
      style={{ "--wc-days": days, "--wc-hours": hours, ...style } as CSSProperties}
      {...rest}
    >
      <div ref={scroller} className={styles.scroller}>
        <div className={styles.head} aria-hidden="true">
          <div className={styles.corner} />
          {dayList.map((day, i) => (
            <div key={day.getTime()} className={cn(styles.dayHead, i === todayIndex && styles.today)}>
              <span className={styles.weekday}>{fmt.weekday.format(day)}</span>
              <span className={styles.dayNumber}>{fmt.dayNumber.format(day)}</span>
            </div>
          ))}
        </div>
        <div className={styles.body}>
          <div className={styles.times} aria-hidden="true">
            {Array.from({ length: hours }, (_, i) => (
              <div key={i} className={styles.hour}>
                <span className={styles.hourText}>{fmt.hour.format(addMinutes(weekStart, (startHour + i) * 60))}</span>
              </div>
            ))}
          </div>
          <div ref={area} className={styles.area}>
            {dayList.map((day, i) => (
              <div key={day.getTime()} data-day-col={i} className={cn(styles.dayCol, i === todayIndex && styles.todayCol)} style={{ gridColumn: i + 1 }} />
            ))}
            <div className={styles.layer}>
              {nowTop != null && nowTop >= 0 && nowTop <= hours * 60 && (
                <div
                  className={styles.now}
                  aria-hidden="true"
                  title={m.now(fmt.time.format(now!))}
                  style={{ "--wc-day": todayIndex, "--wc-top": nowTop / 60 } as CSSProperties}
                />
              )}
              {ordered.map(({ event }) => {
                const spot = placed.get(event.id)!;
                const { start, end } = timesOf(event.id);
                const pending = preview?.id === event.id;
                const canMove = movable(event);
                return (
                  <button
                    key={event.id}
                    type="button"
                    data-event-id={event.id}
                    data-tone={event.tone ?? "primary"}
                    data-pending={pending || undefined}
                    aria-describedby={canMove ? `${id}-help` : undefined}
                    className={cn(styles.event, canMove && styles.movable, spot.end - spot.start < 45 && styles.short, spot.columns > 1 && styles.split)}
                    style={
                      {
                        "--wc-day": spot.day,
                        "--wc-top": spot.start / 60,
                        "--wc-height": (spot.end - spot.start) / 60,
                        "--wc-column": spot.column,
                        "--wc-columns": spot.columns,
                      } as CSSProperties
                    }
                    onPointerDown={onPointerDown(event, "move")}
                    onPointerMove={onPointerMove(event)}
                    onPointerUp={onPointerUp(event)}
                    onPointerCancel={onPointerCancel}
                    onKeyDown={onKeyDown(event)}
                    onClick={onClick(event)}
                    onBlur={() => {
                      if (preview?.id === event.id && preview.source === "keyboard") cancel(event);
                    }}
                  >
                    {/* Nome pelo conteúdo: o que se vê (título, hora, detalhe) e, escondidos, as vírgulas e o dia. */}
                    <span className={styles.title}>{event.title}</span>
                    <span className={styles.srOnly}>, </span>
                    <span className={styles.time}>{fmt.range(start, end)}</span>
                    {event.detail && <span className={styles.srOnly}>, </span>}
                    {event.detail && <span className={styles.detail}>{event.detail}</span>}
                    <span className={styles.srOnly}>{`, ${[fmt.dayLong.format(start), event.locked ? m.locked : undefined].filter(Boolean).join(", ")}`}</span>
                    {canMove && (
                      <span
                        className={styles.handle}
                        aria-hidden="true"
                        onPointerDown={onPointerDown(event, "resize")}
                        onPointerMove={onPointerMove(event)}
                        onPointerUp={onPointerUp(event)}
                        onPointerCancel={onPointerCancel}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <div
              role={slotsInteractive ? "grid" : undefined}
              aria-label={slotsInteractive ? m.slots : undefined}
              aria-hidden={slotsInteractive ? undefined : true}
              className={cn(styles.slots, slotsInteractive && styles.slotsInteractive)}
              onKeyDown={slotsInteractive ? onSlotKeyDown : undefined}
            >
              {Array.from({ length: hours }, (_, row) => (
                <div key={row} role={slotsInteractive ? "row" : undefined} className={styles.slotRow}>
                  {dayList.map((day, col) => {
                    const active = slotsInteractive && activeSlot.row === row && activeSlot.col === col;
                    const at = slotAt(col, row);
                    return (
                      <div
                        key={col}
                        role={slotsInteractive ? "gridcell" : undefined}
                        data-slot={`${row}-${col}`}
                        tabIndex={slotsInteractive ? (active ? 0 : -1) : undefined}
                        aria-label={slotsInteractive ? `${fmt.dayLong.format(day)}, ${fmt.time.format(at.start)}` : undefined}
                        className={styles.slot}
                        onFocus={slotsInteractive ? () => setActiveSlot({ row, col }) : undefined}
                        onClick={
                          slotsInteractive
                            ? (e) => {
                                const box = e.currentTarget.getBoundingClientRect();
                                const offset = Math.floor(((e.clientY - box.top) / box.height) * 60 / step) * step;
                                onSlotSelect?.(slotAt(col, row, Math.max(0, Math.min(60 - step, offset))));
                              }
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <span id={`${id}-help`} className={styles.srOnly}>{m.help}</span>
      <span role="status" className={styles.srOnly}>{announcement}</span>
    </div>
  );
});
