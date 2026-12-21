// Conversões entre o JSON do agente e as props das famílias da curadoria, iguais na web e no
// React Native. Sem React: só dados.

/** Props já resolvidas pelo GenericBinder: valores do modelo, `setX` dos campos e `action()`. */
export type Props = Record<string, any>;

export const text = (value: unknown) => (value === undefined || value === null ? "" : String(value));
export const optionalText = (value: unknown) => (value === undefined || value === null ? undefined : String(value));
export const numberOr = (value: unknown, fallback: number | null = null) => (typeof value === "number" && Number.isFinite(value) ? value : fallback);
export const stringList = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);
export const objectList = <T>(value: unknown): T[] => (Array.isArray(value) ? (value.filter((item) => item && typeof item === "object") as T[]) : []);

/** "2026-12-24" vira meia-noite local (new Date("2026-12-24") seria UTC e cairia no dia 23 no Brasil). */
export function parseDay(value: unknown): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
  if (!match) return undefined;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function formatDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** `days` do Calendar no formato do refy: `dayInfo(date)` e `isDateDisabled(date)`. */
export function calendarDays(props: Props) {
  const days = props.days && typeof props.days === "object" ? (props.days as Record<string, { text: string; label?: string; tone?: "default" | "positive" | "muted" }>) : undefined;
  const disabled = new Set(stringList(props.disabledDates));
  return {
    dayInfo: days ? (date: Date) => days[formatDay(date)] : undefined,
    isDateDisabled: disabled.size ? (date: Date) => disabled.has(formatDay(date)) : undefined,
  };
}

export interface ReactionData {
  emoji: string;
  count: number;
  reacted?: boolean;
  label?: string;
}

/** Liga ou desliga a reação da pessoa e devolve a lista nova; emoji novo entra com 1. */
export function toggleReaction(list: ReactionData[], emoji: string): ReactionData[] {
  const found = list.find((reaction) => reaction.emoji === emoji);
  if (!found) return [...list, { emoji, count: 1, reacted: true }];
  return list
    .map((reaction) =>
      reaction.emoji === emoji ? { ...reaction, reacted: !reaction.reacted, count: Math.max(0, reaction.count + (reaction.reacted ? -1 : 1)) } : reaction,
    )
    .filter((reaction) => reaction.count > 0);
}

/** Uma ação depois de gravar o valor: o contexto do evento já lê o valor novo pelo `{"@path"}`. */
export function after(props: Props, write: () => void, name = "action") {
  write();
  const fire = props[name];
  if (typeof fire === "function") void fire();
}
