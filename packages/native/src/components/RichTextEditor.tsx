import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import type { MentionOption, RichTextEditorCoreProps, RichTextFormat, RichTextValue, SlashMenuItem } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, lineHeight } from "../primitives";
import { FieldHelp, FieldLabel, surfaceStyle } from "./Field";
import { filterOptions, findQuery } from "./mentionText";
import type { MentionQuery } from "./mentionText";
import { htmlToMarkdown, linkFromInput, markdownToHtml } from "./richText";
import { SuggestPanel, blockCount, caretAfter, suggestionCount } from "./slashPanel";
import { filterSlashItems, insertFor } from "./slashText";

export type { RichTextFormat, RichTextValue };
export interface RichTextEditorProps extends RichTextEditorCoreProps, Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "style" | "placeholder" | "multiline" | "children" | "readOnly"> {
  style?: TextInputProps["style"];
}

const ALL: RichTextFormat[] = ["bold", "italic", "bulletList", "orderedList", "link"];
const NAMES: Record<RichTextFormat, string> = { bold: "Negrito", italic: "Itálico", bulletList: "Lista com marcadores", orderedList: "Lista numerada", link: "Link" };
const GLYPHS: Record<RichTextFormat, string> = { bold: "B", italic: "I", bulletList: "•", orderedList: "1.", link: "↗" };
const MARK: Partial<Record<RichTextFormat, string>> = { bold: "**", italic: "_" };

type Sel = { start: number; end: number };

/** Liga ou desliga ** ou _ em volta da seleção (sem seleção, deixa o cursor no meio do par). */
export function toggleMark(text: string, sel: Sel, mark: string): { text: string; sel: Sel } {
  const n = mark.length;
  if (text.slice(sel.start - n, sel.start) === mark && text.slice(sel.end, sel.end + n) === mark) {
    return { text: text.slice(0, sel.start - n) + text.slice(sel.start, sel.end) + text.slice(sel.end + n), sel: { start: sel.start - n, end: sel.end - n } };
  }
  return { text: text.slice(0, sel.start) + mark + text.slice(sel.start, sel.end) + mark + text.slice(sel.end), sel: { start: sel.start + n, end: sel.end + n } };
}

/** Liga ou desliga "- " ou "1. " no começo de cada linha da seleção. */
export function toggleList(text: string, sel: Sel, ordered: boolean): { text: string; sel: Sel } {
  const from = text.lastIndexOf("\n", sel.start - 1) + 1;
  const toBreak = text.indexOf("\n", sel.end);
  const to = toBreak < 0 ? text.length : toBreak;
  const lines = text.slice(from, to).split("\n");
  const pattern = ordered ? /^\d+[.)] / : /^[-*+] /;
  const on = lines.every((line) => pattern.test(line));
  const next = lines.map((line, index) => {
    const bare = line.replace(/^(\d+[.)]|[-*+]) /, "");
    return on ? bare : `${ordered ? `${index + 1}. ` : "- "}${bare}`;
  });
  const block = next.join("\n");
  const delta = block.length - (to - from);
  return { text: text.slice(0, from) + block + text.slice(to), sel: { start: Math.max(from, sel.start + (on ? Math.min(0, delta) : next[0].length - lines[0].length)), end: Math.max(from, sel.end + delta) } };
}

/** Estado da barra lido do markdown em volta do cursor. */
export function formatsAt(text: string, sel: Sel): Record<RichTextFormat, boolean> {
  const lineStart = text.lastIndexOf("\n", sel.start - 1) + 1;
  const line = text.slice(lineStart);
  const before = text.slice(lineStart, sel.start);
  const count = (s: string, mark: string) => s.split(mark).length - 1;
  return {
    bold: count(before, "**") % 2 === 1,
    italic: count(before.replace(/\*\*/g, ""), "_") % 2 === 1,
    bulletList: /^[-*+] /.test(line),
    orderedList: /^\d+[.)] /.test(line),
    link: /\[[^\]]*$/.test(before) || /\]\([^)]*$/.test(before),
  };
}

/**
 * Editor de texto no celular: um TextInput com barra de formatação que escreve markdown
 * (**negrito**, _itálico_, "- " e "1. ", [texto](link)). "@" abre as pessoas e "/" no começo da
 * linha abre os blocos, acima do campo. `onChange` devolve o markdown e o HTML limpo, como na web.
 */
export const RichTextEditor = forwardRef<TextInput, RichTextEditorProps>(function RichTextEditor(
  { label, value, defaultValue, onChange, formats = ALL, mentionOptions, slashItems, onSlashSelect, placeholder, rows = 4, hint, error, readOnly = false, disabled = false, style, onFocus, onBlur, onSelectionChange, accessibilityLabel, ...rest },
  ref,
) {
  const t = useRefy();
  const people = useMemo(() => (mentionOptions ?? []).map((o) => ({ id: o.id, label: o.label })), [mentionOptions]);
  const [text, setText] = useState(() => htmlToMarkdown(value ?? defaultValue ?? ""));
  const lastHtml = useRef<string | null>(null);
  const sel = useRef<Sel>({ start: text.length, end: text.length });
  const [selection, setSelection] = useState<Sel | undefined>(undefined);
  const [focused, setFocused] = useState(false);
  const [query, setQuery] = useState<{ kind: "mention" | "slash"; match: MentionQuery } | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkDraft, setLinkDraft] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [state, setState] = useState(() => formatsAt(text, sel.current));
  const editable = !readOnly && !disabled;

  useEffect(() => {
    if (value === undefined || value === lastHtml.current) return;
    const next = htmlToMarkdown(value);
    setText(next);
    lastHtml.current = markdownToHtml(next, people);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só quando o valor controlado muda
  }, [value]);

  const commit = (next: string, nextSel?: Sel) => {
    setText(next);
    if (nextSel) {
      sel.current = nextSel;
      setSelection(nextSel);
    }
    setState(formatsAt(next, sel.current));
    const html = markdownToHtml(next, people);
    lastHtml.current = html;
    const out: RichTextValue = { html, markdown: next };
    onChange?.(out);
  };

  const read = (next: string, at: number) => {
    sel.current = { start: at, end: at };
    setState(formatsAt(next, sel.current));
    if (!editable) return setQuery(null);
    if (mentionOptions?.length) {
      const match = findQuery(next, at, ["@"], []);
      if (match) return setQuery({ kind: "mention", match });
    }
    if (slashItems?.length) {
      const match = findQuery(next, at, ["/"], []);
      if (match) return setQuery({ kind: "slash", match });
    }
    setQuery(null);
  };

  const mentionResults: MentionOption[] = query?.kind === "mention" ? filterOptions(mentionOptions ?? [], query.match.query, 8) : [];
  const slashResults: SlashMenuItem[] = query?.kind === "slash" ? filterSlashItems(slashItems ?? [], query.match.query, 8) : [];

  const replaceQuery = (insert: string) => {
    const match = query!.match;
    const end = Math.max(sel.current.start, match.start + 1);
    const next = text.slice(0, match.start) + insert + text.slice(end);
    const at = match.start + insert.length;
    setQuery(null);
    commit(next, { start: at, end: at });
  };
  const choose = (id: string) => {
    if (!query) return;
    if (query.kind === "mention") {
      const person = mentionResults.find((o) => o.id === id);
      if (person) replaceQuery(`@${person.label} `);
      return;
    }
    const item = slashResults.find((o) => o.id === id);
    if (!item) return;
    replaceQuery(insertFor(item));
    onSlashSelect?.(item);
  };

  const apply = (format: RichTextFormat) => {
    if (!editable) return;
    if (format === "link") {
      setLinkDraft("");
      setLinkError(null);
      setLinkOpen(true);
      return;
    }
    const mark = MARK[format];
    const result = mark ? toggleMark(text, sel.current, mark) : toggleList(text, sel.current, format === "orderedList");
    commit(result.text, result.sel);
  };

  const applyLink = () => {
    const href = linkFromInput(linkDraft);
    if (!href) return setLinkError("Use um endereço da web ou um e-mail, como https://exemplo.com.");
    const { start, end } = sel.current;
    const label_ = text.slice(start, end) || href.replace(/^mailto:/i, "");
    const piece = `[${label_}](${href})`;
    setLinkOpen(false);
    commit(text.slice(0, start) + piece + text.slice(end), { start: start + piece.length, end: start + piece.length });
  };

  const fontSize = t.pick<number>("--field-font-size", "--text-sm");
  const lh = lineHeight(fontSize, t.pick<number>("--leading-normal", 1.55)) ?? Math.round(fontSize * 1.55);
  const status = !query
    ? ""
    : query.kind === "mention"
      ? mentionResults.length ? suggestionCount(mentionResults.length) : "Ninguém encontrado"
      : slashResults.length ? blockCount(slashResults.length) : "Nenhum bloco encontrado";
  const tint = t.mix(t.pick<string>("--primary"), 16, "transparent");

  return (
    <View style={{ gap: 6, alignSelf: "stretch", minWidth: 0 }}>
      <FieldLabel>{label}</FieldLabel>
      {editable && formats.length > 0 ? (
        <View role="toolbar" accessibilityLabel="Formatação" style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
          {formats.map((format) => (
            <Pressable
              key={format}
              accessibilityRole="togglebutton"
              accessibilityLabel={NAMES[format]}
              accessibilityState={{ checked: state[format], disabled }}
              disabled={disabled}
              onPress={() => apply(format)}
              style={({ pressed }) => ({ minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: state[format] ? tint : pressed ? t.pick<string>("--surface-2") : "transparent" })}
            >
              <Text style={{ ...baseText(t, { size: t.pick<number>("--text-sm", 14), color: state[format] ? "--primary-ink" : "--ink-2" }), fontWeight: format === "bold" ? "700" : "400", fontStyle: format === "italic" ? "italic" : "normal" }} accessibilityElementsHidden importantForAccessibility="no">
                {GLYPHS[format]}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {linkOpen ? (
        <View style={{ gap: 6 }}>
          <TextInput
            autoFocus
            accessibilityLabel="Endereço do link"
            accessibilityHint={linkError ?? undefined}
            value={linkDraft}
            onChangeText={(next) => { setLinkDraft(next); setLinkError(null); }}
            onSubmitEditing={applyLink}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="https://"
            placeholderTextColor={t.pick<string>("--ink-4")}
            style={[surfaceStyle(t, { focused: true, error: Boolean(linkError), disabled: false }), { minHeight: 44, paddingHorizontal: 12, color: t.pick<string>("--ink-1"), fontSize }]}
          />
          {linkError ? <FieldHelp error>{linkError}</FieldHelp> : null}
          <View style={{ flexDirection: "row", gap: 8 }}>
            {[["Aplicar", applyLink], ["Cancelar", () => setLinkOpen(false)]].map(([name, run]) => (
              <Pressable key={name as string} role="button" accessibilityLabel={name as string} onPress={run as () => void} style={{ minHeight: 44, paddingHorizontal: 14, justifyContent: "center", borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: t.pick<string>("--surface-2") }}>
                <Text style={baseText(t, { size: t.pick<number>("--text-sm", 14), color: "--ink-1" })}>{name as string}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
      {query ? <SuggestPanel status={status} entries={query.kind === "mention" ? mentionResults : slashResults} listLabel={query.kind === "mention" ? "Sugestões" : "Blocos"} onChoose={choose} /> : null}
      <TextInput
        ref={ref}
        multiline
        textAlignVertical="top"
        editable={editable}
        value={text}
        placeholder={placeholder}
        placeholderTextColor={t.pick<string>("--ink-4")}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={error || hint}
        accessibilityState={{ disabled, expanded: Boolean(query) && (mentionResults.length > 0 || slashResults.length > 0) }}
        selection={selection}
        onChangeText={(next) => {
          commit(next);
          read(next, caretAfter(text, next));
        }}
        onSelectionChange={(event) => {
          const range = event.nativeEvent.selection;
          if (selection) setSelection(undefined);
          sel.current = range;
          if (range.start === range.end) read(text, range.start);
          else {
            setQuery(null);
            setState(formatsAt(text, range));
          }
          onSelectionChange?.(event);
        }}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); setQuery(null); onBlur?.(event); }}
        {...rest}
        style={[surfaceStyle(t, { focused, error: Boolean(error), disabled }), { minHeight: rows * lh + 18, paddingVertical: 9, paddingHorizontal: t.pick<number>("--field-padding-inline", 12), color: t.pick<string>(disabled ? "--ink-3" : "--ink-1"), fontSize, lineHeight: lh, backgroundColor: readOnly ? t.pick<string>("--surface-2") : undefined, ...t.font("--font-body", "--weight-regular") }, style]}
      />
      {error || hint ? <FieldHelp error={Boolean(error)}>{error || hint}</FieldHelp> : null}
    </View>
  );
});
