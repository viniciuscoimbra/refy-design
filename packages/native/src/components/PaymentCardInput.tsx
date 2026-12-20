import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Text, TextInput, View } from "react-native";
import type { NativeSyntheticEvent, TextInputKeyPressEventData, ViewProps } from "react-native";
import Svg, { G, Path, Rect, Text as SvgText } from "react-native-svg";
import type {
  PaymentCardBrand,
  PaymentCardError,
  PaymentCardField,
  PaymentCardInputCoreProps,
  PaymentCardLayout,
  PaymentCardValue,
} from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText } from "../primitives";
import { FieldHelp, FieldLabel, surfaceStyle } from "./Field";
import { cardBrands, cardNumberError, cvcError, detectBrand, expiryError, formatCardNumber, formatExpiry, maxCardLength, onlyDigits } from "../pure/card";

export type { PaymentCardBrand, PaymentCardError, PaymentCardField, PaymentCardLayout, PaymentCardValue };
export { detectBrand, luhn, formatCardNumber, formatExpiry, cardNumberError, expiryError, cvcError } from "../pure/card";
export interface PaymentCardInputProps extends PaymentCardInputCoreProps, Omit<ViewProps, "children"> {}

const ORDER: PaymentCardField[] = ["number", "expiry", "cvc", "name"];
const LABELS: Record<PaymentCardField, string> = { number: "Número do cartão", expiry: "Validade", cvc: "Código de segurança", name: "Nome no cartão" };
const MESSAGES: Record<PaymentCardField, Partial<Record<PaymentCardError, string>>> = {
  number: { incomplete: "O número do cartão está incompleto.", invalid: "O número do cartão é inválido." },
  expiry: { incomplete: "A validade está incompleta.", invalid: "A validade é inválida.", expired: "O cartão está vencido." },
  cvc: { incomplete: "O código de segurança está incompleto." },
  name: { incomplete: "Digite o nome como está impresso no cartão." },
};
/** Largura (pt) a partir da qual os campos ficam numa linha, no lugar da container query da web. */
const INLINE_FROM = 520;

/**
 * Número com bandeira, validade e CVV. Só interface: nada é guardado nem enviado. Erros aparecem
 * depois de sair do campo; o foco avança quando o campo fica completo e o apagar volta ao anterior.
 */
export function PaymentCardInput({ label = "Dados do cartão", hideLabel = false, showName = false, onChange, hint, error, disabled = false, layout = "auto", style, onLayout, ...rest }: PaymentCardInputProps) {
  const t = useRefy();
  const [values, setValues] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [touched, setTouched] = useState<Set<PaymentCardField>>(() => new Set());
  const [focused, setFocused] = useState<PaymentCardField | null>(null);
  const [width, setWidth] = useState(0);
  const refs = useRef<Partial<Record<PaymentCardField, TextInput | null>>>({});
  const brand = detectBrand(values.number);
  const spec = cardBrands[brand];

  const errorsOf = (v: typeof values) => {
    const errors: Partial<Record<PaymentCardField, PaymentCardError>> = {};
    const n = cardNumberError(v.number);
    if (n) errors.number = n;
    const e = expiryError(v.expiry);
    if (e) errors.expiry = e;
    const c = cvcError(v.cvc, detectBrand(v.number));
    if (c) errors.cvc = c;
    if (showName && !v.name.trim()) errors.name = "incomplete";
    return errors;
  };
  const errors = errorsOf(values);
  const nextOf = (f: PaymentCardField) => ORDER.slice(ORDER.indexOf(f) + 1).find((x) => x !== "name" || showName);
  const update = (f: PaymentCardField, value: string, advance: boolean) => {
    const next = { ...values, [f]: value };
    setValues(next);
    const nextErrors = errorsOf(next);
    onChange?.({ ...next, name: showName ? next.name : "", brand: detectBrand(next.number), complete: Object.keys(nextErrors).length === 0, errors: nextErrors });
    const target = nextOf(f);
    if (advance && target) refs.current[target]?.focus();
  };
  const back = (f: PaymentCardField) => (event: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    const prev = ORDER[ORDER.indexOf(f) - 1];
    if (event.nativeEvent.key === "Backspace" && values[f] === "" && prev) refs.current[prev]?.focus();
  };
  const shown = (f: PaymentCardField) => (touched.has(f) ? errors[f] : undefined);
  const inline = layout === "inline" || (layout === "auto" && width >= INLINE_FROM);
  const height = t.pick<number>("--field-height", 38);
  const ink3 = t.pick<string>("--ink-3");

  const badge = (
    <Svg width={32} height={22} viewBox="0 0 32 22" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Rect x={1} y={1} width={30} height={20} rx={3} fill={t.pick<string>("--surface-2")} stroke={t.pick<string>("--line")} strokeWidth={1} />
      <G opacity={spec.short ? 0 : 1}>
        <Path d="M1 7h30M5 15h8" stroke={ink3} strokeWidth={1.5} strokeLinecap="round" fill="none" />
      </G>
      <SvgText x={16} y={14} fontSize={spec.short.length > 3 ? 6.4 : 8} fontWeight="600" textAnchor="middle" fill={t.pick<string>("--ink-1")}>{spec.short}</SvgText>
    </Svg>
  );

  const cell = (f: PaymentCardField, input: ReactNode, lead?: ReactNode, flex: number | `${number}%` = 1) => (
    <View style={{ gap: 6, flexGrow: typeof flex === "number" ? flex : 0, flexBasis: typeof flex === "number" ? 0 : flex, minWidth: 0 }}>
      <FieldLabel>{LABELS[f]}</FieldLabel>
      <View style={[surfaceStyle(t, { focused: focused === f, error: Boolean(shown(f) || error), disabled }), { flexDirection: "row", alignItems: "center", gap: 8, height, paddingHorizontal: t.pick<number>("--field-padding-inline", 12) }]}>
        {lead}
        {input}
      </View>
    </View>
  );
  const inputProps = (f: PaymentCardField) => ({
    ref: (el: TextInput | null) => { refs.current[f] = el; },
    accessibilityLabel: f === "number" && brand !== "unknown" ? `${LABELS[f]}, bandeira ${spec.name}` : LABELS[f],
    accessibilityState: { disabled },
    accessibilityHint: shown(f) ? MESSAGES[f][shown(f)!] : undefined,
    editable: !disabled,
    onFocus: () => setFocused(f),
    onBlur: () => { setFocused(null); setTouched((prev) => (prev.has(f) ? prev : new Set(prev).add(f))); },
    placeholderTextColor: ink3,
    style: { flex: 1, minWidth: 0, height: "100%" as const, color: t.pick<string>("--ink-1"), fontSize: t.pick<number>("--field-font-size", "--text-sm"), fontVariant: ["tabular-nums" as const], ...t.font("--font-body", "--weight-regular") },
  });

  const number = cell(
    "number",
    <TextInput
      {...inputProps("number")}
      keyboardType="number-pad"
      autoComplete="cc-number"
      textContentType="creditCardNumber"
      placeholder="1234 1234 1234 1234"
      value={formatCardNumber(values.number, brand)}
      onChangeText={(text) => {
        const all = onlyDigits(text);
        const digits = all.slice(0, maxCardLength(detectBrand(all)));
        const max = maxCardLength(detectBrand(digits));
        update("number", digits, !cardNumberError(digits) && (digits.length === max || digits.length === 16));
      }}
    />,
    badge,
    inline ? 1 : "100%",
  );
  const expiry = cell(
    "expiry",
    <TextInput
      {...inputProps("expiry")}
      keyboardType="number-pad"
      autoComplete="cc-exp"
      textContentType="creditCardExpiration"
      placeholder="MM/AA"
      maxLength={7}
      value={values.expiry}
      onChangeText={(text) => { const v = formatExpiry(text); update("expiry", v, v.length === 5 && !expiryError(v)); }}
      onKeyPress={back("expiry")}
    />,
    undefined,
    inline ? "26%" : 1,
  );
  const cvc = cell(
    "cvc",
    <TextInput
      {...inputProps("cvc")}
      keyboardType="number-pad"
      autoComplete="cc-csc"
      textContentType="creditCardSecurityCode"
      placeholder="CVV"
      maxLength={spec.cvcLength}
      secureTextEntry={false}
      value={values.cvc}
      onChangeText={(text) => { const v = onlyDigits(text).slice(0, spec.cvcLength); update("cvc", v, v.length === spec.cvcLength); }}
      onKeyPress={back("cvc")}
    />,
    undefined,
    inline ? "22%" : 1,
  );
  const messages = ORDER.flatMap((f) => (shown(f) ? [MESSAGES[f][shown(f)!]] : []));
  return (
    <View
      accessibilityRole="none"
      accessibilityLabel={label}
      {...rest}
      onLayout={(event) => { setWidth(event.nativeEvent.layout.width); onLayout?.(event); }}
      style={[{ gap: 12, alignSelf: "stretch" }, style]}
    >
      {!hideLabel && <Text accessibilityRole="header" style={baseText(t, { size: t.pick<number>("--text-sm"), color: "--ink-1", weight: "--weight-semi" })}>{label}</Text>}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {number}
        {expiry}
        {cvc}
        {showName &&
          cell(
            "name",
            <TextInput {...inputProps("name")} autoComplete="cc-name" textContentType="creditCardName" autoCapitalize="characters" autoCorrect={false} value={values.name} onChangeText={(text) => update("name", text, false)} onKeyPress={back("name")} />,
            undefined,
            "100%",
          )}
      </View>
      {messages.map((text) => <FieldHelp key={text} error>{text}</FieldHelp>)}
      {error ? <FieldHelp error>{error}</FieldHelp> : null}
      {hint ? <FieldHelp>{hint}</FieldHelp> : null}
    </View>
  );
}
