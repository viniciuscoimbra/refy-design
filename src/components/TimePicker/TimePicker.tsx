"use client";
import { forwardRef, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { InputHTMLAttributes, KeyboardEvent } from "react";
import type { TimePickerCoreProps, TimePickerSize, TimeZoneOption } from "../../contracts/time-picker";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import field from "../Input/Field.module.css";
import { Select } from "../Select/Select";
import {
  convertTime,
  deviceTimeZone,
  formatTime,
  nowIn,
  offsetLabel,
  parseTime,
  timeOptions,
  timeZoneCity,
  timeZoneName,
  timeZoneOffset,
  toMinutes,
} from "./time";
import styles from "./TimePicker.module.css";

export type { TimePickerSize, TimeZoneOption };

/** Props for the TimePicker component. */
export interface TimePickerProps
  extends TimePickerCoreProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "size" | "type" | "disabled"> {
  /** @deprecated An `<input>` takes no children, and React throws error #137 when it gets some: they are dropped. Use `label`. Removed in 2.0.0. */
  children?: import("react").ReactNode;
  /** Class of the outer wrapper. */
  className?: string;
}

const zoneId = (zone: string | TimeZoneOption) => (typeof zone === "string" ? zone : zone.value);

/**
 * TimePicker: campo de horário no padrão combobox. Aceita "9", "930", "9:30" ou "21h", abre a
 * lista de horários rolada até o atual e, com `timeZones`, mostra o fuso com nome e "GMT-3".
 * O valor é sempre "HH:mm" (24h); a exibição segue o idioma (12h com AM/PM em inglês).
 */
export const TimePicker = forwardRef<HTMLInputElement, TimePickerProps>(function TimePicker(
  { children: _droppedChildren,
    label,
    value: valueProp,
    defaultValue = null,
    onChange,
    step = 15,
    min,
    max,
    timeZone: timeZoneProp,
    onTimeZoneChange,
    timeZones,
    showLocalTime = false,
    locale: localeProp,
    hint,
    error,
    disabled = false,
    size = "md",
    className,
    id,
    onBlur,
    onClick,
    onKeyDown,
    "aria-describedby": describedBy,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("timePicker", enMessages.timePicker);
  const contextLocale = useLocale();
  const locale = localeProp ?? contextLocale;
  const generated = useId();
  const inputId = id ?? generated;
  const listId = `${inputId}-times`;
  const helpId = error || hint ? `${inputId}-help` : undefined;
  const localId = showLocalTime ? `${inputId}-local` : undefined;

  const [inner, setInner] = useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const navigated = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const centerOnOpen = useRef(false);

  const device = useMemo(deviceTimeZone, []);
  const [zoneInner, setZoneInner] = useState(timeZoneProp ?? device);
  const zone = timeZoneProp ?? zoneInner;

  const options = useMemo(() => timeOptions(step, min, max), [step, min, max]);
  const minMinutes = toMinutes(min) ?? 0;
  const maxMinutes = toMinutes(max) ?? 1439;

  // Índice do horário atual: o valor, ou o primeiro depois dele; sem valor, a hora de agora no fuso.
  const indexFrom = (minutes: number) => {
    const at = options.findIndex((option) => (toMinutes(option) ?? 0) >= minutes);
    return at === -1 ? options.length - 1 : at;
  };
  const currentIndex = () => indexFrom(toMinutes(value) ?? nowIn(zone));

  const show = (index = currentIndex()) => {
    if (disabled || options.length === 0) return;
    centerOnOpen.current = !open;
    setOpen(true);
    setActive(index);
  };
  const close = () => {
    setOpen(false);
    navigated.current = false;
  };

  const commit = (next: string | null) => {
    setDraft(null);
    close();
    if (next !== null) {
      const minutes = toMinutes(next) ?? 0;
      if (minutes < minMinutes || minutes > maxMinutes) return; // fora do intervalo: volta ao valor anterior
    }
    if (next === value) return;
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };
  // Texto digitado vale ao confirmar; texto que não é horário volta ao valor anterior.
  const commitDraft = () => {
    if (draft === null) return close();
    if (draft.trim() === "") return commit(null);
    const parsed = parseTime(draft);
    if (parsed === null) {
      setDraft(null);
      return close();
    }
    commit(parsed);
  };

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!open || !list || active < 0) return;
    const option = list.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!option) return;
    // scrollTop em vez de scrollIntoView: rola só a lista, nunca a página.
    if (centerOnOpen.current) {
      list.scrollTop = option.offsetTop - list.clientHeight / 2 + option.offsetHeight / 2;
      centerOnOpen.current = false;
    } else if (option.offsetTop < list.scrollTop) {
      list.scrollTop = option.offsetTop;
    } else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [open, active]);

  const move = (to: number) => {
    navigated.current = true;
    if (!open) return show(Math.max(0, Math.min(options.length - 1, to)));
    setActive(Math.max(0, Math.min(options.length - 1, to)));
  };
  const perHour = Math.max(1, Math.round(60 / Math.max(1, step)));

  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open || event.altKey) {
          navigated.current = event.altKey ? navigated.current : true;
          show();
        } else move(active + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) {
          navigated.current = true;
          show();
        } else move(active - 1);
        break;
      case "PageDown":
        if (!open) break;
        event.preventDefault();
        move(active + perHour);
        break;
      case "PageUp":
        if (!open) break;
        event.preventDefault();
        move(active - perHour);
        break;
      // Com a lista fechada, Home e End ficam com o cursor do texto, como no combobox editável.
      case "Home":
        if (!open) break;
        event.preventDefault();
        move(0);
        break;
      case "End":
        if (!open) break;
        event.preventDefault();
        move(options.length - 1);
        break;
      case "Enter":
        if (open && navigated.current && active >= 0) {
          event.preventDefault();
          commit(options[active]);
        } else if (draft !== null) {
          event.preventDefault();
          commitDraft();
        } else if (open && active >= 0) {
          event.preventDefault();
          commit(options[active]);
        }
        break;
      case "Escape":
        if (open || draft !== null) {
          event.preventDefault();
          setDraft(null);
          close();
        }
        break;
      // Tab sai do campo: o onBlur confirma o texto digitado.
    }
  };

  // ----- fuso -----
  const zoneList = useMemo(() => {
    if (!timeZones) return null;
    const list = timeZones.map((z) => (typeof z === "string" ? { value: z } : z));
    if (!list.some((z) => z.value === zone)) list.unshift({ value: zone });
    return list.map((z) => ({
      value: z.value,
      text: `(${offsetLabel(timeZoneOffset(z.value))}) ${z.label ?? timeZoneName(z.value, locale)}`,
    }));
  }, [timeZones, zone, locale]);
  const zoneLabel = (() => {
    const found = timeZones?.find((z) => zoneId(z) === zone);
    return found && typeof found !== "string" && found.label ? found.label : timeZoneCity(zone);
  })();

  let localText = "";
  if (showLocalTime && value && timeZoneOffset(zone) !== timeZoneOffset(device)) {
    const local = convertTime(value, zone, device);
    localText = m.localTime(formatTime(value, locale), zoneLabel, formatTime(local.value, locale));
    if (local.dayShift > 0) localText += ` ${m.nextDay}`;
    if (local.dayShift < 0) localText += ` ${m.previousDay}`;
  }

  const shown = draft ?? (value ? formatTime(value, locale) : "");
  const activeId = open && active >= 0 ? `${inputId}-opt-${active}` : undefined;

  return (
    <div className={cn(styles.root, styles[size], className)}>
      <div className={styles.row}>
        <div className={styles.time}>
          <label htmlFor={inputId} className={field.label}>{label}</label>
          <div
            data-refy-field=""
            className={cn(field.surface, styles.shell, error && field.error, disabled && field.disabled)}
          >
            <div className={styles.inputWrap}>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <input
                ref={ref}
                id={inputId}
                type="text"
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                role="combobox"
                aria-expanded={open}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={activeId}
                aria-invalid={error ? true : undefined}
                aria-describedby={[describedBy, helpId, localText ? localId : undefined].filter(Boolean).join(" ") || undefined}
                disabled={disabled}
                className={styles.input}
                value={shown}
                onChange={(event) => {
                  const text = event.target.value;
                  setDraft(text);
                  navigated.current = false;
                  const parsed = parseTime(text);
                  if (options.length === 0) return;
                  if (!open) centerOnOpen.current = true;
                  setOpen(true);
                  setActive(parsed ? indexFrom(toMinutes(parsed) ?? 0) : currentIndex());
                }}
                onClick={(event) => {
                  onClick?.(event);
                  if (!event.defaultPrevented && !open) show();
                }}
                onBlur={(event) => {
                  commitDraft();
                  onBlur?.(event);
                }}
                onKeyDown={keys}
                {...rest}
              />
            </div>
            {open && (
              <div id={listId} ref={listRef} role="listbox" aria-label={label} className={cn(field.options, styles.list)}>
                {options.map((option, index) => (
                  <div
                    key={option}
                    id={`${inputId}-opt-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={option === value}
                    className={cn(styles.option, index === active && styles.active, option === value && styles.selected)}
                    onMouseDown={(event) => event.preventDefault() /* o foco fica no campo */}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => commit(option)}
                  >
                    {formatTime(option, locale)}
                    {option === value && (
                      <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {zoneList && (
          <Select
            label={m.timeZone}
            block={false}
            className={styles.zone}
            value={zone}
            disabled={disabled}
            onChange={(event) => {
              if (timeZoneProp === undefined) setZoneInner(event.target.value);
              onTimeZoneChange?.(event.target.value);
            }}
          >
            {zoneList.map((z) => (
              <option key={z.value} value={z.value}>{z.text}</option>
            ))}
          </Select>
        )}
      </div>
      {(error || hint) && <p id={helpId} className={cn(styles.help, error && styles.helpError)}>{error || hint}</p>}
      {showLocalTime && (
        <p id={localId} className={styles.local} aria-live="polite">{localText}</p>
      )}
    </div>
  );
});
