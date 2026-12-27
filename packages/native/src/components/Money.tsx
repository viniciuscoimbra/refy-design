import { Text } from "react-native";
import type { TextProps } from "react-native";
import type { MoneyCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { currencyOf } from "../pure/currencyOf";

export interface MoneyProps extends MoneyCoreProps, Omit<TextProps, "children" | "disabled"> {}

// Sem LocaleProvider no celular: o idioma padrão é o do aparelho.
const deviceLocale = () => Intl.DateTimeFormat().resolvedOptions().locale || "en-US";

/**
 * Valor em dinheiro em números tabulares, escrito pelo Intl no idioma e na moeda pedidos. Sem
 * `currency`, a moeda sai da região do idioma, como no useCurrency da web. A moeda fica a um espaço
 * curto do número; no celular o ajuste fino da vírgula (--money-punct-tighten) não existe, porque
 * Text não tem margem negativa por trecho.
 */
export function Money({ value, currency, locale, signed = false, style, ...rest }: MoneyProps) {
  const t = useRefy();
  const lang = locale ?? deviceLocale();
  const parts = new Intl.NumberFormat(lang, { style: "currency", currency: currency ?? currencyOf(lang), signDisplay: signed ? "exceptZero" : "auto" }).formatToParts(value);
  const text = parts.map((part) => (part.type === "literal" && /^\s+$/.test(part.value) ? "\u2009" : part.value)).join("");
  return (
    <Text
      {...rest}
      style={[{ color: t.pick<string>("--ink-1"), fontVariant: ["tabular-nums"], letterSpacing: 0, ...t.font("--money-font", "--font-mono") }, style]}
    >
      {text}
    </Text>
  );
}
