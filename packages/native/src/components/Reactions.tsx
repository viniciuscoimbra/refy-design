import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import type { Reaction, ReactionsCoreProps, ReactionsPicker, ReactionsSize } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { hitSlopFor } from "../primitives";
import { EmojiPicker } from "./EmojiPicker";
import { Popover } from "./Popover";
import { Tooltip } from "./Tooltip";

export type { Reaction, ReactionsPicker, ReactionsSize };
export interface ReactionsProps extends ReactionsCoreProps, Omit<ViewProps, "children"> {}

/** Emojis de "Adicionar reação" quando `options` não é passado; os mesmos da web. */
export const defaultReactionOptions = ["👍", "❤️", "😂", "🎉", "😮", "😢", "🙏", "👀", "🚀", "✅", "🔥", "👏"];
const COLUMNS = 6;
const full = new Intl.NumberFormat("pt-BR");
const short = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

/** "👍 12 reações, você reagiu": o mesmo texto da web em português. */
export function reactionLabel(r: Reaction) {
  return `${r.label ?? r.emoji} ${full.format(r.count)} ${r.count === 1 ? "reação" : "reações"}${r.reacted ? ", você reagiu" : ""}`;
}

/** "Ana, Bruno e mais 3": até três nomes; acima disso, dois e o resto contado. */
export function reactionUsers(r: Reaction) {
  const users = r.users ?? [];
  if (!users.length) return undefined;
  const total = Math.max(r.count, users.length);
  const names = total > 3 ? users.slice(0, 2) : users.slice(0, total);
  const more = total - names.length;
  if (more > 0) return `${names.join(", ")} e mais ${more}`;
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}` : names[0];
}

/**
 * Reações com emoji e contagem. Cada uma é um botão de liga e desliga; quem reagiu vai para a dica
 * do leitor de tela e para o tooltip do toque longo. "Adicionar reação" abre uma grade de emojis.
 */
export function Reactions({ reactions, onToggle, onAdd, options = defaultReactionOptions, picker = "grid", max, label = "Reações", disabled = false, size = "md", style, ...rest }: ReactionsProps) {
  const t = useRefy();
  const [expanded, setExpanded] = useState(false);
  const [picking, setPicking] = useState(false);
  const height = size === "sm" ? 28 : 32;
  const fontSize = size === "sm" ? t.pick<number>("--text-xs", 12) : t.pick<number>("--text-sm", 13);
  const limit = max != null && !expanded && reactions.length > max ? Math.max(0, max) : reactions.length;
  const shown = reactions.slice(0, limit);
  const hidden = reactions.length - shown.length;
  const pill = (on: boolean, pressed: boolean, dashed = false) => ({
    height, minWidth: height, paddingHorizontal: size === "sm" ? 6 : 8, borderRadius: t.pick<number>("--radius-pill", 999),
    flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "center" as const, gap: 4,
    borderWidth: 1, borderStyle: dashed ? ("dashed" as const) : ("solid" as const),
    borderColor: on ? t.pick<string>("--primary") : t.pick<string>("--line"),
    backgroundColor: on ? t.pick<string>("--primary-soft") : pressed ? t.mix(t.pick<string>("--ink-1"), 6, t.pick<string>("--surface")) : t.pick<string>("--surface"),
    opacity: disabled ? 0.6 : 1,
  });
  const countStyle = (on: boolean) => ({ color: on ? t.pick<string>("--primary-ink") : t.pick<string>("--ink-2"), fontSize, fontVariant: ["tabular-nums" as const], ...t.font("--font-body", "--weight-medium") });
  const ink2 = t.pick<string>("--ink-2");

  const grid = picker === "full" ? (
    <EmojiPicker label="Escolha uma reação" onSelect={(emoji) => { onAdd?.(emoji); setPicking(false); }} />
  ) : (
    <View accessibilityLabel="Escolha uma reação" style={{ flexDirection: "row", flexWrap: "wrap", width: Math.min(COLUMNS, options.length) * 44 }}>
      {options.map((emoji) => (
        <Pressable
          key={emoji}
          accessibilityRole="button"
          accessibilityLabel={emoji}
          onPress={() => { onAdd?.(emoji); setPicking(false); }}
          style={({ pressed }) => ({ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: pressed ? t.pick<string>("--primary-soft") : "transparent" })}
        >
          <Text style={{ fontSize: 22 }}>{emoji}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <View accessible={false} accessibilityLabel={label} {...rest} style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4 }, style]}>
      {shown.map((r) => {
        const on = Boolean(r.reacted);
        const who = reactionUsers(r);
        const button = (
          <Pressable
            accessibilityRole="togglebutton"
            accessibilityLabel={reactionLabel(r)}
            accessibilityHint={who}
            accessibilityState={{ selected: on, disabled }}
            disabled={disabled}
            hitSlop={hitSlopFor(height, height)}
            onPress={() => onToggle?.(r.emoji)}
            style={({ pressed }) => pill(on, pressed)}
          >
            <Text style={{ fontSize: fontSize + 2 }}>{r.emoji}</Text>
            <Text style={countStyle(on)}>{r.count >= 10000 ? short.format(r.count) : full.format(r.count)}</Text>
          </Pressable>
        );
        return who ? <Tooltip key={r.emoji} label={who}>{button}</Tooltip> : <View key={r.emoji}>{button}</View>;
      })}
      {hidden > 0 && (
        <Pressable accessibilityRole="button" accessibilityLabel={`Mostrar mais ${hidden} ${hidden === 1 ? "reação" : "reações"}`} hitSlop={hitSlopFor(height, height)} onPress={() => setExpanded(true)} style={({ pressed }) => pill(false, pressed)}>
          <Text style={countStyle(false)}>{`+${full.format(hidden)}`}</Text>
        </Pressable>
      )}
      {onAdd && !disabled && (
        <Popover open={picking} onOpenChange={setPicking} label="Escolha uma reação" content={grid} side="top">
          <Pressable accessibilityRole="button" accessibilityLabel="Adicionar reação" hitSlop={hitSlopFor(height, height)} onPress={() => setPicking((v) => !v)} style={({ pressed }) => pill(false, pressed, true)}>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={ink2} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
              <Circle cx={11} cy={13} r={8} />
              <Path d="M8 15.5s1.2 1.5 3 1.5 3-1.5 3-1.5M8.5 11h.01M13.5 11h.01M19 2v5M16.5 4.5h5" />
            </Svg>
          </Pressable>
        </Popover>
      )}
    </View>
  );
}
