import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Text, TextInput, View } from "react-native";
import type { LayoutChangeEvent, ViewProps } from "react-native";
import Svg, { G, Line, Path } from "react-native-svg";
import type { SignaturePadCoreProps, SignaturePoint, SignatureValue } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { Button } from "./Button";
import { FieldLabel } from "./Field";
import { PAD, normalize, signatureToSvg, strokePath, toPad } from "../pure/signature";

export type { SignaturePoint, SignatureValue };
export { signatureToSvg };
export interface SignaturePadProps extends SignaturePadCoreProps, Omit<ViewProps, "children"> {}

/**
 * Área para assinar com o dedo ou a caneta, com Desfazer e Limpar, linha de base e o nome de quem
 * assina. "Digitar o nome" é o caminho de quem usa leitor de tela: o nome vira a assinatura em
 * letra cursiva, com o mesmo valor da web.
 */
export function SignaturePad({ label, signer, value, defaultValue, onChange, allowTyped = true, disabled = false, required, hint, style, ...rest }: SignaturePadProps) {
  const t = useRefy();
  const [inner, setInner] = useState<SignatureValue | null>(() => normalize(value !== undefined ? value : defaultValue));
  const current = value !== undefined ? normalize(value) : inner;
  const [mode, setMode] = useState<"drawn" | "typed">(current?.kind ?? "drawn");
  const [live, setLive] = useState<SignaturePoint[] | null>(null);
  const [touched, setTouched] = useState(false);
  const size = useRef({ width: 1, height: 1 });
  const liveRef = useRef<SignaturePoint[] | null>(null);
  const strokes = current?.kind === "drawn" ? current.strokes : [];
  const state = useRef({ strokes, disabled, mode });
  state.current = { strokes, disabled, mode };

  useEffect(() => {
    if (value !== undefined && value?.kind) setMode(value.kind);
  }, [value]);

  const commit = (next: SignatureValue | null) => {
    const clean = normalize(next);
    if (value === undefined) setInner(clean);
    onChange?.(clean);
    setTouched(true);
  };
  const commitRef = useRef(commit);
  commitRef.current = commit;

  const drawing = () => !state.current.disabled && state.current.mode === "drawn";
  type Touch = { nativeEvent: { locationX: number; locationY: number } };
  const grant = (event: Touch) => {
    liveRef.current = [toPad(event.nativeEvent.locationX, event.nativeEvent.locationY, size.current.width, size.current.height)];
    setLive(liveRef.current);
  };
  const move = (event: Touch) => {
    if (!liveRef.current) return;
    const next = toPad(event.nativeEvent.locationX, event.nativeEvent.locationY, size.current.width, size.current.height);
    const last = liveRef.current[liveRef.current.length - 1];
    // Pontos a menos de 1,5 unidade do anterior não mudam o traço e só pesam no valor.
    if (Math.hypot(next[0] - last[0], next[1] - last[1]) < 1.5) return;
    liveRef.current = [...liveRef.current, next];
    setLive(liveRef.current);
  };
  function finish() {
    const stroke = liveRef.current;
    liveRef.current = null;
    setLive(null);
    if (!stroke) return;
    const first = state.current.strokes.length === 0;
    commitRef.current({ kind: "drawn", strokes: [...state.current.strokes, stroke] });
    if (first) AccessibilityInfo.announceForAccessibility?.("Assinatura desenhada");
  }

  const empty = !current && !live;
  const error = required && touched && empty ? "Assine para continuar" : undefined;
  const typedText = current?.kind === "typed" ? current.text : "";
  const ink = t.pick<string>("--ink-1");
  const switchTo = (next: "drawn" | "typed") => {
    if (next === mode) return;
    setMode(next);
    commit(null);
  };
  const tab = (name: "drawn" | "typed", text: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: mode === name, disabled }}
      disabled={disabled}
      onPress={() => switchTo(name)}
      style={{ minHeight: 32, paddingHorizontal: 12, justifyContent: "center", borderRadius: t.pick<number>("--radius-md", 8) - 2, backgroundColor: mode === name ? t.pick<string>("--surface") : "transparent" }}
    >
      <Text style={{ color: t.pick<string>(mode === name ? "--ink-1" : "--ink-2"), fontSize: t.pick<number>("--text-xs", 12), ...t.font("--font-body", mode === name ? "--weight-semibold" : "--weight-regular") }}>{text}</Text>
    </Pressable>
  );

  return (
    <View {...rest} style={[{ gap: 8, alignSelf: "stretch", maxWidth: 576 }, style]}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <FieldLabel>{label}</FieldLabel>
        {allowTyped ? (
          <View accessibilityLabel="Como assinar" style={{ flexDirection: "row", padding: 2, borderWidth: 1, borderColor: t.pick<string>("--line"), borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: t.pick<string>("--surface-2") }}>
            {tab("drawn", "Desenhar")}
            {tab("typed", "Digitar o nome")}
          </View>
        ) : null}
      </View>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${label}. ${empty ? "Vazia" : current?.kind === "typed" ? `Assinada como ${typedText.trim()}` : "Assinada"}`}
        onLayout={(event: LayoutChangeEvent) => { size.current = event.nativeEvent.layout; }}
        onStartShouldSetResponder={drawing}
        onMoveShouldSetResponder={drawing}
        onResponderTerminationRequest={() => false}
        onResponderGrant={grant}
        onResponderMove={move}
        onResponderRelease={finish}
        onResponderTerminate={finish}
        style={{ aspectRatio: 3, borderWidth: 1, borderStyle: "dashed", borderColor: t.pick<string>(error ? "--critical" : "--outline"), borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: t.pick<string>(disabled ? "--surface-2" : "--surface"), overflow: "hidden" }}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 ${PAD.width} ${PAD.height}`} preserveAspectRatio="none" pointerEvents="none">
          <Line x1={24} x2={PAD.width - 24} y1={PAD.baseline} y2={PAD.baseline} stroke={t.pick<string>("--line")} strokeWidth={1.5} />
          <G fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            {strokes.map((stroke, i) => <Path key={i} d={strokePath(stroke)} />)}
            {live ? <Path d={strokePath(live)} /> : null}
          </G>
        </Svg>
        {mode === "typed" && typedText.trim() ? (
          <Text numberOfLines={1} pointerEvents="none" style={{ position: "absolute", left: 16, right: 16, bottom: "30%", textAlign: "center", color: ink, fontSize: 36, fontStyle: "italic", ...t.font("--font-heading", "--weight-regular") }}>{typedText.trim()}</Text>
        ) : null}
        {empty && mode === "drawn" ? (
          <Text pointerEvents="none" style={{ position: "absolute", top: "35%", left: 0, right: 0, textAlign: "center", color: t.pick<string>("--ink-4"), fontSize: t.pick<number>("--text-sm", 13) }}>Assine aqui</Text>
        ) : null}
        {signer ? <Text pointerEvents="none" style={{ position: "absolute", bottom: "6%", left: 0, right: 0, textAlign: "center", color: t.pick<string>("--ink-3"), fontSize: t.pick<number>("--text-xs", 12) }}>{signer}</Text> : null}
      </View>
      {mode === "typed" ? (
        <TextInput
          accessibilityLabel="Nome completo como assinatura"
          value={typedText}
          editable={!disabled}
          autoComplete="name"
          placeholder={signer ?? "Seu nome completo"}
          placeholderTextColor={t.pick<string>("--ink-4")}
          onChangeText={(text) => commit({ kind: "typed", text })}
          style={{ height: t.pick<number>("--field-height", 38), paddingHorizontal: 12, borderWidth: 1, borderColor: t.pick<string>("--outline"), borderRadius: t.pick<number>("--field-radius", "--radius-default"), color: ink, fontSize: t.pick<number>("--field-font-size", "--text-sm") }}
        />
      ) : null}
      <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 4 }}>
        {mode === "drawn" ? (
          <Button size="sm" variant="ghost" disabled={disabled || strokes.length === 0} onPress={() => { commit(strokes.length > 1 ? { kind: "drawn", strokes: strokes.slice(0, -1) } : null); AccessibilityInfo.announceForAccessibility?.(strokes.length > 1 ? "Último traço removido" : "Assinatura apagada"); }}>Desfazer</Button>
        ) : null}
        <Button size="sm" variant="ghost" disabled={disabled || empty} onPress={() => { commit(null); AccessibilityInfo.announceForAccessibility?.("Assinatura apagada"); }}>Limpar</Button>
      </View>
      {error || hint ? <Text style={{ color: t.pick<string>(error ? "--critical-ink" : "--ink-3"), fontSize: t.pick<number>("--text-xs", 12) }}>{error || hint}</Text> : null}
    </View>
  );
}
