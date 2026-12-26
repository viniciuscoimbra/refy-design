"use client";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { ClipboardEvent, HTMLAttributes, KeyboardEvent } from "react";
import type { DateInputCoreProps, DateInputProblem } from "../../contracts/date-input";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale, LocaleOverride } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import field from "../Input/Field.module.css";
import { LENGTH, check, clean, fieldOrder, fromIso, fromPaste, ready } from "./dateParts";
import type { DateDigits, DateField } from "./dateParts";
import styles from "./DateInput.module.css";

export type { DateInputProblem };

/** Props for the DateInput component. */
export interface DateInputProps extends DateInputCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange" | "defaultValue"> {}

/**
 * DateInput: data digitada em três campos (dia, mês e ano, na ordem do idioma), sem calendário.
 * Pula sozinho para o próximo campo, aceita colar a data inteira e confere data que existe, mínimo
 * e máximo, com o motivo escrito. O erro só aparece com o ano completo ou ao sair do campo.
 */
export const DateInput = forwardRef<HTMLDivElement, DateInputProps>(function DateInput(props, ref) {
  return (
    <LocaleOverride locale={props.locale}>
      <DateInputScoped {...props} ref={ref} />
    </LocaleOverride>
  );
});

/** O corpo do DateInput, já dentro do idioma da prop `locale`. */
const DateInputScoped = forwardRef<HTMLDivElement, DateInputProps>(function DateInputScoped(
  { locale: _locale, label, value, defaultValue, onChange, min, max, required, disabled, hint, error, className, id, ...rest },
  ref,
) {
  const m = useComponentMessages("dateInput", enMessages.dateInput);
  const locale = useLocale();
  const order = fieldOrder(locale);
  const [digits, setDigits] = useState<DateDigits>(() => fromIso(value !== undefined ? value : defaultValue));
  const [touched, setTouched] = useState(false);
  const inputs = useRef<Partial<Record<DateField, HTMLInputElement | null>>>({});
  const sent = useRef<string | null>(check(digits, { min, max }).value);
  const generated = useId();
  const baseId = id ?? generated;

  // O pai manda uma data: os campos mostram essa data. Um null de volta, enquanto a pessoa ainda
  // digita, não apaga o que ela digitou (é o próprio null que este campo acabou de mandar).
  useEffect(() => {
    if (value === undefined) return;
    if (value === sent.current) return;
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
  const complete = digits.year.length === 4;
  const problem: DateInputProblem | null = result.problem && (complete || touched) ? result.problem : null;
  const messages: Record<DateInputProblem, string> = {
    incomplete: m.incomplete,
    invalid: m.invalid,
    required: m.required,
    min: m.min(min ? formatDate(min, locale) : ""),
    max: m.max(max ? formatDate(max, locale) : ""),
  };
  const shownError = error ?? (problem ? messages[problem] : undefined);
  const helpId = shownError || hint ? `${baseId}-help` : undefined;
  const labelId = `${baseId}-label`;

  const change = (name: DateField, text: string) => {
    const next = { ...digits, [name]: clean(name, text) };
    update(next);
    if (ready(name, next[name])) {
      const following = order[order.indexOf(name) + 1];
      if (following) inputs.current[following]?.focus();
    }
  };
  const keyDown = (name: DateField, event: KeyboardEvent<HTMLInputElement>) => {
    const index = order.indexOf(name);
    if (event.key === "Backspace" && !digits[name] && index > 0) {
      event.preventDefault();
      const previous = order[index - 1];
      inputs.current[previous]?.focus();
      update({ ...digits, [previous]: digits[previous].slice(0, -1) });
    }
    if (event.key === "ArrowLeft" && event.currentTarget.selectionStart === 0 && index > 0) inputs.current[order[index - 1]]?.focus();
    if (event.key === "ArrowRight" && event.currentTarget.selectionStart === event.currentTarget.value.length && index < 2) inputs.current[order[index + 1]]?.focus();
  };
  const paste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = fromPaste(event.clipboardData.getData("text"), order);
    if (!pasted) return;
    event.preventDefault();
    update(pasted);
    setTouched(true);
    inputs.current[order[2]]?.focus();
  };
  const blur = (name: DateField) => {
    // Um dígito só ("4") vira "04" ao sair do campo.
    const now = latest.current;
    if (name !== "year" && now[name].length === 1 && now[name] !== "0") update({ ...now, [name]: now[name].padStart(2, "0") });
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={helpId}
      className={cn(styles.root, className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setTouched(true);
      }}
      {...rest}
    >
      <span id={labelId} className={field.label}>
        {label}
      </span>
      <div className={styles.fields}>
        {order.map((name, i) => (
          <span key={name} className={styles.part} data-field={name}>
            <input
              ref={(node) => {
                inputs.current[name] = node;
              }}
              id={i === 0 ? baseId : undefined}
              className={cn(field.surface, styles.input, shownError && field.error, disabled && field.disabled)}
              inputMode="numeric"
              autoComplete={name === "day" ? "bday-day" : name === "month" ? "bday-month" : "bday-year"}
              aria-label={m[name]}
              aria-invalid={shownError ? true : undefined}
              aria-required={required || undefined}
              placeholder={m.placeholder[name]}
              maxLength={LENGTH[name]}
              value={digits[name]}
              disabled={disabled}
              onChange={(event) => change(name, event.currentTarget.value)}
              onKeyDown={(event) => keyDown(name, event)}
              onPaste={paste}
              onBlur={() => blur(name)}
            />
            {i < 2 && (
              <span className={styles.separator} aria-hidden="true">
                /
              </span>
            )}
          </span>
        ))}
      </div>
      {(shownError || hint) && (
        <p id={helpId} className={cn(styles.help, shownError && styles.helpError)} aria-live="polite">
          {shownError || hint}
        </p>
      )}
    </div>
  );
});

/** "AAAA-MM-DD" no formato curto do idioma, sem passar por UTC. */
function formatDate(iso: string, locale: string) {
  const { day, month, year } = fromIso(iso);
  if (!year) return iso;
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(Number(year), Number(month) - 1, Number(day)));
}

