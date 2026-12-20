"use client";
import { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode, TextareaHTMLAttributes } from "react";
import type { MentionOption, MentionRef, MentionsCoreProps } from "../../contracts/mentions";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Avatar } from "../Avatar";
import field from "../Input/Field.module.css";
import { applyEdit, filterOptions, findQuery, insertMention, matchRange, reconcile, scanMentions } from "./mentionText";
import type { MentionQuery } from "./mentionText";
import styles from "./Mentions.module.css";

export type { MentionOption, MentionRef };

/** Props for the Mentions component. */
export interface MentionsProps
  extends MentionsCoreProps,
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange" | "rows" | "maxLength" | "disabled" | "placeholder"> {
  /** Class of the outer wrapper. */
  className?: string;
}

const initialsOf = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
};

function Highlighted({ label, query }: { label: string; query: string }) {
  const range = matchRange(label, query);
  if (!range) return <>{label}</>;
  return (
    <>
      {label.slice(0, range[0])}
      <mark className={styles.match}>{label.slice(range[0], range[1])}</mark>
      {label.slice(range[1])}
    </>
  );
}

/** Texto da camada espelho: menções marcadas e um marcador no gatilho para ancorar a lista. */
function mirror(text: string, mentions: MentionRef[], anchorAt: number | null, anchorRef: (el: HTMLSpanElement | null) => void) {
  const out: ReactNode[] = [];
  let cursor = 0;
  const plain = (from: number, to: number) => {
    if (anchorAt !== null && anchorAt >= from && anchorAt < to) {
      if (anchorAt > from) out.push(text.slice(from, anchorAt));
      out.push(<span key="anchor" ref={anchorRef}>{text[anchorAt]}</span>);
      if (anchorAt + 1 < to) out.push(text.slice(anchorAt + 1, to));
    } else if (to > from) out.push(text.slice(from, to));
  };
  for (const m of mentions) {
    plain(cursor, m.start);
    out.push(<mark key={`${m.start}-${m.id}`} className={styles.mention}>{text.slice(m.start, m.end)}</mark>);
    cursor = m.end;
  }
  plain(cursor, text.length);
  // Textarea que termina em quebra de linha ganha uma linha a mais; o espelho precisa dela também.
  if (text.endsWith("\n") || text === "") out.push(" ");
  return out;
}

/**
 * Mentions: textarea em que o gatilho ("@", ou uma lista como `["@", "#"]`) abre sugestões
 * ancoradas no cursor. Setas navegam, Enter ou Tab inserem, Esc fecha. A menção vira "@Ana Souza "
 * no texto e fica marcada numa camada espelho atrás do textarea; apagar dentro dela apaga a
 * menção inteira.
 */
export const Mentions = forwardRef<HTMLTextAreaElement, MentionsProps>(function Mentions(
  {
    label,
    value: valueProp,
    defaultValue = "",
    onChange,
    trigger = "@",
    options,
    onSearch,
    maxSuggestions = 8,
    rows = 3,
    maxLength,
    placeholder,
    hint,
    error,
    disabled = false,
    className,
    id,
    onKeyDown,
    onBlur,
    onScroll,
    onSelect,
    "aria-describedby": describedBy,
    ...rest
  },
  forwarded,
) {
  const m = useComponentMessages("mentions", enMessages.mentions);
  const triggers = useMemo(() => (Array.isArray(trigger) ? trigger : [trigger]), [trigger]);
  const generated = useId();
  const fieldId = id ?? generated;
  const labelId = `${fieldId}-label`;
  const listId = `${fieldId}-list`;
  const helpId = error || hint ? `${fieldId}-help` : undefined;
  const counterId = maxLength !== undefined ? `${fieldId}-count` : undefined;

  const [inner, setInner] = useState(defaultValue);
  const text = valueProp !== undefined ? valueProp : inner;
  // Menções vivem aqui: o valor é só texto. Texto que muda por fora passa pelo reconcile.
  const mentionsRef = useRef<MentionRef[] | null>(null);
  const lastText = useRef(text);
  if (mentionsRef.current === null) mentionsRef.current = scanMentions(text, options ?? [], triggers);
  else if (lastText.current !== text) {
    mentionsRef.current = reconcile(lastText.current, text, mentionsRef.current);
    lastText.current = text;
  }
  const mentions = mentionsRef.current;

  const area = useRef<HTMLTextAreaElement | null>(null);
  const mirrorRef = useRef<HTMLDivElement | null>(null);
  const controlRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const anchor = useRef<HTMLSpanElement | null>(null);
  const pendingCaret = useRef<number | null>(null);
  const setRef = useCallback(
    (el: HTMLTextAreaElement | null) => {
      area.current = el;
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [forwarded],
  );
  const setAnchor = useCallback((el: HTMLSpanElement | null) => {
    anchor.current = el;
  }, []);

  const [match, setMatch] = useState<MentionQuery | null>(null);
  const [dismissed, setDismissed] = useState<number | null>(null);
  const [results, setResults] = useState<MentionOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<{ top: number; left: number; above: boolean } | null>(null);
  const request = useRef(0);

  const open = match !== null && match.start !== dismissed && !disabled;

  const readQuery = (nextText: string, caret: number, nextMentions: MentionRef[]) => {
    const found = findQuery(nextText, caret, triggers, nextMentions);
    setMatch((prev) => (prev && found && prev.start === found.start && prev.query === found.query && prev.trigger === found.trigger ? prev : found));
    if (!found || found.start !== dismissed) setDismissed(null);
  };

  // Sugestões: lista fixa filtrada ou onSearch (síncrono ou Promise; resposta velha é descartada).
  useEffect(() => {
    if (!open || !match) return;
    const ticket = ++request.current;
    if (onSearch) {
      const answer = onSearch(match.query, match.trigger);
      if (Array.isArray(answer)) {
        setResults(answer.slice(0, maxSuggestions));
        setLoading(false);
      } else {
        setLoading(true);
        answer.then(
          (list) => {
            if (ticket !== request.current) return;
            setResults(list.slice(0, maxSuggestions));
            setLoading(false);
          },
          () => {
            if (ticket !== request.current) return;
            setResults([]);
            setLoading(false);
          },
        );
      }
    } else {
      setResults(filterOptions(options ?? [], match.query, maxSuggestions));
      setLoading(false);
    }
    setActive(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- busca só quando o texto do gatilho muda
  }, [open, match?.trigger, match?.query, match?.start]);

  const commit = (next: string, nextMentions: MentionRef[], caret?: number) => {
    mentionsRef.current = nextMentions;
    lastText.current = next;
    if (caret !== undefined) pendingCaret.current = caret;
    if (valueProp === undefined) setInner(next);
    onChange?.(next, nextMentions);
  };

  useLayoutEffect(() => {
    const el = area.current;
    if (el && pendingCaret.current !== null) {
      el.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
  });

  const choose = (option: MentionOption) => {
    const el = area.current;
    if (!el || !match) return;
    const caret = el.selectionStart ?? text.length;
    const edit = insertMention(text, mentions, match, Math.max(caret, match.start + match.trigger.length), option, maxLength);
    if (!edit) {
      setDismissed(match.start);
      return;
    }
    commit(edit.text, edit.mentions, edit.caret);
    setMatch(null);
  };

  // A lista abre abaixo da linha do gatilho; sem espaço embaixo na janela, abre em cima.
  useLayoutEffect(() => {
    if (!open || !anchor.current || !controlRef.current) {
      setPlace(null);
      return;
    }
    const box = controlRef.current.getBoundingClientRect();
    const spot = anchor.current.getBoundingClientRect();
    const listWidth = Math.min(listRef.current?.offsetWidth || 288, box.width);
    const listHeight = listRef.current?.offsetHeight || 0;
    const left = Math.max(0, Math.min(spot.left - box.left, box.width - listWidth));
    const below = spot.bottom - box.top + 4;
    const above = listHeight > 0 && spot.bottom + listHeight + 8 > window.innerHeight && spot.top - listHeight - 8 > 0;
    const top = above ? spot.top - box.top - listHeight - 4 : below;
    setPlace((prev) => (prev && prev.top === top && prev.left === left && prev.above === above ? prev : { top, left, above }));
  });

  const keys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing || !open) return;
    const count = results.length;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setDismissed(match!.start);
      return;
    }
    if (loading || count === 0) return;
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
  const hasList = open && !loading && results.length > 0;
  // Uma foto na lista põe iniciais nas outras linhas, para os nomes alinharem.
  const withAvatars = results.some((option) => option.avatar);
  const status = !open ? "" : loading ? m.loading : results.length ? m.count(results.length) : m.empty;

  return (
    <div className={cn(styles.root, className)}>
      <label id={labelId} htmlFor={fieldId} className={field.label}>{label}</label>
      <div ref={controlRef} className={styles.control}>
        {/* Combobox ARIA 1.1: o papel e o aria-expanded ficam no invólucro; textarea não aceita
            role="combobox" nem aria-expanded (o axe reprova os dois). */}
        <div
          role="combobox"
          aria-expanded={hasList}
          aria-haspopup="listbox"
          aria-controls={hasList ? listId : undefined}
          aria-labelledby={labelId}
          data-refy-field=""
          className={cn(field.surface, styles.surface, error && field.error, disabled && field.disabled)}
        >
          <div ref={mirrorRef} className={cn(styles.text, styles.mirror)} aria-hidden="true">
            {mirror(text, mentions, open && match ? match.start : null, setAnchor)}
          </div>
          <textarea
            ref={setRef}
            id={fieldId}
            rows={rows}
            value={text}
            maxLength={maxLength}
            placeholder={placeholder}
            disabled={disabled}
            spellCheck
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls={hasList ? listId : undefined}
            aria-activedescendant={hasList ? optionId(Math.min(active, results.length - 1)) : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={[describedBy, helpId, counterId].filter(Boolean).join(" ") || undefined}
            className={cn(styles.text, styles.input)}
            onChange={(event) => {
              const edit = applyEdit(text, event.target.value, mentions);
              const caret = edit.caret ?? event.target.selectionStart ?? edit.text.length;
              commit(edit.text, edit.mentions, edit.caret);
              readQuery(edit.text, caret, edit.mentions);
            }}
            onSelect={(event) => {
              const el = event.currentTarget;
              if (el.selectionStart === el.selectionEnd) readQuery(el.value, el.selectionStart, mentions);
              else setMatch(null);
              onSelect?.(event);
            }}
            onScroll={(event) => {
              if (mirrorRef.current) mirrorRef.current.scrollTop = event.currentTarget.scrollTop;
              onScroll?.(event);
            }}
            onBlur={(event) => {
              setMatch(null);
              onBlur?.(event);
            }}
            onKeyDown={keys}
            {...rest}
          />
        </div>
        {open && (loading || results.length === 0) && (
          <div
            className={cn(styles.popup, styles.note)}
            style={place ? { top: place.top, left: place.left } : { visibility: "hidden" }}
            ref={listRef}
          >
            {loading ? m.loading : m.empty}
          </div>
        )}
        {hasList && (
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={m.suggestions}
            className={styles.popup}
            data-side={place?.above ? "top" : "bottom"}
            style={place ? { top: place.top, left: place.left } : { visibility: "hidden" }}
          >
            {results.map((option, index) => (
              <div
                key={option.id}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                className={cn(styles.option, index === active && styles.active)}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(option)}
              >
                {withAvatars && (
                  <span className={styles.avatar} aria-hidden="true">
                    <Avatar size="sm" src={option.avatar} alt="" initials={initialsOf(option.label)} />
                  </span>
                )}
                <span className={styles.optionText}>
                  <span className={styles.optionLabel}>
                    <Highlighted label={option.label} query={match!.query} />
                  </span>
                  {option.description && <span className={styles.description}>{option.description}</span>}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      {(error || hint || maxLength !== undefined) && (
        <div className={styles.footer}>
          {(error || hint) && <p id={helpId} className={cn(styles.help, error && styles.helpError)}>{error || hint}</p>}
          {maxLength !== undefined && (
            <p id={counterId} className={cn(styles.help, styles.counter)}>{m.counter(text.length, maxLength)}</p>
          )}
        </div>
      )}
      <span role="status" className={styles.srOnly}>{status}</span>
    </div>
  );
});
