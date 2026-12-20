"use client";
import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, KeyboardEvent } from "react";
import type { EmojiCategory, EmojiItem, EmojiPickerCoreProps, EmojiSkinTone } from "../../contracts/emoji-picker";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { builtInEmojiCategories, pushRecent, searchEmoji, withSkinTone } from "./emojiData";
import styles from "./EmojiPicker.module.css";

export type { EmojiCategory, EmojiItem, EmojiSkinTone };

/** Props for the EmojiPicker component. */
export interface EmojiPickerProps extends EmojiPickerCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onSelect"> {}

const RECENT = "recent";
// Recentes sem `recentKey` ficam na memória da página: sobrevivem ao popover fechar e abrir.
const memory = new Map<string, string[]>();
const readRecent = (key?: string): string[] => {
  if (key && typeof window !== "undefined") {
    try {
      const saved = JSON.parse(window.localStorage.getItem(key) ?? "[]");
      if (Array.isArray(saved)) return saved.filter((item): item is string => typeof item === "string");
    } catch {
      // Armazenamento bloqueado ou valor estragado: cai na memória.
    }
  }
  return memory.get(key ?? "") ?? [];
};
const writeRecent = (key: string | undefined, list: string[]) => {
  memory.set(key ?? "", list);
  if (!key || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Sem armazenamento: a memória basta.
  }
};

const clock = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);
const TONE_SAMPLE = "✋";

/**
 * EmojiPicker: busca por nome e palavra-chave em inglês, abas de categoria (setas, ativação
 * automática), recentes e tom de pele opcional. A grade é um `grid` ARIA com uma parada de Tab:
 * setas andam, Home/End vão ao começo ou fim da linha (com Ctrl, da grade) e Enter escolhe.
 */
export const EmojiPicker = forwardRef<HTMLDivElement, EmojiPickerProps>(function EmojiPicker(
  { onSelect, categories: categoriesProp, recentKey, skinTones = false, defaultSkinTone = 0, columns = 8, label, autoFocus = false, className, style, onKeyDown, ...rest },
  ref,
) {
  const m = useComponentMessages("emojiPicker", enMessages.emojiPicker);
  const id = useId();
  const categories: EmojiCategory[] = categoriesProp ?? builtInEmojiCategories;
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [tab, setTab] = useState<string | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [tone, setTone] = useState<EmojiSkinTone>(defaultSkinTone);
  const [preview, setPreview] = useState<EmojiItem | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);

  // Lido depois da montagem: o HTML do servidor e a primeira pintura do cliente ficam iguais.
  useEffect(() => setRecent(readRecent(recentKey)), [recentKey]);
  useEffect(() => {
    if (autoFocus) search.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const byEmoji = useMemo(() => {
    const map = new Map<string, EmojiItem>();
    for (const category of categories) for (const item of category.emojis) if (!map.has(item.emoji)) map.set(item.emoji, item);
    return map;
  }, [categories]);
  const recentItems = recent.map((emoji) => byEmoji.get(emoji)).filter((item): item is EmojiItem => Boolean(item));
  const tabList = [...(recentItems.length ? [{ id: RECENT, label: m.category.recent, emojis: recentItems }] : []), ...categories];
  const activeTab = tabList.find((entry) => entry.id === tab) ?? tabList.find((entry) => entry.id !== RECENT) ?? tabList[0];
  const searching = query.trim() !== "";
  const results = useMemo(() => (searching ? searchEmoji(categories, query) : []), [categories, query, searching]);
  const items: EmojiItem[] = searching ? results : (activeTab?.emojis ?? []);
  const labelOf = (category: EmojiCategory) => category.label ?? m.category[category.id] ?? category.id;
  const gridLabel = searching ? m.resultsLabel : activeTab ? labelOf(activeTab) : "";
  const current = Math.min(focusIndex, Math.max(0, items.length - 1));
  const shown = (item: EmojiItem) => (item.skinTones ? withSkinTone(item.emoji, tone) : item.emoji);

  const choose = (item: EmojiItem) => {
    const next = pushRecent(readRecent(recentKey), item.emoji);
    writeRecent(recentKey, next);
    setRecent(next);
    onSelect(shown(item));
  };

  const focusCell = (index: number) => {
    setFocusIndex(index);
    grid.current?.querySelectorAll<HTMLButtonElement>("[data-emoji]")[index]?.focus();
  };

  const gridKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = items.length - 1;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const horizontal = (step: number) => (rtl ? -step : step);
    const rowStart = current - (current % columns);
    let next: number;
    if (event.key === "ArrowRight") next = current + horizontal(1);
    else if (event.key === "ArrowLeft") next = current + horizontal(-1);
    else if (event.key === "ArrowDown") next = current + columns;
    else if (event.key === "ArrowUp") {
      // Da primeira linha, a seta para cima volta à busca.
      if (current < columns) {
        event.preventDefault();
        search.current?.focus();
        return;
      }
      next = current - columns;
    } else if (event.key === "Home") next = event.ctrlKey ? 0 : rowStart;
    else if (event.key === "End") next = event.ctrlKey ? last : Math.min(last, rowStart + columns - 1);
    else if (event.key === "PageDown") next = Math.min(last, current + columns * 4);
    else if (event.key === "PageUp") next = Math.max(0, current - columns * 4);
    else return;
    event.preventDefault();
    if (next < 0 || next > last) return;
    focusCell(next);
  };

  const tabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabList.findIndex((entry) => entry.id === activeTab?.id);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const last = tabList.length - 1;
    let next: number;
    if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = index >= last ? 0 : index + 1;
    else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = index <= 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    setTab(tabList[next].id);
    setFocusIndex(0);
    tabs.current?.querySelectorAll<HTMLButtonElement>("[role='tab']")[next]?.focus();
  };

  const searchKeys = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && items.length) {
      event.preventDefault();
      focusCell(current);
    } else if (event.key === "Enter" && searching && results.length) {
      event.preventDefault();
      choose(results[0]);
    } else if (event.key === "Escape" && query) {
      // Esc com texto limpa a busca; vazio, deixa o popover em volta fechar.
      event.preventDefault();
      event.stopPropagation();
      setQuery("");
    }
  };

  const rows: EmojiItem[][] = [];
  for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns));
  const panelId = `${id}-panel`;
  const tabId = (category: string) => `${id}-tab-${category}`;
  const focused = preview ?? items[current] ?? null;

  const gridNode = items.length ? (
    <div ref={grid} id={`${id}-grid`} role="grid" aria-label={gridLabel} className={styles.grid} onKeyDown={gridKeys}>
      {rows.map((row, r) => (
        <div key={r} role="row" className={styles.row}>
          {row.map((item, c) => {
            const index = r * columns + c;
            return (
              <div key={item.emoji} role="gridcell" className={styles.cell}>
                <button
                  type="button"
                  data-emoji=""
                  className={styles.emoji}
                  aria-label={item.name}
                  tabIndex={index === current ? 0 : -1}
                  onFocus={() => setFocusIndex(index)}
                  onMouseEnter={() => setPreview(item)}
                  onMouseLeave={() => setPreview(null)}
                  onClick={() => choose(item)}
                >
                  <span aria-hidden="true">{shown(item)}</span>
                </button>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  ) : (
    <p className={styles.empty}>{m.results(0)}</p>
  );

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label ?? m.label}
      className={cn(styles.root, className)}
      style={{ "--emoji-picker-columns": columns, ...style } as CSSProperties}
      onKeyDown={onKeyDown}
      {...rest}
    >
      <div className={styles.searchRow}>
        <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>
        <input
          ref={search}
          type="search"
          className={styles.search}
          aria-label={m.search}
          placeholder={m.search}
          value={query}
          autoComplete="off"
          spellCheck={false}
          aria-controls={items.length ? `${id}-grid` : undefined}
          onChange={(event) => {
            setQuery(event.target.value);
            setFocusIndex(0);
          }}
          onKeyDown={searchKeys}
        />
      </div>
      {!searching && (
        <div ref={tabs} role="tablist" aria-label={m.categories} className={styles.tabs} onKeyDown={tabKeys}>
          {tabList.map((category) => {
            const selected = category.id === activeTab?.id;
            const name = labelOf(category);
            return (
              <button
                key={category.id}
                id={tabId(category.id)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                aria-label={name}
                title={name}
                tabIndex={selected ? 0 : -1}
                className={cn(styles.tab, selected && styles.selected)}
                onClick={() => {
                  setTab(category.id);
                  setFocusIndex(0);
                }}
              >
                {category.id === RECENT ? clock : <span aria-hidden="true">{category.emojis[0]?.emoji}</span>}
              </button>
            );
          })}
        </div>
      )}
      {searching ? (
        <div className={styles.panel}>{gridNode}</div>
      ) : (
        <div id={panelId} role="tabpanel" aria-labelledby={activeTab ? tabId(activeTab.id) : undefined} className={styles.panel}>
          {gridNode}
        </div>
      )}
      <p role="status" className={styles.status}>
        {searching ? m.results(results.length) : ""}
      </p>
      <div className={styles.footer}>
        <span className={styles.preview} aria-hidden="true">
          {focused && (
            <>
              <span className={styles.previewEmoji}>{shown(focused)}</span>
              <span className={styles.previewName}>{focused.name}</span>
            </>
          )}
        </span>
        {skinTones && (
          <div role="radiogroup" aria-label={m.skinTone} className={styles.tones}>
            {m.tones.map((toneName, index) => {
              const value = index as EmojiSkinTone;
              const checked = value === tone;
              return (
                <button
                  key={toneName}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  aria-label={toneName}
                  title={toneName}
                  tabIndex={checked ? 0 : -1}
                  className={cn(styles.tone, checked && styles.toneChecked)}
                  onClick={() => setTone(value)}
                  onKeyDown={(event) => {
                    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
                    if (!step) return;
                    event.preventDefault();
                    const next = ((value + step + 6) % 6) as EmojiSkinTone;
                    setTone(next);
                    (event.currentTarget.parentElement?.children[next] as HTMLButtonElement | undefined)?.focus();
                  }}
                >
                  <span aria-hidden="true">{withSkinTone(TONE_SAMPLE, value)}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});
