"use client";
import { forwardRef, useCallback, useEffect, useId, useRef, useState } from "react";
import type { HTMLAttributes } from "react";
import type { FilterBarCoreProps, FilterBarItem } from "../../contracts/filter-bar";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Button } from "../Button";
import { Chip } from "../Chip";
import { Drawer } from "../Drawer";
import { Popover } from "../Popover";
import styles from "./FilterBar.module.css";

export type { FilterBarItem };

/** Props for the FilterBar component. */
export interface FilterBarProps extends FilterBarCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onToggle"> {
  /** Drawer open (controlled). Without it, the bar opens and closes the drawer by itself. */
  moreFiltersOpen?: boolean;
  /** Called when the drawer opens or closes. */
  onMoreFiltersOpenChange?: (open: boolean) => void;
}

const chevron = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const slidersIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
);
const arrow = (dir: "start" | "end") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "start" ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
  </svg>
);

const SMALL = "(max-width: 640px)";

/**
 * FilterBar: linha de pílulas de filtro que rola na horizontal (setas e sombra nas bordas quando
 * transborda), "Mais filtros" com contador abrindo o Drawer, "Limpar" quando há filtro ativo.
 * Pílula sem `content` é toggle (`aria-pressed`); com `content`, abre um Popover.
 */
export const FilterBar = forwardRef<HTMLDivElement, FilterBarProps>(function FilterBar(
  {
    label,
    filters,
    onToggle,
    moreFilters,
    activeCount,
    resultCount,
    onClear,
    onApply,
    sticky = false,
    moreFiltersOpen,
    onMoreFiltersOpenChange,
    className,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("filterBar", enMessages.filterBar);
  const locale = useLocale();
  const countId = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const pills = useRef(new Map<string, HTMLButtonElement>());
  const [overflow, setOverflow] = useState({ start: false, end: false });
  const [openId, setOpenId] = useState<string | null>(null);
  const [innerDrawer, setInnerDrawer] = useState(false);
  const [small, setSmall] = useState(false);
  const drawerOpen = moreFiltersOpen ?? innerDrawer;
  const setDrawer = (next: boolean) => {
    if (moreFiltersOpen === undefined) setInnerDrawer(next);
    onMoreFiltersOpenChange?.(next);
  };
  const count = activeCount ?? filters.filter((item) => item.active || item.value).length;

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    // scrollLeft é negativo em RTL: o início é sempre o lado de onde a leitura começa.
    const pos = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;
    const next = { start: pos > 1, end: max - pos > 1 };
    setOverflow((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => observer?.disconnect();
  }, [measure, filters.length]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia(SMALL);
    const update = () => setSmall(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.7, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const closePopover = (id: string) => {
    setOpenId((current) => (current === id ? null : current));
    // Esc com o foco no painel: o foco volta à pílula, não cai no body.
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!active || active === document.body) pills.current.get(id)?.focus({ preventScroll: true });
    });
  };

  // "Limpar" some junto com o último filtro: o foco vai para a primeira pílula, não para o body.
  const clearFromBar = () => {
    onClear?.();
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!active || active === document.body) pills.current.get(filters[0]?.id ?? "")?.focus();
    });
  };

  const format = (n: number) => new Intl.NumberFormat(locale).format(n);
  const pillRef = (id: string) => (el: HTMLButtonElement | null) => {
    if (el) pills.current.set(id, el);
    else pills.current.delete(id);
  };

  const renderPill = (item: FilterBarItem) => {
    const on = Boolean(item.active || item.value);
    const text = item.value ? m.withValue(item.label, item.value) : item.label;
    if (!item.content)
      return (
        <Chip
          ref={pillRef(item.id)}
          selected={on}
          leadingIcon={item.icon}
          disabled={item.disabled}
          onClick={() => onToggle?.(item.id)}
          className={styles.pill}
        >
          {text}
        </Chip>
      );
    const open = openId === item.id;
    return (
      <Popover
        open={open}
        onOpenChange={(next) => (next ? setOpenId(item.id) : closePopover(item.id))}
        label={item.label}
        content={item.content}
      >
        <Chip
          ref={pillRef(item.id)}
          selected={on}
          leadingIcon={item.icon}
          disabled={item.disabled}
          aria-pressed={undefined}
          onClick={() => setOpenId(open ? null : item.id)}
          className={cn(styles.pill, styles.menuPill)}
        >
          <span className={styles.pillText}>{text}</span>
          <span className={cn(styles.chevron, open && styles.chevronOpen)}>{chevron}</span>
        </Chip>
      </Popover>
    );
  };

  return (
    <div ref={ref} role="group" aria-label={label} className={cn(styles.bar, sticky && styles.sticky, className)} {...rest}>
      <div className={styles.rail} data-overflow-start={overflow.start || undefined} data-overflow-end={overflow.end || undefined}>
        {/* Setas só para o ponteiro: no teclado, o Tab já leva cada pílula para a vista. */}
        <button type="button" tabIndex={-1} aria-hidden="true" className={cn(styles.arrow, styles.arrowStart)} onClick={() => scrollBy(-1)} hidden={!overflow.start}>
          {arrow("start")}
        </button>
        <div ref={scroller} className={styles.scroller} onScroll={measure}>
          <ul role="list" className={styles.list}>
            {filters.map((item) => (
              <li key={item.id} className={styles.item}>{renderPill(item)}</li>
            ))}
          </ul>
        </div>
        <button type="button" tabIndex={-1} aria-hidden="true" className={cn(styles.arrow, styles.arrowEnd)} onClick={() => scrollBy(1)} hidden={!overflow.end}>
          {arrow("end")}
        </button>
      </div>
      {(moreFilters || (onClear && count > 0)) && (
        <div className={styles.tail}>
          {onClear && count > 0 && (
            <Button size="sm" variant="ghost" onClick={clearFromBar} className={cn(styles.clear, moreFilters != null && styles.clearInDrawer)}>{m.clear}</Button>
          )}
          {moreFilters && (
            <Button
              size="sm"
              variant="secondary"
              leadingIcon={slidersIcon}
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              aria-describedby={count > 0 ? countId : undefined}
              onClick={() => setDrawer(true)}
            >
              <span className={styles.moreText}>{m.moreFilters}</span>
              {count > 0 && <span className={styles.count} aria-hidden="true">{format(count)}</span>}
            </Button>
          )}
          {moreFilters && count > 0 && (
            <span id={countId} className={styles.srOnly}>{m.active(count)}</span>
          )}
        </div>
      )}
      {moreFilters && (
        <Drawer
          open={drawerOpen}
          onOpenChange={setDrawer}
          side={small ? "bottom" : "right"}
          title={m.title}
          width={420}
          footer={
            <div className={styles.footer}>
              {onClear && (
                <Button variant="ghost" onClick={onClear} disabled={count === 0}>{m.clearAll}</Button>
              )}
              <Button
                variant="primary"
                onClick={() => {
                  onApply?.();
                  setDrawer(false);
                }}
              >
                {resultCount == null ? m.showAll : m.showResults(resultCount, format(resultCount))}
              </Button>
            </div>
          }
        >
          {moreFilters}
        </Drawer>
      )}
    </div>
  );
});
