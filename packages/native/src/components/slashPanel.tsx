// Lista de sugestões acima do campo (o teclado ocupa a parte de baixo da tela), compartilhada pelo
// SlashMenu e pelo RichTextEditor: blocos do "/" e pessoas do "@". A contagem vai numa região live
// e também por anúncio, porque o iOS não tem região live.
import { useEffect } from "react";
import { AccessibilityInfo, Pressable, ScrollView, Text, View } from "react-native";
import { useRefy } from "../theme";
import { baseText } from "../primitives";

export interface PanelEntry {
  id: string;
  label: string;
  description?: string;
  group?: string;
}

export function SuggestPanel({ status, entries, listLabel, onChoose }: { status: string; entries: PanelEntry[]; listLabel: string; onChoose: (id: string) => void }) {
  const t = useRefy();
  useEffect(() => {
    if (status) AccessibilityInfo.announceForAccessibility?.(status);
  }, [status]);
  let lastGroup: string | undefined;
  return (
    <View style={{ borderWidth: t.pick<number>("--field-border-width", 1), borderColor: t.pick<string>("--line"), borderRadius: Math.min(t.pick<number>("--field-radius", "--radius-default"), t.pick<number>("--radius-lg", 16)), backgroundColor: t.pick<string>("--surface"), padding: t.pick<number>("--space-1", 4) }}>
      <Text accessibilityLiveRegion="polite" style={{ ...baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" }), paddingHorizontal: 10, paddingVertical: 6, textAlign: entries.length ? "left" : "center" }}>{status}</Text>
      {entries.length > 0 && (
        <ScrollView role="list" accessibilityLabel={listLabel} keyboardShouldPersistTaps="handled" nestedScrollEnabled style={{ maxHeight: 240 }}>
          {entries.map((entry) => {
            const head = entry.group && entry.group !== lastGroup ? entry.group : null;
            lastGroup = entry.group;
            return (
              <View key={entry.id}>
                {head ? (
                  <Text role="heading" style={{ ...baseText(t, { size: t.pick<number>("--text-eyebrow", 11), color: "--ink-3", family: ["--interface-detail-font", "--font-mono"] }), paddingHorizontal: 10, paddingTop: 8, paddingBottom: 4, textTransform: "uppercase" }}>{head}</Text>
                ) : null}
                <Pressable
                  role="option"
                  accessibilityLabel={[entry.label, entry.description].filter(Boolean).join(", ")}
                  onPress={() => onChoose(entry.id)}
                  style={({ pressed }) => ({ minHeight: 44, justifyContent: "center", paddingVertical: 6, paddingHorizontal: 10, borderRadius: t.pick<number>("--radius-md", 8), backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
                >
                  <Text numberOfLines={1} style={baseText(t, { size: t.pick<number>("--text-sm", 14), color: "--ink-1" })}>{entry.label}</Text>
                  {entry.description ? <Text numberOfLines={1} style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" })}>{entry.description}</Text> : null}
                </Pressable>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

/** "3 blocos", como na web em português. */
export const blockCount = (n: number) => `${n} ${n === 1 ? "bloco" : "blocos"}`;
/** "2 sugestões", como no Mentions. */
export const suggestionCount = (n: number) => `${n} ${n === 1 ? "sugestão" : "sugestões"}`;

/** Onde o cursor fica depois de uma digitação: fim do trecho que mudou. */
export function caretAfter(prev: string, next: string) {
  let p = 0;
  const shortest = Math.min(prev.length, next.length);
  while (p < shortest && prev[p] === next[p]) p++;
  let s = 0;
  while (s < shortest - p && prev[prev.length - 1 - s] === next[next.length - 1 - s]) s++;
  return next.length - s;
}
