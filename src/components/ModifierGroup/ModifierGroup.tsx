"use client";
import { forwardRef, useId, useMemo, useState } from "react";
import type { FieldsetHTMLAttributes } from "react";
import type { ModifierGroupCoreProps, ModifierGroupData, ModifierGroupMode, ModifierOption, ModifierValue } from "../../contracts/modifier-group";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale, LocaleOverride } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { NumberInput } from "../NumberInput/NumberInput";
import { groupLimits, groupUnits, modifierMode, optionBounds, setModifier, swaps } from "./modifiers";
import styles from "./ModifierGroup.module.css";

export type { ModifierGroupData, ModifierGroupMode, ModifierOption, ModifierValue };

/** Props for the ModifierGroup component. */
export interface ModifierGroupProps extends ModifierGroupCoreProps, Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "defaultValue" | "id" | "disabled"> {}

const DEFAULT_FORMAT: Intl.NumberFormatOptions = { style: "currency", currency: "BRL" };

/** "Obrigatório · escolha 1", "Escolha até 2 · 1 grátis": a regra do grupo no idioma da página. */
export function useModifierRule() {
  const m = useComponentMessages("modifierGroup", enMessages.modifierGroup);
  return (group: Pick<ModifierGroupData, "min" | "max" | "freeCount">) => {
    const { min, max } = groupLimits(group);
    const parts = [min > 0 ? `${m.required} · ${m.choose(min, max)}` : Number.isFinite(max) ? m.choose(0, max) : m.optional];
    const free = Math.floor(group.freeCount ?? 0);
    if (free > 0) parts.push(m.free(free));
    return parts.join(" · ");
  };
}

/**
 * ModifierGroup: adicionais de um item de cardápio. O modo sai das regras: rádio (escolha 1 de
 * várias), caixas (até N) ou quantidade com o NumberInput do refy (opção com `max` acima de 1).
 * A regra aparece em texto embaixo do nome; esgotada recebe foco e é lida como "esgotado", sem poder
 * ser escolhida; os grupos de uma opção abrem embaixo dela enquanto está escolhida. O preço segue
 * `formatOptions`, e as unidades mais baratas saem grátis quando há `freeCount`.
 */
export const ModifierGroup = forwardRef<HTMLFieldSetElement, ModifierGroupProps>(function ModifierGroup(props, ref) {
  return (
    <LocaleOverride locale={props.locale}>
      <ModifierGroupScoped {...props} ref={ref} />
    </LocaleOverride>
  );
});

/** O corpo do ModifierGroup, já dentro do idioma da prop `locale`. */
const ModifierGroupScoped = forwardRef<HTMLFieldSetElement, ModifierGroupProps>(function ModifierGroupScoped(
  { locale: _locale, id: idProp, label, description, min, max, freeCount, options, value: valueProp, defaultValue, onChange, formatOptions, error, groupErrors, disabled = false, className, ...rest },
  ref,
) {
  const m = useComponentMessages("modifierGroup", enMessages.modifierGroup);
  const rule = useModifierRule();
  const locale = useLocale();
  const generated = useId();
  const id = idProp ?? generated;
  const [inner, setInner] = useState<ModifierValue>(defaultValue ?? {});
  const value = valueProp !== undefined ? valueProp : inner;
  const group: ModifierGroupData = { id, label, description, min, max, freeCount, options };
  const mode = modifierMode(group);
  const limits = groupLimits(group);
  const full = !swaps(group) && groupUnits(group, value) >= limits.max;
  const format = useMemo(() => new Intl.NumberFormat(locale, formatOptions ?? DEFAULT_FORMAT), [locale, formatOptions]);
  const price = (option: ModifierOption) => (option.price ? `+ ${format.format(option.price)}` : "");

  const commit = (next: ModifierValue) => {
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };
  const change = (option: ModifierOption, amount: number) => {
    const next = setModifier(group, option.id, amount, value);
    if (JSON.stringify(next) !== JSON.stringify(value)) commit(next);
  };

  const ruleId = `${id}-rule`;
  const errorId = `${id}-error`;
  const name = `${id}-choice`;

  return (
    <fieldset
      ref={ref}
      className={cn(styles.root, error && styles.invalid, className)}
      data-mode={mode}
      data-group-id={id}
      aria-describedby={cn(ruleId, error && errorId) || undefined}
      disabled={disabled}
      {...rest}
    >
      <legend className={styles.legend}>
        <span className={styles.label}>{label}</span>
      </legend>
      <p id={ruleId} className={cn(styles.rule, limits.min > 0 && styles.required)}>{description ?? rule(group)}</p>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
      <div className={styles.options}>
        {options.map((option) => {
          const chosen = Math.max(0, Math.floor(value[option.id] ?? 0));
          const bounds = optionBounds(group, option, value);
          const blocked = option.soldOut || option.disabled || (mode === "checkbox" && !chosen && full);
          const text = option.soldOut ? m.soldOut : mode === "checkbox" && blocked && !option.disabled ? m.limitReached : "";
          const nested = chosen > 0 && option.groups?.length ? option.groups : null;
          const body = (
            <>
              {option.image && <img className={styles.image} src={option.image} alt="" />}
              <span className={styles.text}>
                <span className={styles.name}>{option.label}</span>
                {option.description && <span className={styles.description}>{option.description}</span>}
                {text && <span className={styles.status}>{text}</span>}
              </span>
              <span className={styles.price}>{price(option) || (option.price === 0 ? m.included : "")}</span>
            </>
          );
          return (
            <div key={option.id} className={styles.item} data-option={option.id}>
              {mode === "quantity" ? (
                <div className={cn(styles.option, chosen > 0 && styles.checked, (option.soldOut || option.disabled) && styles.blocked)}>
                  {body}
                  <NumberInput
                    label={m.option(option.label, price(option), Boolean(option.soldOut))}
                    hideLabel
                    size="sm"
                    className={styles.counter}
                    value={chosen}
                    min={0}
                    max={bounds.max}
                    disabled={disabled || option.disabled}
                    readOnly={option.soldOut}
                    onChange={(next) => change(option, next ?? 0)}
                  />
                </div>
              ) : (
                <label className={cn(styles.option, chosen > 0 && styles.checked, blocked && styles.blocked)}>
                  <input
                    type={mode}
                    name={mode === "radio" ? name : undefined}
                    className={styles.input}
                    checked={chosen > 0}
                    aria-disabled={blocked || undefined}
                    aria-label={m.option(option.label, price(option), Boolean(option.soldOut))}
                    onChange={() => {
                      if (blocked) return;
                      change(option, mode === "radio" ? 1 : chosen > 0 ? 0 : 1);
                    }}
                  />
                  <span className={cn(styles.control, mode === "radio" ? styles.radio : styles.box)} aria-hidden="true">
                    {mode === "checkbox" && (
                      <svg viewBox="0 0 24 24" focusable="false">
                        <polyline points="20 6 9 17 4 12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  {body}
                </label>
              )}
              {nested && (
                <div className={styles.nested}>
                  {nested.map((g) => (
                    <ModifierGroup
                      key={g.id}
                      id={g.id}
                      label={g.label}
                      description={g.description}
                      min={g.min}
                      max={g.max}
                      freeCount={g.freeCount}
                      options={g.options}
                      value={value}
                      onChange={commit}
                      formatOptions={formatOptions}
                      error={groupErrors?.[g.id]}
                      groupErrors={groupErrors}
                      disabled={disabled}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
});
ModifierGroup.displayName = "ModifierGroup";
