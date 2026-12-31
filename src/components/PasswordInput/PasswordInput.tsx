"use client";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { InputHTMLAttributes, KeyboardEvent } from "react";
import type { PasswordInputCoreProps, PasswordRule, PasswordStrengthLevel, PasswordStrengthResult } from "../../contracts/password-input";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import field from "../Input/Field.module.css";
import { passwordStrength } from "./strength";
import styles from "./PasswordInput.module.css";

export type { PasswordRule, PasswordStrengthLevel, PasswordStrengthResult };
export { passwordStrength };

/** Props for the PasswordInput component. */
export interface PasswordInputProps
  extends PasswordInputCoreProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type" | "size" | "autoComplete" | "disabled"> {
  /** @deprecated An `<input>` takes no children, and React throws error #137 when it gets some: they are dropped. Use `label`. Removed in 2.0.0. */
  children?: import("react").ReactNode;
  /** Class of the outer wrapper. */
  className?: string;
}

const ANNOUNCE_DELAY = 800;

/**
 * PasswordInput: password field with an eye button that shows and hides it without moving the
 * focus, a Caps Lock warning and, when creating a password, a strength meter and requirements
 * announced after a pause in typing.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { children: _droppedChildren,
    label,
    hideLabel = false,
    value: valueProp,
    defaultValue = "",
    onChange,
    onValueChange,
    hint,
    error,
    disabled = false,
    showStrength = false,
    rules,
    block = true,
    autoComplete,
    className,
    id,
    onKeyDown,
    onKeyUp,
    onBlur,
    "aria-describedby": describedBy,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("passwordInput", enMessages.passwordInput);
  const generated = useId();
  const inputId = id ?? generated;
  const helpId = `${inputId}-help`;
  const strengthId = `${inputId}-strength`;
  const rulesId = `${inputId}-rules`;
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const list = (rules ?? []).filter((rule): rule is PasswordRule => typeof rule !== "string");
  const notes = (rules ?? []).filter((rule): rule is string => typeof rule === "string");
  const result = passwordStrength(value, list);
  const levelText = (level: PasswordStrengthLevel) => (level === "empty" ? "" : m[level]);
  const summary =
    result.level === "empty"
      ? ""
      : [showStrength ? m.strength(levelText(result.level)) : "", list.length ? m.rulesMet(result.passed.length, list.length) : ""].filter(Boolean).join(". ");
  const tracked = showStrength || list.length > 0;

  // Anuncia só quando a força ou as regras mudam, e depois de uma pausa na digitação.
  const lastSummary = useRef(summary);
  useEffect(() => {
    if (!tracked) return;
    const timer = setTimeout(() => {
      if (summary && summary !== lastSummary.current) setAnnouncement(summary);
      lastSummary.current = summary;
    }, ANNOUNCE_DELAY);
    return () => clearTimeout(timer);
  }, [summary, tracked]);

  const readCaps = (event: KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === "function") setCapsLock(event.getModifierState("CapsLock"));
  };
  const toggle = () => setVisible((shown) => !shown);
  const help = error || hint;
  const described = [describedBy, help ? helpId : undefined, showStrength && result.level !== "empty" ? strengthId : undefined, list.length || notes.length ? rulesId : undefined].filter(Boolean).join(" ") || undefined;
  const filled = result.level === "weak" ? 1 : result.level === "medium" ? 2 : result.level === "strong" ? 3 : 0;

  return (
    <div className={cn(styles.root, !block && styles.inline, className)}>
      <label htmlFor={inputId} className={cn(field.label, hideLabel && styles.srOnly)}>{label}</label>
      <div data-refy-field="" className={cn(field.surface, styles.shell, error && field.error, disabled && field.disabled)}>
        <input
          ref={ref}
          id={inputId}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete ?? (showStrength ? "new-password" : "current-password")}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
          disabled={disabled}
          className={styles.input}
          value={value}
          onChange={(event) => {
            if (valueProp === undefined) setInner(event.target.value);
            onChange?.(event.target.value);
            onValueChange?.(event.target.value);
          }}
          onKeyDown={(event) => {
            readCaps(event);
            onKeyDown?.(event);
          }}
          onKeyUp={(event) => {
            readCaps(event);
            onKeyUp?.(event);
          }}
          onBlur={(event) => {
            setCapsLock(false);
            onBlur?.(event);
          }}
          {...rest}
        />
        <button
          type="button"
          className={styles.eye}
          aria-label={m.show}
          aria-pressed={visible}
          aria-controls={inputId}
          disabled={disabled}
          // O foco continua no campo: quem digita não perde o lugar ao conferir a senha.
          onPointerDown={(event) => {
            if (event.button === 0 && document.activeElement?.id === inputId) event.preventDefault();
          }}
          onClick={toggle}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
      <div aria-live="polite" className={styles.capsSlot}>
        {capsLock && (
          <p className={styles.caps}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 4 12h4v4h8v-4h4L12 4ZM8 20h8" /></svg>
            {m.capsLock}
          </p>
        )}
      </div>
      {help && <p id={helpId} className={cn(styles.help, error && styles.helpError)}>{help}</p>}
      {showStrength && (
        <div className={styles.strength} data-level={result.level}>
          <div className={styles.bars} aria-hidden="true">
            {[1, 2, 3].map((n) => <span key={n} className={cn(styles.bar, n <= filled && styles.barOn)} />)}
          </div>
          <p id={strengthId} className={styles.strengthText}>{result.level === "empty" ? "\u00a0" : m.strength(levelText(result.level))}</p>
        </div>
      )}
      {(list.length > 0 || notes.length > 0) && (
        <ul id={rulesId} className={styles.rules} aria-label={m.requirements}>
          {list.map((rule) => {
            const met = result.passed.includes(rule.id);
            return (
              <li key={rule.id} className={cn(styles.rule, met && styles.ruleMet)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">{met ? <path d="M5 12.5 10 17 19 7" /> : <circle cx="12" cy="12" r="3.5" />}</svg>
                <span>{rule.label}<span className={styles.srOnly}>{`, ${met ? m.met : m.unmet}`}</span></span>
              </li>
            );
          })}
          {notes.map((note) => (
            <li key={`note-${note}`} className={cn(styles.rule, styles.ruleNote)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12h8" /></svg>
              <span>{note}<span className={styles.srOnly}>{`, ${m.noted}`}</span></span>
            </li>
          ))}
        </ul>
      )}
      <div aria-live="polite" className={styles.srOnly}>{announcement}</div>
    </div>
  );
});
