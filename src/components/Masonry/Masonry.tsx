"use client";
import { Children, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import type { MasonryCoreProps, MasonryGap } from "../../contracts/curated";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Button } from "../Button";
import styles from "./Masonry.module.css";

export type { MasonryGap };

/** Props for the Masonry component. */
export interface MasonryProps extends MasonryCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {}

const ROW = 4;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Masonry: mural de colunas com alturas diferentes. Grade com linhas de 4px e cada item ocupando
 * as linhas da própria altura: a ordem do DOM é a ordem de leitura e de foco, sem colunas CSS.
 */
export function Masonry({
  label,
  children,
  minColumnWidth = 220,
  maxColumns = 5,
  gap = "md",
  hasMore = false,
  loading = false,
  onLoadMore,
  loadMoreLabel,
  className,
  style,
  ...rest
}: MasonryProps) {
  const m = useComponentMessages("masonry", enMessages.masonry);
  const items = Children.toArray(children);
  const signature = items.map((child, i) => (child as { key?: string | null }).key ?? i).join("|");
  const grid = useRef<HTMLDivElement>(null);
  const [spans, setSpans] = useState<number[]>([]);
  const [ready, setReady] = useState(false);
  const [announce, setAnnounce] = useState("");
  const waiting = useRef<number | null>(null);

  useIsoLayoutEffect(() => {
    const root = grid.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const gapPx = parseFloat(getComputedStyle(root).columnGap) || 0;
      const cells = Array.from(root.querySelectorAll<HTMLElement>(":scope > [data-masonry-item] > div"));
      const next = cells.map((cell) => Math.max(1, Math.ceil((cell.getBoundingClientRect().height + gapPx) / ROW)));
      setSpans((old) => (old.length === next.length && old.every((n, i) => n === next[i]) ? old : next));
      setReady(true);
    };
    const observer = new ResizeObserver(measure);
    root.querySelectorAll(":scope > [data-masonry-item] > div").forEach((cell) => observer.observe(cell));
    observer.observe(root);
    measure();
    return () => observer.disconnect();
  }, [signature]);

  // Itens novos depois de "Carregar mais": foco no primeiro deles e contagem anunciada.
  useEffect(() => {
    const before = waiting.current;
    if (before === null || loading || items.length <= before) return;
    waiting.current = null;
    setAnnounce(m.added(items.length - before));
    grid.current?.querySelectorAll<HTMLElement>(":scope > [data-masonry-item]")[before]?.focus();
  }, [items.length, loading, m]);

  const vars = { "--masonry-min": `${minColumnWidth}px`, "--masonry-max": maxColumns, ...style } as CSSProperties;
  return (
    <div className={cn(styles.root, styles[gap], className)} style={vars} {...rest}>
      <div ref={grid} role="list" aria-label={label} aria-busy={loading || undefined} className={cn(styles.grid, ready && styles.ready)}>
        {items.map((child, i) => (
          <div
            key={(child as { key?: string | null }).key ?? i}
            role="listitem"
            data-masonry-item=""
            tabIndex={-1}
            className={styles.item}
            style={ready && spans[i] ? { gridRowEnd: `span ${spans[i]}` } : undefined}
          >
            <div>{child}</div>
          </div>
        ))}
      </div>
      <span role="status" className={styles.srOnly}>{loading ? m.loading : announce}</span>
      {hasMore && onLoadMore && (
        <div className={styles.more}>
          <Button
            variant="secondary"
            loading={loading}
            onClick={() => {
              waiting.current = items.length;
              setAnnounce("");
              onLoadMore();
            }}
          >
            {loadMoreLabel ?? m.loadMore}
          </Button>
        </div>
      )}
    </div>
  );
}
