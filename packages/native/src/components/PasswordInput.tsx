import { useEffect, useId, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Text, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { PasswordInputCoreProps, PasswordRule, PasswordStrengthLevel, PasswordStrengthResult } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, hitSlopFor } from "../primitives";
import { FieldShell, surfaceStyle } from "./Field";
import { passwordStrength } from "./passwordStrength";

export type { PasswordRule, PasswordStrengthLevel, PasswordStrengthResult };
export { passwordStrength };
export interface PasswordInputProps extends PasswordInputCoreProps, Omit<ViewProps, "children"> {
  /** Text shown while the field is empty, as on the web. */
  placeholder?: string;
  /** Most characters the field accepts, as on the web. */
  maxLength?: number;
}

const LEVEL: Record<Exclude<PasswordStrengthLevel, "empty">, string> = { weak: "fraca", medium: "média", strong: "forte" };
const ANNOUNCE_DELAY = 800;

/**
 * Password field with an eye toggle (the keyboard stays open) and, when creating a password, a
 * strength meter and requirements. Screen readers hear the strength after a pause in typing.
 */
export function PasswordInput({ label, hideLabel = false, value: valueProp, defaultValue = "", onChange, onValueChange, hint, error, disabled = false, showStrength = false, rules, block = true, autoComplete, placeholder, maxLength, style, ...rest }: PasswordInputProps) {
  const t = useRefy();
  const labelId = useId();
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const list = (rules ?? []).filter((rule): rule is PasswordRule => typeof rule !== "string");
  const notes = (rules ?? []).filter((rule): rule is string => typeof rule === "string");
  const result = passwordStrength(value, list);
  const summary =
    result.level === "empty"
      ? ""
      : [showStrength ? `Força da senha: ${LEVEL[result.level]}` : "", list.length ? `${result.passed.length} de ${list.length} requisitos cumpridos` : ""].filter(Boolean).join(". ");
  const last = useRef("");
  useEffect(() => {
    if (!showStrength && !list.length) return;
    const timer = setTimeout(() => {
      if (summary && summary !== last.current) AccessibilityInfo.announceForAccessibility(summary);
      last.current = summary;
    }, ANNOUNCE_DELAY);
    return () => clearTimeout(timer);
  }, [summary, showStrength, list.length]);

  const complete = autoComplete ?? (showStrength ? "new-password" : "current-password");
  const height = t.pick<number>("--field-height", 38);
  const tone = result.level === "weak" ? "--critical" : result.level === "medium" ? "--weak" : result.level === "strong" ? "--ok" : "--ink-3";
  const filled = result.level === "weak" ? 1 : result.level === "medium" ? 2 : result.level === "strong" ? 3 : 0;
  const small = baseText(t, { size: t.pick<number>("--text-xs"), leading: "--leading-snug", color: "--ink-3" });
  const ink = t.pick<string>("--ink-2");
  return (
    <View {...rest} style={[{ alignSelf: block ? "stretch" : "flex-start", gap: 6 }, style]}>
      <FieldShell label={hideLabel ? undefined : label} labelId={labelId} hint={hint} error={error} block>
        <View style={[surfaceStyle(t, { focused, error: Boolean(error), disabled }), { flexDirection: "row", alignItems: "center", height, paddingLeft: t.pick<number>("--field-padding-inline", 12), paddingRight: 4 }]}>
          <TextInput
            accessibilityLabel={label}
            accessibilityLabelledBy={hideLabel ? undefined : labelId}
            accessibilityState={{ disabled }}
            editable={!disabled}
            placeholder={placeholder}
            placeholderTextColor={t.pick<string>("--ink-4")}
            maxLength={maxLength}
            secureTextEntry={!visible}
            autoComplete={complete}
            textContentType={complete === "new-password" ? "newPassword" : "password"}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            value={value}
            onChangeText={(text) => {
              if (valueProp === undefined) setInner(text);
              onChange?.(text);
              onValueChange?.(text);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{ flex: 1, height: "100%", color: t.pick<string>("--ink-1"), fontSize: t.pick<number>("--field-font-size", "--text-sm"), ...t.font("--font-body", "--weight-regular") }}
          />
          <Pressable
            accessibilityRole="togglebutton"
            accessibilityLabel="Mostrar senha"
            accessibilityState={{ checked: visible, disabled }}
            disabled={disabled}
            onPress={() => setVisible((shown) => !shown)}
            hitSlop={hitSlopFor(32, 32)}
            style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}
          >
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
              <Circle cx={12} cy={12} r={3} />
              {visible ? <Path d="M4 4l16 16" /> : null}
            </Svg>
          </Pressable>
        </View>
      </FieldShell>
      {showStrength ? (
        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: "row", gap: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {[1, 2, 3].map((n) => (
              <View key={n} style={{ flex: 1, height: 4, borderRadius: 999, backgroundColor: n <= filled ? t.pick<string>(tone) : t.pick<string>("--line") }} />
            ))}
          </View>
          {result.level !== "empty" ? <Text style={{ ...small, color: t.pick<string>(`${tone}-ink`, tone) }}>{`Força da senha: ${LEVEL[result.level]}`}</Text> : null}
        </View>
      ) : null}
      {list.length || notes.length ? (
        <View accessibilityLabel="Requisitos da senha" style={{ gap: 2 }}>
          {list.map((rule) => {
            const met = result.passed.includes(rule.id);
            return (
              <View key={rule.id} accessible accessibilityLabel={`${rule.label}, ${met ? "cumprido" : "não cumprido"}`} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.pick<string>(met ? "--ok-ink" : "--ink-3", "--ink-3")} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  {met ? <Path d="M5 12.5 10 17 19 7" /> : <Circle cx={12} cy={12} r={3.5} />}
                </Svg>
                <Text style={{ ...small, color: t.pick<string>(met ? "--ok-ink" : "--ink-3", "--ink-3") }}>{rule.label}</Text>
              </View>
            );
          })}
          {notes.map((note) => (
            <View key={`note-${note}`} accessible accessibilityLabel={`${note}, não conferido aqui`} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.pick<string>("--ink-2")} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M8 12h8" />
              </Svg>
              <Text style={{ ...small, color: t.pick<string>("--ink-2") }}>{note}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
