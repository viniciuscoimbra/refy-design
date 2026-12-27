import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import type { ColorFieldCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { Input } from "./Input";
import { Popover } from "./Popover";
import { Slider } from "./Slider";
import { DEFAULT_HEX, hexToHsl, hslToHex, normalizeHex } from "./color";
import type { Hsl } from "./color";

export interface ColorFieldProps extends ColorFieldCoreProps {
  style?: StyleProp<ViewStyle>;
}

/**
 * Campo de cor: amostra que abre o seletor e o valor hexadecimal editável ao lado, como na web.
 * O seletor tem matiz, saturação e luminosidade em Sliders (ajustáveis pelo leitor de tela) e,
 * opcionalmente, as cores do tema como atalhos. A conversão é cópia fiel da web (./color).
 */
export function ColorField({ label, value, defaultValue = DEFAULT_HEX, onChange, presets, hint, disabled = false, appearance = "field", style }: ColorFieldProps) {
  const t = useRefy();
  const [internal, setInternal] = useState(() => normalizeHex(defaultValue) ?? DEFAULT_HEX);
  const current = (value !== undefined ? normalizeHex(value) : null) ?? (value !== undefined ? DEFAULT_HEX : internal);
  const [open, setOpen] = useState(false);
  const [text, setTextState] = useState(current);
  // O blur pode chegar antes da renderização que leva a última tecla: o valor digitado vive num ref.
  const typed = useRef(current);
  const setText = (next: string) => {
    typed.current = next;
    setTextState(next);
  };
  // Como na web: só o texto que a pessoa editou é aplicado ao sair do campo.
  const edited = useRef(false);
  const [error, setError] = useState<string | undefined>();
  // O HSL fica no estado para a matiz não sumir quando a saturação vai a zero.
  const [hsl, setHsl] = useState<Hsl>(() => hexToHsl(current));

  useEffect(() => {
    edited.current = false;
    setText(current);
    setError(undefined);
    if (hslToHex(hsl) !== current) setHsl(hexToHsl(current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);
  const shown = hslToHex(hsl) === current ? hsl : hexToHsl(current);

  // Controlado: se o app não aceitar a cor (value não muda), o texto volta ao value.
  const pending = useRef<string | null>(null);
  useEffect(() => {
    if (pending.current === null) return;
    const attempted = pending.current;
    pending.current = null;
    if (value !== undefined && attempted !== current) {
      edited.current = false;
      setText(current);
    }
  });

  function commit(hex: string) {
    if (hex === current) return;
    if (value === undefined) setInternal(hex);
    else pending.current = hex;
    onChange?.(hex);
  }
  function fromHsl(next: Hsl) {
    setHsl(next);
    commit(hslToHex(next));
  }
  function fromText(raw: string) {
    const hex = normalizeHex(raw);
    if (!hex) {
      setError("Use uma cor hexadecimal, como #2163AD.");
      return;
    }
    setError(undefined);
    edited.current = false;
    setText(hex);
    setHsl(hexToHsl(hex));
    commit(hex);
  }

  const gap = t.size("--space-3", 12);
  const border = { borderWidth: 1, borderColor: t.pick<string>("--line-strong", "--line") };
  // Em tela baixa o painel do Popover recebe altura máxima; o conteúdo rola para os controles de baixo
  // e as cores do tema continuarem ao alcance.
  const picker = (
    <ScrollView style={{ flexShrink: 1, width: 260 }} contentContainerStyle={{ gap }} keyboardShouldPersistTaps="handled">
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[{ height: 40, borderRadius: t.pick<number>("--radius-sm", 4), backgroundColor: current }, border]} />
      <Slider label="Matiz" min={0} max={360} value={shown.h} formatValue={(v) => `${v}°`} onChange={(h) => fromHsl({ ...shown, h })} disabled={disabled} />
      <Slider label="Saturação" min={0} max={100} value={shown.s} formatValue={(v) => `${v}%`} onChange={(s) => fromHsl({ ...shown, s })} disabled={disabled} />
      <Slider label="Luminosidade" min={0} max={100} value={shown.l} formatValue={(v) => `${v}%`} onChange={(l) => fromHsl({ ...shown, l })} disabled={disabled} />
      {presets && presets.length > 0 && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Cores do tema" style={{ flexDirection: "row", flexWrap: "wrap", gap: t.size("--space-2", 8) }}>
          {presets.map((preset) => {
            const hex = normalizeHex(preset);
            if (!hex) return null;
            const on = hex === current;
            return (
              <Pressable
                key={hex}
                accessibilityRole="button"
                accessibilityLabel={hex.toUpperCase()}
                accessibilityState={{ selected: on, disabled }}
                disabled={disabled}
                hitSlop={6}
                onPress={() => fromText(hex)}
                style={[{ width: 32, height: 32, borderRadius: t.pick<number>("--radius-sm", 4), backgroundColor: hex }, border, on && { borderWidth: 2, borderColor: t.pick<string>("--ink-1") }]}
              />
            );
          })}
        </View>
      )}
    </ScrollView>
  );

  const trigger = (large: boolean) => (
    <Popover open={open && !disabled} onOpenChange={setOpen} content={picker} label={`${label}: seletor de cor`} style={large ? { alignSelf: "stretch" } : undefined}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current.toUpperCase()}. Abrir o seletor de cor`}
        accessibilityState={{ expanded: open && !disabled, disabled }}
        disabled={disabled}
        hitSlop={large ? 0 : 8}
        onPress={() => setOpen(!open)}
        style={[large ? { alignSelf: "stretch", height: 48, borderRadius: t.pick<number>("--radius-default", 6) } : { width: 22, height: 22, borderRadius: t.pick<number>("--radius-xs", 3) }, { backgroundColor: current, opacity: disabled ? 0.5 : 1 }, border]}
      />
    </Popover>
  );

  if (appearance === "swatch")
    return (
      <View accessibilityLabel={label} style={[{ gap: t.size("--space-1", 4) }, style]}>
        {trigger(true)}
        <Text style={{ color: t.pick<string>("--ink-3"), fontSize: t.size("--text-xs", 12), ...t.font(["--interface-detail-font", "--font-mono"], "--weight-regular") }}>{current.toUpperCase()}</Text>
      </View>
    );

  return (
    <View style={style}>
      <Input
        label={label}
        hint={hint}
        error={error}
        disabled={disabled}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={`${label} em hexadecimal`}
        value={text}
        onChangeText={(next) => {
          edited.current = true;
          setText(next);
        }}
        onBlur={() => {
          if (edited.current) fromText(typed.current);
        }}
        onSubmitEditing={(event) => {
          if (edited.current) fromText(event.nativeEvent.text);
        }}
        prefix={trigger(false)}
      />
    </View>
  );
}
