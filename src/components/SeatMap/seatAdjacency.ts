// Lugares lado a lado (`adjacent`): mesma fileira, colunas seguidas, sem corredor (`null`) no meio.
// Cópia igual em packages/native/src/components/seatAdjacency.ts; mude as duas juntas.
import type { SeatRow } from "../../contracts/seat-map";

type Spot = { row: number; col: number };

function locate(rows: SeatRow[], id: string): Spot | null {
  for (let row = 0; row < rows.length; row++) {
    const col = rows[row].seats.findIndex((s) => s?.id === id);
    if (col >= 0) return { row, col };
  }
  return null;
}

/** Runs of seats that touch, in the order of the row. */
function runs(rows: SeatRow[], ids: string[]) {
  const spots = ids.map((id) => ({ id, at: locate(rows, id) })).filter((s): s is { id: string; at: Spot } => s.at !== null);
  spots.sort((a, b) => a.at.row - b.at.row || a.at.col - b.at.col);
  const out: string[][] = [];
  spots.forEach((s, i) => {
    const prev = spots[i - 1];
    if (prev && prev.at.row === s.at.row && prev.at.col === s.at.col - 1) out[out.length - 1].push(s.id);
    else out.push([s.id]);
  });
  return out;
}

/** Picking `id`: joins the block if it touches it, or starts again from it. */
export function pickAdjacent(rows: SeatRow[], selected: string[], id: string) {
  if (selected.length === 0) return { next: [id], restarted: false };
  const joined = runs(rows, [...selected, id]);
  return joined.length === 1 ? { next: joined[0], restarted: false } : { next: [id], restarted: true };
}

/** Dropping `id`: if it splits the block, keeps the longer side (the left one on a tie). */
export function dropAdjacent(rows: SeatRow[], selected: string[], id: string) {
  const parts = runs(rows, selected.filter((s) => s !== id));
  return parts.reduce<string[]>((best, part) => (part.length > best.length ? part : best), []);
}
