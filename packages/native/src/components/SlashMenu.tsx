import { forwardRef, useMemo, useRef, useState } from "react";
import { TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import type { SlashBlock, SlashMenuCoreProps, SlashMenuItem } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { lineHeight } from "../primitives";
import { FieldHelp, FieldLabel, surfaceStyle } from "./Field";
import { findQuery } from "./mentionText";
import type { MentionQuery } from "./mentionText";
import { SuggestPanel, blockCount, caretAfter } from "./slashPanel";
import { filterSlashItems, insertFor } from "./slashText";

export type { SlashBlock, SlashMenuItem };
export interface SlashMenuProps extends SlashMenuCoreProps, Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "style" | "placeholder" | "multiline" | "children"> {
  style?: TextInputProps["style"];
}

/**
 * Campo de texto em que "/" no começo da linha, ou depois de um espaço, abre a lista de blocos
 * acima do campo. Tocar num bloco troca "/texto" pelo markdown dele ("## " para título) ou pelo
 * `insert` do item. A contagem é anunciada.
 */
export const SlashMenu = forwardRef<TextInput, SlashMenuProps>(function SlashMenu(
  { label, items, onSelect, value: valueProp, defaultValue = "", onChange, maxResults = 8, rows = 4, placeholder, hint, disabled = false, style, onFocus, onBlur, onSelectionChange, accessibilityLabel, ...rest },
  ref,
) {
  const t = useRefy();
  const [inner, setInner] = useState(defaultValue);
  const text = valueProp !== undefined ? valueProp : inner;
  const caret = useRef(text.length);
  const [selection, setSelection] = useState<{ start: number; end: number } | undefined>(undefined);
  const [focused, setFocused] = useState(false);
  const [match, setMatch] = useState<MentionQuery | null>(null);
  const open = match !== null && !disabled;
  const results = useMemo(() => (open && match ? filterSlashItems(items, match.query, maxResults) : []), [open, match, items, maxResults]);

  const read = (next: string, at: number) => {
    caret.current = at;
    setMatch(findQuery(next, at, ["/"], []));
  };
  const commit = (next: string, at?: number) => {
    if (at !== undefined) {
      caret.current = at;
      setSelection({ start: at, end: at });
    }
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };
  const choose = (id: string) => {
    const item = results.find((entry) => entry.id === id);
    if (!item || !match) return;
    const end = Math.max(caret.current, match.start + 1);
    const insert = insertFor(item);
    setMatch(null);
    commit(text.slice(0, match.start) + insert + text.slice(end), match.start + insert.length);
    onSelect?.(item);
  };

  const fontSize = t.pick<number>("--field-font-size", "--text-sm");
  const lh = lineHeight(fontSize, t.pick<number>("--leading-normal", 1.55)) ?? Math.round(fontSize * 1.55);
  const status = !open ? "" : results.length ? blockCount(results.length) : "Nenhum bloco encontrado";

  return (
    <View style={{ gap: 6, alignSelf: "stretch", minWidth: 0 }}>
      <FieldLabel>{label}</FieldLabel>
      {open ? <SuggestPanel status={status} entries={results} listLabel="Blocos" onChoose={choose} /> : null}
      <TextInput
        ref={ref}
        multiline
        textAlignVertical="top"
        editable={!disabled}
        value={text}
        placeholder={placeholder}
        placeholderTextColor={t.pick<string>("--ink-4")}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={hint}
        accessibilityState={{ disabled, expanded: open && results.length > 0 }}
        selection={selection}
        onChangeText={(next) => {
          commit(next);
          read(next, caretAfter(text, next));
        }}
        onSelectionChange={(event) => {
          const { start, end } = event.nativeEvent.selection;
          if (selection) setSelection(undefined);
          if (start === end) read(text, start);
          else setMatch(null);
          onSelectionChange?.(event);
        }}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); setMatch(null); onBlur?.(event); }}
        {...rest}
        style={[surfaceStyle(t, { focused, error: false, disabled }), { minHeight: rows * lh + 18, paddingVertical: 9, paddingHorizontal: t.pick<number>("--field-padding-inline", 12), color: t.pick<string>("--ink-1"), fontSize, lineHeight: lh, ...t.font("--font-body", "--weight-regular") }, style]}
      />
      {hint ? <FieldHelp>{hint}</FieldHelp> : null}
    </View>
  );
});
