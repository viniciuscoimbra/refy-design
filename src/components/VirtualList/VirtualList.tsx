"use client";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ForwardedRef, HTMLAttributes, KeyboardEvent, ReactElement, Ref } from "react";
import type {
  VirtualListAlign,
  VirtualListCoreProps,
  VirtualListHandle,
  VirtualListKey,
  VirtualListScrollOptions,
} from "../../contracts/virtual-list";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Spinner } from "../Spinner";
import styles from "./VirtualList.module.css";

export type { VirtualListAlign, VirtualListHandle, VirtualListKey, VirtualListScrollOptions };

/** Props for the VirtualList component. */
export interface VirtualListProps<T>
  extends VirtualListCoreProps<T>,
    Omit<HTMLAttributes<HTMLDivElement>, "children" | "onSelect"> {}

type Pending = { index: number; align: VirtualListAlign; smooth: boolean; focus: boolean; last?: number };

/** Maior índice i com offsets[i] <= y (busca binária sobre a soma das alturas). */
function indexAt(offsets: Float64Array, count: number, y: number) {
  let lo = 0;
  let hi = count - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (offsets[mid] <= y) lo = mid;
    else hi = mid - 1;
  }
  return Math.max(0, lo);
}

// "Parar animações" e o modo leitura do AccessibilityPanel valem como movimento reduzido.
function reducedMotion(node: HTMLElement) {
  const view = node.ownerDocument.defaultView;
  return !!view?.matchMedia?.("(prefers-reduced-motion: reduce)").matches || !!node.closest('[data-refy-motion="reduce"], [data-refy-comfort~="motion"], [data-refy-comfort~="reading"]');
}

/**
 * VirtualList: milhares de linhas, só as visíveis (mais `overscan`) no DOM. Altura fixa por
 * `itemHeight` ou medida linha a linha por ResizeObserver, com `estimateHeight` antes da medida.
 * Roving tabindex: o item ativo continua montado fora da janela, então o foco nunca se perde.
 */
function VirtualListInner<T>(
  {
    items,
    renderItem,
    getKey,
    label,
    itemHeight,
    estimateHeight = 48,
    overscan = 4,
    height = 400,
    selectable = false,
    selectedKey,
    defaultSelectedKey = null,
    onSelect,
    onEndReached,
    endReachedThreshold = 5,
    loading = false,
    hasMore = true,
    emptyState,
    className,
    style,
    onScroll,
    ...rest
  }: VirtualListProps<T>,
  forwarded: ForwardedRef<VirtualListHandle>,
) {
  const m = useComponentMessages("virtualList", enMessages.virtualList);
  const count = items.length;
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const sizes = useRef(new Map<VirtualListKey, number>());
  const [version, setVersion] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewport, setViewport] = useState(height);
  const [rawActive, setActive] = useState(0);
  const active = Math.min(rawActive, Math.max(0, count - 1));
  const [innerSelected, setInnerSelected] = useState<VirtualListKey | null>(defaultSelectedKey);
  const selected = selectedKey !== undefined ? selectedKey : innerSelected;
  const pending = useRef<Pending | null>(null);
  const [announce, setAnnounce] = useState("");

  const keyOf = useCallback((i: number): VirtualListKey => (getKey ? getKey(items[i], i) : i), [getKey, items]);

  const offsets = useMemo(() => {
    const out = new Float64Array(count + 1);
    for (let i = 0; i < count; i++) out[i + 1] = out[i] + (itemHeight ?? sizes.current.get(keyOf(i)) ?? estimateHeight);
    return out;
    // version: novas medidas mudam o Map sem trocar a referência.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, keyOf, itemHeight, estimateHeight, version]);
  const total = offsets[count];

  const first = count ? indexAt(offsets, count, scrollTop) : 0;
  const last = count ? indexAt(offsets, count, scrollTop + Math.max(1, viewport) - 1) : -1;
  const start = Math.max(0, first - overscan);
  const end = Math.min(count - 1, last + overscan);
  const indices: number[] = [];
  if (count && active < start) indices.push(active);
  for (let i = start; i <= end; i++) indices.push(i);
  if (count && active > end) indices.push(active);

  const targetFor = useCallback(
    (index: number, align: VirtualListAlign) => {
      const el = scroller.current;
      if (!el) return 0;
      const view = el.clientHeight || viewport;
      const top = offsets[index];
      const bottom = offsets[index + 1];
      let target = el.scrollTop;
      if (align === "start") target = top;
      else if (align === "end") target = bottom - view;
      else if (align === "center") target = top - (view - (bottom - top)) / 2;
      else if (top < el.scrollTop) target = top;
      else if (bottom > el.scrollTop + view) target = bottom - view;
      return Math.max(0, Math.min(target, total - view));
    },
    [offsets, total, viewport],
  );

  useImperativeHandle(
    forwarded,
    () => ({
      scrollToIndex: (index, options = {}) => {
        if (!count) return;
        const i = Math.max(0, Math.min(count - 1, Math.round(index)));
        pending.current = { index: i, align: options.align ?? "auto", smooth: options.smooth ?? true, focus: false };
        setVersion((v) => v + 1);
      },
    }),
    [count],
  );

  // Altura da área visível: a prop é o ponto de partida, o CSS pode mudar.
  useEffect(() => {
    const el = scroller.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setViewport(el.clientHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, [count > 0]);

  // Medida das linhas (só com altura variável): um observer, uma atualização por lote.
  const measure = useCallback(
    (rows: Iterable<Element>) => {
      const el = scroller.current;
      if (itemHeight != null || !el) return;
      let changed = false;
      let anchor = 0;
      for (const row of rows) {
        const index = Number((row as HTMLElement).dataset.index);
        if (!(row as HTMLElement).isConnected || Number.isNaN(index) || index >= count) continue;
        const size = (row as HTMLElement).getBoundingClientRect().height;
        if (!size) continue;
        const key = keyOf(index);
        const before = sizes.current.get(key) ?? estimateHeight;
        if (Math.abs(before - size) < 0.5) continue;
        sizes.current.set(key, size);
        changed = true;
        // Linha acima da vista mudou de altura: compensa para o conteúdo visível não pular.
        if (offsets[index + 1] <= el.scrollTop) anchor += size - before;
      }
      if (!changed) return;
      if (anchor) el.scrollTop += anchor;
      setVersion((v) => v + 1);
    },
    [itemHeight, count, keyOf, estimateHeight, offsets],
  );
  const measureRef = useRef(measure);
  measureRef.current = measure;
  const observer = useRef<ResizeObserver | null>(null);
  useEffect(() => {
    if (itemHeight != null || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => measureRef.current(entries.map((e) => e.target)));
    observer.current = ro;
    return () => {
      ro.disconnect();
      observer.current = null;
    };
  }, [itemHeight]);

  useLayoutEffect(() => {
    const root = list.current;
    if (root && itemHeight == null) {
      const rows = Array.from(root.querySelectorAll(":scope > [data-index]"));
      rows.forEach((row) => observer.current?.observe(row));
      measure(rows);
    }
    const el = scroller.current;
    const p = pending.current;
    if (!el || !p || p.index >= count) return;
    const target = targetFor(p.index, p.align);
    if (p.focus) {
      root?.querySelector<HTMLElement>(`:scope > [data-index="${p.index}"]`)?.focus({ preventScroll: true });
      p.focus = false;
    }
    if (p.last !== undefined && Math.abs(target - p.last) < 1) {
      pending.current = null;
      return;
    }
    p.last = target;
    if (Math.abs(el.scrollTop - target) < 1) return;
    const smooth = p.smooth && !reducedMotion(el);
    el.scrollTo({ top: target, behavior: smooth ? "smooth" : "auto" });
    if (!smooth) setScrollTop(el.scrollTop);
  });

  // Carregar mais: uma chamada por tamanho da lista, nunca durante o carregamento.
  const calledAt = useRef(-1);
  useEffect(() => {
    if (!onEndReached || !hasMore || loading || !count) return;
    if (end < count - 1 - endReachedThreshold || calledAt.current === count) return;
    calledAt.current = count;
    onEndReached();
  }, [onEndReached, hasMore, loading, count, end, endReachedThreshold]);

  const loadedFrom = useRef<number | null>(null);
  useEffect(() => {
    if (loading) {
      loadedFrom.current = count;
      setAnnounce("");
    } else if (loadedFrom.current !== null) {
      const added = count - loadedFrom.current;
      loadedFrom.current = null;
      if (added > 0) setAnnounce(m.added(added));
    }
  }, [loading, count, m]);

  const pick = (i: number) => {
    if (!selectable) return;
    const key = keyOf(i);
    if (selectedKey === undefined) setInnerSelected(key);
    onSelect?.(items[i], key, i);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Só a própria linha: teclas dentro de um campo ou botão da linha continuam com ele.
    const target = event.target as HTMLElement;
    if (!count || !target.hasAttribute("data-index") || target.parentElement !== list.current) return;
    const view = scroller.current?.clientHeight || viewport;
    let next: number;
    if (event.key === "ArrowDown") next = active + 1;
    else if (event.key === "ArrowUp") next = active - 1;
    else if (event.key === "PageDown") next = Math.max(active + 1, indexAt(offsets, count, offsets[active] + view));
    else if (event.key === "PageUp") next = Math.min(active - 1, indexAt(offsets, count, Math.max(0, offsets[active + 1] - view)));
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else if (selectable && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      pick(active);
      return;
    } else return;
    event.preventDefault();
    next = Math.max(0, Math.min(count - 1, next));
    setActive(next);
    pending.current = { index: next, align: "auto", smooth: false, focus: true };
    setVersion((v) => v + 1);
  };

  const rootStyle = { ...style, "--virtual-list-height": `${height}px` } as CSSProperties;
  const status = (
    <span role="status" className={styles.srOnly}>
      {loading ? m.loading : announce}
    </span>
  );

  if (!count) {
    return (
      <div className={cn(styles.root, className)} style={rootStyle} {...rest}>
        {loading ? (
          <div className={styles.footer} aria-hidden="true">
            <Spinner />
            {m.loading}
          </div>
        ) : (
          <div className={styles.empty}>{emptyState ?? m.empty}</div>
        )}
        {status}
      </div>
    );
  }

  return (
    <div className={cn(styles.root, className)} style={rootStyle} {...rest}>
      <div
        ref={scroller}
        className={styles.scroller}
        onScroll={(event) => {
          setScrollTop(event.currentTarget.scrollTop);
          onScroll?.(event);
        }}
      >
        <div
          ref={list}
          role={selectable ? "listbox" : "list"}
          aria-label={label}
          aria-busy={loading || undefined}
          className={styles.list}
          style={{ height: total }}
          onKeyDown={onKeyDown}
        >
          {indices.map((i) => {
            const key = keyOf(i);
            const isSelected = selectable && selected === key;
            return (
              <div
                key={key}
                data-index={i}
                role={selectable ? "option" : "listitem"}
                aria-posinset={i + 1}
                aria-setsize={count}
                aria-selected={selectable ? isSelected : undefined}
                tabIndex={i === active ? 0 : -1}
                className={cn(styles.item, selectable && styles.selectable, isSelected && styles.selected)}
                style={{ transform: `translateY(${offsets[i]}px)`, height: itemHeight }}
                onFocus={(event) => {
                  if (event.target === event.currentTarget && i !== rawActive) setActive(i);
                }}
                onClick={() => {
                  setActive(i);
                  pick(i);
                }}
              >
                {renderItem(items[i], i)}
              </div>
            );
          })}
        </div>
        {loading ? (
          <div className={styles.footer} aria-hidden="true">
            <Spinner />
            {m.loading}
          </div>
        ) : null}
      </div>
      {status}
    </div>
  );
}

export const VirtualList = forwardRef(VirtualListInner) as <T>(
  props: VirtualListProps<T> & { ref?: Ref<VirtualListHandle> },
) => ReactElement | null;
