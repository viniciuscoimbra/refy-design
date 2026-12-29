"use client";
import { createContext, forwardRef, useCallback, useContext, useMemo, useState } from "react";
import type { HTMLAttributes } from "react";
import type { MaskedValueCoreProps, MaskedValueGroupCoreProps, MaskedValueSize } from "../../contracts/masked-value";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale, LocaleOverride } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { formatMaskedValue } from "./format";
import styles from "./MaskedValue.module.css";

export type { MaskedValueSize };
export { formatMaskedValue };

/** Props for the MaskedValue component. */
export interface MaskedValueProps extends MaskedValueCoreProps, Omit<HTMLAttributes<HTMLSpanElement>, "children" | "onCopy"> {}

/** Props for the MaskedValueGroup component. */
export interface MaskedValueGroupProps extends MaskedValueGroupCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {}

/** State shared by a MaskedValueGroup: read it with `useMaskedValueGroup` to draw your own control. */
export interface MaskedValueGroupState {
  /** Whether the values in the group show. */
  visible: boolean;
  /** Shows or hides every value in the group. */
  setVisible: (visible: boolean) => void;
}

const GroupContext = createContext<MaskedValueGroupState | null>(null);

/** Estado do MaskedValueGroup mais próximo, ou `null` fora de um grupo. */
export function useMaskedValueGroup() {
  return useContext(GroupContext);
}

/** Põe o símbolo da moeda num span próprio, sem mudar o texto: o tema pode reduzi-lo e afastá-lo. */
function withSymbol(text: string, symbol?: string) {
  const at = symbol ? text.indexOf(symbol) : -1;
  if (!symbol || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className={styles.symbol}>{symbol}</span>
      {text.slice(at + symbol.length)}
    </>
  );
}

function EyeButton({ name, visible, onToggle, size }: { name: string; visible: boolean; onToggle: () => void; size: MaskedValueSize }) {
  return (
    <button type="button" className={cn(styles.eye, styles[`eye-${size}`])} aria-label={name} aria-pressed={visible} onClick={onToggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        {!visible && <path d="M4 4l16 16" />}
      </svg>
    </button>
  );
}

/**
 * MaskedValue: valor sensível (saldo, número de cartão) com botão de olho. Oculto, mostra a máscara
 * ("R$ ••••") e o leitor de tela ouve "Valor oculto"; o valor nem chega ao DOM. O botão tem nome fixo
 * ("Mostrar saldo") e `aria-pressed`, como o do PasswordInput. A largura não pula: a máscara e uma
 * sombra do valor com algarismos zerados ocupam a mesma célula, em dígitos tabulares.
 */
export const MaskedValue = forwardRef<HTMLSpanElement, MaskedValueProps>(function MaskedValue(props, ref) {
  return (
    <LocaleOverride locale={props.locale}>
      <MaskedValueScoped {...props} ref={ref} />
    </LocaleOverride>
  );
});

/** O corpo do MaskedValue, já dentro do idioma da prop `locale`. */
const MaskedValueScoped = forwardRef<HTMLSpanElement, MaskedValueProps>(function MaskedValueScoped(
  { locale: _locale,
    value,
    currency,
    formatOptions,
    label,
    visible: visibleProp,
    defaultVisible = false,
    onVisibleChange,
    mask,
    toggle,
    size = "md",
    copyable = false,
    onCopy,
    className,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("maskedValue", enMessages.maskedValue);
  const locale = useLocale();
  const group = useContext(GroupContext);
  const [inner, setInner] = useState(defaultVisible);
  const visible = group ? group.visible : visibleProp ?? inner;
  const showToggle = toggle ?? !group;
  const formatted = useMemo(() => formatMaskedValue(value, locale, currency, formatOptions, mask), [value, locale, currency, formatOptions, mask]);

  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(formatted.text);
    } catch {
      // Sem permissão de área de transferência: o app ainda recebe o valor em onCopy.
    }
    onCopy?.(formatted.text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const flip = () => {
    const next = !visible;
    if (group) group.setVisible(next);
    else if (visibleProp === undefined) setInner(next);
    onVisibleChange?.(next);
  };

  return (
    <span ref={ref} className={cn(styles.root, styles[size], className)} data-visible={visible || undefined} {...rest}>
      <span className={styles.stack}>
        {visible ? (
          <span className={styles.text}>{withSymbol(formatted.text, formatted.symbol)}</span>
        ) : (
          <>
            <span className={styles.text} aria-hidden="true" data-mask="">{withSymbol(formatted.mask, formatted.symbol)}</span>
            <span className={styles.srOnly}>{m.hidden}</span>
          </>
        )}
        {/* Reservam a largura do maior dos dois estados; nenhuma carrega o valor. */}
        <span className={styles.ghost} aria-hidden="true">{withSymbol(formatted.ghost, formatted.symbol)}</span>
        <span className={styles.ghost} aria-hidden="true">{withSymbol(formatted.mask, formatted.symbol)}</span>
      </span>
      {showToggle && <EyeButton name={m.show(label)} visible={visible} onToggle={flip} size={size} />}
      {copyable && (
        <button type="button" className={cn(styles.eye, styles[`eye-${size}`])} aria-label={m.copy(label)} onClick={copy}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {copied ? <path d="m5 12 5 5L20 7" /> : <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></>}
          </svg>
        </button>
      )}
      {copyable && <span className={styles.srOnly} role="status">{copied ? m.copied : ""}</span>}
    </span>
  );
});

/**
 * MaskedValueGroup: um botão de olho que oculta e mostra todos os MaskedValue de dentro de uma vez,
 * como no topo da tela inicial de um app de banco. Cada valor do grupo segue o grupo e não tem botão próprio.
 */
export const MaskedValueGroup = forwardRef<HTMLDivElement, MaskedValueGroupProps>(function MaskedValueGroup(
  { label, visible: visibleProp, defaultVisible = false, onVisibleChange, togglePlacement = "start", children, className, ...rest },
  ref,
) {
  const m = useComponentMessages("maskedValue", enMessages.maskedValue);
  const [inner, setInner] = useState(defaultVisible);
  const visible = visibleProp ?? inner;
  const setVisible = useCallback(
    (next: boolean) => {
      if (visibleProp === undefined) setInner(next);
      onVisibleChange?.(next);
    },
    [visibleProp, onVisibleChange],
  );
  const state = useMemo(() => ({ visible, setVisible }), [visible, setVisible]);
  const button = <EyeButton name={m.show(label)} visible={visible} onToggle={() => setVisible(!visible)} size="md" />;
  return (
    <GroupContext.Provider value={state}>
      <div ref={ref} className={cn(styles.group, className)} data-visible={visible || undefined} {...rest}>
        {togglePlacement === "start" && <div className={styles.groupToggle}>{button}</div>}
        {children}
        {togglePlacement === "end" && <div className={styles.groupToggle}>{button}</div>}
      </div>
    </GroupContext.Provider>
  );
});
