import { useEffect, useId, useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import type { DateInputCoreProps, DateInputProblem } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { useMaterial } from "../material";
import { FieldShell, surfaceStyle } from "./Field";
import { LENGTH, check, clean, fieldOrder, fromIso, fromPaste, ready } from "../pure/dateParts";
import type { DateDigits, DateField } from "../pure/dateParts";

export type { DateInputProblem };
export interface DateInputProps extends DateInputCoreProps, Omit<ViewProps, "children"> {
  /** Ordem dos campos; padrão a do português (dia, mês, ano). */
  locale?: string;
}

const names: Record<DateField, string> = { day: "Dia", month: "Mês", year: "Ano" };
const placeholders: Record<DateField, string> = { day: "DD", month: "MM", year: "AAAA" };
const br = (iso: string) => {
  const { day, month, year } = fromIso(iso);
  return year ? `${day}/${month}/${year}` : iso;
};

/**
 * Data digitada em dia, mês e ano, sem calendário, com teclado numérico. Pula para o próximo campo,
 * aceita colar a data inteira e confere data que existe, mínimo e máximo, com o motivo escrito.
 */
export function DateInput({ label, value, defaultValue, onChange, min, max, required, disabled = false, hint, error, locale = "pt-BR", style, ...rest }: DateInputProps) {
  const t = useRefy();
  const glass = useMaterial() === "glass";
  const order = fieldOrder(locale);
  const [digits, setDigits] = useState<DateDigits>(() => fromIso(value !== undefined ? value : defaultValue));
  const [focused, setFocused] = useState<DateField | null>(null);
  const [touched, setTouched] = useState(false);
  const inputs = useRef<Partial<Record<DateField, TextInput | null>>>({});
  const sent = useRef<string | null>(check(digits, { min, max }).value);
  const labelId = useId();

  useEffect(() => {
    if (value === undefined || value === sent.current) return;
    sent.current = value;
    latest.current = fromIso(value);
    setDigits(latest.current);
  }, [value]);

  // Os dígitos de agora, para o blur: o foco muda dentro do change, antes do React desenhar de novo, e o
  // blur do campo que perde o foco ainda vê os dígitos de antes da tecla.
  const latest = useRef(digits);
  latest.current = digits;
  const update = (next: DateDigits) => {
    latest.current = next;
    setDigits(next);
    const result = check(next, { min, max });
    if (result.value !== sent.current) {
      sent.current = result.value;
      onChange?.(result.value);
    }
  };

  const result = check(digits, { min, max, required });
  const problem = result.problem && (digits.year.length === 4 || touched) ? result.problem : null;
  const messages: Record<DateInputProblem, string> = {
    incomplete: "Complete a data",
    invalid: "Essa data não existe",
    required: "Digite a data",
    min: `Digite uma data a partir de ${min ? br(min) : ""}`,
    max: `Digite uma data até ${max ? br(max) : ""}`,
  };
  const shownError = error ?? (problem ? messages[problem] : undefined);

  const change = (name: DateField, text: string) => {
    const pasted = text.length > LENGTH[name] ? fromPaste(text, order) : null;
    if (pasted) {
      update(pasted);
      setTouched(true);
      return;
    }
    const next = { ...digits, [name]: clean(name, text) };
    update(next);
    if (ready(name, next[name])) {
      const following = order[order.indexOf(name) + 1];
      if (following) inputs.current[following]?.focus();
    }
  };

  return (
    <View {...rest} style={style}>
      <FieldShell label={label} labelId={labelId} hint={shownError ? undefined : hint} error={shownError} block={false}>
        <View accessibilityRole="none" style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          {order.map((name, i) => (
            <View key={name} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <TextInput
                ref={(node) => { inputs.current[name] = node; }}
                editable={!disabled}
                keyboardType="number-pad"
                accessibilityLabel={`${label}, ${names[name]}`}
                accessibilityLabelledBy={labelId}
                accessibilityState={{ disabled }}
                aria-invalid={Boolean(shownError)}
                placeholder={placeholders[name]}
                placeholderTextColor={t.pick<string>("--ink-4")}
                maxLength={10}
                value={digits[name]}
                onChangeText={(text) => change(name, text)}
                onFocus={() => setFocused(name)}
                onBlur={() => {
                  setFocused(null);
                  setTouched(true);
                  const now = latest.current;
    if (name !== "year" && now[name].length === 1 && now[name] !== "0") update({ ...now, [name]: now[name].padStart(2, "0") });
                }}
                onKeyPress={({ nativeEvent }) => {
                  const index = order.indexOf(name);
                  if (nativeEvent.key === "Backspace" && !digits[name] && index > 0) inputs.current[order[index - 1]]?.focus();
                }}
                style={[
                  surfaceStyle(t, { focused: focused === name, error: Boolean(shownError), disabled, glass }),
                  { width: name === "year" ? 76 : 52, height: t.pick<number>("--field-height", 38), textAlign: "center", color: t.pick<string>("--ink-1"), fontSize: t.pick<number>("--field-font-size", "--text-sm"), fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-regular") },
                ]}
              />
              {i < 2 ? <Text style={{ color: t.pick<string>("--ink-3") }} accessibilityElementsHidden importantForAccessibility="no">/</Text> : null}
            </View>
          ))}
        </View>
      </FieldShell>
    </View>
  );
}
