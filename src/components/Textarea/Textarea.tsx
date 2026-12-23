import type { TextareaCoreProps } from "../../contracts/textarea";
import field from "../Input/Field.module.css";
import { forwardRef, useId, useState } from "react";
import type { TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import styles from "./Textarea.module.css";
import { GlassFill, useGlassHost } from "../../material/Glass";
import { withValueChange } from "../../lib/valueChange";

/** Props for the Textarea field. */
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, TextareaCoreProps {
  label?: string;
  hint?: string;
  error?: string;
  /** Receives the typed text. `onChange` keeps receiving the native event. */
  onValueChange?: (value: string) => void;
  block?: boolean;
  /** Shows how many characters were typed under the field, with the limit when `maxLength` is set (`42/280`). */
  showCount?: boolean;
}

/** Área de texto multi-linha. Mesmo chrome do Input, altura ajustável. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      label,
      hint,
      error,
      block = true,
      className,
      id,
      disabled,
      rows = 3,
      onChange,
      onValueChange,
      showCount = false,
      ...rest
    },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const helpId = `${fieldId}-help`;
    const countId = `${fieldId}-count`;
    // Sem `value`, o contador acompanha o que a pessoa digita a partir do `defaultValue`.
    const [typed, setTyped] = useState(() => String(rest.defaultValue ?? "").length);
    const length = rest.value !== undefined ? String(rest.value ?? "").length : typed;
    const maxLength = rest.maxLength;
    const glassHost = useGlassHost();
    const glass = "data-glass-host" in glassHost;
    const control = (
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        disabled={disabled}
        data-refy-field={glass ? undefined : ""}
        className={cn(
          glass ? styles.bare : field.surface,
          styles.textarea,
          !glass && error && field.error,
          !glass && disabled && field.disabled,
        )}
        {...rest}
        onChange={withValueChange(
          (event) => {
            setTyped(event.currentTarget.value.length);
            onChange?.(event);
          },
          onValueChange,
          (event) => event.currentTarget.value,
        )}
        aria-invalid={error ? true : rest["aria-invalid"]}
        aria-describedby={
          [rest["aria-describedby"], (error || hint) && helpId, showCount && countId]
            .filter(Boolean)
            .join(" ") || undefined
        }
      />
    );
    return (
      <div className={cn(styles.field, block && styles.block, className)}>
        {label && (
          <label className={field.label} htmlFor={fieldId}>
            {label}
          </label>
        )}
        {glass ? (
          // Vidro: a lente precisa de um filho do campo, e textarea não tem filhos; a caixa vira o host.
          <div
            {...glassHost}
            data-refy-field=""
            className={cn(field.surface, styles.glassBox, error && field.error, disabled && field.disabled)}
          >
            <GlassFill kind="field" />
            {control}
          </div>
        ) : (
          control
        )}
        {(error || hint || showCount) && (
          <div className={styles.footer}>
            {(error || hint) && (
              <p id={helpId} className={cn(styles.help, error && styles.helpError)}>
                {error || hint}
              </p>
            )}
            {showCount && (
              <span id={countId} className={cn(styles.count, maxLength !== undefined && length >= maxLength && styles.countFull)}>
                {maxLength !== undefined ? `${length}/${maxLength}` : length}
              </span>
            )}
          </div>
        )}
      </div>
    );
  },
);
