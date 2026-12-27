import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { TimePickerCoreProps, TimePickerSize, TimeZoneOption } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, hitSlopFor } from "../primitives";
import { FieldHelp, FieldLabel, surfaceStyle } from "./Field";
import { Select } from "./Select";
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
} from "../pure/time";

export type { TimePickerSize, TimeZoneOption };
export { parseTime, formatTime, convertTime, offsetLabel, timeZoneOffset } from "../pure/time";
export interface TimePickerProps extends TimePickerCoreProps, Omit<ViewProps, "children"> {
  /** Text shown while the field is empty, as on the web. */
  placeholder?: string;
  /** Most characters the field accepts, as on the web. */
  maxLength?: number;
}

const ROW = 44;

/**
 * Horário com fuso. Mesmo contrato e mesmas regras da web (pure/time.ts é cópia de
 * src/components/TimePicker/time.ts): aceita "9", "930", "9:30" ou "21h" no teclado e abre a
 * lista de horários rolada até o atual. Sem setas, Home/End e Esc: no toque cada horário é um botão.
 */
export function TimePicker({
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
  locale = "pt-BR",
  hint,
  error,
  disabled = false,
  size = "md",
  placeholder,
  maxLength,
  style,
  ...rest
}: TimePickerProps) {
  const t = useRefy();
  const [inner, setInner] = useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const device = useMemo(deviceTimeZone, []);
  const [zoneInner, setZoneInner] = useState(timeZoneProp ?? device);
  const zone = timeZoneProp ?? zoneInner;
  const options = useMemo(() => timeOptions(step, min, max), [step, min, max]);
  const minMinutes = toMinutes(min) ?? 0;
  const maxMinutes = toMinutes(max) ?? 1439;
  const height = size === "sm" ? t.pick<number>("--button-height-sm", 28) : t.pick<number>("--field-height", 38);
  const listHeight = Math.min(options.length, 5) * ROW;

  const current = () => {
    const minutes = toMinutes(value) ?? nowIn(zone);
    const at = options.findIndex((option) => (toMinutes(option) ?? 0) >= minutes);
    return at === -1 ? options.length - 1 : at;
  };
  // Abre rolado até o horário atual (o valor ou a hora de agora no fuso), no meio da lista.
  useEffect(() => {
    if (!open) return;
    const y = Math.max(0, current() * ROW - listHeight / 2 + ROW / 2);
    scroll.current?.scrollTo({ y, animated: false });
  }, [open]);

  const commit = (next: string | null) => {
    setDraft(null);
    setOpen(false);
    if (next !== null) {
      const minutes = toMinutes(next) ?? 0;
      if (minutes < minMinutes || minutes > maxMinutes) return;
    }
    if (next === value) return;
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };
  const commitDraft = () => {
    if (draft === null) return;
    if (draft.trim() === "") return commit(null);
    const parsed = parseTime(draft);
    if (parsed === null) return setDraft(null);
    commit(parsed);
  };

  const zoneList = useMemo(() => {
    if (!timeZones) return null;
    const list = timeZones.map((z) => (typeof z === "string" ? { value: z } : z));
    if (!list.some((z) => z.value === zone)) list.unshift({ value: zone });
    return list.map((z) => ({ value: z.value, label: `(${offsetLabel(timeZoneOffset(z.value))}) ${z.label ?? timeZoneName(z.value, locale)}` }));
  }, [timeZones, zone, locale]);
  const place = (() => {
    const found = timeZones?.find((z) => (typeof z === "string" ? z : z.value) === zone);
    return found && typeof found !== "string" && found.label ? found.label : timeZoneCity(zone);
  })();
  let localText = "";
  if (showLocalTime && value && timeZoneOffset(zone) !== timeZoneOffset(device)) {
    const local = convertTime(value, zone, device);
    localText = `${formatTime(value, locale)} em ${place} = ${formatTime(local.value, locale)} aqui`;
    if (local.dayShift > 0) localText += " (dia seguinte)";
    if (local.dayShift < 0) localText += " (dia anterior)";
  }

  const ink3 = t.pick<string>("--ink-3");
  const fontSize = t.pick<number>("--field-font-size", "--text-sm");

  return (
    <View {...rest} style={[{ alignSelf: "flex-start", maxWidth: "100%", gap: 6 }, style]}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: 12 }}>
        <View style={{ gap: 6, width: 168, maxWidth: "100%" }}>
          <FieldLabel>{label}</FieldLabel>
          <View style={[surfaceStyle(t, { focused: focused || open, error: Boolean(error), disabled }), { overflow: "hidden" }]}>
            <View style={{ flexDirection: "row", alignItems: "center", height: height - 2, paddingLeft: 12, gap: 8 }}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={ink3} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <Circle cx={12} cy={12} r={9} />
                <Path d="M12 7v5l3 2" />
              </Svg>
              <TextInput
                accessibilityLabel={label}
                accessibilityHint={localText || undefined}
                accessibilityState={{ disabled, expanded: open }}
                editable={!disabled}
                placeholder={placeholder}
                placeholderTextColor={t.pick<string>("--ink-4")}
                maxLength={maxLength}
                autoCorrect={false}
                autoCapitalize="none"
                keyboardType="numbers-and-punctuation"
                returnKeyType="done"
                value={draft ?? (value ? formatTime(value, locale) : "")}
                onChangeText={setDraft}
                onFocus={() => setFocused(true)}
                onBlur={() => { setFocused(false); commitDraft(); }}
                onSubmitEditing={commitDraft}
                style={{ flex: 1, minWidth: 0, height: "100%", padding: 0, color: t.pick<string>("--ink-1"), fontSize, fontVariant: ["tabular-nums"], ...t.font("--font-body", "--weight-regular") }}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Horários de ${label}`}
                accessibilityState={{ disabled, expanded: open }}
                disabled={disabled || options.length === 0}
                onPress={() => setOpen((was) => !was)}
                hitSlop={hitSlopFor(height - 2, 36)}
                style={{ width: 36, height: height - 2, alignItems: "center", justifyContent: "center" }}
              >
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.pick<string>("--ink-2")} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <Path d={open ? "m18 15-6-6-6 6" : "m6 9 6 6 6-6"} />
                </Svg>
              </Pressable>
            </View>
            {open && (
              <ScrollView
                ref={scroll}
                accessibilityLabel={label}
                nestedScrollEnabled
                style={{ maxHeight: listHeight, borderTopWidth: t.pick<number>("--field-border-width", 1), borderColor: t.pick<string>("--border-soft", "--line") }}
              >
                {options.map((option) => {
                  const selected = option === value;
                  return (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => commit(option)}
                      style={({ pressed }) => ({ height: ROW, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
                    >
                      <Text style={{ ...baseText(t, { size: t.pick<number>("--text-sm"), color: selected ? "--primary-ink" : "--ink-1", weight: selected ? "--weight-semi" : "--weight-regular" }), fontVariant: ["tabular-nums"] }}>
                        {formatTime(option, locale)}
                      </Text>
                      {selected && (
                        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.pick<string>("--primary-ink")} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><Path d="m5 12 5 5 9-10" /></Svg>
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </View>
        {zoneList && (
          <Select
            label="Fuso horário"
            block={false}
            options={zoneList}
            value={zone}
            disabled={disabled}
            onValueChange={(next) => {
              if (timeZoneProp === undefined) setZoneInner(next);
              onTimeZoneChange?.(next);
            }}
          />
        )}
      </View>
      {(error || hint) ? <FieldHelp error={Boolean(error)}>{error || hint}</FieldHelp> : null}
      {showLocalTime ? (
        <Text accessibilityLiveRegion="polite" style={baseText(t, { size: t.pick<number>("--text-xs"), color: "--ink-2", leading: "--leading-snug" })}>
          {localText}
        </Text>
      ) : null}
    </View>
  );
}
