"use client";
import { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ClipboardEvent, DragEvent, HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import type { MentionOption } from "../../contracts/mentions";
import type { RichTextEditorCoreProps, RichTextFormat, RichTextValue } from "../../contracts/rich-text-editor";
import type { SlashBlock, SlashMenuItem } from "../../contracts/slash-menu";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Avatar } from "../Avatar";
import { Button } from "../Button";
import { Input } from "../Input";
import field from "../Input/Field.module.css";
import mentionStyles from "../Mentions/Mentions.module.css";
import { filterOptions, findQuery, matchRange } from "../Mentions/mentionText";
import { SlashList } from "../SlashMenu/SlashList";
import { filterSlashItems } from "../SlashMenu/slashText";
import { prepareEditing, runCommand } from "./editorCommands";
import { escapeHtml, htmlToMarkdown, linkFromInput } from "./richText";
import { sanitizeHtml } from "./sanitize";
import styles from "./RichTextEditor.module.css";

export type { RichTextFormat, RichTextValue };

/** Props for the RichTextEditor component. */
export interface RichTextEditorProps
  extends RichTextEditorCoreProps,
    Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "placeholder" | "children" | "contentEditable" | "dangerouslySetInnerHTML"> {
  /** Class of the outer wrapper. */
  className?: string;
}

const ALL_FORMATS: RichTextFormat[] = ["bold", "italic", "bulletList", "orderedList", "link"];
type FormatState = Record<RichTextFormat, boolean>;
const NO_FORMATS: FormatState = { bold: false, italic: false, bulletList: false, orderedList: false, link: false };
const SHORTCUTS: Partial<Record<RichTextFormat, string>> = { bold: "Control+B Meta+B", italic: "Control+I Meta+I", link: "Control+K Meta+K" };

const svg = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{path}</svg>
);
const ICONS: Record<RichTextFormat, ReactNode> = {
  bold: svg(<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />),
  italic: svg(<path d="M15 5h-5M14 19H9M14 5l-4 14" />),
  bulletList: svg(<><path d="M10 6h10M10 12h10M10 18h10" /><circle cx="5" cy="6" r="1" /><circle cx="5" cy="12" r="1" /><circle cx="5" cy="18" r="1" /></>),
  orderedList: svg(<path d="M10 6h10M10 12h10M10 18h10M4 5h1.5v4M4 9h3M4 14.5a1.5 1.5 0 0 1 3 .3c0 1-3 1.7-3 3.2h3" />),
  link: svg(<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />),
};

const BLOCK_COMMAND: Record<SlashBlock, [Parameters<typeof runCommand>[0], string?]> = {
  paragraph: ["formatBlock", "<p>"],
  heading: ["formatBlock", "<h2>"],
  subheading: ["formatBlock", "<h3>"],
  quote: ["formatBlock", "<blockquote>"],
  bulletList: ["insertUnorderedList"],
  orderedList: ["insertOrderedList"],
  divider: ["insertHorizontalRule"],
};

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
      <mark className={mentionStyles.match}>{label.slice(range[0], range[1])}</mark>
      {label.slice(range[1])}
    </>
  );
}

interface Suggest {
  kind: "mention" | "slash";
  query: string;
  node: Text;
  /** Posição do gatilho dentro do nó de texto. */
  offset: number;
  top: number;
  left: number;
}

const isEmpty = (root: HTMLElement) =>
  !root.querySelector("hr, li, span[data-mention-id]") && !(root.textContent ?? "").replace(/\u00a0/g, " ").trim();

/** Menções vindas de fora ficam inteiras: não dá para pôr o cursor no meio do nome. */
const hydrate = (root: HTMLElement) => root.querySelectorAll("span[data-mention-id]").forEach((span) => span.setAttribute("contenteditable", "false"));

/**
 * RichTextEditor: texto com negrito, itálico, listas, link e @menção. A barra de ferramentas é um
 * toolbar com setas (um só ponto de Tab) e cada botão diz se está ligado na seleção. Ctrl/Cmd + B,
 * I e K. Tudo que entra (colar, soltar, `value`) e tudo que sai em `onChange` passa pela lista
 * branca: só p, br, strong, em, listas, a (http, https e mailto), h2, h3, blockquote, hr e menção.
 */
export const RichTextEditor = forwardRef<HTMLDivElement, RichTextEditorProps>(function RichTextEditor(
  {
    label,
    value,
    defaultValue,
    onChange,
    formats = ALL_FORMATS,
    mentionOptions,
    slashItems,
    onSlashSelect,
    placeholder,
    rows = 4,
    hint,
    error,
    readOnly = false,
    disabled = false,
    className,
    id,
    "aria-describedby": describedBy,
    ...rest
  },
  forwarded,
) {
  const m = useComponentMessages("richTextEditor", enMessages.richTextEditor);
  const mm = useComponentMessages("mentions", enMessages.mentions);
  const sm = useComponentMessages("slashMenu", enMessages.slashMenu);
  const generated = useId();
  const editorId = id ?? generated;
  const labelId = `${editorId}-label`;
  const listId = `${editorId}-list`;
  const helpId = error || hint ? `${editorId}-help` : undefined;
  const linkFieldId = `${editorId}-link`;
  const editable = !readOnly && !disabled;
  const suggests = editable && (!!mentionOptions?.length || !!slashItems?.length);

  const root = useRef<HTMLDivElement | null>(null);
  const controlRef = useRef<HTMLDivElement | null>(null);
  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      root.current = el;
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [forwarded],
  );
  const saved = useRef<Range | null>(null);
  const lastEmitted = useRef<string | null>(null);
  const dismissed = useRef<{ node: Text; offset: number } | null>(null);
  const [empty, setEmpty] = useState(true);
  const [state, setState] = useState<FormatState>(NO_FORMATS);
  const [stop, setStop] = useState(0);
  const [suggest, setSuggest] = useState<Suggest | null>(null);
  const [active, setActive] = useState(0);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState("");
  const [linkError, setLinkError] = useState<string | undefined>();
  const [hasLink, setHasLink] = useState(false);
  const linkInput = useRef<HTMLInputElement | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const setContent = (html: string) => {
    const el = root.current;
    if (!el) return;
    const clean = sanitizeHtml(html);
    // `clean` só tem etiquetas da lista branca e texto escapado: seguro no DOM vivo.
    el.innerHTML = clean || "<p><br></p>";
    hydrate(el);
    lastEmitted.current = clean;
    setEmpty(isEmpty(el));
  };

  useLayoutEffect(() => {
    setContent(value ?? defaultValue ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- conteúdo inicial; `value` tem efeito próprio
  }, []);
  useLayoutEffect(() => {
    if (value !== undefined && lastEmitted.current !== null && value !== lastEmitted.current) setContent(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só quando o valor controlado muda
  }, [value]);

  const emit = () => {
    const el = root.current;
    if (!el) return;
    const raw = sanitizeHtml(el.innerHTML);
    const markdown = htmlToMarkdown(raw);
    const html = markdown || raw.includes("<hr>") ? raw : "";
    setEmpty(isEmpty(el));
    if (html === lastEmitted.current) return;
    lastEmitted.current = html;
    const next: RichTextValue = { html, markdown };
    onChange?.(next);
  };

  const currentLink = (range: Range | null) => {
    const el = root.current;
    if (!el || !range) return null;
    const node = range.startContainer;
    const start = node.nodeType === 1 ? (node as Element) : node.parentElement;
    const link = start?.closest("a");
    return link && el.contains(link) ? link : null;
  };

  const readFormats = (range: Range) => {
    const el = root.current!;
    const node = range.startContainer;
    const start = node.nodeType === 1 ? (node as Element) : node.parentElement;
    const inside = (selector: string) => {
      const found = start?.closest(selector);
      return !!found && el.contains(found) && found !== el;
    };
    const list = start?.closest("ul, ol");
    const inList = !!list && el.contains(list);
    const next: FormatState = {
      bold: inside("strong, b"),
      italic: inside("em, i"),
      bulletList: inList && list!.tagName === "UL",
      orderedList: inList && list!.tagName === "OL",
      link: inside("a"),
    };
    setState((prev) => (ALL_FORMATS.every((f) => prev[f] === next[f]) ? prev : next));
  };

  const readSuggest = (selection: Selection) => {
    const el = root.current;
    const control = controlRef.current;
    if (!el || !control || !suggests || !selection.isCollapsed) return setSuggest(null);
    const node = selection.anchorNode;
    const offset = selection.anchorOffset;
    if (!node || node.nodeType !== 3 || !el.contains(node)) return setSuggest(null);
    const block = node.parentElement?.closest("p, li, h2, h3, blockquote");
    const pre = document.createRange();
    pre.setStart(block && el.contains(block) ? block : el, 0);
    pre.setEnd(node, offset);
    const line = pre.toString();
    const kinds: [Suggest["kind"], string][] = [];
    if (mentionOptions?.length) kinds.push(["mention", "@"]);
    if (slashItems?.length) kinds.push(["slash", "/"]);
    for (const [kind, trigger] of kinds) {
      const found = findQuery(line, line.length, [trigger], []);
      if (!found) continue;
      const length = trigger.length + found.query.length;
      const text = node as Text;
      if (offset < length || text.data.slice(offset - length, offset) !== trigger + found.query) continue;
      const start = offset - length;
      if (dismissed.current && dismissed.current.node === text && dismissed.current.offset === start) return setSuggest(null);
      dismissed.current = null;
      const spot = document.createRange();
      spot.setStart(text, start);
      spot.setEnd(text, start + 1);
      const box = spot.getBoundingClientRect();
      const frame = control.getBoundingClientRect();
      const top = box.bottom - frame.top + 4;
      const left = Math.max(0, Math.min(box.left - frame.left, frame.width - Math.min(288, frame.width)));
      setSuggest((prev) =>
        prev && prev.kind === kind && prev.node === text && prev.offset === start && prev.query === found.query && prev.top === top && prev.left === left
          ? prev
          : { kind, query: found.query, node: text, offset: start, top, left },
      );
      return;
    }
    dismissed.current = null;
    setSuggest(null);
  };

  // A seleção do editor fica guardada: a barra e o campo de link agem sobre ela depois do foco sair.
  useEffect(() => {
    const onSelection = () => {
      const el = root.current;
      const selection = window.getSelection();
      if (!el || !selection || selection.rangeCount === 0) return;
      const range = selection.getRangeAt(0);
      if (!el.contains(range.startContainer)) return;
      saved.current = range.cloneRange();
      readFormats(range);
      if (document.activeElement === el) readSuggest(selection);
    };
    document.addEventListener("selectionchange", onSelection);
    return () => document.removeEventListener("selectionchange", onSelection);
  });

  const mentionResults = useMemo(
    () => (suggest?.kind === "mention" ? filterOptions(mentionOptions ?? [], suggest.query, 8) : []),
    [suggest, mentionOptions],
  );
  const slashResults = useMemo(() => (suggest?.kind === "slash" ? filterSlashItems(slashItems ?? [], suggest.query, 8) : []), [suggest, slashItems]);
  const count = suggest?.kind === "mention" ? mentionResults.length : slashResults.length;
  const hasList = !!suggest && count > 0;
  useEffect(() => setActive(0), [suggest?.kind, suggest?.query]);

  /** Volta o foco ao texto com a seleção guardada; se o foco já está nele, a seleção atual vale. */
  const restore = () => {
    const el = root.current;
    if (!el) return;
    const selection = window.getSelection();
    const live = document.activeElement === el && selection?.rangeCount && el.contains(selection.getRangeAt(0).startContainer);
    el.focus({ preventScroll: true });
    if (live) return;
    if (selection && saved.current && el.contains(saved.current.startContainer)) {
      selection.removeAllRanges();
      selection.addRange(saved.current);
    }
  };

  /** Apaga "@texto" ou "/texto" e devolve o cursor no lugar. */
  const removeTrigger = (s: Suggest) => {
    const selection = window.getSelection();
    const caret = selection && selection.anchorNode === s.node ? selection.anchorOffset : s.offset + 1 + s.query.length;
    const range = document.createRange();
    range.setStart(s.node, s.offset);
    range.setEnd(s.node, Math.min(Math.max(caret, s.offset + 1), s.node.length));
    range.deleteContents();
    range.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(range);
    return range;
  };

  const chooseMention = (option: MentionOption) => {
    if (!suggest) return;
    const range = removeTrigger(suggest);
    const span = document.createElement("span");
    span.setAttribute("data-mention-id", option.id);
    span.setAttribute("contenteditable", "false");
    span.textContent = `@${option.label}`;
    const space = document.createTextNode("\u00a0");
    range.insertNode(space);
    range.insertNode(span);
    const after = document.createRange();
    after.setStart(space, 1);
    after.collapse(true);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(after);
    setSuggest(null);
    emit();
  };

  const chooseSlash = (item: SlashMenuItem) => {
    if (!suggest) return;
    const range = removeTrigger(suggest);
    const block = (range.startContainer.nodeType === 1 ? (range.startContainer as Element) : range.startContainer.parentElement)?.closest("p, li, h2, h3, blockquote");
    if (block && !block.textContent && !block.querySelector("br")) {
      block.appendChild(document.createElement("br"));
      const caret = document.createRange();
      caret.setStart(block, 0);
      caret.collapse(true);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(caret);
    }
    setSuggest(null);
    if (item.block) {
      const [command, arg] = BLOCK_COMMAND[item.block];
      runCommand(command, arg);
    }
    onSlashSelect?.(item);
    emit();
  };

  /** Guarda a seleção viva do editor (o selectionchange chega depois, numa tarefa à parte). */
  const capture = () => {
    const el = root.current;
    const selection = window.getSelection();
    if (el && selection?.rangeCount && el.contains(selection.getRangeAt(0).startContainer)) saved.current = selection.getRangeAt(0).cloneRange();
  };

  const openLink = () => {
    capture();
    const link = currentLink(saved.current);
    setHasLink(!!link);
    setLinkDraft(link?.getAttribute("href") ?? "");
    setLinkError(undefined);
    setLinkOpen(true);
  };
  useEffect(() => {
    if (linkOpen) linkInput.current?.focus();
  }, [linkOpen]);

  const closeLink = () => {
    setLinkOpen(false);
    setLinkError(undefined);
    restore();
  };

  const selectNode = (node: Node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const applyLink = () => {
    const href = linkFromInput(linkDraft);
    if (!href) {
      setLinkError(m.linkInvalid);
      return;
    }
    setLinkOpen(false);
    setLinkError(undefined);
    restore();
    const selection = window.getSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    const link = currentLink(range);
    if (link && range?.collapsed) selectNode(link);
    if (window.getSelection()?.isCollapsed) {
      const text = href.replace(/^mailto:/i, "");
      runCommand("insertHTML", `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`);
    } else runCommand("createLink", href);
    window.getSelection()?.collapseToEnd();
    emit();
  };

  const removeLink = () => {
    setLinkOpen(false);
    restore();
    const selection = window.getSelection();
    const link = currentLink(selection?.rangeCount ? selection.getRangeAt(0) : null);
    if (link) selectNode(link);
    runCommand("unlink");
    window.getSelection()?.collapseToEnd();
    emit();
  };

  const apply = (format: RichTextFormat, fromKeyboard = false, index = -1) => {
    if (!editable) return;
    if (format === "link") return openLink();
    restore();
    runCommand(
      format === "bold" ? "bold" : format === "italic" ? "italic" : format === "bulletList" ? "insertUnorderedList" : "insertOrderedList",
    );
    emit();
    const selection = window.getSelection();
    if (selection?.rangeCount) {
      saved.current = selection.getRangeAt(0).cloneRange();
      readFormats(selection.getRangeAt(0));
    }
    if (fromKeyboard && index >= 0) buttons.current[index]?.focus();
  };

  const onEditorKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (suggest) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        dismissed.current = { node: suggest.node, offset: suggest.offset };
        setSuggest(null);
        return;
      }
      if (hasList) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          setActive((i) => (i + 1) % count);
          return;
        }
        if (event.key === "ArrowUp") {
          event.preventDefault();
          setActive((i) => (i - 1 + count) % count);
          return;
        }
        if ((event.key === "Enter" || event.key === "Tab") && !event.shiftKey) {
          event.preventDefault();
          const index = Math.min(active, count - 1);
          if (suggest.kind === "mention") chooseMention(mentionResults[index]);
          else chooseSlash(slashResults[index]);
          return;
        }
      }
    }
    const mod = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
    if (!mod) return;
    const key = event.key.toLowerCase();
    const format: RichTextFormat | null = key === "b" ? "bold" : key === "i" ? "italic" : key === "k" ? "link" : null;
    if (!format) return;
    // O atalho nativo do navegador também liga negrito e itálico: sem o preventDefault, os dois se anulam.
    event.preventDefault();
    if (formats.includes(format)) apply(format);
  };

  const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (!editable) return;
    event.preventDefault();
    const html = event.clipboardData.getData("text/html");
    const text = event.clipboardData.getData("text/plain");
    if (html) {
      let clean = sanitizeHtml(html);
      // Um parágrafo só entra na linha atual, sem quebrar o bloco.
      const single = /^<p>((?:(?!<\/?p>).)*)<\/p>$/s.exec(clean);
      if (single) clean = single[1];
      if (clean) runCommand("insertHTML", clean);
      if (root.current) hydrate(root.current);
    } else if (text) runCommand("insertText", text);
    emit();
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!editable) return;
    const text = event.dataTransfer.getData("text/plain");
    if (!text) return;
    const at = document.caretRangeFromPoint?.(event.clientX, event.clientY);
    if (at && root.current?.contains(at.startContainer)) {
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(at);
    }
    runCommand("insertText", text);
    emit();
  };

  const onToolbarKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const total = formats.length;
    let next = -1;
    if (event.key === "ArrowRight") next = (stop + 1) % total;
    else if (event.key === "ArrowLeft") next = (stop - 1 + total) % total;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = total - 1;
    if (next < 0) return;
    event.preventDefault();
    setStop(next);
    buttons.current[next]?.focus();
  };

  const optionId = (index: number) => `${editorId}-opt-${index}`;
  const activeIndex = Math.min(active, Math.max(count - 1, 0));
  const status = !suggest
    ? ""
    : suggest.kind === "mention"
      ? count ? mm.count(count) : mm.empty
      : count ? sm.count(count) : sm.empty;
  const place = suggest ? { top: suggest.top, left: suggest.left } : undefined;
  const label_ = (format: RichTextFormat) => m[format];

  const editor = (
    <div
      ref={setRef}
      id={editorId}
      role="textbox"
      aria-multiline="true"
      aria-labelledby={labelId}
      aria-describedby={[describedBy, helpId].filter(Boolean).join(" ") || undefined}
      aria-placeholder={placeholder}
      aria-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      aria-invalid={error ? true : undefined}
      aria-autocomplete={suggests ? "list" : undefined}
      aria-controls={hasList ? listId : undefined}
      aria-activedescendant={hasList ? optionId(activeIndex) : undefined}
      contentEditable={editable}
      suppressContentEditableWarning
      tabIndex={disabled ? -1 : 0}
      spellCheck
      data-empty={empty && placeholder ? "" : undefined}
      data-placeholder={placeholder}
      className={styles.editor}
      style={{ minHeight: `calc(${rows} * var(--leading-normal) * 1em + 18px)` }}
      onFocus={() => {
        if (!editable) return;
        prepareEditing();
        const el = root.current;
        if (el && !el.firstChild) el.innerHTML = "<p><br></p>";
      }}
      onInput={emit}
      onBlur={() => setSuggest(null)}
      onKeyDown={onEditorKey}
      onPaste={onPaste}
      onDrop={onDrop}
    />
  );

  return (
    <div className={cn(styles.root, className)} {...rest}>
      <span id={labelId} className={field.label} onClick={() => root.current?.focus()}>{label}</span>
      <div
        ref={controlRef}
        data-refy-field=""
        className={cn(field.surface, styles.surface, error && field.error, disabled && field.disabled, readOnly && styles.readOnly)}
      >
        {!readOnly && formats.length > 0 && (
          <div role="toolbar" aria-label={m.toolbar} aria-controls={editorId} className={styles.toolbar} onKeyDown={onToolbarKey}>
            {formats.map((format, index) => (
              <button
                key={format}
                ref={(el) => {
                  buttons.current[index] = el;
                }}
                type="button"
                className={styles.tool}
                aria-label={label_(format)}
                aria-pressed={format === "link" ? state.link : state[format]}
                aria-keyshortcuts={SHORTCUTS[format]}
                tabIndex={index === Math.min(stop, formats.length - 1) ? 0 : -1}
                disabled={disabled}
                onFocus={() => setStop(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={(event) => apply(format, event.detail === 0, index)}
              >
                {ICONS[format]}
              </button>
            ))}
          </div>
        )}
        {linkOpen && (
          <form
            className={styles.linkRow}
            onSubmit={(event) => {
              event.preventDefault();
              applyLink();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                closeLink();
              }
            }}
          >
            <div className={styles.linkField}>
              <Input
                ref={linkInput}
                id={linkFieldId}
                label={m.linkLabel}
                type="text"
                inputMode="url"
                autoComplete="off"
                placeholder="https://"
                value={linkDraft}
                error={linkError}
                onChange={(event) => {
                  setLinkDraft(event.target.value);
                  setLinkError(undefined);
                }}
              />
            </div>
            <div className={styles.linkActions}>
              <Button type="submit" size="sm">{m.linkApply}</Button>
              {hasLink && <Button type="button" size="sm" variant="secondary" onClick={removeLink}>{m.linkRemove}</Button>}
              <Button type="button" size="sm" variant="ghost" onClick={closeLink}>{m.linkCancel}</Button>
            </div>
          </form>
        )}
        <div className={styles.control}>
          {suggests ? (
            // Combobox ARIA 1.1, como no Mentions: o papel e o aria-expanded ficam no invólucro e o
            // texto segue sendo textbox de várias linhas.
            <div role="combobox" aria-expanded={hasList} aria-haspopup="listbox" aria-controls={hasList ? listId : undefined} aria-labelledby={labelId}>
              {editor}
            </div>
          ) : (
            editor
          )}
        </div>
        {suggest && !hasList && (
          <div className={cn(mentionStyles.popup, mentionStyles.note)} style={place}>
            {suggest.kind === "mention" ? mm.empty : sm.empty}
          </div>
        )}
        {hasList && suggest.kind === "mention" && (
          <div id={listId} role="listbox" aria-label={mm.suggestions} className={mentionStyles.popup} style={place}>
            {mentionResults.map((option, index) => (
              <div
                key={option.id}
                id={optionId(index)}
                role="option"
                aria-selected={index === activeIndex}
                className={cn(mentionStyles.option, index === activeIndex && mentionStyles.active)}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => chooseMention(option)}
              >
                {mentionResults.some((o) => o.avatar) && (
                  <span className={mentionStyles.avatar} aria-hidden="true">
                    <Avatar size="sm" src={option.avatar} alt="" initials={initialsOf(option.label)} />
                  </span>
                )}
                <span className={mentionStyles.optionText}>
                  <span className={mentionStyles.optionLabel}><Highlighted label={option.label} query={suggest.query} /></span>
                  {option.description && <span className={mentionStyles.description}>{option.description}</span>}
                </span>
              </div>
            ))}
          </div>
        )}
        {hasList && suggest.kind === "slash" && (
          <SlashList
            id={listId}
            label={sm.label}
            items={slashResults}
            active={activeIndex}
            query={suggest.query}
            optionId={optionId}
            onChoose={chooseSlash}
            onActive={setActive}
            style={place}
          />
        )}
      </div>
      {(error || hint) && <p id={helpId} className={cn(styles.help, error && styles.helpError)}>{error || hint}</p>}
      <span role="status" className={styles.srOnly}>{status}</span>
    </div>
  );
});
