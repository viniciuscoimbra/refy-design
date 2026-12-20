import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AccessibilityInfo, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import type { MentionOption, MentionRef, MentionsCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, lineHeight } from "../primitives";
import { Avatar } from "./Avatar";
import { initialsOf } from "./AvatarGroup";
import { FieldHelp, FieldLabel, surfaceStyle } from "./Field";
import { applyEdit, filterOptions, findQuery, insertMention, reconcile, scanMentions } from "./mentionText";
import type { MentionQuery } from "./mentionText";

export type { MentionOption, MentionRef };
export interface MentionsProps extends MentionsCoreProps, Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "style" | "placeholder" | "maxLength" | "multiline" | "children"> {
  style?: TextInputProps["style"];
}

const count = (n: number) => `${n} ${n === 1 ? "sugestão" : "sugestões"}`;

/** Onde o cursor fica depois de uma digitação: fim do trecho que mudou. */
function caretAfter(prev: string, next: string) {
  let p = 0;
  const shortest = Math.min(prev.length, next.length);
  while (p < shortest && prev[p] === next[p]) p++;
  let s = 0;
  while (s < shortest - p && prev[prev.length - 1 - s] === next[next.length - 1 - s]) s++;
  return next.length - s;
}

/**
 * Texto com @menções. O gatilho abre a lista acima do campo (o teclado ocupa a parte de baixo da
 * tela); tocar numa sugestão insere "@Ana Souza ". As menções ficam destacadas dentro do próprio
 * TextInput e apagar parte de uma menção apaga a menção inteira, como na web.
 */
export const Mentions = forwardRef<TextInput, MentionsProps>(function Mentions(
  { label, value: valueProp, defaultValue = "", onChange, trigger = "@", options, onSearch, maxSuggestions = 8, rows = 3, maxLength, placeholder, hint, error, disabled = false, style, onFocus, onBlur, onSelectionChange, accessibilityLabel, ...rest },
  ref,
) {
  const t = useRefy();
  const labelId = useId();
  const triggers = useMemo(() => (Array.isArray(trigger) ? trigger : [trigger]), [trigger]);
  const [inner, setInner] = useState(defaultValue);
  const text = valueProp !== undefined ? valueProp : inner;
  const mentionsRef = useRef<MentionRef[] | null>(null);
  const lastText = useRef(text);
  if (mentionsRef.current === null) mentionsRef.current = scanMentions(text, options ?? [], triggers);
  else if (lastText.current !== text) {
    mentionsRef.current = reconcile(lastText.current, text, mentionsRef.current);
    lastText.current = text;
  }
  const mentions = mentionsRef.current;
  const caret = useRef(text.length);
  const [selection, setSelection] = useState<{ start: number; end: number } | undefined>(undefined);
  const [focused, setFocused] = useState(false);
  const [match, setMatch] = useState<MentionQuery | null>(null);
  const [results, setResults] = useState<MentionOption[]>([]);
  const [loading, setLoading] = useState(false);
  const request = useRef(0);
  const open = match !== null && !disabled;

  const readQuery = (nextText: string, at: number, nextMentions: MentionRef[]) => {
    caret.current = at;
    const found = findQuery(nextText, at, triggers, nextMentions);
    setMatch((prev) => (prev && found && prev.start === found.start && prev.query === found.query && prev.trigger === found.trigger ? prev : found));
  };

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
          (list) => { if (ticket === request.current) { setResults(list.slice(0, maxSuggestions)); setLoading(false); } },
          () => { if (ticket === request.current) { setResults([]); setLoading(false); } },
        );
      }
    } else {
      setResults(filterOptions(options ?? [], match.query, maxSuggestions));
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- busca só quando o texto do gatilho muda
  }, [open, match?.trigger, match?.query, match?.start]);

  const status = !open ? "" : loading ? "Carregando…" : results.length ? count(results.length) : "Ninguém encontrado";
  // iOS não tem região live: a contagem também vai por anúncio.
  useEffect(() => {
    if (status) AccessibilityInfo.announceForAccessibility?.(status);
  }, [status]);

  const commit = (next: string, nextMentions: MentionRef[], at?: number) => {
    mentionsRef.current = nextMentions;
    lastText.current = next;
    if (at !== undefined) {
      caret.current = at;
      setSelection({ start: at, end: at });
    }
    if (valueProp === undefined) setInner(next);
    onChange?.(next, nextMentions);
  };

  const choose = (option: MentionOption) => {
    if (!match) return;
    const edit = insertMention(text, mentions, match, Math.max(caret.current, match.start + match.trigger.length), option, maxLength);
    setMatch(null);
    if (edit) commit(edit.text, edit.mentions, edit.caret);
  };

  const fontSize = t.pick<number>("--field-font-size", "--text-sm");
  const lh = lineHeight(fontSize, t.pick<number>("--leading-normal", 1.55)) ?? Math.round(fontSize * 1.55);
  const tint = t.mix(t.pick<string>("--primary"), 18, "transparent");

  // Menções destacadas dentro do TextInput (filhos Text), no lugar do value.
  const segments: ReactNode[] = [];
  let cursor = 0;
  for (const m of mentions) {
    if (m.start > cursor) segments.push(text.slice(cursor, m.start));
    segments.push(<Text key={`${m.start}-${m.id}`} style={{ backgroundColor: tint, color: t.pick<string>("--ink-1") }}>{text.slice(m.start, m.end)}</Text>);
    cursor = m.end;
  }
  if (cursor < text.length) segments.push(text.slice(cursor));

  const withAvatars = results.some((o) => o.avatar);
  const list = open ? (
    <View style={{ borderWidth: t.pick<number>("--field-border-width", 1), borderColor: t.pick<string>("--line"), borderRadius: Math.min(t.pick<number>("--field-radius", "--radius-default"), t.pick<number>("--radius-lg", 16)), backgroundColor: t.pick<string>("--surface"), padding: t.pick<number>("--space-1", 4), boxShadow: t.pick<string>("--elev-3", "none") === "none" ? undefined : t.pick<string>("--elev-3") }}>
      <Text accessibilityLiveRegion="polite" style={{ ...baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" }), paddingHorizontal: 10, paddingVertical: 6, textAlign: results.length && !loading ? "left" : "center" }}>{status}</Text>
      {!loading && results.length > 0 && (
        <ScrollView role="list" accessibilityLabel="Sugestões" keyboardShouldPersistTaps="handled" nestedScrollEnabled style={{ maxHeight: 220 }}>
          {results.map((option) => (
            <Pressable
              key={option.id}
              role="option"
              accessibilityLabel={[option.label, option.description].filter(Boolean).join(", ")}
              onPress={() => choose(option)}
              style={({ pressed }) => ({ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6, paddingHorizontal: 10, borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
            >
              {withAvatars ? (
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <Avatar size="sm" src={option.avatar} alt="" initials={initialsOf(option.label)} accessible={false} />
                </View>
              ) : null}
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={baseText(t, { size: t.pick<number>("--text-sm", 14), color: "--ink-1" })}>{option.label}</Text>
                {option.description ? <Text numberOfLines={1} style={{ ...baseText(t, { size: t.pick<number>("--text-2xs", 11), color: "--ink-3", family: ["--interface-detail-font", "--font-mono"] }) }}>{option.description}</Text> : null}
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  ) : null;

  return (
    <View style={{ gap: 6, alignSelf: "stretch", minWidth: 0 }}>
      <FieldLabel nativeID={labelId}>{label}</FieldLabel>
      {list}
      <TextInput
        ref={ref}
        multiline
        textAlignVertical="top"
        editable={!disabled}
        maxLength={maxLength}
        placeholder={placeholder}
        placeholderTextColor={t.pick<string>("--ink-4")}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityLabelledBy={labelId}
        accessibilityHint={error || hint}
        accessibilityState={{ disabled, expanded: open && results.length > 0 }}
        selection={selection}
        onChangeText={(next) => {
          const edit = applyEdit(text, next, mentions);
          commit(edit.text, edit.mentions, edit.caret);
          readQuery(edit.text, edit.caret ?? caretAfter(text, next), edit.mentions);
        }}
        onSelectionChange={(event) => {
          const { start, end } = event.nativeEvent.selection;
          if (selection) setSelection(undefined);
          if (start === end) readQuery(text, start, mentions);
          else setMatch(null);
          onSelectionChange?.(event);
        }}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); setMatch(null); onBlur?.(event); }}
        {...rest}
        style={[surfaceStyle(t, { focused, error: Boolean(error), disabled }), { minHeight: rows * lh + 18, paddingVertical: 9, paddingHorizontal: t.pick<number>("--field-padding-inline", 12), color: t.pick<string>("--ink-1"), fontSize, lineHeight: lh, ...t.font("--font-body", "--weight-regular") }, style]}
      >
        {segments}
      </TextInput>
      {(error || hint || maxLength !== undefined) ? (
        <View style={{ flexDirection: "row", gap: 12, alignItems: "baseline" }}>
          <View style={{ flex: 1 }}>{error || hint ? <FieldHelp error={Boolean(error)}>{error || hint}</FieldHelp> : null}</View>
          {maxLength !== undefined ? <Text style={{ ...baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" }), fontVariant: ["tabular-nums"] }}>{`${text.length} de ${maxLength}`}</Text> : null}
        </View>
      ) : null}
    </View>
  );
});
