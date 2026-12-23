"use client";
import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { flushSync } from "react-dom";
import type { OverflowListCollapse, OverflowListCoreProps, OverflowListItem } from "../../contracts/overflow-list";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Menu } from "../Menu";
import { Popover } from "../Popover";
import type { MenuEntry } from "../Menu";
import styles from "./OverflowList.module.css";

export type { OverflowListCollapse, OverflowListItem };

/** Props for the OverflowList component. */
export interface OverflowListProps extends OverflowListCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onSelect"> {}

/** Quantos itens cabem em `avail` px, guardando primeiro o lado que não colapsa. */
export function fitCount(widths: number[], gap: number, moreWidth: number, avail: number, collapseFrom: OverflowListCollapse) {
  const n = widths.length;
  const total = widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, n - 1);
  if (total <= avail + 0.5) return n;
  let used = moreWidth;
  let count = 0;
  for (let k = 0; k < n; k++) {
    const w = widths[collapseFrom === "end" ? k : n - 1 - k];
    if (used + gap + w > avail + 0.5) break;
    used += gap + w;
    count++;
  }
  return count;
}

/**
 * OverflowList: itens numa linha; o que não cabe na largura vira um botão "+N" que abre um Menu
 * com os escondidos. Mede as larguras uma vez antes de pintar (sem pulo de layout) e recalcula com
 * ResizeObserver a partir do que mediu. Colapsa do fim (ações) ou do início (trilha de navegação).
 */
export const OverflowList = forwardRef<HTMLDivElement, OverflowListProps>(function OverflowList(
  { items, collapseFrom = "end", minVisible = 0, maxVisible, renderItem, renderOverflow, onSelect, onOverflowChange, label, readOnly = false, className, ...rest },
  ref,
) {
  const m = useComponentMessages("overflowList", enMessages.overflowList);
  const n = items.length;
  const cap = Math.max(0, Math.min(n, maxVisible ?? n));
  const floor = Math.min(cap, Math.max(0, minVisible));
  const [count, setCount] = useState(cap);
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const measured = useRef({ widths: [] as number[], gap: 0, more: 0 });
  const countRef = useRef(count);
  countRef.current = count;

  const clamp = useCallback((c: number) => Math.max(floor, Math.min(cap, c)), [floor, cap]);
  const visibleAt = (index: number, c: number) => (collapseFrom === "end" ? index < c : index >= n - c);

  // Mede tudo com todos os itens à mostra, antes da pintura: quem vê a tela não vê o pulo.
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    el.dataset.measuring = "";
    const lis = Array.from(el.querySelectorAll<HTMLElement>(":scope > [data-overflow-item]"));
    const more = el.querySelector<HTMLElement>(":scope > [data-overflow-more]");
    const style = getComputedStyle(el);
    measured.current = {
      widths: lis.map((li) => li.getBoundingClientRect().width),
      gap: parseFloat(style.columnGap) || 0,
      more: more?.getBoundingClientRect().width ?? 0,
    };
    delete el.dataset.measuring;
    const { widths, gap, more: moreWidth } = measured.current;
    setCount(clamp(fitCount(widths, gap, moreWidth, el.clientWidth, collapseFrom)));
  }, [items, collapseFrom, clamp, renderItem, renderOverflow]);

  // Ao redimensionar, recalcula pelo que já mediu. Se o item em foco vai sumir, o foco vai para o "+N".
  useEffect(() => {
    const el = list.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const { widths, gap, more } = measured.current;
      const next = clamp(fitCount(widths, gap, more, el.clientWidth, collapseFrom));
      if (next === countRef.current) return;
      const active = document.activeElement;
      const focusedLi = active && el.contains(active) ? active.closest<HTMLElement>("[data-overflow-item]") : null;
      const focusedIndex = focusedLi ? Number(focusedLi.dataset.overflowItem) : -1;
      flushSync(() => setCount(next));
      if (focusedIndex >= 0 && !visibleAt(focusedIndex, next)) el.querySelector<HTMLElement>("[data-overflow-more] button, [data-overflow-more] a, [data-overflow-more] [tabindex]")?.focus();
    });
    observer.observe(el);
    return () => observer.disconnect();
  });

  // Rede de segurança: se ainda transborda (fonte que carregou, "+N" mais largo), tira mais um.
  useLayoutEffect(() => {
    const el = list.current;
    if (el && count > floor && el.scrollWidth > el.clientWidth + 1) setCount(count - 1);
  });

  const hidden = items.filter((_, index) => !visibleAt(index, count));
  const hiddenKey = hidden.map((item) => item.id).join("\u0000");
  const lastKey = useRef<string | null>(null);
  useEffect(() => {
    if (lastKey.current === hiddenKey) return;
    lastKey.current = hiddenKey;
    onOverflowChange?.(hidden);
    if (!hidden.length) setOpen(false);
  }, [hiddenKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const activate = (item: OverflowListItem) => {
    if (item.disabled) return;
    item.onSelect?.();
    onSelect?.(item.id);
  };

  const defaultItem = (item: OverflowListItem): ReactNode => {
    const content = (
      <>
        {item.icon && <span className={styles.icon} aria-hidden="true">{item.icon}</span>}
        <span className={styles.text}>{item.label}</span>
      </>
    );
    if (readOnly) return <span className={cn(styles.item, styles.static)}>{content}</span>;
    return item.href && !item.disabled ? (
      <a className={styles.item} href={item.href} onClick={() => activate(item)}>{content}</a>
    ) : (
      <button type="button" className={styles.item} disabled={item.disabled} onClick={() => activate(item)}>{content}</button>
    );
  };

  const entries: MenuEntry[] = hidden.map((item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
    disabled: item.disabled,
    onSelect: () => {
      item.onSelect?.();
      if (item.href) window.location.assign(item.href);
    },
  }));
  const shownHidden = hidden.length || n;
  const overflow = renderOverflow ? (
    renderOverflow(hidden)
  ) : readOnly ? (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align={collapseFrom === "end" ? "end" : "start"}
      label={m.more(shownHidden)}
      content={
        <ul className={styles.hiddenList}>
          {hidden.map((item) => (
            <li key={item.id}>{item.label}</li>
          ))}
        </ul>
      }
    >
      <button type="button" className={styles.more} aria-label={m.more(shownHidden)} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {`+${shownHidden}`}
      </button>
    </Popover>
  ) : (
    <Menu open={open} onOpenChange={setOpen} entries={entries} onSelect={onSelect} align={collapseFrom === "end" ? "end" : "start"} ariaLabel={m.more(shownHidden)}>
      <button type="button" className={styles.more} aria-label={m.more(shownHidden)} onClick={() => setOpen((value) => !value)}>
        {`+${shownHidden}`}
      </button>
    </Menu>
  );
  const moreLi = (
    <li key="__more" data-overflow-more="" className={styles.cell} hidden={hidden.length === 0}>
      {overflow}
    </li>
  );

  return (
    <div ref={ref} className={cn(styles.root, className)} {...rest}>
      <ul ref={list} className={styles.list} aria-label={label}>
        {collapseFrom === "start" && moreLi}
        {items.map((item, index) => (
          <li key={item.id} data-overflow-item={index} className={styles.cell} hidden={!visibleAt(index, count)}>
            {renderItem ? renderItem(item, index) : defaultItem(item)}
          </li>
        ))}
        {collapseFrom === "end" && moreLi}
      </ul>
    </div>
  );
});
