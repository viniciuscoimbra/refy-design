"use client";
import { forwardRef, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent } from "react";
import type { Seat, SeatAssignments, SeatCategory, SeatCategoryTone, SeatMapCoreProps, SeatMapVariant, SeatPassenger, SeatRow, SeatStatus } from "../../contracts/seat-map";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import styles from "./SeatMap.module.css";
import { dropAdjacent, pickAdjacent } from "./seatAdjacency";

export type { Seat, SeatAssignments, SeatCategory, SeatCategoryTone, SeatMapVariant, SeatPassenger, SeatRow, SeatStatus };

/** Props for the SeatMap component. */
export interface SeatMapProps extends SeatMapCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange" | "defaultValue"> {}

type Position = { row: number; col: number };

const icons = {
  occupied: <path d="m5 5 10 10M15 5 5 15" />,
  blocked: <path d="M4.5 15.5 15.5 4.5" />,
  selected: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
};
const icon = (kind: keyof typeof icons) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={styles.icon}>
    {icons[kind]}
  </svg>
);

/** Column names taken from the seat labels of the first row that has a seat there ("12C" in row "12" gives "C"). */
function columnLabels(rows: SeatRow[]) {
  const width = Math.max(0, ...rows.map((r) => r.seats.length));
  const labels: (string | null)[] = [];
  for (let col = 0; col < width; col++) {
    const row = rows.find((r) => r.seats[col]);
    if (!row) { labels.push(null); continue; }
    const seat = row.seats[col]!;
    const rest = seat.label.startsWith(row.label) ? seat.label.slice(row.label.length) : seat.label.endsWith(row.label) ? seat.label.slice(0, -row.label.length) : "";
    if (!rest) return null;
    labels.push(rest);
  }
  return labels;
}

/**
 * SeatMap: assentos de avião ou de cinema, com corredores, fileiras, categorias com preço e legenda.
 * É um `grid` com um só ponto de Tab: as setas andam entre os assentos e pulam o corredor, Enter ou
 * Espaço escolhe. Cada assento tem nome completo ("Assento 12C, corredor, Conforto, R$ 45,
 * disponível"); ocupado e bloqueado têm marca, além da cor, e não podem ser escolhidos. A contagem
 * de escolhidos é anunciada numa região live.
 */
export const SeatMap = forwardRef<HTMLDivElement, SeatMapProps>(function SeatMap(
  {
    rows, categories = [], variant = "plane", value, defaultValue, onChange, max, adjacent = false, formatPrice, label, className,
    passengers, assignments, defaultAssignments, onAssignmentsChange, activePassenger, onActivePassengerChange,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("seatMap", enMessages.seatMap);
  const locale = useLocale();
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  // Com passageiros, a fonte é quem senta onde; os assentos escolhidos saem dela, na ordem dos passageiros.
  const seated = passengers && passengers.length > 0 ? passengers : null;
  const [innerAssign, setInnerAssign] = useState<SeatAssignments>(defaultAssignments ?? {});
  const assigned = assignments ?? innerAssign;
  const ownerOf = (seatId: string) => seated?.find((p) => assigned[p.id] === seatId);
  const seatsOf = (map: SeatAssignments) => (seated ?? []).flatMap((p) => (map[p.id] ? [map[p.id]] : []));
  const firstFree = (map: SeatAssignments, after = -1) => {
    if (!seated) return undefined;
    for (let i = 1; i <= seated.length; i++) {
      const p = seated[(after + i) % seated.length];
      if (!map[p.id]) return p.id;
    }
    return undefined;
  };
  const [innerActive, setInnerActive] = useState<string | undefined>(undefined);
  const activeId = (() => {
    const wanted = activePassenger ?? innerActive;
    if (seated?.some((p) => p.id === wanted)) return wanted;
    return firstFree(assigned) ?? seated?.[0]?.id;
  })();
  const selected = seated ? seatsOf(assigned) : (value ?? inner);
  const [notice, setNotice] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const firstSeat = (() => {
    for (let row = 0; row < rows.length; row++) {
      const col = rows[row].seats.findIndex(Boolean);
      if (col >= 0) return { row, col };
    }
    return null;
  })();
  const [focus, setFocus] = useState<Position | null>(null);
  const active = focus && rows[focus.row]?.seats[focus.col] ? focus : firstSeat;

  const byCategory = new Map(categories.map((c) => [c.id, c]));
  const price = (n: number) => (formatPrice ? formatPrice(n) : new Intl.NumberFormat(locale).format(n));
  const allSeats = rows.flatMap((r) => r.seats.filter((s): s is Seat => Boolean(s)));
  const labelsOf = (ids: string[]) => allSeats.filter((s) => ids.includes(s.id)).map((s) => s.label);
  const columns = columnLabels(rows);

  const seatName = (seat: Seat, row: SeatRow, col: number) => {
    const parts = [m.seat(seat.label)];
    const aisle = row.seats[col - 1] === null || row.seats[col + 1] === null;
    const window = variant === "plane" && (col === 0 || col === row.seats.length - 1);
    if (window) parts.push(m.window);
    else if (aisle) parts.push(m.aisle);
    const category = seat.category ? byCategory.get(seat.category) : undefined;
    if (category) parts.push(category.label);
    const cost = seat.price ?? category?.price;
    if (cost != null) parts.push(price(cost));
    const status = seat.status ?? "available";
    const owner = ownerOf(seat.id);
    if (owner) parts.push(m.assignedTo(owner.name, seated!.indexOf(owner) + 1));
    else parts.push(selected.includes(seat.id) ? m.status.selected : m.status[status]);
    return parts.join(", ");
  };

  const commit = (next: string[]) => {
    if (value === undefined) setInner(next);
    setNotice(null);
    onChange?.(next);
  };
  const setActive = (id: string | undefined) => {
    if (!id || id === activeId) return;
    if (activePassenger === undefined) setInnerActive(id);
    onActivePassengerChange?.(id);
  };
  const assign = (next: SeatAssignments, message: string, nextActive?: string) => {
    if (assignments === undefined) setInnerAssign(next);
    onAssignmentsChange?.(next);
    onChange?.(seatsOf(next));
    setActive(nextActive);
    setNotice(message);
  };
  // Com passageiros: o assento vai para o passageiro ativo (trocando o que ele tinha); o próprio
  // assento de novo libera; o assento de outro passageiro passa a vez para ele.
  const pickFor = (seat: Seat) => {
    const who = seated!.find((p) => p.id === activeId)!;
    const owner = ownerOf(seat.id);
    if (owner && owner.id !== who.id) {
      setActive(owner.id);
      setNotice(m.choosing(owner.name));
      return;
    }
    const next = { ...assigned };
    if (owner) {
      delete next[who.id];
      return assign(next, m.released(seat.label, who.name));
    }
    next[who.id] = seat.id;
    assign(next, m.assigned(seat.label, who.name), firstFree(next, seated!.indexOf(who)));
  };
  const toggle = (seat: Seat) => {
    if ((seat.status ?? "available") !== "available") return;
    if (seated) return pickFor(seat);
    if (selected.includes(seat.id)) return commit(adjacent ? dropAdjacent(rows, selected, seat.id) : selected.filter((id) => id !== seat.id));
    if (max === 1) return commit([seat.id]);
    if (adjacent) {
      const { next, restarted } = pickAdjacent(rows, selected, seat.id);
      if (!restarted && max != null && next.length > max) return setNotice(m.limit(max));
      commit(next);
      if (restarted) setNotice(m.notAdjacent(seat.label));
      return;
    }
    if (max != null && selected.length >= max) return setNotice(m.limit(max));
    commit([...selected, seat.id]);
  };

  const moveTo = (pos: Position) => {
    setFocus(pos);
    grid.current?.querySelector<HTMLElement>(`[data-pos="${pos.row}-${pos.col}"]`)?.focus();
  };
  const seatCols = (row: number) => rows[row].seats.flatMap((s, i) => (s ? [i] : []));
  const nearest = (row: number, col: number) => seatCols(row).reduce((best, c) => (Math.abs(c - col) < Math.abs(best - col) ? c : best), Infinity);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!active) return;
    const { row, col } = active;
    const cols = seatCols(row);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const key = rtl && event.key === "ArrowRight" ? "ArrowLeft" : rtl && event.key === "ArrowLeft" ? "ArrowRight" : event.key;
    let next: Position | null = null;
    const vertical = (step: number) => {
      for (let r = row + step; r >= 0 && r < rows.length; r += step) if (seatCols(r).length) return { row: r, col: nearest(r, col) };
      return null;
    };
    switch (key) {
      case "ArrowRight": { const c = cols.find((c) => c > col); if (c != null) next = { row, col: c }; break; }
      case "ArrowLeft": { const c = [...cols].reverse().find((c) => c < col); if (c != null) next = { row, col: c }; break; }
      case "ArrowDown": next = vertical(1); break;
      case "ArrowUp": next = vertical(-1); break;
      case "Home":
        if (event.ctrlKey || event.metaKey) next = firstSeat;
        else next = { row, col: cols[0] };
        break;
      case "End":
        if (event.ctrlKey || event.metaKey) {
          for (let r = rows.length - 1; r >= 0; r--) { const c = seatCols(r); if (c.length) { next = { row: r, col: c[c.length - 1] }; break; } }
        } else next = { row, col: cols[cols.length - 1] };
        break;
      case "Enter":
      case " ": {
        const seat = rows[row].seats[col];
        if (seat) toggle(seat);
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    if (next) moveTo(next);
  };

  // Lista de passageiros: radiogroup com setas (um ponto de Tab); escolher marca quem recebe o próximo assento.
  const onPassengerKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!seated) return;
    const index = seated.findIndex((p) => p.id === activeId);
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    const target = event.key === "Home" ? 0 : event.key === "End" ? seated.length - 1 : step ? (index + step + seated.length) % seated.length : -1;
    if (target < 0) return;
    event.preventDefault();
    const id = seated[target].id;
    setActive(id);
    event.currentTarget.querySelector<HTMLElement>(`[data-passenger="${CSS.escape(id)}"]`)?.focus();
  };

  const toneOf = (seat: Seat) => byCategory.get(seat.category ?? "")?.tone ?? "neutral";
  const usedTones = categories.length > 0;

  return (
    <div ref={ref} className={cn(styles.root, styles[variant], className)} {...rest}>
      {seated && (
        <div role="radiogroup" aria-label={m.passengers} className={styles.passengers} onKeyDown={onPassengerKey}>
          {seated.map((p, i) => {
            const seatId = assigned[p.id];
            const seatLabel = seatId ? allSeats.find((s) => s.id === seatId)?.label : undefined;
            const on = p.id === activeId;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                data-passenger={p.id}
                className={cn(styles.passenger, on && styles.passengerOn)}
                onClick={() => setActive(p.id)}
              >
                <span className={cn(styles.badge, seatId && styles.badgeSeated)} aria-hidden="true">{i + 1}</span>
                <span className={styles.passengerText}>
                  <span className={styles.passengerName}>{p.name}</span>
                  <span className={styles.passengerSeat}>{seatLabel ? m.seat(seatLabel) : m.noSeat}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      <div className={styles.scroller}>
        <div className={styles.frame}>
          {variant === "cinema" ? (
            <div className={styles.screen}><span>{m.screen}</span></div>
          ) : (
            <div className={styles.nose}><span>{m.front}</span></div>
          )}
          <div ref={grid} role="grid" aria-label={label ?? m.label} aria-multiselectable={seated ? seated.length > 1 : max !== 1} className={styles.grid} onKeyDown={onKeyDown}>
            {/* Letras das colunas só para quem enxerga: o nome de cada assento já traz o rótulo inteiro. */}
            {columns && (
              <div className={styles.row} aria-hidden="true">
                <span className={styles.rowLabel} />
                {columns.map((col, i) =>
                  col == null ? <span key={`aisle-${i}`} className={styles.aisle} /> : <span key={col + i} className={styles.columnLabel}>{col}</span>,
                )}
              </div>
            )}
            {rows.map((row, r) => (
              <div key={row.label + r} role="row" className={styles.row}>
                <span role="rowheader" className={styles.rowLabel}>{row.label}</span>
                {row.seats.map((seat, c) => {
                  if (!seat) return <span key={`aisle-${c}`} className={styles.aisle} aria-hidden="true" />;
                  const status = seat.status ?? "available";
                  const isSelected = selected.includes(seat.id);
                  const owner = seated ? ownerOf(seat.id) : undefined;
                  const isActive = active?.row === r && active.col === c;
                  return (
                    <div
                      key={seat.id}
                      role="gridcell"
                      data-pos={`${r}-${c}`}
                      tabIndex={isActive ? 0 : -1}
                      aria-label={seatName(seat, row, c)}
                      aria-selected={isSelected}
                      aria-disabled={status !== "available" || undefined}
                      className={cn(styles.seat, styles[toneOf(seat)], styles[status], isSelected && styles.selected)}
                      onFocus={() => setFocus({ row: r, col: c })}
                      onClick={() => {
                        setFocus({ row: r, col: c });
                        toggle(seat);
                      }}
                    >
                      {owner ? <span className={styles.seatText} aria-hidden="true">{seated!.indexOf(owner) + 1}</span> : isSelected ? icon("selected") : status === "occupied" ? icon("occupied") : status === "blocked" ? icon("blocked") : <span className={styles.seatText} aria-hidden="true">{seat.label}</span>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <p role="status" className={styles.count}>
        {notice ?? m.count(selected.length, seated ? seated.length : max, labelsOf(selected))}
      </p>
      <ul className={styles.legend} aria-label={m.legend}>
        {usedTones &&
          categories.map((c) => (
            <li key={c.id} className={styles.legendItem}>
              <span className={cn(styles.swatch, styles[c.tone ?? "neutral"])} aria-hidden="true" />
              <span>{c.label}</span>
              {c.price != null && <span className={styles.legendPrice}>{price(c.price)}</span>}
            </li>
          ))}
        <li className={styles.legendItem}>
          <span className={cn(styles.swatch, styles.neutral, styles.selected)} aria-hidden="true">{icon("selected")}</span>
          <span className={styles.legendText}>{m.status.selected}</span>
        </li>
        <li className={styles.legendItem}>
          <span className={cn(styles.swatch, styles.occupied)} aria-hidden="true">{icon("occupied")}</span>
          <span className={styles.legendText}>{m.status.occupied}</span>
        </li>
        {allSeats.some((s) => s.status === "blocked") && (
          <li className={styles.legendItem}>
            <span className={cn(styles.swatch, styles.blocked)} aria-hidden="true">{icon("blocked")}</span>
            <span className={styles.legendText}>{m.status.blocked}</span>
          </li>
        )}
      </ul>
    </div>
  );
});
