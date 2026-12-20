import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { TruncateCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, hitSlopFor } from "../primitives";

export interface TruncateProps extends TruncateCoreProps, Omit<ViewProps, "children"> {}

/**
 * Long text cut to `lines` lines with "Ver mais" and "Ver menos". A hidden, unlimited copy counts
 * the lines (onTextLayout differs between iOS and Android with numberOfLines); the button only
 * appears when the text goes past the limit.
 */
export function Truncate({ children, lines = 3, expanded: expandedProp, defaultExpanded = false, onExpandedChange, moreLabel = "Ver mais", lessLabel = "Ver menos", fade = false, style, ...rest }: TruncateProps) {
  const t = useRefy();
  const [inner, setInner] = useState(defaultExpanded);
  const expanded = expandedProp ?? inner;
  const [total, setTotal] = useState(0);
  const overflows = total > lines;
  const text = baseText(t);
  const toggle = () => {
    const next = !expanded;
    if (expandedProp === undefined) setInner(next);
    onExpandedChange?.(next);
  };
  return (
    <View {...rest} style={[{ alignItems: "flex-start", gap: 4 }, style]}>
      <View style={{ alignSelf: "stretch" }}>
        <Text style={text} numberOfLines={expanded ? undefined : lines} ellipsizeMode="tail">{children}</Text>
        {fade && overflows && !expanded ? (
          <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: text.lineHeight ?? 20, experimental_backgroundImage: `linear-gradient(to bottom, transparent, ${t.pick<string>("--surface")})` } as never} />
        ) : null}
        <Text
          testID="truncate-measure"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={[text, { position: "absolute", left: 0, right: 0, top: 0, opacity: 0 }]}
          onTextLayout={(event) => setTotal(event.nativeEvent.lines.length)}
        >
          {children}
        </Text>
      </View>
      {overflows ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={toggle}
          hitSlop={hitSlopFor(24)}
          style={{ minHeight: 24, justifyContent: "center" }}
        >
          <Text style={{ ...baseText(t, { size: t.pick<number>("--text-sm"), color: "--primary-ink", weight: "--weight-semi" }), textDecorationLine: "underline" }}>
            {expanded ? lessLabel : moreLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
