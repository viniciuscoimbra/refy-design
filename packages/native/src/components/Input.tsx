import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Text, TextInput, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import type { TextInputProps } from "react-native";
import type { InputCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { renderText } from "../primitives";
import { FieldShell, surfaceStyle } from "./Field";
import { GlassFill, useMaterial } from "../material";

export interface InputProps extends InputCoreProps, Omit<TextInputProps, "style"> {
  disabled?: boolean;
  style?: TextInputProps["style"];
}

/** Campo de texto. Rótulo mono em caixa alta; foco na cor da marca. */
export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, hint, error, prefix, suffix, block = true, disabled = false, copyable = false, onCopy, style, onFocus, onBlur, onChangeText, onValueChange, accessibilityLabel, ...rest },
  ref,
) {
  const t = useRefy();
  const [focused, setFocused] = useState(false);
  const [typed, setTyped] = useState(rest.defaultValue ?? "");
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);
  const labelId = useId();
  const height = t.pick<number>("--field-height", 38);
  const glass = useMaterial() === "glass";
  const inline = t.pick<number>("--field-padding-inline", 12);
  const affixText = { color: t.pick<string>("--ink-3"), fontSize: t.pick<number>("--text-xs"), ...t.font(["--interface-detail-font", "--font-mono"], "--weight-regular") };
  return (
    <FieldShell label={label} labelId={labelId} hint={hint} error={error} block={block}>
      <View style={[surfaceStyle(t, { focused, error: Boolean(error), disabled, glass }), { flexDirection: "row", alignItems: "center", gap: 8, height, paddingHorizontal: inline }]}>
        {glass && <GlassFill kind="field" radius={t.pick<number>("--field-radius", "--radius-default")} />}
        {prefix != null && (
          <View style={{ alignSelf: "stretch", justifyContent: "center", marginLeft: -inline, paddingHorizontal: t.pick<number>("--space-3"), borderRightWidth: 1, borderRightColor: t.pick<string>("--line"), backgroundColor: t.pick<string>("--surface-2"), borderTopLeftRadius: t.pick<number>("--radius-default") - 1, borderBottomLeftRadius: t.pick<number>("--radius-default") - 1 }}>
            {renderText(prefix, { ...affixText, color: t.pick<string>("--ink-2"), ...t.font(["--interface-detail-font", "--font-mono"], "--weight-medium") })}
          </View>
        )}
        <TextInput
          ref={ref}
          editable={!disabled}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityLabelledBy={label ? labelId : undefined}
          accessibilityState={{ disabled }}
          aria-invalid={Boolean(error)}
          placeholderTextColor={t.pick<string>("--ink-4")}
          onFocus={(event) => { setFocused(true); onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          onChangeText={(text) => { setTyped(text); if (onChangeText) onChangeText(text); else onValueChange?.(text); }}
          {...rest}
          style={[{ flex: 1, minWidth: 0, height: "100%", padding: 0, color: t.pick<string>("--ink-1"), fontSize: t.pick<number>("--field-font-size", "--text-sm"), ...t.font("--font-body", "--weight-regular") }, style]}
        />
        {suffix != null && <View style={{ flexShrink: 0 }}>{renderText(suffix, affixText)}</View>}
        {copyable && onCopy && copied ? (
          <Text accessibilityElementsHidden importantForAccessibility="no" style={{ flexShrink: 0, color: t.pick<string>("--ok-ink"), fontSize: t.pick<number>("--text-xs"), ...t.font(["--interface-detail-font", "--font-mono"], "--weight-regular") }}>Copiado</Text>
        ) : null}
        {copyable && onCopy ? (
          // React Native não traz área de transferência: o app copia em onCopy.
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copied ? "Copiado" : label ? `Copiar ${label}` : "Copiar"}
            accessibilityState={{ disabled }}
            disabled={disabled}
            hitSlop={8}
            onPress={() => {
              onCopy(rest.value ?? typed);
              setCopied(true);
              AccessibilityInfo.announceForAccessibility?.("Copiado");
              clearTimeout(copiedTimer.current);
              copiedTimer.current = setTimeout(() => setCopied(false), 2000);
            }}
            style={({ pressed }) => ({ width: 28, height: 28, marginRight: -8, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent", opacity: disabled ? 0.5 : 1 })}
          >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={t.pick<string>("--ink-2")} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              {copied ? <Path d="m5 12 5 5L20 7" /> : <><Rect x={9} y={9} width={11} height={11} rx={2} /><Path d="M5 15V5a2 2 0 0 1 2-2h8" /></>}
            </Svg>
          </Pressable>
        ) : null}
      </View>
    </FieldShell>
  );
});
