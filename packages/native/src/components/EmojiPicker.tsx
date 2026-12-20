import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import type { EmojiCategory, EmojiItem, EmojiPickerCoreProps, EmojiSkinTone } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { hitSlopFor } from "../primitives";
import { builtInEmojiCategories, pushRecent, searchEmoji, withSkinTone } from "../pure/emojiData";

export type { EmojiCategory, EmojiItem, EmojiSkinTone };
export interface EmojiPickerProps extends EmojiPickerCoreProps, Omit<ViewProps, "children"> {}

const RECENT = "recent";
const CELL = 44;
/** Nomes das abas embutidas, fixos em português como nas outras famílias do Mobile. */
export const emojiCategoryLabels: Record<string, string> = {
  recent: "Recentes",
  smileys: "Carinhas",
  people: "Pessoas",
  animals: "Animais e natureza",
  food: "Comida e bebida",
  activities: "Atividades",
  travel: "Viagem e lugares",
  objects: "Objetos",
  symbols: "Símbolos",
};
const TONES = ["Padrão", "Claro", "Médio-claro", "Médio", "Médio-escuro", "Escuro"];
// Recentes na memória do app, por `recentKey`: o pacote não depende de armazenamento persistente.
const memory = new Map<string, string[]>();

/** "3 emoji encontrados": a contagem da busca, lida pelo leitor de tela. */
export const emojiResultsText = (n: number) => (n === 0 ? "Nenhum emoji encontrado" : `${n} ${n === 1 ? "emoji encontrado" : "emoji encontrados"}`);

/**
 * Grade de emoji com busca (nomes e palavras-chave em inglês), abas de categoria, recentes e tom
 * de pele opcional. Cada emoji é um botão de 44 pt com o nome lido pelo leitor de tela.
 */
export function EmojiPicker({ onSelect, categories: categoriesProp, recentKey, skinTones = false, defaultSkinTone = 0, columns = 8, label = "Seletor de emoji", autoFocus = false, style, ...rest }: EmojiPickerProps) {
  const t = useRefy();
  const categories: EmojiCategory[] = categoriesProp ?? builtInEmojiCategories;
  const key = recentKey ?? "";
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>(() => memory.get(key) ?? []);
  const [tab, setTab] = useState<string | null>(null);
  const [tone, setTone] = useState<EmojiSkinTone>(defaultSkinTone);
  const byEmoji = useMemo(() => {
    const map = new Map<string, EmojiItem>();
    for (const category of categories) for (const item of category.emojis) if (!map.has(item.emoji)) map.set(item.emoji, item);
    return map;
  }, [categories]);
  const recentItems = recent.map((emoji) => byEmoji.get(emoji)).filter((item): item is EmojiItem => Boolean(item));
  const tabList: EmojiCategory[] = [...(recentItems.length ? [{ id: RECENT, label: emojiCategoryLabels.recent, emojis: recentItems }] : []), ...categories];
  const active = tabList.find((entry) => entry.id === tab) ?? tabList.find((entry) => entry.id !== RECENT) ?? tabList[0];
  const searching = query.trim() !== "";
  const results = useMemo(() => (searching ? searchEmoji(categories, query) : []), [categories, query, searching]);
  const items = searching ? results : (active?.emojis ?? []);
  const labelOf = (category: EmojiCategory) => category.label ?? emojiCategoryLabels[category.id] ?? category.id;
  const shown = (item: EmojiItem) => (item.skinTones ? withSkinTone(item.emoji, tone) : item.emoji);
  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const line = t.pick<string>("--line");
  const primary = t.pick<string>("--primary");
  const soft = t.pick<string>("--primary-soft");
  const textSm = t.pick<number>("--text-sm", 13);

  const choose = (item: EmojiItem) => {
    const next = pushRecent(memory.get(key) ?? [], item.emoji);
    memory.set(key, next);
    setRecent(next);
    onSelect(shown(item));
  };

  return (
    <View accessibilityLabel={label} {...rest} style={[{ width: columns * CELL + 16, maxWidth: "100%", padding: 8, gap: 8 }, style]}>
      <TextInput
        accessibilityLabel="Buscar emoji"
        placeholder="Buscar emoji"
        placeholderTextColor={ink2}
        value={query}
        onChangeText={setQuery}
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        onSubmitEditing={() => { if (results[0]) choose(results[0]); }}
        style={{ minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: t.pick<string>("--line-strong", "--legacy-line-strong"), borderRadius: t.pick<number>("--radius-md", 8), color: ink1, backgroundColor: t.pick<string>("--surface"), fontSize: textSm, ...t.font("--font-body", "--weight-regular") }}
      />
      {!searching && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" accessibilityLabel="Categorias de emoji" style={{ flexGrow: 0, borderBottomWidth: 1, borderBottomColor: line }}>
          {tabList.map((category) => {
            const selected = category.id === active?.id;
            return (
              <Pressable
                key={category.id}
                accessibilityRole="tab"
                accessibilityLabel={labelOf(category)}
                accessibilityState={{ selected }}
                onPress={() => setTab(category.id)}
                style={({ pressed }) => ({ width: CELL, height: CELL, alignItems: "center", justifyContent: "center", borderBottomWidth: 2, borderBottomColor: selected ? primary : "transparent", backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent" })}
              >
                <Text style={{ fontSize: category.id === RECENT ? 16 : 20, color: ink2, opacity: selected ? 1 : 0.6 }}>{category.id === RECENT ? "🕘" : category.emojis[0]?.emoji}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      <ScrollView style={{ height: CELL * 5 }} keyboardShouldPersistTaps="handled">
        {items.length ? (
          <View accessibilityLabel={searching ? "Resultados da busca" : active ? labelOf(active) : undefined} style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {items.map((item) => (
              <Pressable
                key={item.emoji}
                accessibilityRole="button"
                accessibilityLabel={item.name}
                onPress={() => choose(item)}
                style={({ pressed }) => ({ width: CELL, height: CELL, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: pressed ? soft : "transparent" })}
              >
                <Text style={{ fontSize: 24 }}>{shown(item)}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text style={{ padding: 16, textAlign: "center", color: ink2, fontSize: textSm, ...t.font("--font-body", "--weight-regular") }}>{emojiResultsText(0)}</Text>
        )}
      </ScrollView>
      <Text accessibilityLiveRegion="polite" style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}>{searching ? emojiResultsText(results.length) : ""}</Text>
      {skinTones && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Tom de pele" style={{ flexDirection: "row", gap: 2, paddingTop: 8, borderTopWidth: 1, borderTopColor: line }}>
          {TONES.map((name, index) => {
            const checked = index === tone;
            return (
              <Pressable
                key={name}
                accessibilityRole="radio"
                accessibilityLabel={name}
                accessibilityState={{ checked }}
                hitSlop={hitSlopFor(36, 36)}
                onPress={() => setTone(index as EmojiSkinTone)}
                style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: checked ? primary : "transparent", backgroundColor: checked ? soft : "transparent" }}
              >
                <Text style={{ fontSize: 18 }}>{withSkinTone("✋", index as EmojiSkinTone)}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
