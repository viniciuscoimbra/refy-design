// Cor estável por pessoa e iniciais, sem React. O Mobile tem cópia idêntica da conta da cor.
import type { PresencePerson } from "../../contracts/presence-avatars";

/** The chart palette, in order: each person gets one of these by `id`. */
export const presencePalette = [
  "--chart-primary",
  "--chart-secondary",
  "--chart-tertiary",
  "--chart-quaternary",
  "--chart-quinary",
  "--chart-senary",
  "--chart-septenary",
  "--chart-octonary",
] as const;

/** Same id, same slot: FNV-1a over the id, mixed so the low bits spread, folded into the palette size. */
export function presenceColorIndex(id: string, size: number = presencePalette.length): number {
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

/** The person's color as a CSS value: their own `color`, or a palette token picked by `id`. */
export function presenceColor(person: Pick<PresencePerson, "id" | "color">): string {
  return person.color ?? `var(${presencePalette[presenceColorIndex(person.id)]})`;
}

/** First letter of the first and last names. */
export function presenceInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return ((parts[0][0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "")).toUpperCase();
}
