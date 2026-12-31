"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { Menu } from "../Menu";
import { cn } from "../../lib/cn";
import styles from "./Breadcrumb.module.css";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
/** Um nível da trilha. Sem `href` (ou o último) renderiza como página atual. */
export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  /** Clique (SPA); usado quando não há `href`. */
  onClick?: () => void;
}

export interface BreadcrumbProps {
  /** Trail levels, from the top level to the current page. When the trail does not fit its width, the middle levels move into the "…" menu and the current page wraps instead of being cut. */
  items: BreadcrumbItem[];
  /** Optional destination of the home icon. */
  root?: BreadcrumbItem;
  /** Separator between levels. Default "/". */
  separator?: ReactNode;
  /** From this count on, the middle becomes a Menu. Default 5. */
  collapseAfter?: number;
  /** What happens when the trail does not fit its width. `"collapse"` (default) moves the middle levels into the "…" menu. `"wrap"` keeps every level in view and clickable, breaking onto a new line; only `collapseAfter` still collapses. Use `"wrap"` where the parent level is part of what the page says, as in site navigation. */
  fit?: "collapse" | "wrap";
  className?: string;
}

/** Larguras naturais medidas com a trilha inteira à mostra (sem encolher). */
interface Measure {
  key: string;
  /** Índices dos itens mostrados na trilha inteira (sem os recolhidos por `collapseAfter`). */
  base: number[];
  control: Map<number, number>;
  /** Largura do nível atual sem o limite de 180px (no modo estreito ele quebra linha). */
  current: number;
  root: number;
  sep: number;
  more: number;
  itemGap: number;
  listGap: number;
  /** Largura da trilha inteira como ela é desenhada quando cabe. */
  full: number;
}

/** Trilha estreita: índices dos níveis à mostra, sempre com o atual. */
interface Narrow {
  shown: number[];
}

/** Espaço mínimo para o nível atual quebrar em duas linhas ao lado do primeiro nível. */
const MIN_CURRENT = 120;

/** Escolhe o que fica à mostra em `avail` px. `null` quando a trilha inteira cabe. */
function fitBreadcrumb(m: Omit<Measure, "key">, count: number, avail: number): Narrow | null {
  if (m.full <= avail + 0.5) return null;
  const last = count - 1;
  const row = (shown: number[], currentWidth: number) => {
    const hasHidden = shown.length < count;
    const cells: number[] = [];
    if (m.root) cells.push(m.root);
    const lead: number[] = [];
    if (shown[0] === 0 && last > 0) lead.push(m.control.get(0) ?? 0, m.sep);
    if (hasHidden) lead.push(m.more, m.sep);
    if (lead.length) cells.push(lead.reduce((sum, w) => sum + w, 0) + m.itemGap * (lead.length - 1));
    for (const index of shown) if (index !== 0 && index !== last) cells.push((m.control.get(index) ?? 0) + m.itemGap + m.sep);
    cells.push(currentWidth);
    return cells.reduce((sum, w) => sum + w, 0) + m.listGap * (cells.length - 1);
  };
  if (last === 0) return { shown: [0] };
  const middle = m.base.filter((index) => index !== 0 && index !== last);
  for (let k = middle.length; k >= 0; k--) {
    const shown = [0, ...middle.slice(middle.length - k), last];
    if (shown.length === count) continue;
    if (row(shown, m.current) <= avail + 0.5) return { shown };
  }
  const left = avail - row([0, last], 0);
  if (left >= Math.min(m.current, Math.max(MIN_CURRENT, avail * 0.45))) return { shown: [0, last] };
  return { shown: [last] };
}

const sameShown = (a: Narrow | null, b: Narrow | null) => (a === null || b === null ? a === b : a.shown.join() === b.shown.join());

/**
 * Breadcrumb — trilha de navegação mono uppercase.
 *
 * Níveis anteriores são links (hover escurece); o último é a página atual
 * (`aria-current="page"`, em ink-1). `<nav aria-label="Trilha de navegação">`
 * com lista ordenada semântica. Quando a trilha não cabe na largura (celular), os níveis do
 * meio vão para o menu "…", o primeiro fica se couber e o atual aparece inteiro, quebrando
 * linha. A decisão é por medida, antes da pintura; quando tudo cabe, nada muda. Com
 * `fit="wrap"` nenhum nível some: a trilha quebra linha e cada nível anterior segue link.
 *
 *   <Breadcrumb items={[{ label: "Projetos", href: "/p" }, { label: "refy.com.br" }]} />
 */
export function Breadcrumb({ items, root, separator = "/", collapseAfter = 5, fit: fitMode = "collapse", className }: BreadcrumbProps) {
  const m = useComponentMessages("breadcrumb", enMessages.breadcrumb);
  const [menuOpen, setMenuOpen] = useState(false);
  const uid = useId().replace(/:/g, "");
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const measured = useRef<Measure | null>(null);
  // Sobe quando é preciso medir de novo (fonte carregada, trilha que estava escondida e apareceu).
  const [generation, setGeneration] = useState(0);
  const n = items.length;
  const wrap = fitMode === "wrap";
  const key = [
    ...items.map((item, index) => (typeof item.label === "string" || typeof item.label === "number" ? String(item.label) : `\u0001${index}`)),
    n, collapseAfter, root ? 1 : 0, typeof separator === "string" ? separator : "\u0002", generation,
  ].join("\u0000");
  const [fit, setFit] = useState<{ key: string; narrow: Narrow | null } | null>(null);
  const narrow = !wrap && fit && fit.key === key ? fit.narrow : null;
  const fitRef = useRef(fit);
  fitRef.current = fit;

  const collapsed = items.length >= collapseAfter;
  const hidden = collapsed ? items.slice(1, -2) : [];
  const visible = collapsed ? [items[0], ...items.slice(-2)] : items;

  // Mede a trilha inteira antes da pintura, uma vez por conteúdo: quem vê a tela não vê o pulo.
  useLayoutEffect(() => {
    if (wrap || (fit && fit.key === key)) return;
    const nav = navRef.current;
    const list = listRef.current;
    if (!nav || !list) return;
    // Escondida (display: none, como a trilha do Topbar no tablet): não há o que medir. Fica a
    // trilha inteira e o ResizeObserver mede quando ela aparecer.
    if (!nav.getClientRects().length) {
      measured.current = null;
      return;
    }
    const base = collapsed ? [0, n - 2, n - 1] : items.map((_, index) => index);
    list.dataset.measuring = "";
    const cells = Array.from(list.children) as HTMLElement[];
    const rootCell = root ? cells.shift() : undefined;
    const control = new Map<number, number>();
    cells.forEach((cell, position) => {
      const index = base[position];
      const first = cell.firstElementChild as HTMLElement | null;
      if (index !== undefined && first) control.set(index, first.getBoundingClientRect().width);
    });
    const width = (el: Element | null | undefined) => (el ? el.getBoundingClientRect().width : 0);
    const listGap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const itemGap = cells[0] ? parseFloat(getComputedStyle(cells[0]).columnGap) || 0 : 0;
    const allCells = rootCell ? [rootCell, ...cells] : cells;
    const full = allCells.reduce((sum, cell) => sum + width(cell), 0) + listGap * Math.max(0, allCells.length - 1);
    const sep = width(list.querySelector(`.${styles.sep}`));
    const more = width(list.querySelector(`.${styles.collapsed}`)) || width(list.querySelector(`.${styles.root}`)) || 22;
    list.dataset.measuring = "current";
    const current = width(list.querySelector(`.${styles.current}`));
    delete list.dataset.measuring;
    measured.current = { key, base, control, current, root: width(rootCell), sep, more, itemGap, listGap, full };
    setFit({ key, narrow: n ? fitBreadcrumb(measured.current, n, nav.clientWidth) : null });
  });

  // Ao redimensionar, decide de novo pelo que já mediu. Se o nível em foco some, o foco vai para o "…".
  // O pai também é observado: numa linha flex a trilha estreita encolhe junto com o conteúdo e não
  // cresce sozinha; quando o pai cresce, mede de novo no quadro seguinte (antes da pintura dele).
  useEffect(() => {
    const nav = navRef.current;
    if (wrap || !nav || typeof ResizeObserver === "undefined") return;
    const parent = nav.parentElement;
    let frame = 0;
    let parentWidth = parent?.clientWidth ?? 0;
    const observer = new ResizeObserver((entries) => {
      const known = measured.current;
      const state = fitRef.current;
      if (!known || !state || known.key !== state.key) {
        if (!state && nav.getClientRects().length) flushSync(() => setGeneration((value) => value + 1));
        return;
      }
      if (parent && entries.some((entry) => entry.target === parent)) {
        const width = parent.clientWidth;
        const grew = width > parentWidth + 0.5;
        parentWidth = width;
        if (grew && state.narrow && !frame) {
          frame = requestAnimationFrame(() => {
            frame = 0;
            flushSync(() => setFit(null));
          });
          return;
        }
      }
      const next = fitBreadcrumb(known, n, nav.clientWidth);
      if (sameShown(next, state.narrow)) return;
      const hadFocus = nav.contains(document.activeElement);
      flushSync(() => setFit({ key: known.key, narrow: next }));
      if (hadFocus && !nav.contains(document.activeElement)) nav.querySelector<HTMLElement>(`.${styles.collapsed}`)?.focus();
    });
    observer.observe(nav);
    if (parent) observer.observe(parent);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [n, wrap]);

  // Medir de novo monta a trilha inteira por um instante e troca o "…" e os níveis: quem estava com o
  // foco num deles (teclado, leitor de tela) caía no body. Guarda qual era e devolve depois da medida.
  const pendingFocus = useRef<{ more: boolean; text: string } | null>(null);
  useLayoutEffect(() => {
    const want = pendingFocus.current;
    const nav = navRef.current;
    if (!want || !nav || !fit || fit.key !== key) return;
    pendingFocus.current = null;
    if (nav.contains(document.activeElement)) return;
    const target = want.more
      ? nav.querySelector<HTMLElement>(`.${styles.collapsed}`)
      : Array.from(nav.querySelectorAll<HTMLElement>("a, button")).find((el) => el.textContent === want.text) ?? nav.querySelector<HTMLElement>(`.${styles.collapsed}`);
    target?.focus({ preventScroll: true });
  });

  // Fonte que carrega depois muda as larguras: mede de novo.
  useEffect(() => {
    const set = typeof document === "undefined" ? undefined : document.fonts;
    if (!set) return;
    let alive = true;
    const bump = () => {
      if (!alive) return;
      const nav = navRef.current;
      const active = typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null);
      if (nav && active && nav.contains(active)) pendingFocus.current = { more: active.classList.contains(styles.collapsed), text: active.textContent ?? "" };
      setGeneration((value) => value + 1);
    };
    set.ready.then(bump, () => undefined);
    set.addEventListener?.("loadingdone", bump);
    return () => { alive = false; set.removeEventListener?.("loadingdone", bump); };
  }, []);

  function navigate(item: BreadcrumbItem) {
    if (item.onClick) item.onClick();
    else if (item.href && typeof window !== "undefined") window.location.assign(item.href);
  }

  function control(item: BreadcrumbItem, current = false, className?: string) {
    const title = typeof item.label === "string" ? item.label : undefined;
    if (current) return <b className={cn(styles.current, className)} aria-current="page" title={title}>{item.label}</b>;
    if (item.href) return <a className={cn(styles.link, className)} href={item.href} onClick={item.onClick} title={title}>{item.label}</a>;
    return <button type="button" className={cn(styles.link, className)} onClick={item.onClick} title={title}>{item.label}</button>;
  }

  const homeIcon = (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11 12 3l9 8" /><path d="M5 10v10h14V10" />
    </svg>
  );

  const more = (entries: BreadcrumbItem[], offset: number) => (
    <Menu
      open={menuOpen}
      onOpenChange={setMenuOpen}
      ariaLabel={m.hiddenMenu}
      entries={entries.map((entry, hiddenIndex) => ({
        id: `${uid}-${offset + hiddenIndex}`,
        label: entry.label,
        // Com href o nível continua link no menu: abre em outra aba e mostra o endereço.
        href: entry.href,
        onSelect: entry.href ? entry.onClick : () => navigate(entry),
      }))}
    >
      <button type="button" className={styles.collapsed} aria-label={m.hiddenLevels(entries.length)} aria-expanded={menuOpen} aria-haspopup="menu" onClick={() => setMenuOpen((open) => !open)}>
        <i /><i /><i />
      </button>
    </Menu>
  );

  const rootCell = root && (
    <li className={styles.item}>
      {root.href ? <a className={styles.root} href={root.href} onClick={root.onClick} aria-label={typeof root.label === "string" ? root.label : m.home}>{homeIcon}</a> : <button type="button" className={styles.root} onClick={root.onClick} aria-label={typeof root.label === "string" ? root.label : m.home}>{homeIcon}</button>}
      <span className={styles.sep} aria-hidden="true">{separator}</span>
    </li>
  );

  if (narrow) {
    const last = n - 1;
    const shown = new Set(narrow.shown);
    const tucked = items.filter((_, index) => !shown.has(index));
    const sep = <span className={styles.sep} aria-hidden="true">{separator}</span>;
    return (
      <nav ref={navRef} aria-label={m.label} className={cn(styles.breadcrumb, styles.narrow, className)}>
        <ol ref={listRef} className={styles.list}>
          {rootCell}
          {(shown.has(0) && last > 0) || tucked.length ? (
            <li className={styles.item}>
              {shown.has(0) && last > 0 && <>{control(items[0])}{sep}</>}
              {tucked.length > 0 && <>{more(tucked, 0)}{sep}</>}
            </li>
          ) : null}
          {narrow.shown.filter((index) => index !== 0 && index !== last).map((index) => (
            <li key={index} className={styles.item}>{control(items[index])}{sep}</li>
          ))}
          <li className={cn(styles.item, styles.currentItem)}>{control(items[last], true, styles.wrap)}</li>
        </ol>
      </nav>
    );
  }

  return (
    <nav ref={navRef} aria-label={m.label} className={cn(styles.breadcrumb, wrap && styles.fitWrap, className)}>
      <ol ref={listRef} className={styles.list}>
        {rootCell}
        {visible.map((item, i) => {
          const isLast = i === visible.length - 1;
          return (
            <li key={i} className={styles.item}>
              {control(item, isLast)}
              {!isLast && (
                <span className={styles.sep} aria-hidden="true">{separator}</span>
              )}
              {collapsed && i === 0 && <>
                {more(hidden, 0)}
                <span className={styles.sep} aria-hidden="true">{separator}</span>
              </>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
