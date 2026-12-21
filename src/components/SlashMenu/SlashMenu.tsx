"use client";
import { forwardRef, useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, TextareaHTMLAttributes } from "react";
import type { SlashBlock, SlashMenuCoreProps, SlashMenuItem } from "../../contracts/slash-menu";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import field from "../Input/Field.module.css";
import { findQuery } from "../Mentions/mentionText";
import type { MentionQuery } from "../Mentions/mentionText";
import { SlashList } from "./SlashList";
import { filterSlashItems, insertFor } from "./slashText";
import styles from "./SlashMenu.module.css";

export type { SlashBlock, SlashMenuItem };

/** Props for the SlashMenu component. */
export interface SlashMenuProps
  extends SlashMenuCoreProps,
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange" | "onSelect" | "rows" | "disabled" | "placeholder"> {
  /** Class of the outer wrapper. */
  className?: string;
}

const COPY = ["boxSizing", "width", "fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "borderTopWidth", "borderLeftWidth", "tabSize"] as const;

/** Ponto do cursor dentro do textarea, por uma cópia invisível com o mesmo texto e a mesma caixa. */
function caretPoint(area: HTMLTextAreaElement, index: number) {
  const style = getComputedStyle(area);
  const copy = document.createElement("div");
  for (const key of COPY) copy.style[key] = style[key];
  Object.assign(copy.style, { position: "absolute", visibility: "hidden", top: "0", left: "-9999px", whiteSpace: "pre-wrap", overflowWrap: "break-word" });
  copy.textContent = area.value.slice(0, index);
  const mark = document.createElement("span");
  mark.textContent = area.value.slice(index, index + 1) || ".";
  copy.appendChild(mark);
  document.body.appendChild(copy);
  const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
  const point = { top: mark.offsetTop - area.scrollTop + area.offsetTop, left: mark.offsetLeft - area.scrollLeft + area.offsetLeft, line };
  copy.remove();
  return point;
}

/**
 * SlashMenu: "/" no começo de uma linha, ou depois de um espaço, abre a lista de blocos ancorada no
 * cursor. O que se digita depois da barra filtra; setas navegam, Enter ou Tab escolhem, Esc fecha.
 * Num campo comum o item vira markdown ("## " para título); dentro do RichTextEditor o editor
 * aplica o bloco.
 */
export const SlashMenu = forwardRef<HTMLTextAreaElement, SlashMenuProps>(function SlashMenu(
  {
    label,
    items,
    onSelect,
    value: valueProp,
    defaultValue = "",
    onChange,
    maxResults = 8,
    rows = 4,
    placeholder,
    hint,
    disabled = false,
    className,
    id,
    onKeyDown,
    onBlur,
    onClick,
    "aria-describedby": describedBy,
    ...rest
  },
  forwarded,
) {
  const m = useComponentMessages("slashMenu", enMessages.slashMenu);
  const generated = useId();
  const fieldId = id ?? generated;
  const labelId = `${fieldId}-label`;
  const listId = `${fieldId}-list`;
  const helpId = hint ? `${fieldId}-help` : undefined;
  const [inner, setInner] = useState(defaultValue);
  const text = valueProp !== undefined ? valueProp : inner;
  const area = useRef<HTMLTextAreaElement | null>(null);
  const pendingCaret = useRef<number | null>(null);
  const setRef = useCallback(
    (el: HTMLTextAreaElement | null) => {
      area.current = el;
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [forwarded],
  );
  const [match, setMatch] = useState<MentionQuery | null>(null);
  const [dismissed, setDismissed] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<{ top: number; left: number } | null>(null);

  const open = match !== null && match.start !== dismissed && !disabled;
  const results = useMemo(() => (open && match ? filterSlashItems(items, match.query, maxResults) : []), [open, match, items, maxResults]);
  const hasList = results.length > 0;

  const read = (nextText: string, caret: number) => {
    const found = findQuery(nextText, caret, ["/"], []);
    setMatch((prev) => (prev && found && prev.start === found.start && prev.query === found.query ? prev : found));
    if (!found || found.start !== dismissed) setDismissed(null);
    setActive((current) => (found && match && found.start === match.start && found.query === match.query ? current : 0));
  };

  const commit = (next: string, caret?: number) => {
    if (caret !== undefined) pendingCaret.current = caret;
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };

  useLayoutEffect(() => {
    const el = area.current;
    if (el && pendingCaret.current !== null) {
      el.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
  });

  useLayoutEffect(() => {
    if (!open || !match || !area.current) {
      setPlace(null);
      return;
    }
    const point = caretPoint(area.current, match.start);
    const width = area.current.offsetWidth;
    const top = point.top + point.line + 4;
    const left = Math.max(0, Math.min(point.left, width - Math.min(280, width)));
    setPlace((prev) => (prev && prev.top === top && prev.left === left ? prev : { top, left }));
  });

  const choose = (item: SlashMenuItem) => {
    const el = area.current;
    if (!el || !match) return;
    const caret = Math.max(el.selectionStart ?? text.length, match.start + 1);
    const insert = insertFor(item);
    const next = text.slice(0, match.start) + insert + text.slice(caret);
    commit(next, match.start + insert.length);
    setMatch(null);
    onSelect?.(item);
  };

  const keys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing || !open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setDismissed(match!.start);
      return;
    }
    const count = results.length;
    if (!count) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (i + 1) % count);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (i - 1 + count) % count);
    } else if ((event.key === "Enter" && !event.shiftKey) || (event.key === "Tab" && !event.shiftKey)) {
      event.preventDefault();
      choose(results[Math.min(active, count - 1)]);
    }
  };

  const optionId = (index: number) => `${fieldId}-opt-${index}`;
  const status = !open ? "" : hasList ? m.count(results.length) : m.empty;

  return (
    <div className={cn(styles.root, className)}>
      <label id={labelId} htmlFor={fieldId} className={field.label}>{label}</label>
      <div className={styles.control}>
        {/* Combobox ARIA 1.1, como no Mentions: textarea não aceita role="combobox" nem aria-expanded. */}
        <div
          role="combobox"
          aria-expanded={hasList}
          aria-haspopup="listbox"
          aria-controls={hasList ? listId : undefined}
          aria-labelledby={labelId}
          data-refy-field=""
          className={cn(field.surface, styles.surface, disabled && field.disabled)}
        >
          <textarea
            ref={setRef}
            id={fieldId}
            rows={rows}
            value={text}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls={hasList ? listId : undefined}
            aria-activedescendant={hasList ? optionId(Math.min(active, results.length - 1)) : undefined}
            aria-describedby={[describedBy, helpId].filter(Boolean).join(" ") || undefined}
            className={styles.input}
            onChange={(event) => {
              commit(event.target.value);
              read(event.target.value, event.target.selectionStart ?? event.target.value.length);
            }}
            onKeyUp={(event) => {
              if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
                const el = event.currentTarget;
                if (el.selectionStart === el.selectionEnd) read(el.value, el.selectionStart);
                else setMatch(null);
              }
            }}
            onClick={(event) => {
              const el = event.currentTarget;
              if (el.selectionStart === el.selectionEnd) read(el.value, el.selectionStart);
              onClick?.(event);
            }}
            onBlur={(event) => {
              setMatch(null);
              onBlur?.(event);
            }}
            onKeyDown={keys}
            {...rest}
          />
        </div>
        {open && !hasList && (
          <div className={cn(styles.popup, styles.note)} style={place ? { top: place.top, left: place.left } : { visibility: "hidden" }}>
            {m.empty}
          </div>
        )}
        {hasList && (
          <SlashList
            id={listId}
            label={m.label}
            items={results}
            active={Math.min(active, results.length - 1)}
            query={match!.query}
            optionId={optionId}
            onChoose={choose}
            onActive={setActive}
            style={place ? { top: place.top, left: place.left } : { visibility: "hidden" }}
          />
        )}
      </div>
      {hint && <p id={helpId} className={styles.help}>{hint}</p>}
      <span role="status" className={styles.srOnly}>{status}</span>
    </div>
  );
});
