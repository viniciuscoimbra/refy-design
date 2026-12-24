"use client";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { ClipboardEvent, InputHTMLAttributes, KeyboardEvent } from "react";
import type { TagsInputCoreProps } from "../../contracts/tags-input";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import field from "../Input/Field.module.css";
import combo from "../Combobox/Combobox.module.css";
import styles from "./TagsInput.module.css";

/** Props for the TagsInput component. */
export interface TagsInputProps
  extends TagsInputCoreProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "max" | "size" | "disabled" | "placeholder"> {
  /** @deprecated An `<input>` takes no children, and React throws error #137 when it gets some: they are dropped. Use `label`. Removed in 2.0.0. */
  children?: import("react").ReactNode;
  /** Class of the outer wrapper. */
  className?: string;
}

const SPLIT = /[,\n]/;

/**
 * TagsInput: typed text becomes a tag with Enter, comma or Tab; pasting "a, b, c" adds three.
 * Backspace in the empty field goes to the last tag and, pressed again, removes it; arrows move
 * between tags. With `suggestions` it follows the combobox pattern with a filtered list.
 */
export const TagsInput = forwardRef<HTMLInputElement, TagsInputProps>(function TagsInput(
  { children: _droppedChildren,
    label,
    hideLabel = false,
    value: valueProp,
    defaultValue = [],
    onChange,
    placeholder,
    max,
    allowDuplicates = false,
    validate,
    suggestions,
    hint,
    error,
    disabled = false,
    className,
    id,
    onKeyDown,
    onBlur,
    onPaste,
    "aria-describedby": describedBy,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("tagsInput", enMessages.tagsInput);
  const generated = useId();
  const inputId = id ?? generated;
  const helpId = `${inputId}-help`;
  const listId = `${inputId}-suggestions`;
  const [inner, setInner] = useState<string[]>(defaultValue);
  const tags = valueProp ?? inner;
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const tagRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingFocus = useRef<number | "input" | null>(null);

  const has = (list: string[], tag: string) => list.some((t) => t.toLowerCase() === tag.toLowerCase());
  const query = draft.trim().toLowerCase();
  const filtered = (suggestions ?? []).filter((s) => (!query || s.toLowerCase().includes(query)) && (allowDuplicates || !has(tags, s)));
  const listOpen = open && filtered.length > 0 && !disabled;

  useEffect(() => {
    const target = pendingFocus.current;
    pendingFocus.current = null;
    if (target === "input") inputRef.current?.focus();
    else if (typeof target === "number") tagRefs.current[target]?.focus();
  });

  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
  const commit = (next: string[]) => {
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };
  const say = (text: string) => setAnnouncement(text);

  /** Adds the tags that pass; returns the refused text so it stays in the field. */
  const addAll = (parts: string[]) => {
    const next = [...tags];
    const added: string[] = [];
    const refused: string[] = [];
    let problem: string | null = null;
    for (const raw of parts) {
      const tag = raw.trim();
      if (!tag) continue;
      let reason: string | undefined;
      if (max !== undefined && next.length >= max) reason = m.limit(max);
      else if (!allowDuplicates && has(next, tag)) reason = m.duplicate(tag);
      else reason = validate?.(tag);
      if (reason) {
        refused.push(tag);
        problem ??= reason;
      } else {
        next.push(tag);
        added.push(tag);
      }
    }
    if (added.length) commit(next);
    setNotice(problem);
    if (problem) say(problem);
    else if (added.length) say(m.added(added.join(", ")));
    setActive(-1);
    return refused.join(", ");
  };
  const removeAt = (index: number, focus: boolean) => {
    const tag = tags[index];
    if (tag === undefined || disabled) return;
    const next = tags.filter((_, i) => i !== index);
    commit(next);
    setNotice(null);
    say(m.removed(tag));
    if (focus) pendingFocus.current = index < next.length ? index : "input";
  };
  const submitDraft = () => {
    setDraft(addAll([draft]));
    setOpen(false);
  };

  const inputKeys = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const input = event.currentTarget;
    const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
    if (event.key === "ArrowDown" && suggestions?.length) {
      event.preventDefault();
      if (!listOpen) {
        setOpen(true);
        setActive(0);
      } else setActive((i) => (i + 1) % filtered.length);
    } else if (event.key === "ArrowUp" && listOpen) {
      event.preventDefault();
      setActive((i) => (i <= 0 ? filtered.length - 1 : i - 1));
    } else if (event.key === "Enter") {
      if (listOpen && active >= 0 && filtered[active]) {
        event.preventDefault();
        addAll([filtered[active]]);
        setDraft("");
        setOpen(false);
      } else if (draft.trim()) {
        // Enter com texto cria a etiqueta e não envia o formulário.
        event.preventDefault();
        submitDraft();
      }
    } else if (event.key === "," || (event.key === "Tab" && !event.shiftKey && draft.trim())) {
      event.preventDefault();
      if (draft.trim()) submitDraft();
    } else if (event.key === "Escape") {
      if (listOpen) {
        event.preventDefault();
        setOpen(false);
      } else if (notice) setNotice(null);
    } else if (event.key === "Backspace" && draft === "" && tags.length) {
      event.preventDefault();
      tagRefs.current[tags.length - 1]?.focus();
    } else if (event.key === "ArrowLeft" && atStart && tags.length) {
      event.preventDefault();
      tagRefs.current[tags.length - 1]?.focus();
    }
  };

  const tagKeys = (index: number) => (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      tagRefs.current[Math.max(0, index - 1)]?.focus();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (index + 1 < tags.length) tagRefs.current[index + 1]?.focus();
      else inputRef.current?.focus();
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      removeAt(index, true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      inputRef.current?.focus();
    }
  };

  const paste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    const text = event.clipboardData.getData("text");
    if (event.defaultPrevented || !SPLIT.test(text)) return;
    event.preventDefault();
    setDraft(addAll(`${draft}${text}`.split(SPLIT)));
    setOpen(false);
  };

  const help = notice ?? error ?? hint;
  const invalid = Boolean(notice || error);
  const combobox = suggestions
    ? {
        role: "combobox" as const,
        "aria-expanded": listOpen,
        "aria-controls": listOpen ? listId : undefined,
        "aria-autocomplete": "list" as const,
        "aria-activedescendant": listOpen && active >= 0 ? `${listId}-${active}` : undefined,
      }
    : {};

  return (
    <div className={cn(styles.root, className)}>
      <label htmlFor={inputId} className={cn(field.label, hideLabel && styles.srOnly)}>{label}</label>
      <div className={styles.anchor}>
        <div
          data-refy-field=""
          className={cn(field.surface, styles.shell, invalid && field.error, disabled && field.disabled)}
          onPointerDown={(event) => {
            // Clique no espaço vazio do campo leva ao texto, sem roubar o clique das etiquetas.
            if (event.target === event.currentTarget) {
              event.preventDefault();
              inputRef.current?.focus();
            }
          }}
        >
          {tags.length > 0 && (
            <ul className={styles.tags} aria-label={m.list}>
              {tags.map((tag, index) => (
                <li key={`${tag}-${index}`} className={styles.tag}>
                  <span className={styles.tagText}>{tag}</span>
                  <button
                    ref={(node) => {
                      tagRefs.current[index] = node;
                    }}
                    type="button"
                    className={styles.remove}
                    aria-label={m.remove(tag)}
                    disabled={disabled}
                    onKeyDown={tagKeys(index)}
                    onClick={() => removeAt(index, true)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <input
            ref={setRefs}
            id={inputId}
            type="text"
            autoComplete="off"
            enterKeyHint="enter"
            className={styles.input}
            placeholder={tags.length ? undefined : placeholder}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-describedby={[describedBy, help ? helpId : undefined].filter(Boolean).join(" ") || undefined}
            {...combobox}
            value={draft}
            onChange={(event) => {
              const text = event.target.value;
              // Vírgula vinda do teclado do celular ou de um IME: o que vem antes dela vira etiqueta.
              if (SPLIT.test(text)) {
                const parts = text.split(SPLIT);
                const rest = parts.pop() ?? "";
                const refused = addAll(parts);
                setDraft(refused ? `${refused}, ${rest}`.replace(/, $/, "") : rest);
              } else {
                setDraft(text);
                if (notice) setNotice(null);
              }
              setOpen(Boolean(suggestions?.length) && text.trim() !== "");
              setActive(-1);
            }}
            onBlur={(event) => {
              // Sair do campo com texto também cria a etiqueta: o formulário não perde o que foi digitado.
              if (draft.trim()) setDraft(addAll([draft]));
              setOpen(false);
              onBlur?.(event);
            }}
            onKeyDown={inputKeys}
            onPaste={paste}
            {...rest}
          />
        </div>
        {listOpen && (
          <ul id={listId} role="listbox" aria-label={m.suggestions} className={styles.listbox}>
            {filtered.map((option, index) => (
              <li
                key={option}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                className={cn(combo.row, index === active && combo.active)}
                onPointerDown={(event) => event.preventDefault()}
                onPointerEnter={() => setActive(index)}
                onClick={() => {
                  addAll([option]);
                  setDraft("");
                  setOpen(false);
                  inputRef.current?.focus();
                }}
              >
                {option}
              </li>
            ))}
          </ul>
        )}
      </div>
      {help && <p id={helpId} className={cn(styles.help, invalid && styles.helpError)}>{help}</p>}
      <div aria-live="polite" className={styles.srOnly}>{announcement}</div>
    </div>
  );
});
