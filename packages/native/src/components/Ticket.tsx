import type { ReactNode } from "react";
import { I18nManager, Image, Linking, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type {
  TicketAction,
  TicketBadge,
  TicketCode,
  TicketCodeType,
  TicketCoreProps,
  TicketField,
  TicketHeader,
  TicketPlace,
  TicketStatus,
  TicketTime,
  TicketVariant,
} from "@refy-design/web/contracts";
import Svg, { Line } from "react-native-svg";
import { useRefy } from "../theme";
import { baseText } from "../primitives";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { QRCode } from "./QRCode";
import { orderedBadges, ticketTimes, visibleFields, type TicketTimeRow } from "../pure/ticketData";

export type { TicketAction, TicketBadge, TicketCode, TicketCodeType, TicketField, TicketHeader, TicketPlace, TicketStatus, TicketTime, TicketVariant };
export interface TicketProps extends TicketCoreProps, Omit<ViewProps, "children"> {}

// Os mesmos textos da web em português (src/lib/messages/pt.ts, ticket).
const text = {
  label: "Bilhete",
  route: (from: string, to: string) => `De ${from} para ${to}`,
  status: { onTime: "No horário", delayed: "Atrasado", gateChanged: "Portão mudou", boarding: "Embarque aberto", cancelled: "Cancelado" } as Record<TicketStatus, string>,
  changed: (was: string, now: string) => `era ${was}, agora ${now}`,
  code: "Código do bilhete",
};
const statusTone = { onTime: "success", delayed: "warn", gateChanged: "warn", boarding: "info", cancelled: "danger" } as const;

/**
 * Bilhete genérico (cartão de embarque, ingresso, passagem de ônibus), com o mesmo contrato e a mesma
 * conta da web: hora no fuso do lugar, campo vazio some, hora mudada com a original riscada, status com
 * palavra e cor, selos de necessidade especial por último. `variant="row"` é a linha de uma lista.
 */
export function Ticket({ header, from, to, title, fields, times, badges, code, status, actions, variant = "full", label, locale = "pt-BR", timeZone, timeFormat, style, ...rest }: TicketProps) {
  const t = useRefy();
  const rows = ticketTimes(times, { from, to, timeZone, locale, format: timeFormat });
  const shownFields = visibleFields(fields);
  const shownBadges = orderedBadges(badges);
  const route = from && to ? text.route(from.city ? `${from.city} (${from.code})` : from.code, to.city ? `${to.city} (${to.code})` : to.code) : undefined;
  const name = label || title || route || header?.name || text.label;
  const hasCode = !!code?.value && (code.type === "qr" || !!code.src || !!code.alternateText);
  const gap = t.pick<number>("--ticket-gap", "--space-4");
  const xs = t.pick<number>("--text-xs", 12), sm = t.pick<number>("--text-sm", 13);
  const labelStyle = baseText(t, { size: xs, color: "--ink-3" });
  const valueStyle = baseText(t, { color: "--ink-1", weight: "--weight-medium" });
  const press = (action: TicketAction) => () => {
    if (action.onClick) action.onClick();
    else if (action.href) void Linking.openURL(action.href);
  };

  const timeValue = (row: TicketTimeRow, key?: string) =>
    row.changed && row.current ? (
      <Text key={key} accessibilityLabel={text.changed(row.scheduled, row.current)} style={{ ...valueStyle, fontVariant: ["tabular-nums"] }}>
        <Text style={{ color: t.pick<string>("--ink-3"), textDecorationLine: "line-through" }}>{row.scheduled}</Text>
        {"  "}
        <Text style={{ color: t.pick<string>("--ticket-changed", "--weak-ink"), ...t.font("--font-body", "--weight-bold") }}>{row.current}</Text>
      </Text>
    ) : (
      <Text key={key} style={{ ...valueStyle, fontVariant: ["tabular-nums"] }}>{row.scheduled}</Text>
    );

  const statusBadge = status && statusTone[status] ? <Badge tone={statusTone[status]} dot>{text.status[status]}</Badge> : null;
  const issuer = header?.name ? (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 }}>
      {header.logo ? <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: 24, height: 24 }}>{header.logo as ReactNode}</View> : null}
      <Text style={baseText(t, { color: "--ink-1", weight: "--weight-semi" })}>{header.name}</Text>
    </View>
  ) : null;
  const place = (p: TicketPlace, end: boolean, compact: boolean) => (
    <View style={{ flexShrink: 1, alignItems: end && !compact ? "flex-end" : "flex-start" }}>
      <Text style={baseText(t, { size: compact ? t.pick<number>("--text-lg", 18) : t.pick<number>("--ticket-place-size", "--text-h2"), color: "--ink-1", family: "--font-headline", weight: "--weight-bold", leading: "--leading-snug" })}>{p.code}</Text>
      {!compact && p.city ? <Text style={baseText(t, { size: sm, color: "--ink-3" })}>{p.city}</Text> : null}
    </View>
  );
  const routeBlock = (compact: boolean) =>
    from && to ? (
      <View accessible accessibilityLabel={route} style={{ flexDirection: "row", alignItems: "center", justifyContent: compact ? "flex-start" : "space-between", gap: 12 }}>
        {place(from, false, compact)}
        <Text style={baseText(t, { size: 20, color: "--primary-ink" })}>{I18nManager.isRTL ? "←" : "→"}</Text>
        {place(to, true, compact)}
      </View>
    ) : null;

  const box = { borderWidth: 1, borderColor: t.pick<string>("--ticket-border", "--line"), borderRadius: t.pick<number>("--ticket-radius", "--radius-lg"), backgroundColor: t.pick<string>("--ticket-background", "--surface") };

  if (variant === "row") {
    const first = rows[0];
    return (
      <View {...rest} accessibilityLabel={name} style={[box, { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 16, rowGap: 8, paddingVertical: 12, paddingHorizontal: 16 }, style]}>
        {issuer}
        {routeBlock(true) ?? (title ? <Text style={baseText(t, { color: "--ink-1", weight: "--weight-semi" })}>{title}</Text> : null)}
        {first ? (
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
            <Text style={labelStyle}>{first.label}</Text>
            {timeValue(first)}
          </View>
        ) : null}
        {statusBadge ? <View style={{ marginStart: "auto" }}>{statusBadge}</View> : null}
      </View>
    );
  }

  const grid = (items: { key: string; label: string; value: ReactNode }[]) => (
    <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 12 }}>
      {items.map((item) => (
        <View key={item.key} accessible style={{ width: "33.33%", minWidth: 96, paddingEnd: 12, gap: 2 }}>
          <Text style={labelStyle}>{item.label}</Text>
          {item.value}
        </View>
      ))}
    </View>
  );

  return (
    <View {...rest} accessibilityLabel={name} style={[box, { gap, padding: t.pick<number>("--ticket-padding", "--space-5") }, style]}>
      {issuer || statusBadge ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          {issuer}
          {statusBadge}
        </View>
      ) : null}
      {title ? <Text style={baseText(t, { size: sm, color: "--ink-2" })}>{title}</Text> : null}
      {routeBlock(false)}
      {rows.length > 0 ? grid(rows.map((row, i) => ({ key: `t${i}`, label: row.label, value: timeValue(row) }))) : null}
      {shownFields.length > 0
        ? grid(
            shownFields.map((field, i) => ({
              key: `f${i}`,
              label: field.label,
              value: <Text style={field.emphasis ? baseText(t, { size: t.pick<number>("--ticket-emphasis-size", "--text-h4"), color: "--ink-1", weight: "--weight-bold" }) : valueStyle}>{String(field.value)}</Text>,
            })),
          )
        : null}
      {shownBadges.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {shownBadges.map((badge, i) => (
            <Badge key={`b${i}`} tone={badge.tone ?? (badge.assistance ? "info" : "neutral")}>{badge.label}</Badge>
          ))}
        </View>
      ) : null}
      {code && hasCode ? (
        <View style={{ alignItems: "center", gap }}>
          {/* Linha tracejada só em cima: borderStyle "dashed" num lado só falha no iOS, então vai em SVG. */}
          <Svg height={2} width="100%" accessibilityElementsHidden importantForAccessibility="no">
            <Line x1="0" y1="1" x2="100%" y2="1" stroke={t.pick<string>("--ticket-perforation", "--line")} strokeWidth={2} strokeDasharray="6 4" />
          </Svg>
          {code.type === "qr" ? (
            <QRCode value={code.value} label={code.label || text.code} size={168} caption={code.alternateText} />
          ) : (
            <>
              {code.src ? (
                <View style={{ maxWidth: "100%", padding: 8, borderRadius: t.pick<number>("--radius-sm", 4), backgroundColor: t.pick<string>("--ticket-code-background", "--legacy-white") }}>
                  <Image source={{ uri: code.src }} accessibilityLabel={code.label || text.code} resizeMode="contain" style={{ width: 260, maxWidth: "100%", height: code.type === "code128" || code.type === "pdf417" ? 80 : 160 }} />
                </View>
              ) : null}
              {code.alternateText ? <Text style={{ ...baseText(t, { size: sm, color: "--ink-1", family: "--font-mono" }), letterSpacing: 1 }}>{code.alternateText}</Text> : null}
            </>
          )}
        </View>
      ) : null}
      {actions && actions.length > 0 ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {actions.map((action, index) => (
            <Button key={index} variant={index === 0 ? "primary" : "secondary"} onPress={press(action)} style={{ flexGrow: 1 }}>
              {action.label}
            </Button>
          ))}
        </View>
      ) : null}
    </View>
  );
}
