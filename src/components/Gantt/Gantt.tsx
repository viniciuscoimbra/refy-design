"use client";
import { forwardRef, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, KeyboardEvent } from "react";
import type { GanttCoreProps, GanttItem, GanttRange, GanttScale, GanttStatus } from "../../contracts/gantt";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import styles from "./Gantt.module.css";

export type { GanttItem, GanttRange, GanttScale, GanttStatus };

/** Props for the Gantt component. */
export interface GanttProps extends GanttCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {}

const DAY_WIDTH: Record<GanttScale, number> = { week: 28, month: 6, quarter: 2 };
// Igual a --gantt-row-height do CSS: as setas de dependência são desenhadas nessa grade.
const ROW_HEIGHT = 40;
const END_PADDING: Record<GanttScale, number> = { week: 2, month: 10, quarter: 30 };

// Datas "YYYY-MM-DD" viram meia-noite local: new Date("2026-03-03") seria UTC e cairia no dia 2 no Brasil.
function parseDay(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
const addDays = (date: Date, n: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const daysBetween = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 86400000);
function startOfUnit(date: Date, scale: GanttScale) {
  if (scale === "week") return addDays(date, -((date.getDay() + 6) % 7));
  if (scale === "month") return new Date(date.getFullYear(), date.getMonth(), 1);
  return new Date(date.getFullYear(), date.getMonth() - (date.getMonth() % 3), 1);
}
function nextUnit(date: Date, scale: GanttScale) {
  if (scale === "week") return addDays(date, 7);
  return new Date(date.getFullYear(), date.getMonth() + (scale === "month" ? 1 : 3), 1);
}
function localISO(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

type Row =
  | { kind: "group"; key: string; name: string; count: number; level: 1 }
  | { kind: "item"; key: string; item: GanttItem; level: 1 | 2; group?: string };

const chevron = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 4 4 4-4 4" />
  </svg>
);

/**
 * Gantt: roadmap com a lista de itens à esquerda e a linha do tempo à direita, como no Linear e no
 * GitHub Projects. É um `treegrid`: setas andam entre as linhas, → e ← abrem e fecham grupos, Enter
 * abre o item. Cada linha tem nome completo ("Lançamento beta, 3 de março a 21 de março, 60%
 * concluído, atrasado"). A linha do tempo rola de lado dentro do componente, com os nomes fixos.
 */
export const Gantt = forwardRef<HTMLDivElement, GanttProps>(function Gantt(
  { items, scale = "month", range, today, onItemClick, defaultCollapsed, selectedId, label, className, style, ...rest },
  ref,
) {
  const m = useComponentMessages("gantt", enMessages.gantt);
  const locale = useLocale();
  const markerId = `gantt-arrow-${useId().replace(/:/g, "")}`;
  const scroller = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set(defaultCollapsed));
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const dayWidth = DAY_WIDTH[scale];

  // Começo e fim do eixo: o pedido em `range`, ou dos itens arredondado para colunas inteiras.
  const axis = useMemo(() => {
    const starts = items.map((i) => parseDay(i.start));
    const ends = items.map((i) => parseDay(i.end));
    const fallback = today ? parseDay(today) : new Date();
    const first = range ? parseDay(range.start) : startOfUnit(starts.length ? new Date(Math.min(...starts.map(Number))) : fallback, scale);
    const lastDay = range ? parseDay(range.end) : ends.length ? new Date(Math.max(...ends.map(Number))) : fallback;
    // Sem `range`, sobra um pouco depois do último dia para o marco e a porcentagem não colarem na borda.
    const end = range ? addDays(lastDay, 1) : nextUnit(startOfUnit(addDays(lastDay, END_PADDING[scale]), scale), scale);
    const units: { start: number; width: number; date: Date }[] = [];
    for (let cursor = startOfUnit(first, scale); cursor < end; cursor = nextUnit(cursor, scale)) {
      const from = Math.max(0, daysBetween(first, cursor));
      const to = Math.min(daysBetween(first, end), daysBetween(first, nextUnit(cursor, scale)));
      if (to > from) units.push({ start: from, width: to - from, date: cursor });
    }
    return { origin: first, days: Math.max(1, daysBetween(first, end)), units };
  }, [items, range, scale, today]);

  const rows = useMemo(() => {
    const out: Row[] = [];
    const seen = new Set<string>();
    const hasGroups = items.some((i) => i.group);
    for (const item of items) {
      if (!item.group) {
        out.push({ kind: "item", key: `i:${item.id}`, item, level: 1 });
        continue;
      }
      if (seen.has(item.group)) continue;
      seen.add(item.group);
      const members = items.filter((i) => i.group === item.group);
      out.push({ kind: "group", key: `g:${item.group}`, name: item.group, count: members.length, level: 1 });
      for (const member of members) out.push({ kind: "item", key: `i:${member.id}`, item: member, level: hasGroups ? 2 : 1, group: item.group });
    }
    return out;
  }, [items]);
  const visible = rows.filter((row) => row.kind === "group" || !row.group || !collapsed.has(row.group));
  const activeKey = visible.some((r) => r.key === focusKey) ? focusKey : (visible[0]?.key ?? null);

  const monthDay = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" });
  const monthDayYear = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" });
  const unitLabel = (date: Date) => {
    if (scale === "quarter") return m.quarter(Math.floor(date.getMonth() / 3) + 1, date.getFullYear());
    if (scale === "month") return new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }).format(date);
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
  };

  const geometry = (item: GanttItem) => {
    const start = daysBetween(axis.origin, parseDay(item.milestone ? item.end : item.start));
    const end = daysBetween(axis.origin, parseDay(item.end)) + 1;
    const left = Math.max(0, Math.min(axis.days, start)) * dayWidth;
    const right = Math.max(0, Math.min(axis.days, end)) * dayWidth;
    return { left, width: Math.max(right - left, 0), center: (start + 0.5) * dayWidth };
  };

  const byId = new Map(items.map((i) => [i.id, i]));
  const itemName = (item: GanttItem) => {
    const start = parseDay(item.start);
    const end = parseDay(item.end);
    const fmt = start.getFullYear() === end.getFullYear() ? monthDay : monthDayYear;
    const status = m.status[item.status ?? "planned"];
    const parts = item.milestone
      ? [item.label, m.milestone, fmt.format(end), status]
      : [item.label, m.range(fmt.format(start), fmt.format(end)), ...(item.progress != null ? [m.progress(Math.round(item.progress))] : []), status];
    if (item.owner) parts.push(m.owner(item.owner));
    const after = (item.dependsOn ?? []).map((id) => byId.get(id)?.label).filter((v): v is string => Boolean(v));
    if (after.length) parts.push(m.after(after));
    return parts.join(", ");
  };

  const toggle = (group: string) =>
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });

  const focusRow = (key: string) => {
    setFocusKey(key);
    body.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`)?.focus();
  };

  // A linha do tempo rola de lado para mostrar a barra da linha em foco (os nomes ficam fixos).
  const reveal = (row: Row) => {
    const el = scroller.current;
    if (!el || row.kind !== "item") return;
    const nameWidth = el.querySelector<HTMLElement>("[role='rowheader']")?.offsetWidth ?? 0;
    const { left, width } = geometry(row.item);
    const view = el.clientWidth - nameWidth;
    if (left < el.scrollLeft || left + Math.min(width, view) > el.scrollLeft + view) el.scrollLeft = Math.max(0, left - 16);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = visible.findIndex((r) => r.key === activeKey);
    const row = visible[index];
    if (!row) return;
    let next: Row | undefined;
    switch (event.key) {
      case "ArrowDown": next = visible[index + 1]; break;
      case "ArrowUp": next = visible[index - 1]; break;
      case "Home": next = visible[0]; break;
      case "End": next = visible[visible.length - 1]; break;
      case "ArrowRight":
        if (row.kind === "group") {
          if (collapsed.has(row.name)) toggle(row.name);
          else next = visible[index + 1];
        }
        break;
      case "ArrowLeft":
        if (row.kind === "group") {
          if (!collapsed.has(row.name)) toggle(row.name);
        } else if (row.group) next = visible.find((r) => r.kind === "group" && r.name === row.group);
        break;
      case "Enter":
      case " ":
        if (row.kind === "group") toggle(row.name);
        else onItemClick?.(row.item);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (next) focusRow(next.key);
  };

  const rowIndex = new Map(visible.map((r, i) => [r.key, i]));
  const todayX = today === null ? null : (() => {
    const offset = daysBetween(axis.origin, today ? parseDay(today) : parseDay(localISO(new Date())));
    return offset >= 0 && offset < axis.days ? (offset + 0.5) * dayWidth : null;
  })();
  const timelineWidth = axis.days * dayWidth;

  // Na primeira pintura, se "Hoje" ficar fora da vista, a linha do tempo rola até ele.
  useEffect(() => {
    const el = scroller.current;
    if (!el || todayX == null) return;
    const nameWidth = el.querySelector<HTMLElement>("[role='rowheader']")?.offsetWidth ?? 0;
    const view = el.clientWidth - nameWidth;
    if (todayX > view - 24) el.scrollLeft = Math.max(0, todayX - view / 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale]);
  // Rótulos de mês/semana/trimestre: ficam no começo da parte visível da coluna (como um sticky dentro
  // da área que rola) e somem quando não cabem inteiros, em vez de aparecerem cortados na borda.
  const placeLabels = () => {
    const el = scroller.current;
    if (!el) return;
    const nameWidth = el.querySelector<HTMLElement>("[role='rowheader'], [role='columnheader']")?.offsetWidth ?? 0;
    const from = el.scrollLeft;
    const to = from + el.clientWidth - nameWidth;
    el.querySelectorAll<HTMLElement>("[data-unit-start]").forEach((unit) => {
      const text = unit.firstElementChild as HTMLElement | null;
      if (!text) return;
      const start = Number(unit.dataset.unitStart);
      const end = start + unit.offsetWidth;
      const pad = parseFloat(getComputedStyle(unit).paddingLeft) || 0;
      const room = Math.min(end, to) - Math.max(start, from) - pad * 2;
      const shift = Math.max(0, Math.min(from - start, unit.offsetWidth - text.offsetWidth - pad * 2));
      text.style.transform = shift > 0 ? `translateX(${shift}px)` : "";
      text.style.visibility = room >= text.offsetWidth ? "" : "hidden";
    });
  };
  useLayoutEffect(placeLabels);
  useEffect(() => {
    const el = scroller.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => placeLabels());
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length > 0]);
  const statuses = [...new Set(items.map((i) => i.status ?? "planned"))];
  const statusOrder: GanttStatus[] = ["planned", "on-track", "at-risk", "late", "done"];

  // Setas de dependência: do fim do item anterior ao começo do seguinte, em cotovelo.
  const arrows: { key: string; x1: number; x2: number; from: number; to: number }[] = [];
  for (const row of visible) {
    if (row.kind !== "item") continue;
    for (const id of row.item.dependsOn ?? []) {
      const from = rowIndex.get(`i:${id}`);
      const pred = byId.get(id);
      if (from == null || !pred) continue;
      const a = geometry(pred);
      const b = geometry(row.item);
      const x1 = pred.milestone ? a.center + 6 : a.left + a.width;
      const x2 = row.item.milestone ? b.center - 7 : b.left;
      arrows.push({ key: `${id}>${row.item.id}`, x1, x2, from, to: rowIndex.get(row.key)! });
    }
  }

  return (
    <div ref={ref} className={cn(styles.root, className)} style={style} {...rest}>
      {items.length === 0 ? (
        <p className={styles.empty}>{m.empty}</p>
      ) : (
        <div ref={scroller} className={styles.scroller} onScroll={placeLabels}>
          <div
            role="treegrid"
            aria-label={label ?? m.label}
            aria-readonly="true"
            className={styles.grid}
            style={{ "--gantt-timeline-width": `${timelineWidth}px` } as CSSProperties}
            onKeyDown={onKeyDown}
          >
            <div role="rowgroup" className={styles.head}>
              <div role="row" className={styles.headRow}>
                <div role="columnheader" className={styles.nameHead}>{m.items}</div>
                <div role="columnheader" className={styles.timeHead}>
                  {axis.units.map((unit) => (
                    <span key={unit.date.getTime()} className={styles.unit} data-unit-start={unit.start * dayWidth} style={{ left: unit.start * dayWidth, width: unit.width * dayWidth }}>
                      <span className={styles.unitText}>{unitLabel(unit.date)}</span>
                    </span>
                  ))}
                  {todayX != null && (
                    <span className={styles.todayLabel} style={{ left: todayX }}>{m.today}</span>
                  )}
                </div>
              </div>
            </div>
            <div ref={body} role="rowgroup" className={styles.body}>
              <div className={cn(styles.overlay, styles.lines)} aria-hidden="true">
                {axis.units.slice(1).map((unit) => (
                  <span key={unit.date.getTime()} className={styles.gridLine} style={{ left: unit.start * dayWidth }} />
                ))}
              </div>
              <div className={styles.overlay} aria-hidden="true">
                {todayX != null && <span className={styles.todayLine} style={{ left: todayX }} />}
                {arrows.length > 0 && (
                  <svg className={styles.arrows} width={timelineWidth} height="100%">
                    <defs>
                      <marker id={markerId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                        <path d="M0 0 8 4 0 8z" className={styles.arrowHead} />
                      </marker>
                    </defs>
                    {arrows.map(({ key, ...arrow }) => (
                      <ArrowPath key={key} {...arrow} marker={markerId} />
                    ))}
                  </svg>
                )}
              </div>
              {visible.map((row) => {
                const active = row.key === activeKey;
                if (row.kind === "group") {
                  const open = !collapsed.has(row.name);
                  return (
                    <div
                      key={row.key}
                      role="row"
                      data-key={row.key}
                      aria-level={1}
                      aria-expanded={open}
                      aria-label={m.group(row.name, row.count)}
                      tabIndex={active ? 0 : -1}
                      className={cn(styles.row, styles.groupRow)}
                      onFocus={() => setFocusKey(row.key)}
                      onClick={() => toggle(row.name)}
                    >
                      <div role="rowheader" className={styles.nameCell}>
                        <span className={cn(styles.twisty, open && styles.open)}>{chevron}</span>
                        <span className={styles.label}>{row.name}</span>
                        <span className={styles.count} aria-hidden="true">{row.count}</span>
                      </div>
                      <div role="gridcell" className={styles.track} />
                    </div>
                  );
                }
                const { item } = row;
                const g = geometry(item);
                const status = item.status ?? "planned";
                const name = itemName(item);
                return (
                  <div
                    key={row.key}
                    role="row"
                    data-key={row.key}
                    aria-level={row.level}
                    aria-label={name}
                    aria-selected={selectedId === undefined ? undefined : item.id === selectedId}
                    tabIndex={active ? 0 : -1}
                    className={cn(styles.row, onItemClick && styles.clickable, item.id === selectedId && styles.selected)}
                    onFocus={() => {
                      setFocusKey(row.key);
                      reveal(row);
                    }}
                    onClick={() => onItemClick?.(item)}
                  >
                    <div role="rowheader" className={cn(styles.nameCell, row.level === 2 && styles.nested)}>
                      <span className={styles.label}>{item.label}</span>
                      {item.owner && <span className={styles.owner}>{item.owner}</span>}
                    </div>
                    <div role="gridcell" className={styles.track} aria-label={name}>
                      {item.milestone ? (
                        <span className={cn(styles.milestone, styles[toneClass(status)])} style={{ left: g.center }} aria-hidden="true" />
                      ) : (
                        <span className={cn(styles.bar, styles[toneClass(status)])} style={{ left: g.left, width: g.width }} aria-hidden="true">
                          {item.progress != null && <span className={styles.progress} style={{ width: `${Math.max(0, Math.min(100, item.progress))}%` }} />}
                        </span>
                      )}
                      {!item.milestone && item.progress != null && (
                        <span className={styles.percent} style={{ left: g.left + g.width }} aria-hidden="true">
                          {new Intl.NumberFormat(locale, { style: "percent" }).format(Math.max(0, Math.min(100, item.progress)) / 100)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {items.length > 0 && (
        <ul className={styles.legend} aria-label={m.legend}>
          {statusOrder.filter((s) => statuses.includes(s)).map((s) => (
            <li key={s} className={styles.legendItem}>
              <span className={cn(styles.swatch, styles[toneClass(s)])} aria-hidden="true" />
              <span className={styles.legendText}>{m.status[s]}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});

function toneClass(status: GanttStatus) {
  return ({ planned: "planned", "on-track": "onTrack", "at-risk": "atRisk", late: "late", done: "done" } as const)[status];
}

function ArrowPath({ x1, x2, from, to, marker }: { x1: number; x2: number; from: number; to: number; marker: string }) {
  const h = ROW_HEIGHT;
  const y1 = (from + 0.5) * h;
  const y2 = (to + 0.5) * h;
  const d = x2 - 10 >= x1 + 4
    ? `M${x1} ${y1} H${x2 - 10} V${y2} H${x2}`
    : `M${x1} ${y1} h8 V${y2 - h / 2 * Math.sign(y2 - y1 || 1)} H${x2 - 10} V${y2} H${x2}`;
  return <path d={d} className={styles.arrow} markerEnd={`url(#${marker})`} />;
}
