"use client";
import { forwardRef, useId, useMemo, useRef, useState } from "react";
import type { HTMLAttributes } from "react";
import type { GuestCategory, GuestCategoryId, GuestCounts, GuestPickerCoreProps } from "../../contracts/guest-picker";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale, LocaleOverride, useTextLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Button } from "../Button/Button";
import field from "../Input/Field.module.css";
import { NumberInput } from "../NumberInput/NumberInput";
import { Popover } from "../Popover/Popover";
import { countedGuests, fillGuestCounts, guestBounds, resolveGuestCategories, setGuestCount, visibleGuestCounts } from "./guests";
import styles from "./GuestPicker.module.css";

export type { GuestCategory, GuestCategoryId, GuestCounts };

/** Props for the GuestPicker component. */
export interface GuestPickerProps extends GuestPickerCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {}

type PluralForms = { zero?: string; one?: string; two?: string; few?: string; many?: string; other: string };

/** "2 adultos", "1 criança": número e palavra no plural certo do idioma (Intl.PluralRules). */
function usePlural() {
  const locale = useLocale();
  // A regra de plural acompanha a palavra, que vem das mensagens; o número segue a prop `locale`.
  const textLocale = useTextLocale();
  return useMemo(() => {
    const rules = new Intl.PluralRules(textLocale);
    const number = new Intl.NumberFormat(locale);
    return (n: number, forms: PluralForms) => `${number.format(n)} ${(forms as Record<string, string>)[rules.select(n)] ?? forms.other}`;
  }, [locale, textLocale]);
}

/**
 * GuestPicker: botão com o resumo ("2 adultos, 1 criança, 1 pet") que abre um Popover com uma linha
 * por categoria, cada uma com nome, descrição curta e o NumberInput do Refy. Limites por linha,
 * máximo total e "criança, bebê e pet vão com um adulto"; o plural segue o idioma da página.
 */
export const GuestPicker = forwardRef<HTMLDivElement, GuestPickerProps>(function GuestPicker(props, ref) {
  return (
    <LocaleOverride locale={props.locale}>
      <GuestPickerScoped {...props} ref={ref} />
    </LocaleOverride>
  );
});

/** O corpo do GuestPicker, já dentro do idioma da prop `locale`. */
const GuestPickerScoped = forwardRef<HTMLDivElement, GuestPickerProps>(function GuestPickerScoped(
  { locale: _locale, label, value: valueProp, defaultValue, onChange, categories: categoriesProp, maxTotal, requireAdult = true, disabled = false, className, ...rest },
  ref,
) {
  const m = useComponentMessages("guestPicker", enMessages.guestPicker);
  const plural = usePlural();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const categories = useMemo(() => resolveGuestCategories(categoriesProp), [categoriesProp]);
  const [inner, setInner] = useState<GuestCounts | undefined>(defaultValue);
  const counts = fillGuestCounts(categories, valueProp !== undefined ? valueProp : inner);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const rules = { requireAdult, maxTotal };
  const name = label ?? m.label;

  const units = m.units as Record<string, PluralForms | undefined>;
  const unitOf = (c: (typeof categories)[number]) => c.unit ?? units[c.id] ?? { one: c.label ?? c.id, other: c.label ?? c.id };
  const summary = categories.filter((c) => counts[c.id] > 0).map((c) => plural(counts[c.id], unitOf(c))).join(", ") || m.empty;

  const change = (category: string, next: number | null) => {
    const row = categories.find((c) => c.id === category)!;
    const result = setGuestCount(category, next ?? row.min, categories, counts, rules);
    if (result.counts[category] === counts[category] && !result.adultAdded) return;
    const out = visibleGuestCounts(categories, result.counts);
    if (valueProp === undefined) setInner(out);
    onChange?.(out);
    const full = maxTotal != null && row.countsTowardTotal && result.counts[category] > counts[category] && countedGuests(categories, result.counts) >= maxTotal;
    // Uma frase por vez na região live: o adulto incluído pesa mais que o limite.
    setNotice(result.adultAdded ? m.adultAdded : full ? m.maxTotal(plural(maxTotal, m.units.guests)) : "");
  };

  const close = (next: boolean) => {
    setOpen(next);
    if (next) return;
    // Esc, "Pronto" ou clique fora: o foco volta ao botão quando estava no painel (ou se perdeu).
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!active || active === document.body || trigger.current?.parentElement?.contains(active)) trigger.current?.focus({ preventScroll: true });
    });
  };

  const panel = (
    <div className={styles.panel}>
      {categories.map((c) => {
        const text = (m.categories as Record<string, { label: string; description: string } | undefined>)[c.id] ?? { label: c.id, description: "" };
        const bounds = guestBounds(c, categories, counts, rules);
        const rowName = c.label ?? text.label;
        return (
          <div key={c.id} className={styles.row} data-category={c.id}>
            <div className={styles.text} aria-hidden="true">
              <span className={styles.name}>{rowName}</span>
              <span className={styles.description}>{c.description ?? text.description}</span>
            </div>
            <span id={`${id}-${c.id}-description`} className={styles.srOnly}>{c.description ?? text.description}</span>
            <NumberInput
              label={rowName}
              hideLabel
              className={styles.counter}
              value={counts[c.id]}
              min={bounds.min}
              max={bounds.max}
              onChange={(next) => change(c.id, next)}
              aria-describedby={`${id}-${c.id}-description`}
            />
          </div>
        );
      })}
      <div className={styles.footer}>
        {maxTotal != null && <p className={styles.limit}>{m.maxTotal(plural(maxTotal, m.units.guests))}</p>}
        <Button size="sm" variant="secondary" className={styles.done} onClick={() => close(false)}>{m.done}</Button>
      </div>
    </div>
  );

  return (
    <div ref={ref} className={cn(styles.root, className)} {...rest}>
      <span id={`${id}-label`} className={field.label}>{name}</span>
      <Popover open={open} onOpenChange={close} content={panel} label={m.panel} side="bottom" align="start" className={styles.anchor}>
        <button
          ref={trigger}
          type="button"
          className={cn(field.surface, styles.trigger, disabled && field.disabled)}
          aria-labelledby={`${id}-label ${id}-summary`}
          disabled={disabled}
          onClick={() => close(!open)}
        >
          <span id={`${id}-summary`} className={cn(styles.summary, summary === m.empty && styles.placeholder)}>{summary}</span>
          <svg className={styles.chevron} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </button>
      </Popover>
      <span role="status" className={styles.srOnly}>{notice}</span>
    </div>
  );
});
