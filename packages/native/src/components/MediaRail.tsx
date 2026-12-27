import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { ReactNode } from "react";
import type { MediaRailCoreProps, MediaRailItem } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { renderText } from "../primitives";

export type { MediaRailItem };
// Sem onItemPress, um cartão com `href` abre o endereço pelo Linking.
export interface MediaRailProps extends MediaRailCoreProps, Omit<ViewProps, "children"> {}

/**
 * Trilho horizontal de cartões de mídia que rola de lado. Lista com nome acessível; o cartão com
 * `href` ou `onItemPress` é um link tocável. A borda esmaecida da web fica de fora: no celular a
 * rolagem já mostra que há mais cartões, e a máscara pediria uma dependência nativa.
 */
export function MediaRail({ items, label, onItemPress, style, ...rest }: MediaRailProps) {
  const t = useRefy();
  const width = t.pick<number>("--media-rail-item-width", 136);
  const radius = t.pick<number>("--media-rail-radius", "--radius-md", 10);
  const text = (node: ReactNode, s: object) => renderText(node, s, { numberOfLines: 1 });
  return (
    <View accessibilityRole="list" accessibilityLabel={label} {...rest} style={style}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: t.pick<number>("--media-rail-gap", "--space-3", 12) }}>
        {items.map((item) => {
          const press = onItemPress ? () => onItemPress(item) : item.href ? () => void Linking.openURL(item.href!) : undefined;
          const body = (
            <>
              <View style={{ width, height: width, borderRadius: radius, overflow: "hidden", backgroundColor: t.pick<string>("--media-rail-media-background", "--surface-2") }}>
                {item.media}
                {item.badge ? (
                  <View
                    importantForAccessibility="no-hide-descendants"
                    style={{ position: "absolute", top: 8, end: 8, width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: t.pick<string>("--media-rail-badge-background", "--surface") }}
                  >
                    {item.badge}
                  </View>
                ) : null}
              </View>
              <Text numberOfLines={1} style={{ marginTop: t.pick<number>("--media-rail-title-gap", "--space-2", 8), fontSize: t.pick<number>("--media-rail-title-size", "--text-sm", 14), color: t.pick<string>("--ink-1"), ...t.font("--font-body", "--weight-semi") }}>
                {item.title}
              </Text>
              {item.subtitle ? text(item.subtitle, { marginTop: 2, fontSize: t.pick<number>("--media-rail-subtitle-size", "--text-xs", 12), color: t.pick<string>("--media-rail-subtitle-color", "--ink-2"), ...t.font("--font-body", "--weight-regular") }) : null}
              {item.meta ? text(item.meta, { marginTop: t.pick<number>("--space-1", 4), fontSize: t.pick<number>("--media-rail-meta-size", "--text-xs", 12), color: t.pick<string>("--media-rail-meta-color", "--ink-1"), ...t.font("--font-body", "--weight-medium") }) : null}
            </>
          );
          return press ? (
            <Pressable key={item.key ?? item.title} accessibilityRole={item.href ? "link" : "button"} accessibilityLabel={item.title} onPress={press} style={{ width }}>
              {body}
            </Pressable>
          ) : (
            <View key={item.key ?? item.title} accessible accessibilityLabel={item.title} style={{ width }}>
              {body}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
