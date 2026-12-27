import { useId, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Text, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { TagsInputCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, hitSlopFor } from "../primitives";
import { FieldShell, surfaceStyle } from "./Field";

export interface TagsInputProps extends TagsInputCoreProps, Omit<ViewProps, "children"> {
  /** Most characters the field accepts, as on the web. */
  maxLength?: number;
}

const SPLIT = /[,\n]/;

/**
 * Typed text becomes a tag: the keyboard's Enter or a comma adds it; pasting "a, b, c" adds three;
 * deleting in the empty field marks the last tag and, again, removes it. Each tag has "Remover x";
 * screen readers hear "x adicionada" and "x removida".
 */
export function TagsInput({ label, hideLabel = false, value: valueProp, defaultValue = [], onChange, placeholder, max, allowDuplicates = false, validate, suggestions, hint, error, disabled = false, maxLength, style, ...rest }: TagsInputProps) {
  const t = useRefy();
  const labelId = useId();
  const [inner, setInner] = useState<string[]>(defaultValue);
  const tags = valueProp ?? inner;
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState(false);
  const [focused, setFocused] = useState(false);
  const input = useRef<TextInput>(null);
  const has = (list: string[], tag: string) => list.some((x) => x.toLowerCase() === tag.toLowerCase());
  const query = draft.trim().toLowerCase();
  const options = query ? (suggestions ?? []).filter((s) => s.toLowerCase().includes(query) && (allowDuplicates || !has(tags, s))).slice(0, 6) : [];

  const commit = (next: string[]) => {
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };
  const announce = (text: string) => AccessibilityInfo.announceForAccessibility(text);
  /** Adds the tags that pass and returns the refused text, which stays in the field. */
  const addAll = (parts: string[]) => {
    const next = [...tags];
    const added: string[] = [];
    const refused: string[] = [];
    let problem: string | null = null;
    for (const raw of parts) {
      const tag = raw.trim();
      if (!tag) continue;
      const reason = max !== undefined && next.length >= max ? `Limite de ${max} ${max === 1 ? "etiqueta" : "etiquetas"} atingido` : !allowDuplicates && has(next, tag) ? `${tag} já está na lista` : validate?.(tag);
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
    setSelected(false);
    if (problem) announce(problem);
    else if (added.length) announce(`${added.join(", ")} adicionada`);
    return refused.join(", ");
  };
  const removeAt = (index: number) => {
    const tag = tags[index];
    if (tag === undefined || disabled) return;
    commit(tags.filter((_, i) => i !== index));
    setNotice(null);
    setSelected(false);
    announce(`${tag} removida`);
  };

  const ink = t.pick<string>("--ink-2");
  const text = baseText(t, { size: t.pick<number>("--text-sm"), color: "--ink-1" });
  return (
    <View {...rest} style={[{ alignSelf: "stretch" }, style]}>
      <FieldShell label={hideLabel ? undefined : label} labelId={labelId} hint={hint} error={notice ?? error} block>
        <View style={[surfaceStyle(t, { focused, error: Boolean(notice || error), disabled }), { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4, minHeight: t.pick<number>("--field-height", 38), paddingVertical: 3, paddingLeft: 8, paddingRight: 4 }]}>
          {tags.map((tag, index) => {
            const marked = selected && index === tags.length - 1;
            return (
              <View key={`${tag}-${index}`} style={{ flexDirection: "row", alignItems: "center", minHeight: 28, paddingLeft: 8, paddingRight: 2, borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: marked ? t.pick<string>("--primary-soft", "--surface-2") : t.pick<string>("--surface-2"), borderWidth: 1, borderColor: marked ? t.pick<string>("--primary") : "transparent" }}>
                <Text style={text} numberOfLines={1}>{tag}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remover ${tag}`}
                  accessibilityState={{ disabled }}
                  disabled={disabled}
                  onPress={() => removeAt(index)}
                  hitSlop={hitSlopFor(24, 24)}
                  style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}
                >
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round">
                    <Path d="M7 7l10 10M17 7 7 17" />
                  </Svg>
                </Pressable>
              </View>
            );
          })}
          <TextInput
            ref={input}
            accessibilityLabel={label}
            accessibilityLabelledBy={hideLabel ? undefined : labelId}
            accessibilityState={{ disabled }}
            editable={!disabled}
            maxLength={maxLength}
            value={draft}
            placeholder={tags.length ? undefined : placeholder}
            placeholderTextColor={t.pick<string>("--ink-4")}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            submitBehavior="submit"
            blurOnSubmit={false}
            onChangeText={(next) => {
              setSelected(false);
              if (SPLIT.test(next)) {
                const parts = next.split(SPLIT);
                const rest2 = parts.pop() ?? "";
                const refused = addAll(parts);
                setDraft(refused ? `${refused}, ${rest2}`.replace(/, $/, "") : rest2);
              } else {
                setDraft(next);
                if (notice) setNotice(null);
              }
            }}
            onKeyPress={(event) => {
              if (event.nativeEvent.key !== "Backspace" || draft !== "" || !tags.length) return;
              if (selected) removeAt(tags.length - 1);
              else {
                setSelected(true);
                announce(`${tags[tags.length - 1]}: apagar de novo remove`);
              }
            }}
            onSubmitEditing={() => {
              if (draft.trim()) setDraft(addAll([draft]));
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              setSelected(false);
            }}
            style={{ flexGrow: 1, minWidth: 80, height: 30, paddingHorizontal: 4, color: t.pick<string>("--ink-1"), fontSize: t.pick<number>("--field-font-size", "--text-sm"), ...t.font("--font-body", "--weight-regular") }}
          />
        </View>
      </FieldShell>
      {options.length ? (
        <View accessibilityLabel="Sugestões" style={{ marginTop: 4, padding: 4, borderWidth: 1, borderColor: t.pick<string>("--outline"), borderRadius: t.pick<number>("--radius-default", 8), backgroundColor: t.pick<string>("--surface") }}>
          {options.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityHint="Adiciona a etiqueta"
              onPress={() => {
                addAll([option]);
                setDraft("");
                input.current?.focus();
              }}
              style={({ pressed }) => ({ minHeight: 40, justifyContent: "center", paddingHorizontal: 10, borderRadius: t.pick<number>("--radius-md", 6), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
            >
              <Text style={text}>{option}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
