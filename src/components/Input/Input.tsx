import type { InputCoreProps } from "../../contracts/input";
import field from "./Field.module.css";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { InputControl } from "./InputControl";
import styles from "./Input.module.css";
import { GlassFill, useGlassHost } from "../../material/Glass";
import { withValueChange } from "../../lib/valueChange";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";

/** Props for the text Input field. */
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix" | "onCopy">, InputCoreProps {
  /** @deprecated An `<input>` takes no children, and React throws error #137 when it gets some: they are dropped. Use `label`. Removed in 2.0.0. */
  children?: import("react").ReactNode;
  /** Uppercase mono label above the field. */
  label?: string;
  /** Help text below the field. */
  hint?: string;
  /** Error message (replaces the hint and colors the border). */
  error?: string;
  /** Fixed content on the left (icon or a prefix like "example.com/"). */
  prefix?: ReactNode;
  /** Fixed content on the right (icon or suffix). */
  suffix?: ReactNode;
  /** Receives the typed text. `onChange` keeps receiving the native event. */
  onValueChange?: (value: string) => void;
  block?: boolean;
  /** Shows a copy button at the end of the field that copies the value to the clipboard. */
  copyable?: boolean;
  /** Called with the value when the copy button is pressed. */
  onCopy?: (value: string) => void;
}

/**
 * Campo de texto do Refy. Rótulo mono uppercase e foco na cor da marca ativa.
 * Números/URLs devem usar a família mono via a prop `mono`… ou classe utilitária.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { children: _droppedChildren,
    label,
    hint,
    error,
    prefix,
    suffix,
    block = true,
    className,
    id,
    disabled,
    "aria-describedby": describedBy,
    "aria-invalid": invalid,
    onChange,
    onValueChange,
    copyable = false,
    onCopy,
    ...rest
  },
  ref
) {
  const m = useComponentMessages("input", enMessages.input);
  const inner = useRef<HTMLInputElement | null>(null);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);
  const setRef = (node: HTMLInputElement | null) => {
    inner.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
  const copy = async () => {
    const text = inner.current?.value ?? "";
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Sem permissão de área de transferência: o app ainda recebe o valor em onCopy.
    }
    onCopy?.(text);
    setCopied(true);
    // Copiar de novo antes dos 2 s recomeça a contagem, em vez de apagar o aviso no meio.
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 2000);
  };
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const glassHost = useGlassHost();
  const helpId = fieldId && (error || hint) ? `${fieldId}-help` : undefined;
  return (
    <div className={cn(styles.field, block && styles.block, className)}>
      {label && (
        <label className={field.label} htmlFor={fieldId}>
          {label}
        </label>
      )}
      <div
        {...glassHost}
        data-refy-field="" className={cn(field.surface, styles.shell, error && field.error, disabled && field.disabled)}
      >
        <GlassFill kind="field" />
        {prefix && <span className={styles.affix}>{prefix}</span>}
        <InputControl
          ref={setRef}
          id={fieldId}
          disabled={disabled}
          aria-describedby={[describedBy, helpId].filter(Boolean).join(" ") || undefined}
          aria-invalid={error ? true : invalid}
          {...rest}
          onChange={withValueChange(onChange, onValueChange, (event) => event.currentTarget.value)}
        />
        {suffix && <span className={styles.affix}>{suffix}</span>}
        {copyable && copied && (
          <span className={styles.copied} aria-hidden="true">
            {m.copied}
          </span>
        )}
        {copyable && (
          <button type="button" className={styles.copy} data-copied={copied || undefined} aria-label={m.copy(label)} onClick={copy} disabled={disabled}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {copied ? <path d="m5 12 5 5L20 7" /> : <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></>}
            </svg>
          </button>
        )}
        {copyable && <span className={styles.srOnly} role="status">{copied ? m.copied : ""}</span>}
      </div>
      {(error || hint) && (
        <p id={helpId} className={cn(styles.help, error && styles.helpError)}>{error || hint}</p>
      )}
    </div>
  );
});
