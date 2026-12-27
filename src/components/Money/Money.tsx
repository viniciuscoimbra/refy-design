import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { useCurrency } from "../../lib/currency";
import { useLocale } from "../../lib/locale";
import type { MoneyCoreProps } from "../../contracts/money";
import styles from "./Money.module.css";

/** Props for Money. */
export interface MoneyProps extends MoneyCoreProps, Omit<HTMLAttributes<HTMLSpanElement>, "children"> {}

/**
 * Money: valor em dinheiro em fonte de números tabulares, escrito pelo Intl no idioma e na moeda da
 * página. A moeda fica a um espaço curto do número, e vírgula e ponto não abrem a caixa inteira de
 * um dígito: "412,80" não vira "412 , 80" na fonte mono. Ganchos: --money-font,
 * --money-currency-gap, --money-punct-tighten.
 */
export function Money({ value, currency, locale, signed = false, className, ...rest }: MoneyProps) {
  const pageLocale = useLocale();
  const pageCurrency = useCurrency();
  const parts = new Intl.NumberFormat(locale ?? pageLocale, {
    style: "currency",
    currency: currency ?? pageCurrency,
    signDisplay: signed ? "exceptZero" : "auto",
  }).formatToParts(value);
  return (
    <span data-refy-money="" className={cn(styles.money, className)} {...rest}>
      {parts.map((part, index) =>
        part.type === "currency" ? (
          <span key={index} className={styles.currency}>{part.value}</span>
        ) : part.type === "decimal" || part.type === "group" ? (
          <span key={index} className={styles.punct}>{part.value}</span>
        ) : part.type === "literal" && /^\s+$/.test(part.value) ? null : (
          part.value
        ),
      )}
    </span>
  );
}
