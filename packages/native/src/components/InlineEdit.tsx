import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, ActivityIndicator, Pressable, Text, View, findNodeHandle } from "react-native";
import type { TextInput, ViewProps } from "react-native";
import type { InlineEditCoreProps, InlineEditSize } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { hitSlopFor } from "../primitives";
import { Input } from "./Input";
import { Textarea } from "./Textarea";

export type { InlineEditSize };
export interface InlineEditProps extends InlineEditCoreProps, Omit<ViewProps, "children"> {}

/** "Título" vira "título" dentro da frase; siglas como "URL" ficam como estão. */
const inSentence = (label: string) => (/^\p{Lu}\p{Ll}/u.test(label) ? label.charAt(0).toLocaleLowerCase() + label.slice(1) : label);
/** "Editar título: Plano de lançamento", como na web em português. */
export const inlineEditLabel = (label: string, value: string) => `Editar ${inSentence(label)}: ${value}`;

/**
 * Texto que vira campo ao tocar. "Concluído" no teclado confirma (no multilinha, o botão Salvar),
 * Cancelar devolve o valor, sair do campo confirma (`confirmOnBlur`). `validate` bloqueia com erro
 * anunciado; `onConfirm` pode devolver Promise ("Salvando…"). O foco do leitor de tela volta ao texto.
 */
export function InlineEdit({
  label, value: valueProp, defaultValue = "", onConfirm, onCancel, validate, placeholder, multiline = false,
  confirmOnBlur = true, showActions = true, maxLength, size = "md", disabled = false, activateOn = "click", headingLevel, style, ...rest
}: InlineEditProps) {
  const t = useRefy();
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const settled = useRef(true);
  const refocus = useRef(false);
  const alive = useRef(true);
  // Tocar em Salvar ou Cancelar tira o foco do campo antes do toque terminar: esse blur não decide nada.
  const pressing = useRef(false);
  const display = useRef<View>(null);
  const lastTap = useRef(0);
  const field = useRef<TextInput>(null);
  useEffect(() => () => { alive.current = false; }, []);
  useEffect(() => {
    if (editing || !refocus.current) return;
    refocus.current = false;
    const node = display.current && findNodeHandle(display.current);
    if (node) AccessibilityInfo.setAccessibilityFocus?.(node);
  }, [editing]);

  const name = inSentence(label);
  const empty = !value;
  const fontSize = size === "lg" ? t.pick<number>("--text-h4", 22) : size === "sm" ? t.pick<number>("--text-sm", 13) : t.pick<number>("--text-md", 15);
  const weight = size === "lg" ? "--weight-semi" : size === "sm" ? "--weight-regular" : "--weight-medium";

  const start = () => {
    if (disabled || editing) return;
    settled.current = false;
    setDraft(value);
    setError(null);
    setEditing(true);
  };
  const close = () => { settled.current = true; refocus.current = true; setEditing(false); setError(null); };
  const fail = (message: string) => { setError(message); AccessibilityInfo.announceForAccessibility?.(message); };
  const cancel = () => {
    if (settled.current || saving) return;
    close();
    onCancel?.();
  };
  const confirm = () => {
    if (settled.current || saving) return;
    const next = draft;
    if (next === value) return close();
    const problem = validate?.(next);
    if (problem) return fail(problem);
    const done = () => { if (!alive.current) return; if (valueProp === undefined) setInner(next); setSaving(false); close(); };
    let result: void | Promise<void>;
    try { result = onConfirm?.(next); } catch (reason) { result = Promise.reject(reason); }
    if (!result || typeof (result as Promise<void>).then !== "function") return done();
    setSaving(true);
    AccessibilityInfo.announceForAccessibility?.("Salvando…");
    (result as Promise<void>).then(
      () => { done(); AccessibilityInfo.announceForAccessibility?.("Salvo"); },
      (reason: unknown) => { if (!alive.current) return; setSaving(false); fail(typeof reason === "string" && reason ? reason : "Não foi possível salvar. Tente de novo."); },
    );
  };

  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const button = (text: string, onPress: () => void, primary = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ disabled: saving }}
      disabled={saving}
      hitSlop={hitSlopFor(36)}
      onPressIn={() => { pressing.current = true; }}
      onPressOut={() => { setTimeout(() => { pressing.current = false; }, 0); }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 36, paddingHorizontal: 12, borderRadius: t.pick<number>("--radius-sm", 4), alignItems: "center", justifyContent: "center",
        borderWidth: 1, borderColor: primary ? t.pick<string>("--primary") : t.pick<string>("--line-strong"),
        backgroundColor: primary ? t.pick<string>("--primary") : pressed ? t.pick<string>("--surface-2") : t.pick<string>("--surface"),
        opacity: saving ? t.pick<number>("--control-disabled-opacity", 0.5) : 1,
      })}
    >
      <Text style={{ color: primary ? t.pick<string>("--on-primary") : ink1, fontSize: t.pick<number>("--text-sm", 13), ...t.font("--font-body", "--weight-semi") }}>{text}</Text>
    </Pressable>
  );

  if (!editing) {
    return (
      <View {...rest} style={style}>
        <Pressable
          ref={display}
          // React Native dá um papel só: como título, a edição fica na dica e no toque.
          accessibilityRole={headingLevel ? "header" : "button"}
          accessibilityHint={headingLevel && !disabled ? `Toque para editar ${name}` : undefined}
          accessibilityLabel={empty ? placeholder ?? `Adicionar ${name}` : inlineEditLabel(label, value)}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={activateOn === "click" ? start : () => {
            const now = Date.now();
            if (now - lastTap.current < 320) { lastTap.current = 0; start(); } else lastTap.current = now;
          }}
          accessibilityActions={activateOn === "doubleClick" ? [{ name: "activate" }] : undefined}
          onAccessibilityAction={activateOn === "doubleClick" ? (event) => { if (event.nativeEvent.actionName === "activate") start(); } : undefined}
          style={({ pressed }) => ({ minHeight: 44, justifyContent: "center", paddingHorizontal: 8, paddingVertical: 6, borderRadius: t.pick<number>("--radius-sm", 4), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
        >
          <Text style={{ fontSize, color: empty ? ink2 : ink1, fontStyle: empty ? "italic" : "normal", ...t.font("--font-body", weight) }}>
            {empty ? placeholder ?? `Adicionar ${name}` : value}
          </Text>
        </Pressable>
      </View>
    );
  }

  const fieldProps = {
    ref: field,
    value: draft,
    autoFocus: true,
    selectTextOnFocus: true,
    accessibilityLabel: label,
    accessibilityState: { busy: saving },
    editable: !saving,
    maxLength,
    error: error ?? undefined,
    onChangeText: (text: string) => { setDraft(text); if (error) setError(null); },
    onBlur: () => { if (!pressing.current) { if (confirmOnBlur) confirm(); else cancel(); } },
    style: { fontSize, ...t.font("--font-body", weight) },
  };
  return (
    <View {...rest} style={[{ gap: 8 }, style]}>
      {multiline ? (
        <Textarea {...fieldProps} rows={Math.max(2, Math.min(8, draft.split("\n").length))} />
      ) : (
        <Input {...fieldProps} returnKeyType="done" onSubmitEditing={confirm} />
      )}
      {(showActions || multiline || saving) && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, justifyContent: "flex-end" }}>
          {saving && <ActivityIndicator accessibilityLabel="Salvando…" color={t.pick<string>("--primary")} />}
          {button("Cancelar", cancel)}
          {button("Salvar", confirm, true)}
        </View>
      )}
    </View>
  );
}
