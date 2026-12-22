import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import type { LayoutChangeEvent, ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { AvatarSize, PresenceAvatarsCoreProps, PresenceCursor, PresenceCursorsCoreProps, PresencePerson, PresenceStatus } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import type { RefyContext } from "../theme";
import { useReducedMotion } from "../hooks";
import { baseText, hitSlopFor } from "../primitives";
import { Avatar } from "./Avatar";

export type { PresenceCursor, PresencePerson, PresenceStatus };

export interface PresenceAvatarsProps extends PresenceAvatarsCoreProps, Omit<ViewProps, "children"> {
  /** Tamanho do avatar, do átomo Avatar. Padrão "md". */
  size?: AvatarSize;
}
export interface PresenceCursorsProps extends PresenceCursorsCoreProps, Omit<ViewProps, "children"> {
  /** Conteúdo por baixo dos cursores. Sem ele, a camada ocupa o contêiner posicionado em volta. */
  children?: ReactNode;
}

// Cópia idêntica da conta da web (src/components/PresenceAvatars/presence.ts): mesmo id, mesma cor.
const palette = ["--chart-primary", "--chart-secondary", "--chart-tertiary", "--chart-quaternary", "--chart-quinary", "--chart-senary", "--chart-septenary", "--chart-octonary"];
export function presenceColorIndex(id: string, size: number = palette.length): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  return (hash >>> 0) % size;
}
/** A cor da pessoa resolvida no tema: `color` (cor ou `var(--token)`) ou a cor de gráfico do `id`. */
function personColor(t: RefyContext, person: PresencePerson): string {
  if (!person.color) return t.pick<string>(palette[presenceColorIndex(person.id)], "--primary");
  const token = /^var\((--[\w-]+)\)$/.exec(person.color.trim());
  return token ? t.pick<string>(token[1], "--primary") : person.color;
}
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return ((parts[0][0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "")).toUpperCase();
}
const boxes: Record<AvatarSize, number> = { xs: 20, sm: 24, md: 32, lg: 44, xl: 72 };
const statusText: Record<PresenceStatus, string> = { active: "ativo", away: "ausente" };

/** Avatar com anel na cor da pessoa (tracejado quando ausente) e o ponto de estado. */
function Face({ person, size, t }: { person: PresencePerson; size: AvatarSize; t: RefyContext }) {
  const box = boxes[size];
  const away = person.status === "away";
  const surface = t.pick<string>("--presence-ring-surface", "--surface");
  const dot = size === "sm" || size === "xs" ? 8 : 10;
  return (
    <View style={{ width: box + 8, height: box + 8, borderRadius: (box + 8) / 2, borderWidth: 2, borderStyle: away ? "dashed" : "solid", borderColor: personColor(t, person), backgroundColor: surface, alignItems: "center", justifyContent: "center" }}>
      <Avatar size={size} src={person.avatar} alt="" initials={initialsOf(person.name)} seed={person.id} accessible={false} importantForAccessibility="no-hide-descendants" style={away ? { opacity: 0.6 } : undefined} />
      <View style={{ position: "absolute", right: 0, bottom: 0, width: dot, height: dot, borderRadius: dot / 2, borderWidth: 2, borderColor: away ? t.pick<string>("--ink-3") : surface, backgroundColor: away ? surface : t.pick<string>("--good") }} />
    </View>
  );
}

/**
 * Quem está vendo agora: pilha de avatares com anel na cor da pessoa, estado (ativo ou ausente) no
 * desenho e no nome acessível, e "+N" que abre a lista de quem ficou de fora logo abaixo da pilha.
 */
export function PresenceAvatars({ people, max = 4, label, size = "md", style, ...rest }: PresenceAvatarsProps) {
  const t = useRefy();
  const [open, setOpen] = useState(false);
  const limit = Math.max(1, max);
  const visible = people.slice(0, limit);
  const hidden = people.slice(limit);
  const box = boxes[size] + 8;
  const overlap = t.pick<number>("--presence-overlap", "--space-1", 4);
  const nameOf = (person: PresencePerson) => `${person.name}, ${statusText[person.status ?? "active"]}`;
  const more = hidden.length;
  return (
    <View {...rest} accessibilityRole="none" role="group" accessibilityLabel={label ?? (people.length === 1 ? "1 pessoa vendo" : `${people.length} pessoas vendo`)} style={[{ alignSelf: "flex-start" }, style]}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {visible.map((person, index) => (
          <View key={person.id} accessible accessibilityLabel={nameOf(person)} style={{ marginLeft: index === 0 ? 0 : -overlap, zIndex: visible.length + 1 - index }}>
            <Face person={person} size={size} t={t} />
          </View>
        ))}
        {more > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Mostrar mais ${more} ${more === 1 ? "pessoa" : "pessoas"}`}
            accessibilityState={{ expanded: open }}
            hitSlop={hitSlopFor(box, box)}
            onPress={() => setOpen((value) => !value)}
            style={({ pressed }) => ({ marginLeft: -overlap, width: box, height: box, borderRadius: box / 2, borderWidth: 2, borderColor: t.pick<string>("--surface"), alignItems: "center", justifyContent: "center", backgroundColor: t.pick<string>("--surface-2", "--surface-container-high"), opacity: pressed ? 0.7 : 1 })}
          >
            <Text style={baseText(t, { size: t.pick<number>("--text-2xs", 11), color: "--ink-1", weight: "--weight-semi" })}>{`+${more}`}</Text>
          </Pressable>
        )}
      </View>
      {open && more > 0 && (
        <View style={{ marginTop: 8, padding: 12, gap: 8, borderRadius: t.pick<number>("--radius-md", 10), borderWidth: 1, borderColor: t.pick<string>("--line"), backgroundColor: t.pick<string>("--surface") }}>
          <Text style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-2", weight: "--weight-semi" })}>Também vendo</Text>
          {hidden.map((person) => (
            <View key={person.id} accessible accessibilityLabel={nameOf(person)} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44 }}>
              <Face person={person} size="sm" t={t} />
              <Text numberOfLines={1} style={[baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-1" }), { flex: 1 }]}>{person.name}</Text>
              <Text style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-2" })}>{statusText[person.status ?? "active"]}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));

/** Um cursor: anda até a posição nova com transição curta (nenhuma com movimento reduzido). */
function Cursor({ person, x, y, width, height, reduced, t }: { person: PresencePerson; x: number; y: number; width: number; height: number; reduced: boolean; t: RefyContext }) {
  const position = useRef(new Animated.ValueXY({ x: x * width, y: y * height })).current;
  useEffect(() => {
    const target = { x: x * width, y: y * height };
    if (reduced) position.setValue(target);
    else Animated.timing(position, { toValue: target, duration: t.pick<number>("--motion-context-duration", 200), useNativeDriver: true }).start();
  }, [x, y, width, height, reduced, position, t]);
  const color = personColor(t, person);
  const surface = t.pick<string>("--surface");
  return (
    <Animated.View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, flexDirection: "row", alignItems: "flex-start", transform: position.getTranslateTransform() }}>
      <Svg width={16} height={20} viewBox="0 0 16 20">
        <Path d="M1 1v15.5l4.2-4 2.9 6.4 2.6-1.2-2.9-6.3H14z" fill={color} stroke={surface} strokeWidth={1.25} strokeLinejoin="round" />
      </Svg>
      <View style={{ marginTop: 12, marginLeft: 2, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, borderWidth: 1, borderColor: color, backgroundColor: t.mix(color, 16, surface) }}>
        <Text style={baseText(t, { size: t.pick<number>("--text-2xs", 11), color: "--ink-1", weight: "--weight-semi" })}>{person.name}</Text>
      </View>
    </Animated.View>
  );
}

/**
 * Camada de cursores ao vivo por cima de um contêiner: seta na cor da pessoa com o nome, posição de
 * 0 a 1 do contêiner medido. Não recebe toque e fica fora do leitor de tela.
 */
export function PresenceCursors({ people, cursors, children, style, ...rest }: PresenceCursorsProps) {
  const t = useRefy();
  const reduced = useReducedMotion(t.pick<number>("--motion-reduced", 0) === 1);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const byId = new Map(people.map((person) => [person.id, person]));
  const onLayout = (event: LayoutChangeEvent) => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height });
  const layer = (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" onLayout={onLayout} style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, overflow: "hidden" }}>
      {size.width > 0 && cursors.map((cursor) => {
        const person = byId.get(cursor.id);
        if (!person || person.status === "away") return null;
        return <Cursor key={cursor.id} person={person} x={clamp01(cursor.x)} y={clamp01(cursor.y)} width={size.width} height={size.height} reduced={reduced} t={t} />;
      })}
    </View>
  );
  if (children === undefined) return <View {...rest} pointerEvents="none" style={[{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }, style]}>{layer}</View>;
  return (
    <View {...rest} style={[{ position: "relative" }, style]}>
      {children}
      {layer}
    </View>
  );
}
