"use client";
import { forwardRef, useId, useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent, FieldsetHTMLAttributes, KeyboardEvent, ReactNode } from "react";
import type {
  PaymentCardBrand,
  PaymentCardError,
  PaymentCardField,
  PaymentCardInputCoreProps,
  PaymentCardLayout,
  PaymentCardValue,
} from "../../contracts/payment-card-input";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import field from "../Input/Field.module.css";
import {
  cardBrands,
  cardNumberError,
  cvcError,
  detectBrand,
  expiryError,
  formatCardNumber,
  formatExpiry,
  maxCardLength,
  onlyDigits,
} from "./card";
import styles from "./PaymentCardInput.module.css";

export type { PaymentCardBrand, PaymentCardError, PaymentCardField, PaymentCardLayout, PaymentCardValue };
export { cardBrands, cardNumberError, cvcError, detectBrand, expiryError, formatCardNumber, formatExpiry, luhn } from "./card";

/** Props for the PaymentCardInput component. */
export interface PaymentCardInputProps
  extends PaymentCardInputCoreProps,
    Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "disabled" | "children"> {
  /** Class of the outer fieldset. */
  className?: string;
}

const ORDER: PaymentCardField[] = ["number", "expiry", "cvc", "name"];

/** Neutral badge with the brand's short name. No official logos: a plain plate with text. */
function BrandBadge({ brand }: { brand: PaymentCardBrand }) {
  const short = cardBrands[brand].short;
  // Same nodes for every brand; only text and visibility change. Swapping the SVG children made
  // Chromium blur the number input mid-typing when the brand appeared (seen 20/12/2026), so keep it.
  return (
    <svg className={styles.badge} viewBox="0 0 32 22" aria-hidden="true" data-brand={brand}>
      <rect x="1" y="1" width="30" height="20" rx="3" className={styles.badgePlate} />
      <g className={styles.badgeLine} visibility={short ? "hidden" : "visible"}>
        <path d="M1 7h30" />
        <path d="M5 15h8" />
      </g>
      <text x="16" y="11.5" textAnchor="middle" dominantBaseline="central" className={styles.badgeText} fontSize={short.length > 3 ? 6.4 : 8}>
        {short}
      </text>
    </svg>
  );
}

/**
 * PaymentCardInput: card number with brand, expiry and security code, as in Stripe. Interface only:
 * nothing is stored, sent or looked up, and the inputs carry no `name`, so a surrounding form does not
 * submit them. Errors show after leaving a field; the focus moves on when a field is complete.
 */
export const PaymentCardInput = forwardRef<HTMLFieldSetElement, PaymentCardInputProps>(function PaymentCardInput(
  { label, hideLabel = false, showName = false, onChange, hint, error, disabled = false, layout = "auto", className, ...rest },
  ref,
) {
  const m = useComponentMessages("paymentCardInput", enMessages.paymentCardInput);
  const id = useId();
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [name, setName] = useState("");
  const [touched, setTouched] = useState<Set<PaymentCardField>>(() => new Set());
  const inputs = useRef<Partial<Record<PaymentCardField, HTMLInputElement | null>>>({});
  const caret = useRef<number | null>(null);
  // Uma linha quando o campo tem 34rem ou mais, empilhado abaixo disso. Medido com ResizeObserver
  // e não com container query: dentro do fieldset, o Chromium às vezes deixava o conteúdo do
  // contêiner sem layout (altura 0) depois de uma troca de foco, e o campo focado perdia o foco
  // (reproduzido em 1 a cada ~100 execuções do teste da bandeira, 21/12/2026).
  const body = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  // Medido antes da pintura: com useEffect, um contêiner largo aparecia empilhado por um quadro.
  useLayoutEffect(() => {
    const el = body.current;
    if (!el || layout !== "auto" || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const rem = parseFloat(getComputedStyle(el.ownerDocument.documentElement).fontSize) || 16;
      setWide(el.getBoundingClientRect().width >= 34 * rem);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, [layout]);

  const brand = detectBrand(number);
  const spec = cardBrands[brand];

  const errorsOf = (v: { number: string; expiry: string; cvc: string; name: string }) => {
    const b = detectBrand(v.number);
    const errors: Partial<Record<PaymentCardField, PaymentCardError>> = {};
    const n = cardNumberError(v.number);
    if (n) errors.number = n;
    const e = expiryError(v.expiry);
    if (e) errors.expiry = e;
    const c = cvcError(v.cvc, b);
    if (c) errors.cvc = c;
    if (showName && !v.name.trim()) errors.name = "incomplete";
    return errors;
  };
  const errors = errorsOf({ number, expiry, cvc, name });

  const emit = (patch: Partial<{ number: string; expiry: string; cvc: string; name: string }>) => {
    const next = { number, expiry, cvc, name: showName ? name : "", ...patch };
    const nextErrors = errorsOf(next);
    onChange?.({ ...next, brand: detectBrand(next.number), complete: Object.keys(nextErrors).length === 0, errors: nextErrors });
  };

  const focusField = (f: PaymentCardField | undefined, atEnd = false) => {
    const el = f ? inputs.current[f] : null;
    if (!el) return;
    el.focus();
    if (atEnd) el.setSelectionRange(el.value.length, el.value.length);
  };
  const nextOf = (f: PaymentCardField) => ORDER.slice(ORDER.indexOf(f) + 1).find((x) => x !== "name" || showName);
  const prevOf = (f: PaymentCardField) => ORDER[ORDER.indexOf(f) - 1];

  // Keeps the caret after the same digit when spaces are added or removed in the middle of the number.
  const formatted = formatCardNumber(number, brand);
  useLayoutEffect(() => {
    const el = inputs.current.number;
    if (caret.current === null || !el || document.activeElement !== el) return;
    let digits = 0;
    let pos = 0;
    while (pos < formatted.length && digits < caret.current) {
      if (/\d/.test(formatted[pos])) digits++;
      pos++;
    }
    el.setSelectionRange(pos, pos);
    caret.current = null;
  }, [formatted]);

  const onNumber = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const before = onlyDigits(raw.slice(0, event.target.selectionStart ?? raw.length)).length;
    const all = onlyDigits(raw);
    const digits = all.slice(0, maxCardLength(detectBrand(all)));
    caret.current = Math.min(before, digits.length);
    setNumber(digits);
    emit({ number: digits });
    const max = maxCardLength(detectBrand(digits));
    if (before >= digits.length && !cardNumberError(digits) && (digits.length === max || digits.length === 16)) focusField(nextOf("number"));
  };
  const onExpiry = (event: ChangeEvent<HTMLInputElement>) => {
    const value = formatExpiry(event.target.value);
    setExpiry(value);
    emit({ expiry: value });
    if (value.length === 5 && !expiryError(value)) focusField(nextOf("expiry"));
  };
  const onCvc = (event: ChangeEvent<HTMLInputElement>) => {
    const value = onlyDigits(event.target.value).slice(0, spec.cvcLength);
    setCvc(value);
    emit({ cvc: value });
    if (value.length === spec.cvcLength) focusField(nextOf("cvc"));
  };
  const onName = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
    emit({ name: event.target.value });
  };
  const back = (f: PaymentCardField) => (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Backspace" || event.currentTarget.value !== "") return;
    event.preventDefault();
    focusField(prevOf(f), true);
  };
  const leave = (f: PaymentCardField) => () => setTouched((prev) => (prev.has(f) ? prev : new Set(prev).add(f)));

  const messageFor = (f: PaymentCardField, code: PaymentCardError) => {
    if (f === "number") return code === "invalid" ? m.numberInvalid : m.numberIncomplete;
    if (f === "expiry") return code === "expired" ? m.expiryExpired : code === "invalid" ? m.expiryInvalid : m.expiryIncomplete;
    if (f === "cvc") return m.cvcIncomplete;
    return m.nameIncomplete;
  };
  const shown = (f: PaymentCardField) => (touched.has(f) ? errors[f] : undefined);
  const errorId = (f: PaymentCardField) => `${id}-${f}-error`;
  const hintId = hint ? `${id}-hint` : undefined;
  const outerId = error ? `${id}-error` : undefined;
  const brandId = `${id}-brand`;
  const describedBy = (f: PaymentCardField, extra?: string) =>
    [shown(f) ? errorId(f) : undefined, extra, outerId, hintId].filter(Boolean).join(" ") || undefined;

  const cell = (f: PaymentCardField, text: string, control: ReactNode, lead?: ReactNode) => (
    <div className={cn(styles.cell, styles[f])}>
      <label htmlFor={`${id}-${f}`} className={field.label}>{text}</label>
      <div data-refy-field="" className={cn(field.surface, styles.shell, (shown(f) || error) && field.error, disabled && field.disabled)}>
        {lead}
        {control}
      </div>
    </div>
  );
  const common = (f: PaymentCardField) => ({
    id: `${id}-${f}`,
    ref: (el: HTMLInputElement | null) => { inputs.current[f] = el; },
    className: styles.input,
    onBlur: leave(f),
    "aria-invalid": shown(f) || error ? true : undefined,
    spellCheck: false,
    autoCorrect: "off",
  });

  return (
    <fieldset
      ref={ref}
      disabled={disabled}
      className={cn(styles.root, styles[layout], className)}
      data-brand={brand}
      {...rest}
    >
      <legend className={cn(styles.legend, hideLabel && styles.srOnly)}>{label ?? m.label}</legend>
      <div ref={body} className={cn(styles.body, wide && styles.wide)}>
        <div className={styles.grid}>
          {cell(
            "number",
            m.number,
            <input
              {...common("number")}
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder={m.numberPlaceholder}
              maxLength={maxCardLength(brand) + spec.gaps.length}
              value={formatted}
              onChange={onNumber}
              aria-describedby={describedBy("number", brand !== "unknown" ? brandId : undefined)}
            />,
            <BrandBadge brand={brand} />,
          )}
          {cell(
            "expiry",
            m.expiry,
            <input
              {...common("expiry")}
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder={m.expiryPlaceholder}
              maxLength={7}
              value={expiry}
              onChange={onExpiry}
              onKeyDown={back("expiry")}
              aria-describedby={describedBy("expiry")}
            />,
          )}
          {cell(
            "cvc",
            m.cvc,
            <input
              {...common("cvc")}
              type="text"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder={m.cvcPlaceholder}
              maxLength={spec.cvcLength}
              value={cvc}
              onChange={onCvc}
              onKeyDown={back("cvc")}
              aria-describedby={describedBy("cvc")}
            />,
          )}
          {showName &&
            cell(
              "name",
              m.name,
              <input
                {...common("name")}
                type="text"
                autoComplete="cc-name"
                autoCapitalize="characters"
                value={name}
                onChange={onName}
                onKeyDown={back("name")}
                aria-describedby={describedBy("name")}
              />,
            )}
        </div>
      </div>
      {brand !== "unknown" && <span id={brandId} className={styles.srOnly}>{m.brand(spec.name)}</span>}
      <div className={styles.messages} aria-live="polite">
        {ORDER.map((f) => {
          const code = shown(f);
          return code ? <p key={f} id={errorId(f)} className={cn(styles.help, styles.helpError)}>{messageFor(f, code)}</p> : null;
        })}
        {error && <p id={outerId} className={cn(styles.help, styles.helpError)}>{error}</p>}
      </div>
      {hint && <p id={hintId} className={styles.help}>{hint}</p>}
    </fieldset>
  );
});
