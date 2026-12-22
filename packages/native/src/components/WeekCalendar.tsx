import { useEffect, useMemo, useState } from "react";
import { AccessibilityInfo, Pressable, ScrollView, Text, View } from "react-native";
import type { AccessibilityActionEvent, ViewProps } from "react-native";
import type {
  WeekCalendarChange,
  WeekCalendarCoreProps,
  WeekCalendarDate,
  WeekCalendarEvent,
  WeekCalendarSlot,
  WeekCalendarTone,
} from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, hitSlopFor } from "../primitives";
import { addDays, addMinutes, daysBetween, layoutDay, minutesOfDay, moveEvent, resizeEvent, sameDay, startOfDay, startOfWeek, toDate } from "../pure/weekMath";
import type { WeekBounds } from "../pure/weekMath";
import { Button } from "./Button";

export type { WeekCalendarChange, WeekCalendarDate, WeekCalendarEvent, WeekCalendarSlot, WeekCalendarTone };

export interface WeekCalendarProps extends WeekCalendarCoreProps, Omit<ViewProps, "children"> {
  /** Só no nativo: idioma das datas e horas (Intl). Os textos são fixos em português. Padrão "pt-BR". */
  locale?: string;
}

const TONES: Record<WeekCalendarTone, [string, string]> = {
  primary: ["--primary", "--primary-soft"],
  info: ["--info", "--info-soft"],
  good: ["--good", "--good-soft"],
  warning: ["--weak", "--weak-soft"],
  critical: ["--critical", "--critical-soft"],
  neutral: ["--ink-3", "--surface-2"],
};

/** Formatos de data e hora; sem `formatRange` no motor (Hermes), junta início e fim com travessão. */
export function weekCalendarFormat(locale = "pt-BR") {
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const ranged = time as Intl.DateTimeFormat & { formatRange?: (a: Date, b: Date) => string };
  return {
    time,
    hour: new Intl.DateTimeFormat(locale, { hour: "numeric" }),
    weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
    dayNumber: new Intl.DateTimeFormat(locale, { day: "numeric" }),
    dayLong: new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }),
    range: (a: Date, b: Date) => (ranged.formatRange ? ranged.formatRange(a, b) : `${time.format(a)} – ${time.format(b)}`),
  };
}

type Edit = { id: string; start: Date; end: Date };

/**
 * Grade da semana: um dia por coluna, uma linha por hora, eventos na hora de início e fim e lado a
 * lado quando se cruzam, linha "agora" no dia de hoje. No toque não há arraste: tocar e segurar um
 * evento abre a barra de mover (mais cedo, mais tarde, dia anterior, próximo dia, estender, encurtar,
 * Confirmar, Cancelar); o leitor de tela tem as mesmas ações no menu de ações do evento.
 */
export function WeekCalendar({
  events,
  weekStart: weekStartProp,
  dayCount = 7,
  startHour: startHourProp = 8,
  endHour: endHourProp = 20,
  step = 15,
  now: nowProp,
  onEventChange,
  onEventSelect,
  onSlotSelect,
  label = "Calendário da semana",
  locale = "pt-BR",
  style,
  ...rest
}: WeekCalendarProps) {
  const t = useRefy();
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    if (nowProp !== undefined) return;
    const timer = setInterval(() => setClock(new Date()), 60000);
    return () => clearInterval(timer);
  }, [nowProp]);
  const [edit, setEdit] = useState<Edit | null>(null);

  const startHour = Math.max(0, Math.min(23, Math.floor(startHourProp)));
  const endHour = Math.max(startHour + 1, Math.min(24, Math.ceil(endHourProp)));
  const hours = endHour - startHour;
  const days = Math.max(1, Math.floor(dayCount));
  const now = nowProp === null ? null : nowProp === undefined ? clock : toDate(nowProp);
  const weekStart = startOfDay(weekStartProp != null ? toDate(weekStartProp) : startOfWeek(now ?? new Date(), 1));
  const bounds: WeekBounds = { weekStart, dayCount: days, startHour, endHour, step };
  const dayList = Array.from({ length: days }, (_, i) => addDays(weekStart, i));
  const todayIndex = now ? dayList.findIndex((d) => sameDay(d, now)) : -1;
  const fmt = useMemo(() => weekCalendarFormat(locale), [locale]);
  const hourHeight = t.pick<number>("--week-calendar-hour-height", 48);
  const dayWidth = t.pick<number>("--week-calendar-day-min-width", 104);
  const timeWidth = t.pick<number>("--week-calendar-time-width", 56);

  const parsed = events.map((event) => {
    const start = toDate(event.start);
    const end = toDate(event.end);
    const times = edit?.id === event.id ? edit : { start, end: end > start ? end : addMinutes(start, step) };
    return { event, original: { start, end: end > start ? end : addMinutes(start, step) }, ...times };
  });
  const placed = new Map<string, { day: number; start: number; end: number; column: number; columns: number }>();
  const byDay = new Map<number, { id: string; start: number; end: number }[]>();
  for (const p of parsed) {
    const day = daysBetween(weekStart, p.start);
    if (day < 0 || day >= days) continue;
    const from = Math.max(0, minutesOfDay(p.start) - startHour * 60);
    const to = Math.min(hours * 60, (sameDay(p.start, p.end) ? minutesOfDay(p.end) : 24 * 60) - startHour * 60);
    if (to <= 0 || from >= hours * 60) continue;
    byDay.set(day, [...(byDay.get(day) ?? []), { id: p.event.id, start: from, end: Math.max(to, from + 1) }]);
  }
  for (const [day, list] of byDay) for (const item of layoutDay(list)) placed.set(item.id, { ...item, day });

  const nameOf = (event: WeekCalendarEvent, start: Date, end: Date) =>
    [event.title, fmt.range(start, end), event.detail, fmt.dayLong.format(start), event.locked ? "travado" : undefined].filter(Boolean).join(", ");
  const movable = (event: WeekCalendarEvent) => Boolean(onEventChange) && !event.locked;
  const commit = (event: WeekCalendarEvent, next: { start: Date; end: Date }, original: { start: Date; end: Date }) => {
    setEdit(null);
    if (next.start.getTime() === original.start.getTime() && next.end.getTime() === original.end.getTime()) return;
    onEventChange?.(event, { start: next.start, end: next.end });
    AccessibilityInfo.announceForAccessibility(`${event.title} foi para ${fmt.dayLong.format(next.start)}, ${fmt.range(next.start, next.end)}.`);
  };
  const shift = (start: Date, end: Date, action: string) => {
    switch (action) {
      case "later": return moveEvent(start, end, 0, step, bounds);
      case "earlier": return moveEvent(start, end, 0, -step, bounds);
      case "nextDay": return moveEvent(start, end, 1, 0, bounds);
      case "previousDay": return moveEvent(start, end, -1, 0, bounds);
      case "extend": return resizeEvent(start, end, step, bounds);
      case "shorten": return resizeEvent(start, end, -step, bounds);
      default: return null;
    }
  };
  const ACTIONS = [
    { name: "earlier", label: "Mais cedo" },
    { name: "later", label: "Mais tarde" },
    { name: "previousDay", label: "Dia anterior" },
    { name: "nextDay", label: "Próximo dia" },
    { name: "shorten", label: "Terminar mais cedo" },
    { name: "extend", label: "Terminar mais tarde" },
  ];

  const editing = edit ? parsed.find((p) => p.event.id === edit.id) : undefined;
  const line = t.pick<string>("--line-soft", "--line");
  const small = (color = "--ink-2") => baseText(t, { size: t.pick<number>("--text-2xs", 11), color });

  return (
    <View
      {...rest}
      accessibilityLabel={label}
      style={[{ borderWidth: 1, borderColor: t.pick<string>("--line"), borderRadius: t.pick<number>("--week-calendar-radius", "--radius-md", 8), backgroundColor: t.pick<string>("--week-calendar-background", "--surface"), overflow: "hidden" }, style]}
    >
      <ScrollView style={{ maxHeight: t.pick<number>("--week-calendar-max-height", 560) }} nestedScrollEnabled>
        <View style={{ flexDirection: "row" }}>
          <View style={{ width: timeWidth, paddingTop: 52 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {Array.from({ length: hours }, (_, i) => (
              <View key={i} style={{ height: hourHeight, alignItems: "flex-end", paddingRight: 8 }}>
                <Text style={small("--ink-3")}>{fmt.hour.format(addMinutes(weekStart, (startHour + i) * 60))}</Text>
              </View>
            ))}
          </View>
          <ScrollView horizontal nestedScrollEnabled contentOffset={{ x: todayIndex > 1 ? (todayIndex - 1) * dayWidth : 0, y: 0 }}>
            {dayList.map((day, i) => {
              const today = i === todayIndex;
              return (
                <View key={day.getTime()} style={{ width: dayWidth, borderLeftWidth: 1, borderLeftColor: line }}>
                  <View style={{ height: 52, alignItems: "center", justifyContent: "center", borderBottomWidth: 1, borderBottomColor: t.pick<string>("--line") }} accessibilityRole="header" accessibilityLabel={fmt.dayLong.format(day) + (today ? ", hoje" : "")}>
                    <Text style={small(today ? "--primary-ink" : "--ink-3")}>{fmt.weekday.format(day)}</Text>
                    <View style={{ minWidth: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: today ? t.pick<string>("--week-calendar-today-background", "--primary") : undefined }}>
                      <Text style={{ ...baseText(t, { size: t.pick<number>("--text-md", 16), weight: "--weight-semi", color: today ? "--on-primary" : "--ink-1" }) }}>{fmt.dayNumber.format(day)}</Text>
                    </View>
                  </View>
                  <View style={{ height: hours * hourHeight, backgroundColor: today ? t.pick<string>("--week-calendar-today-column", "--surface-2") : undefined }}>
                    {Array.from({ length: hours }, (_, row) => {
                      const start = addMinutes(day, (startHour + row) * 60);
                      const limit = addMinutes(day, endHour * 60);
                      const slotEnd = addMinutes(start, 60);
                      return (
                        <Pressable
                          key={row}
                          disabled={!onSlotSelect}
                          accessible={Boolean(onSlotSelect)}
                          accessibilityRole={onSlotSelect ? "button" : undefined}
                          accessibilityLabel={onSlotSelect ? `${fmt.dayLong.format(day)}, ${fmt.time.format(start)}` : undefined}
                          onPress={() => onSlotSelect?.({ start, end: slotEnd > limit ? limit : slotEnd })}
                          style={{ height: hourHeight, borderTopWidth: row ? 1 : 0, borderTopColor: line }}
                        />
                      );
                    })}
                    {today && now && minutesOfDay(now) >= startHour * 60 && minutesOfDay(now) <= endHour * 60 && (
                      <View
                        pointerEvents="none"
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        style={{ position: "absolute", left: 0, right: 0, top: ((minutesOfDay(now) - startHour * 60) / 60) * hourHeight - 1, height: 2, backgroundColor: t.pick<string>("--week-calendar-now-color", "--critical") }}
                      />
                    )}
                    {parsed.map(({ event, start, end, original }) => {
                      const spot = placed.get(event.id);
                      if (!spot || spot.day !== i) return null;
                      const [tone, soft] = TONES[event.tone ?? "primary"];
                      const width = dayWidth / spot.columns - 4;
                      const height = Math.max(24, ((spot.end - spot.start) / 60) * hourHeight - 2);
                      const canMove = movable(event);
                      return (
                        <Pressable
                          key={event.id}
                          accessibilityRole="button"
                          accessibilityLabel={nameOf(event, start, end)}
                          accessibilityHint={canMove ? "Toque e segure para mover." : undefined}
                          accessibilityState={{ selected: edit?.id === event.id }}
                          accessibilityActions={canMove ? ACTIONS : undefined}
                          onAccessibilityAction={(e: AccessibilityActionEvent) => {
                            const next = shift(start, end, e.nativeEvent.actionName);
                            if (next) commit(event, next, original);
                          }}
                          hitSlop={hitSlopFor(height, width)}
                          onPress={() => onEventSelect?.(event)}
                          onLongPress={canMove ? () => setEdit({ id: event.id, start, end }) : undefined}
                          style={{
                            position: "absolute",
                            top: (spot.start / 60) * hourHeight + 1,
                            left: (spot.column * dayWidth) / spot.columns + 2,
                            width,
                            height,
                            paddingVertical: 2,
                            paddingLeft: 8,
                            paddingRight: 4,
                            overflow: "hidden",
                            borderLeftWidth: 3,
                            borderLeftColor: t.pick<string>(tone),
                            borderRadius: t.pick<number>("--week-calendar-event-radius", "--radius-sm", 4),
                            backgroundColor: t.pick<string>(soft),
                            ...(edit?.id === event.id ? { borderWidth: 2, borderColor: t.pick<string>("--primary-ink", "--primary") } : null),
                          }}
                        >
                          <Text numberOfLines={1} style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-1", weight: "--weight-semi" })}>{event.title}</Text>
                          <Text numberOfLines={1} style={small()}>{fmt.range(start, end)}</Text>
                          {event.detail && <Text numberOfLines={1} style={small()}>{event.detail}</Text>}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </ScrollView>
      {editing && edit && (
        <View style={{ gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: t.pick<string>("--line") }}>
          <Text accessibilityLiveRegion="polite" style={baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-1" })}>
            {`${editing.event.title}: ${fmt.dayLong.format(edit.start)}, ${fmt.range(edit.start, edit.end)}`}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {ACTIONS.map((action) => (
              <Button
                key={action.name}
                size="sm"
                variant="secondary"
                onPress={() => {
                  const next = shift(edit.start, edit.end, action.name);
                  if (!next) return;
                  setEdit({ id: edit.id, ...next });
                  AccessibilityInfo.announceForAccessibility(`${fmt.dayLong.format(next.start)}, ${fmt.range(next.start, next.end)}`);
                }}
              >
                {action.label}
              </Button>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}>
            <Button
              size="sm"
              variant="ghost"
              onPress={() => {
                setEdit(null);
                AccessibilityInfo.announceForAccessibility(`Mudança em ${editing.event.title} cancelada.`);
              }}
            >
              Cancelar
            </Button>
            <Button size="sm" onPress={() => commit(editing.event, edit, editing.original)}>Confirmar</Button>
          </View>
        </View>
      )}
    </View>
  );
}
