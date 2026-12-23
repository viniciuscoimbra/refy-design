import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Share, Text, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { KeyValueEditorCoreProps, KeyValuePair } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { hitSlopFor } from "../primitives";
import { Button } from "./Button";
import { Input } from "./Input";
import { MaskedValue } from "./MaskedValue";
import { ENV_KEY_PATTERN, envKeyProblems, parseEnv, toEnv } from "./envText";

export type { KeyValuePair };
export { parseEnv, toEnv, envKeyProblems, ENV_KEY_PATTERN };

export interface KeyValueEditorProps extends KeyValueEditorCoreProps, Omit<ViewProps, "children"> {
  /**
   * Só no nativo: grava na área de transferência (ex.: `Clipboard.setStringAsync` do expo-clipboard).
   * Sem ela, "Copiar como .env" abre a folha de compartilhar do sistema.
   */
  copyToClipboard?: (text: string) => void | Promise<void>;
}

// Os mesmos textos da web em português (src/lib/messages/pt.ts, keyValueEditor).
const defaultText = {
  key: "Chave",
  value: "Valor",
  keyOf: (row: number) => `Chave, linha ${row}`,
  valueOf: (key: string, row: number) => (key ? `Valor de ${key}` : `Valor, linha ${row}`),
  keyPlaceholder: "NOME_DA_CHAVE",
  valuePlaceholder: "valor",
  add: "Adicionar variável",
  remove: (key: string, row: number) => (key ? `Remover ${key}` : `Remover linha ${row}`),
  removed: (key: string) => (key ? `${key} removida` : "Linha removida"),
  show: (key: string) => `Mostrar ${key || "valor"}`,
  pasteEnv: "Colar .env",
  pasteField: "Conteúdo de um arquivo .env",
  pasteHint: "Uma CHAVE=valor por linha. Comentários, aspas e export são aceitos.",
  pasteApply: "Adicionar variáveis",
  cancel: "Cancelar",
  pasted: (count: number) => (count === 1 ? "1 variável adicionada do .env" : `${count} variáveis adicionadas do .env`),
  pastedNone: "Nenhuma linha CHAVE=valor encontrada",
  copyEnv: "Copiar como .env",
  copied: (count: number) => (count === 1 ? "1 variável copiada como .env" : `${count} variáveis copiadas como .env`),
  invalid: "Use letras, números e _, sem começar com número.",
  duplicate: "Esta chave já está na lista.",
  empty: "Dê uma chave a este valor.",
  none: "Nenhuma variável ainda.",
  count: (count: number) => (count === 1 ? "1 variável" : `${count} variáveis`),
};
const MASK = "••••••••";
let nextId = 1;

/**
 * O RN não tem evento de colar: é um .env colado quando o campo de chave recebe uma quebra de linha, ou
 * ganha mais de um caractere de uma vez com "=". Digitar "PORT=" letra a letra continua sendo digitação.
 */
const pastedEnv = (next: string, prev: string) => /[\r\n]/.test(next) || (next.length - prev.length > 1 && next.includes("="));

/**
 * Editor de variáveis de ambiente com o mesmo contrato da web: chave validada e repetida marcada, valor
 * salvo oculto pelo MaskedValue com o olho, colar um .env no campo de chave ou em "Colar .env" e exportar.
 */
export function KeyValueEditor({
  value,
  defaultValue,
  onChange,
  label,
  maskValues = true,
  allowAdd = true,
  allowRemove = true,
  keyPattern = ENV_KEY_PATTERN,
  allowPaste = true,
  allowExport = false,
  readOnly = false,
  keyLabel,
  valueLabel,
  addLabel,
  keyPlaceholder,
  valuePlaceholder,
  copyToClipboard,
  style,
  ...rest
}: KeyValueEditorProps) {
  const t = useRefy();
  const text = {
    ...defaultText,
    key: keyLabel ?? defaultText.key,
    value: valueLabel ?? defaultText.value,
    add: addLabel ?? defaultText.add,
    keyPlaceholder: keyPlaceholder ?? defaultText.keyPlaceholder,
    valuePlaceholder: valuePlaceholder ?? defaultText.valuePlaceholder,
    keyOf: (row: number) => (keyLabel ? defaultText.keyOf(row).replace(defaultText.key, keyLabel) : defaultText.keyOf(row)),
    valueOf: (key: string, row: number) => (valueLabel ? defaultText.valueOf(key, row).replace(defaultText.value, valueLabel) : defaultText.valueOf(key, row)),
  };
  const [inner, setInner] = useState<KeyValuePair[]>(() => [...(defaultValue ?? [])]);
  const pairs = value ?? inner;
  const ids = useRef<number[]>([]);
  if (ids.current.length < pairs.length) ids.current = [...ids.current, ...Array.from({ length: pairs.length - ids.current.length }, () => nextId++)];
  else if (ids.current.length > pairs.length) ids.current = ids.current.slice(0, pairs.length);
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const keyRefs = useRef(new Map<number, TextInput | null>());
  const focusNext = useRef<number | null>(null);
  useEffect(() => {
    if (focusNext.current === null) return;
    keyRefs.current.get(focusNext.current)?.focus();
    focusNext.current = null;
  });

  const commit = (next: KeyValuePair[], nextIds: number[]) => {
    ids.current = nextIds;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const reveal = (id: number, on: boolean) =>
    setRevealed((s) => {
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });
  const update = (index: number, patch: Partial<KeyValuePair>) => commit(pairs.map((p, i) => (i === index ? { ...p, ...patch } : p)), ids.current);
  const add = () => {
    const id = nextId++;
    reveal(id, true);
    focusNext.current = id;
    commit([...pairs, { key: "", value: "" }], [...ids.current, id]);
  };
  const remove = (index: number) => {
    const removed = pairs[index];
    const nextIds = ids.current.filter((_, i) => i !== index);
    focusNext.current = nextIds[index] ?? nextIds[index - 1] ?? null;
    commit(pairs.filter((_, i) => i !== index), nextIds);
    AccessibilityInfo.announceForAccessibility(text.removed(removed.key.trim()));
  };
  /** Mesma regra da web: chave que já existe tem o valor trocado; a linha vazia em `at` dá lugar à primeira nova. */
  const insertEnv = (source: string, at?: number) => {
    const parsed = parseEnv(source).pairs;
    if (!parsed.length) {
      AccessibilityInfo.announceForAccessibility(text.pastedNone);
      return false;
    }
    const next = [...pairs];
    const nextIds = [...ids.current];
    let slot = at !== undefined && !pairs[at]?.value ? at : -1;
    for (const p of parsed) {
      const existing = next.findIndex((q, i) => i !== slot && q.key.trim() === p.key);
      if (existing !== -1) next[existing] = { ...next[existing], value: p.value };
      else if (slot !== -1) {
        next[slot] = { ...next[slot], key: p.key, value: p.value };
        slot = -1;
      } else {
        next.push({ key: p.key, value: p.value });
        nextIds.push(nextId++);
      }
    }
    if (slot !== -1) {
      next.splice(slot, 1);
      nextIds.splice(slot, 1);
    }
    commit(next, nextIds);
    AccessibilityInfo.announceForAccessibility(text.pasted(parsed.length));
    return true;
  };
  const exportEnv = async () => {
    const env = toEnv(pairs);
    const count = pairs.filter((p) => p.key.trim()).length;
    if (copyToClipboard) {
      await copyToClipboard(env);
      AccessibilityInfo.announceForAccessibility(text.copied(count));
    } else await Share.share({ message: env });
  };

  const problems = envKeyProblems(pairs, keyPattern);
  const message = { invalid: text.invalid, duplicate: text.duplicate, empty: text.empty };
  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const small = { ...t.font("--font-body", "--weight-regular"), fontSize: t.pick<number>("--text-xs", 12), color: ink2 };
  const mono = t.font("--font-mono", "--weight-regular");

  const eye = (visible: boolean) => (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={ink1} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <Circle cx={12} cy={12} r={3} />
      {visible ? null : <Path d="M4 4l16 16" />}
    </Svg>
  );
  const canEdit = !readOnly;

  return (
    <View accessibilityLabel={label} style={[{ gap: 8 }, style]} {...rest}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
        <Text accessibilityRole="header" style={{ ...t.font("--font-body", "--weight-semi"), fontSize: t.pick<number>("--text-md", 15), color: ink1 }}>{label}</Text>
        <Text style={small}>{text.count(pairs.length)}</Text>
      </View>
      {pairs.length ? null : <Text style={[small, { textAlign: "center", padding: 16 }]}>{text.none}</Text>}
      {pairs.map((pair, index) => {
        const id = ids.current[index];
        const n = index + 1;
        const key = pair.key.trim();
        const canMask = (pair.secret ?? maskValues) && pair.value !== "";
        const masked = canMask && !revealed.has(id);
        const problem = problems[index];
        return (
          <View key={id} style={{ gap: 6, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: t.pick<string>("--line-soft", "--line") }}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 6 }}>
              <View style={{ flex: 1 }}>
                <Input
                  ref={(node) => {
                    keyRefs.current.set(id, node);
                  }}
                  accessibilityLabel={text.keyOf(n)}
                  accessibilityHint={problem ? message[problem] : undefined}
                  placeholder={text.keyPlaceholder}
                  value={pair.key}
                  editable={canEdit}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  multiline={false}
                  error={problem ? message[problem] : undefined}
                  style={mono}
                  onChangeText={(next) => {
                    if (allowPaste && canEdit && pastedEnv(next, pair.key) && insertEnv(next, index)) return;
                    update(index, { key: next });
                  }}
                />
              </View>
              {allowRemove && canEdit ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={text.remove(key, n)}
                  hitSlop={hitSlopFor(38, 38)}
                  onPress={() => remove(index)}
                  style={({ pressed }) => ({ width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
                >
                  <Text style={{ color: ink1, fontSize: 18 }}>×</Text>
                </Pressable>
              ) : null}
            </View>
            {masked ? (
              <View style={{ minHeight: 38, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, borderWidth: 1, borderColor: t.pick<string>("--line"), borderRadius: t.pick<number>("--radius-default", 8), backgroundColor: t.pick<string>("--surface-2") }}>
                <MaskedValue value={pair.value} label={key || "valor"} mask={MASK} visible={false} size="sm" onVisibleChange={(v: boolean) => v && reveal(id, true)} />
              </View>
            ) : (
              <Input
                accessibilityLabel={text.valueOf(key, n)}
                placeholder={text.valuePlaceholder}
                value={pair.value}
                editable={canEdit}
                autoCapitalize="none"
                autoCorrect={false}
                style={mono}
                onChangeText={(next) => {
                  if (!revealed.has(id)) reveal(id, true);
                  update(index, { value: next });
                }}
                suffix={
                  canMask ? (
                    <Pressable accessibilityRole="togglebutton" accessibilityLabel={text.show(key)} accessibilityState={{ checked: true }} hitSlop={hitSlopFor(28)} onPress={() => reveal(id, false)} style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}>
                      {eye(true)}
                    </Pressable>
                  ) : undefined
                }
              />
            )}
          </View>
        );
      })}
      {canEdit && (allowAdd || allowPaste) ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {allowAdd ? <Button size="sm" onPress={add}>{text.add}</Button> : null}
          {allowPaste ? (
            <Button size="sm" variant="ghost" accessibilityState={{ expanded: pasteOpen }} onPress={() => setPasteOpen((o) => !o)}>
              {text.pasteEnv}
            </Button>
          ) : null}
        </View>
      ) : null}
      {allowExport ? (
        <View style={{ flexDirection: "row" }}>
          <Button size="sm" variant="ghost" disabled={!pairs.some((p) => p.key.trim())} onPress={exportEnv}>{text.copyEnv}</Button>
        </View>
      ) : null}
      {pasteOpen && allowPaste && canEdit ? (
        <View style={{ gap: 8, padding: 12, borderWidth: 1, borderColor: t.pick<string>("--line"), borderRadius: t.pick<number>("--radius-default", 8), backgroundColor: t.pick<string>("--surface-2") }}>
          <Text style={[small, { color: ink1 }]}>{text.pasteField}</Text>
          <TextInput
            accessibilityLabel={text.pasteField}
            accessibilityHint={text.pasteHint}
            multiline
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            value={pasteText}
            onChangeText={setPasteText}
            style={{ ...mono, minHeight: 96, padding: 8, textAlignVertical: "top", color: ink1, fontSize: t.pick<number>("--text-xs", 12), borderWidth: 1, borderColor: t.pick<string>("--line"), borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: t.pick<string>("--surface") }}
          />
          <Text style={small}>{text.pasteHint}</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button
              size="sm"
              variant="primary"
              disabled={!pasteText.trim()}
              onPress={() => {
                if (!insertEnv(pasteText)) return;
                setPasteText("");
                setPasteOpen(false);
              }}
            >
              {text.pasteApply}
            </Button>
            <Button size="sm" variant="ghost" onPress={() => setPasteOpen(false)}>{text.cancel}</Button>
          </View>
        </View>
      ) : null}
    </View>
  );
}
