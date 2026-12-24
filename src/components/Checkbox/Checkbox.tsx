import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import styles from "./Checkbox.module.css";
import { useMaterial } from "../../lib/themeScope";
import { useGlassCheckbox } from "../../material/GlassCheckbox";
import { usePrimaryColor } from "../../material/usePrimaryColor";
import { withValueChange } from "../../lib/valueChange";

/** Props for the accessible Checkbox control. */
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Label to the right of the box. */
  label?: ReactNode;
  /** Same as `label`: `<Checkbox>Accept the terms</Checkbox>`. `label` wins when both are given. */
  children?: ReactNode;
  /** Supporting text below the label. */
  description?: ReactNode;
  /**
   * Inline tag after the label (e.g. `<Badge tone="danger">destructive</Badge>`
on a dangerous permission). Slot: the atom does not bundle text.
   */
  tag?: ReactNode;
  /** Mono meta on the right of the row (e.g. "42k clicks / 28d"). */
  meta?: ReactNode;
  /**
   * Boxed variant: a selectable row with a border (property lists,
choices in a modal). The border lights up when checked.
   */
  boxed?: boolean;
  /** Receives `true` when it turns on and `false` when it turns off. `onChange` keeps receiving the native event. */
  onValueChange?: (checked: boolean) => void;
  /** Partly checked, as in a "Select all" with only some items checked: draws a dash and screen readers hear "mixed". It wins over `checked` in the drawing; a click still sends the next `checked`. */
  indeterminate?: boolean;
  /** Error below the label, such as "Accept the terms to continue". Marks the box invalid for screen readers. */
  error?: string;
}

/** Caixa de seleção com check customizado, mantendo o input nativo no DOM. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ boxed = false, onChange, onValueChange, indeterminate = false, children, label, ...rest }, ref) {
  // children vira o rótulo: num <input>, elemento vazio, o React derrubaria a página (erro #137).
  const props = { ...rest, label: label ?? children, onChange: withValueChange(onChange, onValueChange, (event) => event.currentTarget.checked) };
  // `indeterminate` não existe como atributo HTML: só a propriedade do elemento liga o estado misto.
  const inner = useRef<HTMLInputElement | null>(null);
  useEffect(() => { if (inner.current) inner.current.indeterminate = indeterminate; });
  const setRef = (node: HTMLInputElement | null) => {
    inner.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
  return useMaterial() === "glass" ? <GlassCheckbox ref={setRef} boxed={boxed} {...props} /> : <SolidCheckbox ref={setRef} boxed={boxed} {...props} />;
});

const SolidCheckbox = forwardRef<HTMLInputElement, CheckboxProps>(function SolidCheckbox(
  { label, description, error, "aria-describedby": describedBy, "aria-invalid": invalid, tag, meta, boxed = false, className, id, disabled, ...rest },
  ref
) {
  const fieldId = id || rest.name;
  const errorId = useId();
  return (
    <label
      className={cn(styles.row, boxed && styles.boxed, disabled && styles.disabled, className)}
      htmlFor={fieldId}
    >
      <input
        ref={ref}
        id={fieldId}
        type="checkbox"
        className={styles.input}
        disabled={disabled}
        aria-invalid={error ? true : invalid}
        aria-describedby={[describedBy, error ? errorId : undefined].filter(Boolean).join(" ") || undefined}
        {...rest}
      />
      <span className={styles.box} aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <polyline className={styles.check} points="20 6 9 17 4 12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <line className={styles.dash} x1="6" y1="12" x2="18" y2="12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </span>
      {(label || description || error) && (
        <span className={styles.text}>
          {label && (
            <span className={styles.label}>
              {label}
              {tag != null && <span className={styles.tag}>{tag}</span>}
            </span>
          )}
          {description && <span className={styles.desc}>{description}</span>}
          {error && <span id={errorId} className={styles.error}>{error}</span>}
        </span>
      )}
      {meta != null && <span className={styles.meta}>{meta}</span>}
    </label>
  );
});

/** Lado da caixa de vidro, o do Checkbox md da referência. */
const GLASS_BOX = 22;

// O mesmo <input type="checkbox">, com a caixa desenhada em vidro: a marca se desenha por baixo
// de uma tampa que incha enquanto o dedo segura.
const GlassCheckbox = forwardRef<HTMLInputElement, CheckboxProps>(function GlassCheckbox(
  { label, description, error, "aria-describedby": describedBy, "aria-invalid": invalid, tag, meta, boxed = false, className, id, disabled, checked, defaultChecked, onChange, ...rest },
  ref
) {
  const fieldId = id || rest.name;
  const errorId = useId();
  const [on, setOn] = useState(Boolean(checked ?? defaultChecked));
  useEffect(() => { if (checked !== undefined) setOn(Boolean(checked)); }, [checked]);
  const rowRef = useRef<HTMLLabelElement>(null);
  const color = usePrimaryColor(rowRef);
  const glass = useGlassCheckbox({ on, box: GLASS_BOX, color });
  return (
    <label
      ref={rowRef}
      className={cn(styles.row, boxed && styles.boxed, disabled && styles.disabled, className)}
      htmlFor={fieldId}
      {...(disabled ? {} : glass.pointer)}
    >
      <input
        ref={ref}
        id={fieldId}
        type="checkbox"
        className={styles.input}
        disabled={disabled}
        aria-invalid={error ? true : invalid}
        aria-describedby={[describedBy, error ? errorId : undefined].filter(Boolean).join(" ") || undefined}
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={(e) => { setOn(e.currentTarget.checked); onChange?.(e); }}
        {...rest}
      />
      <span className={cn(styles.box, styles.glassBox)} aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <polyline className={styles.check} points="20 6 9 17 4 12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <line className={styles.dash} x1="6" y1="12" x2="18" y2="12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <canvas ref={glass.canvasRef} style={glass.canvasStyle} />
      </span>
      {(label || description || error) && (
        <span className={styles.text}>
          {label && (
            <span className={styles.label}>
              {label}
              {tag != null && <span className={styles.tag}>{tag}</span>}
            </span>
          )}
          {description && <span className={styles.desc}>{description}</span>}
          {error && <span id={errorId} className={styles.error}>{error}</span>}
        </span>
      )}
      {meta != null && <span className={styles.meta}>{meta}</span>}
    </label>
  );
});
