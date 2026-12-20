"use client";
import { forwardRef, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent } from "react";
import type { UptimeBarCoreProps, UptimeDay, UptimeStatus } from "../../contracts/uptime-bar";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { StatusDot } from "../StatusDot";
import type { StatusDotTone } from "../StatusDot";
import { Tooltip } from "../Tooltip";
import { fitRange, formatUptime, uptimePercent, uptimeWindow } from "./uptime";
import styles from "./UptimeBar.module.css";

export type { UptimeDay, UptimeStatus };

/** Props for the UptimeBar component. */
export interface UptimeBarProps extends UptimeBarCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {}

const tones: Record<UptimeStatus, StatusDotTone> = { operational: "good", degraded: "warn", partial: "warn", major: "critical", maintenance: "info", nodata: "neutral" };

/**
 * UptimeBar: disponibilidade por dia, como nas páginas de status. Cada dia é uma célula de uma
 * grade de uma linha, com roving tabindex (setas, Home e End) e Tooltip com data, estado e nota.
 * Cada estado tem padrão próprio além da cor; em telas estreitas a barra mostra 60 ou 30 dias.
 */
export const UptimeBar = forwardRef<HTMLDivElement, UptimeBarProps>(function UptimeBar(
  { days, range = 90, responsive = true, label, status, uptime, className, ...rest },
  forwarded,
) {
  const m = useComponentMessages("uptimeBar", enMessages.uptimeBar);
  const locale = useLocale();
  const root = useRef<HTMLDivElement | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const total = Math.max(1, Math.round(range));
  const [shown, setShown] = useState(total);
  // Dia escolhido contado a partir de hoje: muda a janela (30, 60, 90) e o foco continua no mesmo dia.
  const [daysAgo, setDaysAgo] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!responsive || !el || typeof ResizeObserver === "undefined") {
      setShown(total);
      return;
    }
    const measure = () => setShown(fitRange(total, el.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [responsive, total]);

  const visible = uptimeWindow(days, shown);
  const current = shown - 1 - Math.min(daysAgo, shown - 1);
  const percent = uptime ?? uptimePercent(visible);
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });

  const describe = (d: UptimeDay & { day: Date }) => {
    const parts: string[] = [m.status[d.status]];
    if (d.uptime != null && d.status !== "nodata") parts.push(m.uptime(formatUptime(d.uptime, locale)));
    if (d.note) parts.push(d.note);
    return parts.join(". ");
  };

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    let next: number;
    if (event.key === forward) next = Math.min(shown - 1, current + 1);
    else if (event.key === back) next = Math.max(0, current - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = shown - 1;
    else return;
    event.preventDefault();
    setDaysAgo(shown - 1 - next);
    grid.current?.querySelectorAll<HTMLElement>('[role="gridcell"]')[next]?.focus();
  };

  return (
    <div
      ref={(el) => {
        root.current = el;
        if (typeof forwarded === "function") forwarded(el);
        else if (forwarded) forwarded.current = el;
      }}
      className={cn(styles.root, className)}
      {...rest}
    >
      <div className={styles.header}>
        {label && <span className={styles.name}>{label}</span>}
        {status && (
          <StatusDot tone={tones[status]} className={styles.current}>
            {m.status[status]}
          </StatusDot>
        )}
        {percent != null && <span className={styles.percent}>{m.uptime(formatUptime(percent, locale))}</span>}
      </div>
      <div ref={grid} role="grid" aria-label={m.grid(label ?? m.label, shown)} className={styles.grid} onKeyDown={move}>
        <div role="row" className={styles.row}>
          {visible.map((d, index) => {
            const date = dateFormat.format(d.day);
            const text = describe(d);
            return (
              <Tooltip key={`${shown}-${index}`} label={date} description={text} className={styles.slot} portalled>
                <span
                  role="gridcell"
                  tabIndex={index === current ? 0 : -1}
                  aria-label={`${date}: ${text}`}
                  data-status={d.status}
                  className={styles.cell}
                  onFocus={() => setDaysAgo(shown - 1 - index)}
                >
                  <span className={styles.mark} />
                </span>
              </Tooltip>
            );
          })}
        </div>
      </div>
      <div className={styles.legend}>
        <span>{m.ago(shown)}</span>
        <span>{m.today}</span>
      </div>
    </div>
  );
});
