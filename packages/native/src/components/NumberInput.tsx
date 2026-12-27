import { useEffect, useId, useRef, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { NumberInputCoreProps, NumberInputSize } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { hitSlopFor } from "../primitives";
import { FieldShell, surfaceStyle } from "./Field";

export type { NumberInputSize };
export interface NumberInputProps extends NumberInputCoreProps, Omit<ViewProps, "children"> {
  /** Text shown while the field is empty, as on the web. */
  placeholder?: string;
  /** Most characters the field accepts, as on the web. */
  maxLength?: number;
}

const HOLD_DELAY = 400;
const HOLD_EVERY = 70;
const decimalsOf = (n: number) => (String(n).includes(".") ? String(n).split(".")[1].length : 0);

/** Lê "1,5", "1.234,5" ou "R$ 59,90" como número; vírgula é o decimal do pt-BR. */
export function parseNumber(text: string): number | null {
  const kept = text.replace(/[^0-9,.-]/g, "").replace(/\./g, "").replace(",", ".");
  if (!/[0-9]/.test(kept)) return null;
  const value = Number(kept);
  return Number.isFinite(value) ? value : null;
}

/**
 * Quantidade com − e +. No leitor de tela é um ajustável: deslizar para cima e para baixo muda
 * um passo. Segurar o botão repete até o limite. Texto no formato pt-BR (vírgula decimal).
 */
export function NumberInput({ label, hideLabel = false, value: valueProp, defaultValue = null, onChange, min, max, step = 1, formatOptions, hint, error, disabled = false, readOnly = false, size = "md", placeholder, maxLength, style, ...rest }: NumberInputProps) {
  const t = useRefy();
  const labelId = useId();
  const [inner, setInner] = useState<number | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const [draft, setDraft] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const current = useRef(value);
  current.current = value;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const precision = Math.max(decimalsOf(step), decimalsOf(min ?? 0));
  const format = (n: number) => new Intl.NumberFormat("pt-BR", formatOptions).format(n);
  const locked = disabled || readOnly;
  const height = size === "sm" ? t.pick<number>("--button-height-sm", 28) : t.pick<number>("--field-height", 38);
  // Altura por dentro da borda do campo: é o que o − , o + e o texto ocupam de fato.
  const innerH = height - 2 * t.pick<number>("--field-border-width", 1);

  const commit = (next: number | null) => {
    let clean = next;
    if (clean !== null) {
      if (min !== undefined) clean = Math.max(min, clean);
      if (max !== undefined) clean = Math.min(max, clean);
    }
    if (clean === current.current) return false;
    current.current = clean;
    if (valueProp === undefined) setInner(clean);
    onChange?.(clean);
    return true;
  };
  const stepBy = (count: number) => {
    const base = current.current ?? (count > 0 ? (min ?? 0) - step : (max ?? 0) + step);
    return commit(Number((base + count * step).toFixed(precision)));
  };
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);
  const hold = (direction: 1 | -1) => {
    if (locked || !stepBy(direction)) return;
    const repeat = (wait: number) => {
      timer.current = setTimeout(() => { if (stepBy(direction)) repeat(HOLD_EVERY); else stop(); }, wait);
    };
    repeat(HOLD_DELAY);
  };
  const atMin = value !== null && min !== undefined && value <= min;
  const atMax = value !== null && max !== undefined && value >= max;
  const ink = t.pick<string>("--ink-2");
  const off = t.pick<string>("--ink-4");
  const button = (direction: 1 | -1) => {
    const off2 = locked || (direction > 0 ? atMax : atMin);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${direction > 0 ? "Aumentar" : "Diminuir"} ${label}`}
        accessibilityState={{ disabled: off2 }}
        disabled={off2}
        onPressIn={() => hold(direction)}
        onPressOut={stop}
        hitSlop={hitSlopFor(innerH, height)}
        style={({ pressed }) => ({ width: height, height: innerH, alignItems: "center", justifyContent: "center", backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent", [direction > 0 ? "borderLeftWidth" : "borderRightWidth"]: 1, borderColor: t.pick<string>("--line") })}
      >
        <Svg width={size === "sm" ? 14 : 16} height={size === "sm" ? 14 : 16} viewBox="0 0 24 24">
          <Path d={direction > 0 ? "M12 5v14M5 12h14" : "M5 12h14"} stroke={off2 ? off : ink} strokeWidth={1.9} strokeLinecap="round" fill="none" />
        </Svg>
      </Pressable>
    );
  };
  return (
    <View {...rest} style={[{ alignSelf: "flex-start" }, style]}>
      <FieldShell label={hideLabel ? undefined : label} labelId={labelId} hint={hint} error={error} block={false}>
        <View
          accessible={false}
          style={[surfaceStyle(t, { focused, error: Boolean(error), disabled }), { flexDirection: "row", alignItems: "center", height, overflow: "hidden" }]}
        >
          {!readOnly && button(-1)}
          <TextInput
            accessibilityRole="adjustable"
            accessibilityLabel={label}
            accessibilityValue={value === null ? undefined : { min, max, now: value, text: format(value) }}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(event) => stepBy(event.nativeEvent.actionName === "increment" ? 1 : -1)}
            accessibilityState={{ disabled }}
            editable={!locked}
            placeholder={placeholder}
            placeholderTextColor={t.pick<string>("--ink-4")}
            maxLength={maxLength}
            hitSlop={hitSlopFor(innerH, size === "sm" ? 40 : 56)}
            keyboardType={precision > 0 ? "decimal-pad" : "number-pad"}
            value={draft ?? (value === null ? "" : format(value))}
            onChangeText={setDraft}
            onFocus={() => { setFocused(true); if (value !== null) setDraft(String(value).replace(".", ",")); }}
            onBlur={() => { setFocused(false); if (draft !== null) commit(parseNumber(draft)); setDraft(null); }}
            onSubmitEditing={() => { if (draft !== null) commit(parseNumber(draft)); setDraft(null); }}
            style={{ height: innerH, minWidth: size === "sm" ? 40 : 56, paddingHorizontal: 8, textAlign: "center", color: t.pick<string>("--ink-1"), fontSize: t.pick<number>("--field-font-size", "--text-sm"), fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-regular") }}
          />
          {!readOnly && button(1)}
        </View>
      </FieldShell>
    </View>
  );
}
