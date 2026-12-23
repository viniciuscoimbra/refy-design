import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { Seat, SeatAssignments, SeatCategory, SeatCategoryTone, SeatMapCoreProps, SeatMapVariant, SeatPassenger, SeatRow, SeatStatus } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, hitSlopFor } from "../primitives";
import { dropAdjacent, pickAdjacent } from "./seatAdjacency";

export type { Seat, SeatAssignments, SeatCategory, SeatCategoryTone, SeatMapVariant, SeatPassenger, SeatRow, SeatStatus };
export interface SeatMapProps extends SeatMapCoreProps, Omit<ViewProps, "children"> {}

const SIZE = 34;
const TONES: Record<SeatCategoryTone, [string, string]> = {
  neutral: ["--surface", "--line-strong"],
  primary: ["--primary-soft", "--primary"],
  info: ["--info-soft", "--info"],
  good: ["--good-soft", "--good"],
  weak: ["--weak-soft", "--weak-ink"],
};
const STATUS: Record<SeatStatus | "selected", string> = { available: "disponível", occupied: "ocupado", blocked: "bloqueado", selected: "selecionado" };
const number = new Intl.NumberFormat("pt-BR");
const ICONS = { occupied: "m5 5 10 10M15 5 5 15", blocked: "M4.5 15.5 15.5 4.5", selected: "m4.5 10.5 3.5 3.5 7.5-8" };

/** "Assento 12C, corredor, Conforto, R$ 45, disponível": o mesmo texto da web em português. */
export function seatMapSeatLabel(seat: Seat, row: SeatRow, col: number, options: { variant?: SeatMapVariant; categories?: SeatCategory[]; selected?: boolean; formatPrice?: (n: number) => string; owner?: { name: string; n: number } } = {}) {
  const parts = [`Assento ${seat.label}`];
  if ((options.variant ?? "plane") === "plane" && (col === 0 || col === row.seats.length - 1)) parts.push("janela");
  else if (row.seats[col - 1] === null || row.seats[col + 1] === null) parts.push("corredor");
  const category = options.categories?.find((c) => c.id === seat.category);
  if (category) parts.push(category.label);
  const cost = seat.price ?? category?.price;
  if (cost != null) parts.push(options.formatPrice ? options.formatPrice(cost) : number.format(cost));
  if (options.owner) parts.push(`de ${options.owner.name}, passageiro ${options.owner.n}`);
  else parts.push(options.selected ? STATUS.selected : STATUS[seat.status ?? "available"]);
  return parts.join(", ");
}

/** "2 de 4 assentos selecionados: 12C, 12D", anunciado a cada escolha. */
export function seatMapCount(n: number, max: number | undefined, labels: string[]) {
  if (n === 0) return "Nenhum assento selecionado";
  return `${max ? `${n} de ${max}` : n} ${(max ?? n) === 1 ? "assento selecionado" : "assentos selecionados"}: ${labels.join(", ")}`;
}

/**
 * Mapa de assentos de avião ou de cinema. Cada assento é um botão de 34 pt (alvo de 44 pt) com nome
 * completo e estado selecionado ou desativado; ocupado tem um X e bloqueado um traço, além da cor.
 * A contagem de escolhidos vai numa região live. Em tela estreita o mapa rola de lado por dentro.
 */
export function SeatMap({
  rows, categories = [], variant = "plane", value, defaultValue, onChange, max, adjacent = false, formatPrice, label = "Mapa de assentos",
  passengers, assignments, defaultAssignments, onAssignmentsChange, activePassenger, onActivePassengerChange, style, ...rest
}: SeatMapProps) {
  const t = useRefy();
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const [notice, setNotice] = useState<string | null>(null);
  // Passageiros: mesma regra da web. O assento vai para o passageiro ativo (trocando o dele); o
  // próprio assento de novo libera; o assento de outro passa a vez para ele.
  const seated = passengers && passengers.length > 0 ? passengers : null;
  const [innerAssign, setInnerAssign] = useState<SeatAssignments>(defaultAssignments ?? {});
  const assigned = assignments ?? innerAssign;
  const seatsOf = (map: SeatAssignments) => (seated ?? []).flatMap((p) => (map[p.id] ? [map[p.id]] : []));
  const ownerOf = (seatId: string) => seated?.find((p) => assigned[p.id] === seatId);
  const firstFree = (map: SeatAssignments, after = -1) => {
    if (!seated) return undefined;
    for (let i = 1; i <= seated.length; i++) { const p = seated[(after + i) % seated.length]; if (!map[p.id]) return p.id; }
    return undefined;
  };
  const [innerActive, setInnerActive] = useState<string | undefined>(undefined);
  const wanted = activePassenger ?? innerActive;
  const activeId = seated?.some((p) => p.id === wanted) ? wanted : (firstFree(assigned) ?? seated?.[0]?.id);
  const selected = seated ? seatsOf(assigned) : (value ?? inner);
  const seats = rows.flatMap((r) => r.seats.filter((s): s is Seat => Boolean(s)));
  const commit = (next: string[]) => { if (value === undefined) setInner(next); setNotice(null); onChange?.(next); };
  const setActive = (id: string | undefined) => {
    if (!id || id === activeId) return;
    if (activePassenger === undefined) setInnerActive(id);
    onActivePassengerChange?.(id);
  };
  const pickFor = (seat: Seat) => {
    const who = seated!.find((p) => p.id === activeId)!;
    const owner = ownerOf(seat.id);
    if (owner && owner.id !== who.id) { setActive(owner.id); setNotice(`Escolhendo o assento de ${owner.name}`); return; }
    const next = { ...assigned };
    if (owner) delete next[who.id];
    else next[who.id] = seat.id;
    if (assignments === undefined) setInnerAssign(next);
    onAssignmentsChange?.(next);
    onChange?.(seatsOf(next));
    if (!owner) setActive(firstFree(next, seated!.indexOf(who)));
    setNotice(owner ? `Assento ${seat.label} liberado, ${who.name} está sem assento` : `Assento ${seat.label} para ${who.name}`);
  };
  const toggle = (seat: Seat) => {
    if ((seat.status ?? "available") !== "available") return;
    if (seated) return pickFor(seat);
    if (selected.includes(seat.id)) return commit(adjacent ? dropAdjacent(rows, selected, seat.id) : selected.filter((id) => id !== seat.id));
    if (max === 1) return commit([seat.id]);
    if (adjacent) {
      const { next, restarted } = pickAdjacent(rows, selected, seat.id);
      if (!restarted && max != null && next.length > max) return setNotice(`Você pode escolher até ${max} ${max === 1 ? "assento" : "assentos"}`);
      commit(next);
      if (restarted) setNotice(`Os lugares precisam ficar lado a lado. Recomeçamos pelo ${seat.label}`);
      return;
    }
    if (max != null && selected.length >= max) return setNotice(`Você pode escolher até ${max} ${max === 1 ? "assento" : "assentos"}`);
    commit([...selected, seat.id]);
  };
  const small = baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" });
  const price = (n: number) => (formatPrice ? formatPrice(n) : number.format(n));
  const glyph = (kind: keyof typeof ICONS, color: string, size = 18) => (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><Path d={ICONS[kind]} /></Svg>
  );

  return (
    <View accessibilityLabel={label} {...rest} style={[{ gap: 12 }, style]}>
      {seated && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Passageiros" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {seated.map((p, i) => {
            const on = p.id === activeId;
            const seatId = assigned[p.id];
            const seatLabel = seatId ? seats.find((s) => s.id === seatId)?.label : undefined;
            return (
              <Pressable
                key={p.id}
                accessibilityRole="radio"
                accessibilityLabel={`${p.name}, ${seatLabel ? `Assento ${seatLabel}` : "Ainda sem assento"}`}
                accessibilityState={{ checked: on }}
                onPress={() => setActive(p.id)}
                style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4, paddingLeft: 8, paddingRight: 12, borderWidth: 1, borderRadius: t.pick<number>("--radius-md", 10), borderColor: t.pick<string>(on ? "--primary" : "--line"), backgroundColor: t.pick<string>(on ? "--primary-soft" : "--surface") }}
              >
                <View style={{ width: 24, height: 24, borderRadius: 6, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: t.pick<string>(seatId ? "--primary" : "--line-strong"), backgroundColor: t.pick<string>(seatId ? "--primary" : "--surface") }}>
                  <Text style={baseText(t, { size: t.pick<number>("--text-xs", 12), weight: "--weight-semi", color: seatId ? "--on-primary" : "--ink-1" })}>{i + 1}</Text>
                </View>
                <View>
                  <Text style={baseText(t, { size: t.pick<number>("--text-sm", 13), weight: "--weight-medium" })}>{p.name}</Text>
                  <Text style={small}>{seatLabel ? `Assento ${seatLabel}` : "Ainda sem assento"}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
      <ScrollView horizontal contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
        <View style={{ gap: 6, padding: 8 }}>
          {variant === "cinema" ? (
            <View style={{ alignItems: "center", borderTopWidth: 4, borderTopColor: t.pick<string>("--line-strong"), borderRadius: 12, paddingTop: 4, marginBottom: 12 }}>
              <Text style={small}>TELA</Text>
            </View>
          ) : (
            <View style={{ alignItems: "center", justifyContent: "center", height: 48, borderTopLeftRadius: 200, borderTopRightRadius: 200, borderWidth: 1, borderBottomWidth: 0, borderColor: t.pick<string>("--line"), backgroundColor: t.pick<string>("--surface-2") }}>
              <Text style={small}>FRENTE</Text>
            </View>
          )}
          {rows.map((row, r) => (
            <View key={row.label + r} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Text style={{ ...small, width: 22, textAlign: "center" }}>{row.label}</Text>
              {row.seats.map((seat, c) => {
                if (!seat) return <View key={`aisle-${c}`} style={{ width: SIZE * 0.6 }} />;
                const status = seat.status ?? "available";
                const on = selected.includes(seat.id);
                const owner = seated ? ownerOf(seat.id) : undefined;
                const [soft, edge] = status === "available" ? TONES[categories.find((k) => k.id === seat.category)?.tone ?? "neutral"] : ["--surface-2", "--line"];
                return (
                  <Pressable
                    key={seat.id}
                    accessibilityRole="button"
                    accessibilityLabel={seatMapSeatLabel(seat, row, c, { variant, categories, selected: on, formatPrice, owner: owner ? { name: owner.name, n: seated!.indexOf(owner) + 1 } : undefined })}
                    accessibilityState={{ selected: on, disabled: status !== "available" }}
                    disabled={status !== "available"}
                    hitSlop={hitSlopFor(SIZE, SIZE)}
                    onPress={() => toggle(seat)}
                    style={({ pressed }) => ({ width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center", borderWidth: 1, borderTopLeftRadius: 8, borderTopRightRadius: 8, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, borderColor: t.pick<string>(on ? "--primary" : edge), backgroundColor: on ? t.pick<string>("--primary") : pressed ? t.pick<string>("--primary-soft") : t.pick<string>(soft) })}
                  >
                    {owner ? <Text style={baseText(t, { size: t.pick<number>("--text-xs", 12), weight: "--weight-semi", color: "--on-primary" })}>{seated!.indexOf(owner) + 1}</Text>
                      : on ? glyph("selected", t.pick<string>("--on-primary"))
                      : status === "occupied" ? glyph("occupied", t.pick<string>("--ink-3"))
                        : status === "blocked" ? glyph("blocked", t.pick<string>("--ink-3"))
                          : <Text style={baseText(t, { size: t.pick<number>("--text-2xs", 11), weight: "--weight-medium" })}>{seat.label}</Text>}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
      <Text accessibilityLiveRegion="polite" style={baseText(t, { size: t.pick<number>("--text-sm", 13), weight: "--weight-medium" })}>
        {notice ?? seatMapCount(selected.length, seated ? seated.length : max, seats.filter((s) => selected.includes(s.id)).map((s) => s.label))}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {categories.map((c) => {
          const [soft, edge] = TONES[c.tone ?? "neutral"];
          return (
            <View key={c.id} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View style={{ width: 16, height: 16, borderRadius: 4, borderWidth: 1, borderColor: t.pick<string>(edge), backgroundColor: t.pick<string>(soft) }} />
              <Text style={small}>{c.price != null ? `${c.label} ${price(c.price)}` : c.label}</Text>
            </View>
          );
        })}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ width: 16, height: 16, borderRadius: 4, alignItems: "center", justifyContent: "center", backgroundColor: t.pick<string>("--primary") }}>{glyph("selected", t.pick<string>("--on-primary"), 12)}</View>
          <Text style={small}>Selecionado</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ width: 16, height: 16, borderRadius: 4, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: t.pick<string>("--line"), backgroundColor: t.pick<string>("--surface-2") }}>{glyph("occupied", t.pick<string>("--ink-3"), 12)}</View>
          <Text style={small}>Ocupado</Text>
        </View>
      </View>
    </View>
  );
}
