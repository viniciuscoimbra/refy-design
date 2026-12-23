import { useMemo, useState } from "react";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { GuestCategory, GuestCategoryId, GuestCounts, GuestPickerCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, hitSlopFor } from "../primitives";
import { countedGuests, fillGuestCounts, guestBounds, resolveGuestCategories, setGuestCount, visibleGuestCounts } from "../pure/guests";
import { Button } from "./Button";
import { NumberInput } from "./NumberInput";
import { Popover } from "./Popover";

export type { GuestCategory, GuestCategoryId, GuestCounts };

export interface GuestPickerProps extends GuestPickerCoreProps, Omit<ViewProps, "children"> {
  /** Só no nativo: idioma dos números e do plural (Intl). Os textos são fixos em português. Padrão "pt-BR". */
  locale?: string;
}

type Forms = { one: string; other: string };
/** Os mesmos textos da web em pt-BR. */
const KNOWN: Record<GuestCategoryId, { label: string; description: string; unit: Forms }> = {
  adults: { label: "Adultos", description: "13 anos ou mais", unit: { one: "adulto", other: "adultos" } },
  children: { label: "Crianças", description: "De 2 a 12 anos", unit: { one: "criança", other: "crianças" } },
  infants: { label: "Bebês", description: "Menos de 2 anos", unit: { one: "bebê", other: "bebês" } },
  pets: { label: "Pets", description: "Cães, gatos e outros animais pequenos", unit: { one: "pet", other: "pets" } },
};
/** Texto de uma linha: o padrão das quatro categorias, ou o id numa linha própria do app. */
const textOf = (id: string) => (KNOWN as Record<string, { label: string; description: string; unit: Forms } | undefined>)[id] ?? { label: id, description: "", unit: { one: id, other: id } };
const GUESTS: Forms = { one: "hóspede", other: "hóspedes" };

/** "2 adultos": Intl.PluralRules quando o motor tem; sem ele (Hermes antigo), 1 é singular. */
export function guestPlural(n: number, forms: Forms, locale = "pt-BR") {
  const Rules = (Intl as { PluralRules?: typeof Intl.PluralRules }).PluralRules;
  const rule = Rules ? new Rules(locale).select(n) : n === 1 ? "one" : "other";
  return `${new Intl.NumberFormat(locale).format(n)} ${rule === "one" ? forms.one : forms.other}`;
}

/** Resumo do botão: "2 adultos, 1 criança, 1 pet", ou "Adicionar hóspedes". */
export function guestSummary(counts: GuestCounts, categories: Array<GuestCategoryId | GuestCategory> | undefined, locale = "pt-BR") {
  const rows = resolveGuestCategories(categories);
  const full = fillGuestCounts(rows, counts);
  return rows.filter((c) => full[c.id] > 0).map((c) => guestPlural(full[c.id], c.unit ?? textOf(c.id).unit, locale)).join(", ") || "Adicionar hóspedes";
}

/**
 * Quantos hóspedes: botão com o resumo que abre o Popover do refy com uma linha por tipo (nome,
 * descrição e o NumberInput do refy). Limites por linha, máximo total e "criança, bebê e pet vão
 * com um adulto" são as mesmas regras da web (cópia idêntica em `pure/guests.ts`).
 */
export function GuestPicker({
  label = "Hóspedes",
  value,
  defaultValue,
  onChange,
  categories: categoriesProp,
  maxTotal,
  requireAdult = true,
  disabled = false,
  locale = "pt-BR",
  style,
  ...rest
}: GuestPickerProps) {
  const t = useRefy();
  const categories = useMemo(() => resolveGuestCategories(categoriesProp), [categoriesProp]);
  const [inner, setInner] = useState<GuestCounts | undefined>(defaultValue);
  const counts = fillGuestCounts(categories, value !== undefined ? value : inner);
  const [open, setOpen] = useState(false);
  const rules = { requireAdult, maxTotal };
  const summary = guestSummary(counts, categoriesProp, locale);
  const limit = maxTotal != null ? `Até ${guestPlural(maxTotal, GUESTS, locale)}.` : undefined;

  const change = (id: string, next: number | null) => {
    const row = categories.find((c) => c.id === id)!;
    const result = setGuestCount(id, next ?? row.min, categories, counts, rules);
    if (result.counts[id] === counts[id] && !result.adultAdded) return;
    const out = visibleGuestCounts(categories, result.counts);
    if (value === undefined) setInner(out);
    onChange?.(out);
    const full = maxTotal != null && row.countsTowardTotal && result.counts[id] > counts[id] && countedGuests(categories, result.counts) >= maxTotal;
    if (result.adultAdded) AccessibilityInfo.announceForAccessibility("Um adulto foi incluído: crianças, bebês e pets vão com um adulto.");
    else if (full && limit) AccessibilityInfo.announceForAccessibility(limit);
  };

  const fieldHeight = t.pick<number>("--field-height", 38);
  const panel = (
    <View style={{ width: t.pick<number>("--guest-picker-panel-width", 300), maxWidth: "100%" }}>
      {categories.map((c) => {
        const bounds = guestBounds(c, categories, counts, rules);
        const name = c.label ?? textOf(c.id).label;
        const description = c.description ?? textOf(c.id).description;
        return (
          <View
            key={c.id}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: t.pick<number>("--guest-picker-row-height", 64), paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.pick<string>("--line") }}
          >
            <View style={{ flex: 1, minWidth: 0 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Text style={baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-1", weight: "--weight-semi" })}>{name}</Text>
              <Text style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" })}>{description}</Text>
            </View>
            <NumberInput
              label={`${name}, ${description}`}
              hideLabel
              value={counts[c.id]}
              min={bounds.min}
              max={bounds.max}
              onChange={(next) => change(c.id, next)}
            />
          </View>
        );
      })}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingTop: 12 }}>
        {limit ? <Text style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" })}>{limit}</Text> : <View />}
        <Button size="sm" variant="secondary" onPress={() => setOpen(false)}>Pronto</Button>
      </View>
    </View>
  );

  return (
    <View {...rest} style={[{ gap: 6, alignSelf: "stretch" }, style]}>
      <Text style={baseText(t, { size: t.pick<number>("--text-eyebrow", 11), color: "--ink-3", family: "--field-label-font" })} accessibilityElementsHidden importantForAccessibility="no">
        {label}
      </Text>
      <Popover open={open} onOpenChange={setOpen} content={panel} label="Quem vai" style={{ alignSelf: "stretch" }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${summary}`}
          accessibilityState={{ disabled, expanded: open }}
          disabled={disabled}
          hitSlop={hitSlopFor(fieldHeight)}
          onPress={() => setOpen(!open)}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            minHeight: fieldHeight,
            minWidth: t.pick<number>("--guest-picker-min-width", 240),
            paddingHorizontal: 12,
            borderWidth: t.pick<number>("--field-border-width", 1),
            borderColor: open ? t.pick<string>("--primary") : pressed ? t.pick<string>("--ink-3") : t.pick<string>("--field-border", "--outline"),
            borderRadius: t.pick<number>("--field-radius", "--radius-default", 8),
            backgroundColor: t.pick<string>("--field-background", "--surface"),
            opacity: disabled ? 0.6 : 1,
          })}
        >
          <Text numberOfLines={1} style={{ ...baseText(t, { size: t.pick<number>("--text-sm", 13), color: summary === "Adicionar hóspedes" ? "--ink-3" : "--ink-1" }), flex: 1 }}>{summary}</Text>
          <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
            <Path d={open ? "m4 10 4-4 4 4" : "m4 6 4 4 4-4"} stroke={t.pick<string>("--ink-2")} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
      </Popover>
    </View>
  );
}
