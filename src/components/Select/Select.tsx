import type { SelectCoreProps } from "../../contracts/select";
import field from "../Input/Field.module.css";
import { forwardRef, useId } from "react";
import type { SelectHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { GlassFill, useGlassHost } from "../../material/Glass";
import styles from "./Select.module.css";
import { withValueChange } from "../../lib/valueChange";

/** Props for the Select field. */
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, SelectCoreProps {
  label?: string;
  hint?: string;
  error?: string;
  block?: boolean;
  /** Text of a first empty option, shown while nothing is chosen, such as "Choose". With `required`, the form refuses it. */
  placeholder?: string;
  /** Receives the chosen option value. `onChange` keeps receiving the native event. */
  onValueChange?: (value: string) => void;
  children: ReactNode;
}

/** Select nativo estilizado. Use <option>/<optgroup> como filhos. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      label,
      hint,
      error,
      block = true,
      className,
      id,
      disabled,
      children,
      placeholder,
      "aria-describedby": describedBy,
      "aria-invalid": invalid,
      onChange,
    onValueChange,
    ...rest
    },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const glassHost = useGlassHost();
    const helpId = error || hint ? `${fieldId}-help` : undefined;
    return (
      <div className={cn(styles.field, block && styles.block, className)}>
        {label && (
          <label className={field.label} htmlFor={fieldId}>
            {label}
          </label>
        )}
        <div
          {...glassHost}
          data-refy-field=""
          className={cn(
            field.surface,
            styles.shell,
            error && field.error,
            disabled && field.disabled,
          )}
        >
          <GlassFill kind="field" />
          <select
            ref={ref}
            id={fieldId}
            className={styles.select}
            disabled={disabled}
            aria-invalid={error ? true : invalid}
            aria-describedby={
              [describedBy, helpId].filter(Boolean).join(" ") || undefined
            }
            {...rest}
            onChange={withValueChange(onChange, onValueChange, (event) => event.currentTarget.value)}
          >
            {placeholder != null && <option value="">{placeholder}</option>}
            {children}
          </select>
          <svg
            className={styles.caret}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
        {(error || hint) && (
          <p id={helpId} className={cn(styles.help, error && styles.helpError)}>
            {error || hint}
          </p>
        )}
      </div>
    );
  },
);
