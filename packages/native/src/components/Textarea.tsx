import { forwardRef, useId, useState } from "react";
import { Text, TextInput } from "react-native";
import type { TextInputProps } from "react-native";
import type { TextareaCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { lineHeight } from "../primitives";
import { FieldShell, surfaceStyle } from "./Field";

export interface TextareaProps extends TextareaCoreProps, Omit<TextInputProps, "style" | "multiline"> {
  disabled?: boolean;
  /** Linhas visíveis antes de rolar; a web usa rows=3. */
  rows?: number;
  style?: TextInputProps["style"];
}

/** Texto longo. Mesma moldura do Input; cresce até `rows` linhas visíveis. */
export const Textarea = forwardRef<TextInput, TextareaProps>(function Textarea(
  { label, hint, error, block = true, disabled = false, rows = 3, style, onFocus, onBlur, accessibilityLabel, showCount = false, onChangeText, onValueChange, ...rest },
  ref,
) {
  const t = useRefy();
  const [focused, setFocused] = useState(false);
  const labelId = useId();
  const fontSize = t.pick<number>("--field-font-size", "--text-sm");
  // Sem `value`, o contador acompanha o que a pessoa digita a partir do `defaultValue`.
  const [typed, setTyped] = useState(() => (rest.defaultValue ?? "").length);
  const length = rest.value !== undefined ? (rest.value ?? "").length : typed;
  const full = rest.maxLength !== undefined && length >= rest.maxLength;
  const count = showCount ? (
    <Text accessibilityLabel={rest.maxLength !== undefined ? `${length} de ${rest.maxLength} caracteres` : `${length} caracteres`} style={{ color: full ? t.pick<string>("--critical") : t.pick<string>("--ink-3"), fontSize: t.pick<number>("--text-xs", 12), fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-regular") }}>
      {rest.maxLength !== undefined ? `${length}/${rest.maxLength}` : length}
    </Text>
  ) : null;
  const lh = lineHeight(fontSize, t.pick<number>("--leading-normal", 1.55)) ?? Math.round(fontSize * 1.55);
  return (
    <FieldShell label={label} labelId={labelId} hint={hint} error={error} block={block} trailing={count}>
      <TextInput
        ref={ref}
        multiline
        textAlignVertical="top"
        editable={!disabled}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityLabelledBy={label ? labelId : undefined}
        accessibilityState={{ disabled }}
        placeholderTextColor={t.pick<string>("--ink-4")}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
        onChangeText={(text) => { setTyped(text.length); if (onChangeText) onChangeText(text); else onValueChange?.(text); }}
        {...rest}
        style={[surfaceStyle(t, { focused, error: Boolean(error), disabled }), { minHeight: rows * lh + 18, paddingVertical: 9, paddingHorizontal: t.pick<number>("--field-padding-inline", 12), color: t.pick<string>("--ink-1"), fontSize, lineHeight: lh, ...t.font("--font-body", "--weight-regular") }, style]}
      />
    </FieldShell>
  );
});
