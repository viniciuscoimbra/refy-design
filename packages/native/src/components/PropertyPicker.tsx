import { useMemo, useState } from "react";
import { AccessibilityInfo, Pressable, Text, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type {
  PropertyPickerCoreProps,
  PropertyPickerOption,
  PropertyPickerProperty,
  PropertyPickerTone,
  PropertyPickerType,
  PropertyPickerValue,
} from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { MIN_TOUCH } from "../primitives";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { Calendar } from "./Calendar";
import { Modal } from "./Modal";
import { StatusDot } from "./StatusDot";

export type { PropertyPickerOption, PropertyPickerProperty, PropertyPickerTone, PropertyPickerType, PropertyPickerValue };

export interface PropertyPickerProps extends PropertyPickerCoreProps, Omit<ViewProps, "children"> {
  /** Só no nativo: idioma da data no botão (o pacote não tem contexto de idioma). Padrão "pt-BR". */
  locale?: string;
}

/** Os cinco níveis de prioridade quando a propriedade não traz opções, como na web em português. */
export const propertyPickerPriorities: PropertyPickerOption[] = [
  { value: "urgent", label: "Urgente", level: 4 },
  { value: "high", label: "Alta", level: 3 },
  { value: "medium", label: "Média", level: 2 },
  { value: "low", label: "Baixa", level: 1 },
  { value: "none", label: "Sem prioridade", level: 0 },
];
const placeholders: Record<PropertyPickerType, string> = { status: "Nenhum", priority: "Sem prioridade", assignee: "Sem responsável", date: "Sem data", label: "Sem etiquetas" };

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
const initialsOf = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
const dateFromIso = (iso: unknown) => {
  const match = typeof iso === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
};
const isoFromDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/**
 * Propriedades editáveis em linha: cada uma é um botão compacto ("Status: Em andamento") que abre uma
 * folha com busca e a lista de opções (rádios; caixas nas etiquetas, que escolhem várias), ou o
 * Calendar na data. A mudança é anunciada. Sem atalhos de teclado no toque (DIVERGENCIAS.md).
 */
export function PropertyPicker({ properties, value, defaultValue, onChange, layout = "horizontal", label = "Propriedades", disabled = false, locale = "pt-BR", style, ...rest }: PropertyPickerProps) {
  const t = useRefy();
  const [inner, setInner] = useState<Record<string, PropertyPickerValue>>(() => defaultValue ?? {});
  const values = value ?? inner;
  const [openId, setOpenId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const optionsOf = (property: PropertyPickerProperty) => property.options ?? (property.type === "priority" ? propertyPickerPriorities : []);
  const textOf = (property: PropertyPickerProperty, current: PropertyPickerValue | undefined) => {
    const options = optionsOf(property);
    if (property.type === "date") {
      const date = dateFromIso(current);
      if (!date) return null;
      const sameYear = date.getFullYear() === new Date().getFullYear();
      return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: sameYear ? undefined : "numeric" }).format(date);
    }
    if (property.type === "label") {
      const list = Array.isArray(current) ? current : current ? [current] : [];
      const chosen = options.filter((option) => list.includes(option.value));
      if (!chosen.length) return null;
      return chosen.length <= 2 ? chosen.map((option) => option.label).join(", ") : `${chosen.length} etiquetas`;
    }
    return options.find((option) => option.value === current)?.label ?? null;
  };
  const shown = (property: PropertyPickerProperty, current: PropertyPickerValue | undefined) => textOf(property, current) ?? property.placeholder ?? placeholders[property.type];

  const change = (property: PropertyPickerProperty, next: PropertyPickerValue) => {
    const all = { ...values, [property.id]: next };
    if (value === undefined) setInner(all);
    onChange?.(all, property.id);
    AccessibilityInfo.announceForAccessibility(`${property.label}: ${shown(property, next)}`);
  };

  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const ink3 = t.pick<string>("--ink-3");
  const line = t.pick<string>("--line");
  const surface = t.pick<string>("--surface");
  const surface2 = t.pick<string>("--surface-2");
  const small = t.pick<number>("--text-sm", 13);

  const icon = (type: PropertyPickerType, option?: PropertyPickerOption, many?: PropertyPickerOption[]) => {
    if (type === "label" && many?.length)
      return (
        <View style={{ flexDirection: "row", gap: 2 }}>
          {many.slice(0, 3).map((entry) => <StatusDot key={entry.value} tone={entry.tone ?? "neutral"} />)}
        </View>
      );
    if ((type === "status" || type === "label") && option) return <StatusDot tone={option.tone ?? "neutral"} />;
    if (type === "assignee" && option) return <Avatar size="xs" src={option.avatarSrc} initials={option.initials ?? initialsOf(option.label)} seed={option.label} />;
    const level = type === "priority" ? option?.level ?? 0 : -1;
    return (
      <Svg width={16} height={16} viewBox="0 0 16 16">
        {type === "priority" && level >= 4 ? (
          <>
            <Rect x={1.5} y={1.5} width={13} height={13} rx={3} fill={t.pick<string>("--critical")} />
            <Path d="M8 4.5v4.5M8 11.2v.3" stroke={surface} strokeWidth={1.8} strokeLinecap="round" />
          </>
        ) : type === "priority" ? (
          [0, 1, 2].map((bar) =>
            level === 0 ? (
              <Rect key={bar} x={2 + bar * 4.5} y={7.25} width={3} height={1.5} rx={0.75} fill={ink2} opacity={0.55} />
            ) : (
              <Rect key={bar} x={2 + bar * 4.5} y={14 - (4 + bar * 3.5)} width={3} height={4 + bar * 3.5} rx={1} fill={ink2} opacity={bar < level ? 1 : 0.3} />
            ),
          )
        ) : type === "assignee" ? (
          <Circle cx={8} cy={8} r={6.25} fill="none" stroke={ink2} strokeWidth={1.4} strokeDasharray="2.4 2" />
        ) : type === "date" ? (
          <Path d="M3 3h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM2 6.5h12M5.5 1.5v3M10.5 1.5v3" fill="none" stroke={ink2} strokeWidth={1.4} strokeLinecap="round" />
        ) : (
          <Circle cx={8} cy={8} r={4.5} fill="none" stroke={ink3} strokeWidth={1.5} strokeDasharray="2 2" />
        )}
      </Svg>
    );
  };

  const property = properties.find((entry) => entry.id === openId) ?? null;
  const current = property ? values[property.id] : undefined;
  const selected = useMemo(() => (Array.isArray(current) ? current : current ? [current] : []), [current]);
  const entries = useMemo(() => {
    if (!property) return [];
    const list: (PropertyPickerOption & { clear?: boolean })[] = property.type === "assignee" ? [{ value: "", label: "Sem responsável", clear: true }, ...optionsOf(property)] : optionsOf(property);
    const q = plain(query.trim());
    return q ? list.filter((option) => plain(`${option.label} ${option.keywords ?? ""}`).includes(q)) : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [property, query]);

  const close = () => {
    setOpenId(null);
    setQuery("");
  };
  const choose = (option: PropertyPickerOption & { clear?: boolean }) => {
    if (!property) return;
    if (option.clear) {
      change(property, null);
      return close();
    }
    if (property.type === "label") {
      change(property, selected.includes(option.value) ? selected.filter((entry) => entry !== option.value) : [...selected, option.value]);
      return;
    }
    change(property, option.value);
    close();
  };

  return (
    <View {...rest} accessibilityRole="none" accessibilityLabel={label} style={[layout === "vertical" ? { gap: 4 } : { flexDirection: "row", flexWrap: "wrap", gap: 4 }, style]}>
      {properties.map((entry) => {
        const now = values[entry.id];
        const options = optionsOf(entry);
        const many = entry.type === "label" ? options.filter((option) => (Array.isArray(now) ? now : []).includes(option.value)) : undefined;
        const one = entry.type === "label" ? undefined : options.find((option) => option.value === now);
        const off = disabled || Boolean(entry.disabled);
        const text = shown(entry, now);
        const empty = textOf(entry, now) === null;
        const button = (
          <Pressable
            key={entry.id}
            accessibilityRole="button"
            accessibilityLabel={`${entry.label}: ${text}`}
            accessibilityHint={`Alterar ${entry.label}`}
            accessibilityState={{ disabled: off, expanded: openId === entry.id }}
            disabled={off}
            onPress={() => setOpenId(entry.id)}
            style={({ pressed }) => ({
              minHeight: MIN_TOUCH,
              flexDirection: "row",
              alignItems: "center",
              alignSelf: "flex-start",
              gap: 8,
              paddingHorizontal: 10,
              borderWidth: layout === "vertical" ? 0 : 1,
              borderColor: line,
              borderRadius: t.pick<number>("--property-picker-radius", "--radius-md", 8),
              backgroundColor: pressed ? surface2 : surface,
              opacity: off ? 0.6 : 1,
            })}
          >
            {icon(entry.type, one, many)}
            <Text numberOfLines={1} style={{ color: empty ? ink2 : ink1, fontSize: small, ...t.font("--font-body", "--weight-regular") }}>{text}</Text>
          </Pressable>
        );
        return layout === "vertical" ? (
          <View key={entry.id} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Text importantForAccessibility="no" accessibilityElementsHidden style={{ width: 96, color: ink2, fontSize: small, ...t.font("--font-body", "--weight-regular") }}>{entry.label}</Text>
            {button}
          </View>
        ) : (
          button
        );
      })}
      {property ? (
        <Modal open onClose={close} title={`Alterar ${property.label}`}>
          {property.type === "date" ? (
            <View style={{ gap: 8 }}>
              <Calendar
                mode="single"
                locale={locale}
                value={dateFromIso(current)}
                onChange={(next) => {
                  if (next instanceof Date) {
                    change(property, isoFromDate(next));
                    close();
                  }
                }}
              />
              {dateFromIso(current) ? (
                <Button variant="ghost" onPress={() => { change(property, null); close(); }}>Limpar</Button>
              ) : null}
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              <TextInput
                accessibilityLabel={`Buscar ${property.label}`}
                placeholder="Buscar…"
                placeholderTextColor={ink3}
                value={query}
                onChangeText={setQuery}
                style={{ minHeight: MIN_TOUCH, paddingHorizontal: 12, borderWidth: 1, borderColor: line, borderRadius: t.pick<number>("--radius-sm", 6), color: ink1, fontSize: t.pick<number>("--text-md", 15), ...t.font("--font-body", "--weight-regular") }}
              />
              <View accessibilityRole={property.type === "label" ? "list" : "radiogroup"} accessibilityLabel={property.label}>
                {entries.length === 0 ? (
                  <Text style={{ color: ink3, fontSize: small, padding: 12, textAlign: "center" }}>Nenhum resultado</Text>
                ) : (
                  entries.map((option) => {
                    const isOn = option.clear ? !selected.length : selected.includes(option.value);
                    return (
                      <Pressable
                        key={option.value || "__clear"}
                        accessibilityRole={property.type === "label" ? "checkbox" : "radio"}
                        accessibilityLabel={option.label}
                        accessibilityState={{ checked: isOn }}
                        onPress={() => choose(option)}
                        style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: pressed ? surface2 : "transparent" })}
                      >
                        {icon(property.type, option.clear ? undefined : option)}
                        <Text style={{ flex: 1, color: ink1, fontSize: t.pick<number>("--text-md", 15), ...t.font("--font-body", isOn ? "--weight-semi" : "--weight-regular") }}>{option.label}</Text>
                        {isOn ? (
                          <Svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke={t.pick<string>("--primary-ink", "--primary")} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                            <Path d="M3.5 8.5l3 3 6-7" />
                          </Svg>
                        ) : null}
                      </Pressable>
                    );
                  })
                )}
              </View>
            </View>
          )}
        </Modal>
      ) : null}
    </View>
  );
}
