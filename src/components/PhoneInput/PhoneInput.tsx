import field from "../Input/Field.module.css";
import { InputControl } from "../Input/InputControl";
import { forwardRef, useId } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { GlassFill, useGlassHost } from "../../material/Glass";
import styles from "./PhoneInput.module.css";
import { formatBrazilianPhone } from "./formatBrazilianPhone";
export { formatBrazilianPhone };

import { useLocale, useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export interface PhoneCountry {
  code: string;
  name: string;
  callingCode: string;
  flag: string;
}

export const phoneCountries: PhoneCountry[] = [
  { code: "AR", name: "Argentina", callingCode: "+54", flag: "🇦🇷" },
  { code: "BR", name: "Brasil", callingCode: "+55", flag: "🇧🇷" },
  { code: "CL", name: "Chile", callingCode: "+56", flag: "🇨🇱" },
  { code: "US", name: "Estados Unidos", callingCode: "+1", flag: "🇺🇸" },
  { code: "PY", name: "Paraguai", callingCode: "+595", flag: "🇵🇾" },
  { code: "PT", name: "Portugal", callingCode: "+351", flag: "🇵🇹" },
  { code: "UY", name: "Uruguai", callingCode: "+598", flag: "🇺🇾" },
];

export interface PhoneInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  /** @deprecated An `<input>` takes no children, and React throws error #137 when it gets some: they are dropped. Use `label`. Removed in 2.0.0. */
  children?: import("react").ReactNode;
  label?: string;
  hint?: string;
  error?: string;
  country?: string;
  countries?: PhoneCountry[];
  onCountryChange?: (country: PhoneCountry) => void;
  onChange?: InputHTMLAttributes<HTMLInputElement>["onChange"];
  /** Receives the typed number; with `country="BR"` it comes masked, such as (31) 99999-8888. `onChange` keeps receiving the native event. */
  onValueChange?: (value: string) => void;
}

/** Telefone com país e código internacional explícitos no mesmo campo. */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  { children: _droppedChildren,
    label,
    hint,
    error,
    country = "BR",
    countries = phoneCountries,
    onCountryChange,
    className,
    id,
    disabled,
    onChange,
    onValueChange,
    value,
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const fieldId = id ?? `${generatedId}-phone`;
  const helpId = error || hint ? `${fieldId}-help` : undefined;
  const glassHost = useGlassHost();
  const m = useComponentMessages("phoneInput", enMessages.phoneInput);
  const locale = useLocale();
  const regionName = (item: PhoneCountry) => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" }).of(item.code) ?? item.name;
    } catch {
      return item.name;
    }
  };
  const selectedCountry = countries.find((item) => item.code === country) ?? countries[0];

  return (
    <div className={cn(styles.field, className)}>
      {label && <label className={field.label} htmlFor={fieldId}>{label}</label>}
      <div {...glassHost} data-refy-field="" className={cn(field.surface, styles.shell, error && field.error, disabled && field.disabled)}>
        <GlassFill kind="field" />
        <div className={styles.countryPicker}>
          <span aria-hidden="true">{selectedCountry.flag}</span>
          <span className={styles.countryCaret} aria-hidden="true">⌄</span>
          <select
            className={styles.country}
            value={country}
            disabled={disabled}
            aria-label={m.country}
            onChange={(event) => {
              const next = countries.find((item) => item.code === event.target.value);
              if (next) onCountryChange?.(next);
            }}
          >
            {countries.map((item) => (
              <option key={item.code} value={item.code}>
                {regionName(item)} · {item.callingCode}
              </option>
            ))}
          </select>
        </div>
        <InputControl
          {...rest}
          ref={ref}
          id={fieldId}
          type="tel"
          inputMode="tel"
          value={country === "BR" && typeof value === "string" ? formatBrazilianPhone(value) : value}
          maxLength={country === "BR" ? 15 : rest.maxLength}
          onChange={(event) => {
            if (country === "BR") event.currentTarget.value = formatBrazilianPhone(event.currentTarget.value);
            onChange?.(event);
            onValueChange?.(event.currentTarget.value);
          }}
          className={styles.input}
          disabled={disabled}
          aria-describedby={helpId}
          aria-invalid={error ? true : undefined}
        />
      </div>
      {(error || hint) && <p id={helpId} className={cn(styles.help, error && styles.helpError)}>{error || hint}</p>}
    </div>
  );
});
