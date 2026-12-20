import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { GanttCoreProps, GanttItem, GanttRange, GanttScale, GanttStatus } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText } from "../primitives";

export type { GanttItem, GanttRange, GanttScale, GanttStatus };
export interface GanttProps extends GanttCoreProps, Omit<ViewProps, "children"> {}

const DAY_WIDTH: Record<GanttScale, number> = { week: 28, month: 6, quarter: 2 };
const END_PADDING: Record<GanttScale, number> = { week: 2, month: 10, quarter: 30 };
const ROW = 44;
const HEAD = 32;
const NAME = 132;
const STATUS: Record<GanttStatus, string> = { planned: "planejado", "on-track": "no prazo", "at-risk": "em risco", late: "atrasado", done: "concluído" };
const TONE: Record<GanttStatus, [string, string]> = {
  planned: ["--surface-2", "--ink-3"],
  "on-track": ["--info-soft", "--info"],
  "at-risk": ["--weak-soft", "--weak-ink"],
  late: ["--critical-soft", "--critical-ink"],
  done: ["--good-soft", "--good-ink"],
};

function parseDay(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
const addDays = (date: Date, n: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const daysBetween = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / 86400000);
function startOfUnit(date: Date, scale: GanttScale) {
  if (scale === "week") return addDays(date, -((date.getDay() + 6) % 7));
  if (scale === "month") return new Date(date.getFullYear(), date.getMonth(), 1);
  return new Date(date.getFullYear(), date.getMonth() - (date.getMonth() % 3), 1);
}
function nextUnit(date: Date, scale: GanttScale) {
  if (scale === "week") return addDays(date, 7);
  return new Date(date.getFullYear(), date.getMonth() + (scale === "month" ? 1 : 3), 1);
}

const dayMonth = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long" });
const dayMonthYear = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric" });
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}` : names[0]);

/** "Lançamento beta, 3 de março a 21 de março, 60% concluído, atrasado, responsável Ana, depois de API": o mesmo texto da web em português. */
export function ganttItemLabel(item: GanttItem, items: GanttItem[] = []) {
  const start = parseDay(item.start);
  const end = parseDay(item.end);
  const fmt = start.getFullYear() === end.getFullYear() ? dayMonth : dayMonthYear;
  const status = STATUS[item.status ?? "planned"];
  const parts = item.milestone
    ? [item.label, "marco", fmt.format(end), status]
    : [item.label, `${fmt.format(start)} a ${fmt.format(end)}`, ...(item.progress != null ? [`${Math.round(item.progress)}% concluído`] : []), status];
  if (item.owner) parts.push(`responsável ${item.owner}`);
  const after = (item.dependsOn ?? []).map((id) => items.find((i) => i.id === id)?.label).filter((v): v is string => Boolean(v));
  if (after.length) parts.push(`depois de ${list(after)}`);
  return parts.join(", ");
}

/**
 * Roadmap com a lista à esquerda, fixa, e a linha do tempo à direita, que rola de lado. Cada linha
 * é um botão com o nome completo do item; grupos abrem e fecham no toque. Sem as setas de
 * dependência desenhadas: "depois de …" vai no nome lido.
 */
export function Gantt({ items, scale = "month", range, today, onItemClick, defaultCollapsed, selectedId, label = "Roadmap", style, ...rest }: GanttProps) {
  const t = useRefy();
  const [collapsed, setCollapsed] = useState<string[]>(defaultCollapsed ?? []);
  const dayWidth = DAY_WIDTH[scale];

  const axis = useMemo(() => {
    const fallback = today ? parseDay(today) : new Date();
    const starts = items.map((i) => parseDay(i.start).getTime());
    const ends = items.map((i) => parseDay(i.end).getTime());
    const first = range ? parseDay(range.start) : startOfUnit(starts.length ? new Date(Math.min(...starts)) : fallback, scale);
    const lastDay = range ? parseDay(range.end) : ends.length ? new Date(Math.max(...ends)) : fallback;
    const end = range ? addDays(lastDay, 1) : nextUnit(startOfUnit(addDays(lastDay, END_PADDING[scale]), scale), scale);
    const units: { start: number; width: number; date: Date }[] = [];
    for (let cursor = startOfUnit(first, scale); cursor < end; cursor = nextUnit(cursor, scale)) {
      const from = Math.max(0, daysBetween(first, cursor));
      const to = Math.min(daysBetween(first, end), daysBetween(first, nextUnit(cursor, scale)));
      if (to > from) units.push({ start: from, width: to - from, date: cursor });
    }
    return { origin: first, days: Math.max(1, daysBetween(first, end)), units };
  }, [items, range, scale, today]);

  type Row = { kind: "group"; name: string; count: number } | { kind: "item"; item: GanttItem; nested: boolean };
  const rows: Row[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    if (!item.group) { rows.push({ kind: "item", item, nested: false }); continue; }
    if (seen.has(item.group)) continue;
    seen.add(item.group);
    const members = items.filter((i) => i.group === item.group);
    rows.push({ kind: "group", name: item.group, count: members.length });
    if (!collapsed.includes(item.group)) for (const member of members) rows.push({ kind: "item", item: member, nested: true });
  }

  const unitLabel = (date: Date) =>
    scale === "quarter" ? `${Math.floor(date.getMonth() / 3) + 1}º tri ${date.getFullYear()}`
      : scale === "month" ? new Intl.DateTimeFormat("pt-BR", { month: "short", year: "numeric" }).format(date)
        : new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" }).format(date);
  const todayOffset = today === null ? null : daysBetween(axis.origin, today ? parseDay(today) : new Date());
  const todayX = todayOffset != null && todayOffset >= 0 && todayOffset < axis.days ? (todayOffset + 0.5) * dayWidth : null;
  const width = axis.days * dayWidth;
  const line = t.pick<string>("--line");
  const ink3 = t.pick<string>("--ink-3");
  const small = baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" });
  const toggle = (name: string) => setCollapsed((c) => (c.includes(name) ? c.filter((g) => g !== name) : [...c, name]));

  const nameColumn = rows.map((row) =>
    row.kind === "group" ? (
      <Pressable
        key={`g:${row.name}`}
        accessibilityRole="button"
        accessibilityLabel={`${row.name}, ${row.count} ${row.count === 1 ? "item" : "itens"}`}
        accessibilityState={{ expanded: !collapsed.includes(row.name) }}
        onPress={() => toggle(row.name)}
        style={({ pressed }) => ({ height: ROW, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 8, backgroundColor: pressed ? t.pick<string>("--surface-2") : "transparent", borderBottomWidth: 1, borderBottomColor: line })}
      >
        <Svg width={14} height={14} viewBox="0 0 16 16" fill="none" stroke={ink3} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ transform: [{ rotate: collapsed.includes(row.name) ? "0deg" : "90deg" }] }}>
          <Path d="m6 4 4 4-4 4" />
        </Svg>
        <Text numberOfLines={1} style={{ ...baseText(t, { size: t.pick<number>("--text-sm", 13), weight: "--weight-semibold" }), flex: 1 }}>{row.name}</Text>
      </Pressable>
    ) : (
      <Pressable
        key={`i:${row.item.id}`}
        accessibilityRole={onItemClick ? "button" : "text"}
        accessibilityLabel={ganttItemLabel(row.item, items)}
        accessibilityState={selectedId === undefined ? undefined : { selected: row.item.id === selectedId }}
        disabled={!onItemClick}
        onPress={() => onItemClick?.(row.item)}
        style={({ pressed }) => {
          const selected = row.item.id === selectedId;
          return {
            height: ROW,
            justifyContent: "center",
            paddingLeft: row.nested ? 28 : 8,
            paddingRight: 8,
            backgroundColor: selected ? t.pick<string>("--primary-soft") : pressed ? t.pick<string>("--surface-2") : "transparent",
            borderLeftWidth: selected ? 3 : 0,
            borderLeftColor: t.pick<string>("--primary"),
            borderBottomWidth: 1,
            borderBottomColor: line,
          };
        }}
      >
        <Text numberOfLines={1} style={baseText(t, { size: t.pick<number>("--text-sm", 13), ...(row.item.id === selectedId ? { weight: "--weight-semibold" } : {}) })}>{row.item.label}</Text>
        {row.item.owner ? <Text numberOfLines={1} style={small}>{row.item.owner}</Text> : null}
      </Pressable>
    ),
  );

  return (
    <View accessibilityLabel={label} {...rest} style={[{ flexDirection: "row", borderWidth: 1, borderColor: line, borderRadius: t.pick<number>("--radius-md", 8), overflow: "hidden", backgroundColor: t.pick<string>("--surface") }, style]}>
      <View style={{ width: NAME, borderRightWidth: 1, borderRightColor: line }}>
        <View style={{ height: HEAD, justifyContent: "center", paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: line, backgroundColor: t.pick<string>("--surface-2") }}>
          <Text style={small}>Itens</Text>
        </View>
        {nameColumn}
      </View>
      <ScrollView horizontal accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden contentOffset={{ x: todayX != null ? Math.max(0, todayX - 80) : 0, y: 0 }}>
        <View style={{ width }}>
          <View style={{ height: HEAD, borderBottomWidth: 1, borderBottomColor: line, backgroundColor: t.pick<string>("--surface-2") }}>
            {axis.units.map((u) => (
              <Text key={u.date.getTime()} numberOfLines={1} style={{ ...small, position: "absolute", left: u.start * dayWidth + 6, top: 8, width: u.width * dayWidth - 8 }}>{unitLabel(u.date)}</Text>
            ))}
          </View>
          {rows.map((row) => {
            if (row.kind === "group") return <View key={`g:${row.name}`} style={{ height: ROW, borderBottomWidth: 1, borderBottomColor: line }} />;
            const { item } = row;
            const [soft, ink] = TONE[item.status ?? "planned"];
            const start = Math.max(0, daysBetween(axis.origin, parseDay(item.milestone ? item.end : item.start)));
            const end = Math.min(axis.days, daysBetween(axis.origin, parseDay(item.end)) + 1);
            return (
              <Pressable key={`i:${item.id}`} accessible={false} disabled={!onItemClick} onPress={() => onItemClick?.(item)} style={{ height: ROW, borderBottomWidth: 1, borderBottomColor: line, justifyContent: "center" }}>
                {item.milestone ? (
                  <View style={{ position: "absolute", left: (start + 0.5) * dayWidth - 7, width: 14, height: 14, backgroundColor: t.pick<string>(ink), transform: [{ rotate: "45deg" }] }} />
                ) : (
                  <View style={{ position: "absolute", left: start * dayWidth, width: Math.max(6, (end - start) * dayWidth), height: 18, borderRadius: t.pick<number>("--radius-sm", 4), borderWidth: 1, borderColor: t.pick<string>(ink), backgroundColor: t.pick<string>(soft), overflow: "hidden" }}>
                    {item.progress != null && <View style={{ width: `${Math.max(0, Math.min(100, item.progress))}%`, height: "100%", backgroundColor: t.pick<string>(ink) }} />}
                  </View>
                )}
              </Pressable>
            );
          })}
          {todayX != null && <View pointerEvents="none" style={{ position: "absolute", left: todayX - 1, top: 0, bottom: 0, width: 2, backgroundColor: t.pick<string>("--primary") }} />}
        </View>
      </ScrollView>
    </View>
  );
}
