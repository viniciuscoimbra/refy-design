"use client";
import { forwardRef, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent } from "react";
import type { Reaction, ReactionsCoreProps, ReactionsPicker, ReactionsSize } from "../../contracts/reactions";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { EmojiPicker } from "../EmojiPicker";
import { Popover } from "../Popover";
import { Tooltip } from "../Tooltip";
import styles from "./Reactions.module.css";

export type { Reaction, ReactionsPicker, ReactionsSize };

/** Props for the Reactions component. */
export interface ReactionsProps extends ReactionsCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onToggle"> {}

/** Emojis offered by "Add reaction" when `options` is not given. */
export const defaultReactionOptions = ["👍", "❤️", "😂", "🎉", "😮", "😢", "🙏", "👀", "🚀", "✅", "🔥", "👏"];
const COLUMNS = 6;

const smile = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="13" r="8" />
    <path d="M8 15.5s1.2 1.5 3 1.5 3-1.5 3-1.5M8.5 11h.01M13.5 11h.01M19 2v5M16.5 4.5h5" />
  </svg>
);

/**
 * Reactions: emoji com contagem, como no Slack e no GitHub. Cada reação é um toggle
 * (`aria-pressed`) com nome "👍 12 reações, você reagiu"; o Tooltip diz quem reagiu.
 * "Adicionar reação" abre uma grade de emojis navegável por setas.
 */
export const Reactions = forwardRef<HTMLDivElement, ReactionsProps>(function Reactions(
  { reactions, onToggle, onAdd, options = defaultReactionOptions, picker: pickerMode = "grid", max, label, disabled = false, size = "md", className, ...rest },
  ref,
) {
  const m = useComponentMessages("reactions", enMessages.reactions);
  const locale = useLocale();
  const [expanded, setExpanded] = useState(false);
  const [picking, setPicking] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const addButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const previous = useRef(new Map<string, number>());

  // Só a contagem que mudou desde o último desenho ganha o movimento; a primeira pintura fica parada.
  const changed = new Set(reactions.filter((r) => previous.current.has(r.emoji) && previous.current.get(r.emoji) !== r.count).map((r) => r.emoji));
  useEffect(() => {
    previous.current = new Map(reactions.map((r) => [r.emoji, r.count]));
  });

  const full = new Intl.NumberFormat(locale);
  const short = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const visibleCount = (n: number) => (n >= 10000 ? short.format(n) : full.format(n));
  const limit = max != null && !expanded && reactions.length > max ? Math.max(0, max) : reactions.length;
  const shown = reactions.slice(0, limit);
  const hidden = reactions.length - shown.length;

  const who = (r: Reaction) => {
    const users = r.users ?? [];
    if (!users.length) return null;
    const total = Math.max(r.count, users.length);
    const names = total > 3 ? users.slice(0, 2) : users.slice(0, total);
    return m.users(names, total - names.length);
  };

  const expand = () => {
    const first = limit;
    setExpanded(true);
    // O foco vai para a primeira reação que apareceu, não se perde com o botão "+N" sumindo.
    requestAnimationFrame(() => list.current?.querySelectorAll<HTMLButtonElement>("[data-reaction]")[first]?.focus());
  };

  const pick = (emoji: string) => {
    onAdd?.(emoji);
    setPicking(false);
    requestAnimationFrame(() => addButton.current?.focus());
  };

  const gridKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = options.length - 1;
    const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLUMNS, ArrowUp: -COLUMNS };
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next: number;
    if (event.key in steps) {
      const step = rtl && Math.abs(steps[event.key]) === 1 ? -steps[event.key] : steps[event.key];
      next = focusIndex + step;
      if (next < 0 || next > last) return;
    } else if (event.key === "Home") next = event.ctrlKey ? 0 : focusIndex - (focusIndex % COLUMNS);
    else if (event.key === "End") next = event.ctrlKey ? last : Math.min(last, focusIndex - (focusIndex % COLUMNS) + COLUMNS - 1);
    else return;
    event.preventDefault();
    setFocusIndex(next);
    grid.current?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  };

  const picker = pickerMode === "full" ? (
    <EmojiPicker onSelect={pick} label={m.picker} />
  ) : (
    <div ref={grid} role="group" aria-label={m.picker} className={styles.grid} style={{ gridTemplateColumns: `repeat(${Math.min(COLUMNS, options.length)}, 1fr)` }} onKeyDown={gridKeys}>
      {options.map((emoji, index) => (
        <button
          key={emoji}
          type="button"
          className={styles.option}
          tabIndex={index === focusIndex ? 0 : -1}
          onFocus={() => setFocusIndex(index)}
          onClick={() => pick(emoji)}
        >
          {emoji}
        </button>
      ))}
    </div>
  );

  return (
    <div ref={ref} role="group" aria-label={label ?? m.label} className={cn(styles.root, styles[size], className)} {...rest}>
      <div ref={list} className={styles.list}>
        {shown.map((r) => {
          const reacted = Boolean(r.reacted);
          const name = m.reaction(r.label ?? r.emoji, r.count, full.format(r.count), reacted);
          const button = (
            <button
              type="button"
              data-reaction=""
              className={cn(styles.reaction, reacted && styles.reacted)}
              aria-pressed={reacted}
              aria-label={name}
              disabled={disabled}
              onClick={() => onToggle?.(r.emoji)}
            >
              <span className={styles.emoji} aria-hidden="true">{r.emoji}</span>
              <span key={r.count} className={cn(styles.count, changed.has(r.emoji) && styles.bump)} aria-hidden="true">
                {visibleCount(r.count)}
              </span>
            </button>
          );
          const tip = who(r);
          return (
            <span key={r.emoji} className={styles.slot}>
              {tip ? <Tooltip label={tip}>{button}</Tooltip> : button}
            </span>
          );
        })}
        {hidden > 0 && (
          <button type="button" className={cn(styles.reaction, styles.more)} aria-label={m.more(hidden)} onClick={expand}>
            +{full.format(hidden)}
          </button>
        )}
        {onAdd && !disabled && (
          <Popover open={picking} onOpenChange={setPicking} label={m.picker} content={picker} side="top">
            <button
              ref={addButton}
              type="button"
              className={cn(styles.reaction, styles.add)}
              aria-label={m.add}
              title={m.add}
              onClick={() => {
                setFocusIndex(0);
                setPicking((v) => !v);
              }}
            >
              {smile}
            </button>
          </Popover>
        )}
      </div>
    </div>
  );
});
