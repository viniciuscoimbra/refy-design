// Text diff for DiffView, pure and dependency-free: lines compared with Myers O(ND) after trimming the
// common prefix and suffix, changed lines paired for a word-level highlight, unified hunks and the
// collapse of unchanged runs. The Mobile package keeps a byte-for-byte copy (packages/native/src/pure/diff.ts).

export type DiffLineType = "context" | "add" | "remove";

export interface DiffLine {
  type: DiffLineType;
  text: string;
  /** Line number in the old text; absent on added lines. */
  oldNumber?: number;
  /** Line number in the new text; absent on removed lines. */
  newNumber?: number;
}

export interface DiffHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: DiffLine[];
}

export interface DiffSegment {
  text: string;
  changed: boolean;
}

export type DiffOp = { type: "equal" | "delete" | "insert"; a: number; b: number };

/** Lines of a text: CRLF and CR count as LF, and a final line break does not add an empty line. */
export function splitLines(text: string): string[] {
  if (!text) return [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/**
 * Myers' greedy shortest edit script between `a` and `b`. Returns null when the script would cost more
 * than `max` edits, so two large and unrelated texts never take quadratic memory.
 */
function myers<T>(a: T[], b: T[], max: number): DiffOp[] | null {
  const n = a.length;
  const m = b.length;
  const limit = Math.min(n + m, max);
  const offset = limit + 1;
  const v = new Int32Array(2 * limit + 3);
  const trace: Int32Array[] = [];
  for (let d = 0; d <= limit; d++) {
    // State before step d, only the diagonals that step d reads: k in [-d - 1, d + 1].
    trace.push(v.slice(offset - d - 1, offset + d + 2));
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1]) ? v[offset + k + 1] : v[offset + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v[offset + k] = x;
      if (x >= n && y >= m) return backtrack(trace, d, n, m);
    }
  }
  return null;
}

function backtrack(trace: Int32Array[], depth: number, n: number, m: number): DiffOp[] {
  const ops: DiffOp[] = [];
  let x = n;
  let y = m;
  for (let d = depth; d > 0; d--) {
    const saved = trace[d];
    const at = (k: number) => saved[k + d + 1];
    const k = x - y;
    const prevK = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1;
    const prevX = at(prevK);
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      x--;
      y--;
      ops.push({ type: "equal", a: x, b: y });
    }
    if (x === prevX) ops.push({ type: "insert", a: x, b: prevY });
    else ops.push({ type: "delete", a: prevX, b: y });
    x = prevX;
    y = prevY;
  }
  while (x > 0 && y > 0) {
    x--;
    y--;
    ops.push({ type: "equal", a: x, b: y });
  }
  return ops.reverse();
}

/**
 * Edit script between two sequences compared with `===`. The common prefix and suffix are matched
 * first; past `max` edits the middle becomes "all removed, then all added".
 */
export function diffSequences<T>(a: T[], b: T[], max = 2000): DiffOp[] {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const ops: DiffOp[] = [];
  for (let i = 0; i < start; i++) ops.push({ type: "equal", a: i, b: i });
  const middle = myers(a.slice(start, endA), b.slice(start, endB), max);
  if (middle) for (const op of middle) ops.push({ type: op.type, a: op.a + start, b: op.b + start });
  else {
    for (let i = start; i < endA; i++) ops.push({ type: "delete", a: i, b: start });
    for (let j = start; j < endB; j++) ops.push({ type: "insert", a: endA, b: j });
  }
  for (let i = 0; i < a.length - endA; i++) ops.push({ type: "equal", a: endA + i, b: endB + i });
  return ops;
}

/** Line diff of two texts, numbered. In each changed block the removed lines come before the added ones. */
export function diffText(oldText: string, newText: string, max?: number): DiffLine[] {
  const a = splitLines(oldText);
  const b = splitLines(newText);
  const lines: DiffLine[] = [];
  let removed: DiffLine[] = [];
  let added: DiffLine[] = [];
  const flush = () => {
    lines.push(...removed, ...added);
    removed = [];
    added = [];
  };
  for (const op of diffSequences(a, b, max)) {
    if (op.type === "equal") {
      flush();
      lines.push({ type: "context", text: a[op.a], oldNumber: op.a + 1, newNumber: op.b + 1 });
    } else if (op.type === "delete") removed.push({ type: "remove", text: a[op.a], oldNumber: op.a + 1 });
    else added.push({ type: "add", text: b[op.b], newNumber: op.b + 1 });
  }
  flush();
  return lines;
}

/** Lines of precomputed hunks, numbered from each hunk's start when the numbers are missing. */
export function linesFromHunks(hunks: DiffHunk[]): DiffLine[][] {
  return hunks.map((hunk) => {
    let oldNumber = hunk.oldStart;
    let newNumber = hunk.newStart;
    return hunk.lines.map((line) => {
      if (line.type === "add") return { ...line, oldNumber: undefined, newNumber: line.newNumber ?? newNumber++ };
      if (line.type === "remove") return { ...line, newNumber: undefined, oldNumber: line.oldNumber ?? oldNumber++ };
      return { ...line, oldNumber: line.oldNumber ?? oldNumber++, newNumber: line.newNumber ?? newNumber++ };
    });
  });
}

/** How many lines were added and removed. */
export function diffStats(lines: DiffLine[]): { additions: number; deletions: number } {
  let additions = 0;
  let deletions = 0;
  for (const line of lines) {
    if (line.type === "add") additions++;
    else if (line.type === "remove") deletions++;
  }
  return { additions, deletions };
}

/**
 * Removed and added lines of the same block, paired in order: the n-th removed line with the n-th added
 * one. Returns, for each line index, the index of its partner. Used by the split view and the word highlight.
 */
export function pairChanges(lines: DiffLine[]): Map<number, number> {
  const pairs = new Map<number, number>();
  let i = 0;
  while (i < lines.length) {
    if (lines[i].type === "context") {
      i++;
      continue;
    }
    const removed: number[] = [];
    const added: number[] = [];
    while (i < lines.length && lines[i].type !== "context") {
      (lines[i].type === "remove" ? removed : added).push(i);
      i++;
    }
    for (let p = 0; p < Math.min(removed.length, added.length); p++) {
      pairs.set(removed[p], added[p]);
      pairs.set(added[p], removed[p]);
    }
  }
  return pairs;
}

/** Rows of the split view: old line on the left, new line on the right, changed lines paired in order. */
export function splitRows(lines: DiffLine[]): Array<{ left?: number; right?: number }> {
  const rows: Array<{ left?: number; right?: number }> = [];
  let i = 0;
  while (i < lines.length) {
    if (lines[i].type === "context") {
      rows.push({ left: i, right: i });
      i++;
      continue;
    }
    const removed: number[] = [];
    const added: number[] = [];
    while (i < lines.length && lines[i].type !== "context") {
      (lines[i].type === "remove" ? removed : added).push(i);
      i++;
    }
    for (let p = 0; p < Math.max(removed.length, added.length); p++) rows.push({ left: removed[p], right: added[p] });
  }
  return rows;
}

const TOKEN = /[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu;

/** Words, runs of spaces and single symbols, in order. Joined back they give the line. */
export function tokenize(line: string): string[] {
  return line.match(TOKEN) ?? [];
}

function merge(segments: DiffSegment[]): DiffSegment[] {
  const out: DiffSegment[] = [];
  for (const segment of segments) {
    const last = out[out.length - 1];
    if (last && last.changed === segment.changed) last.text += segment.text;
    else if (segment.text) out.push({ ...segment });
  }
  return out;
}

/**
 * Word-level difference between a removed line and the added line paired with it. When the two lines
 * share no word, nothing is marked: the whole line is already highlighted and marking every word adds noise.
 */
export function diffWords(oldLine: string, newLine: string): { old: DiffSegment[]; new: DiffSegment[] } {
  const a = tokenize(oldLine);
  const b = tokenize(newLine);
  const ops = diffSequences(a, b, 400);
  const shared = ops.some((op) => op.type === "equal" && /[\p{L}\p{N}_]/u.test(a[op.a]));
  if (!shared) return { old: oldLine ? [{ text: oldLine, changed: false }] : [], new: newLine ? [{ text: newLine, changed: false }] : [] };
  const left: DiffSegment[] = [];
  const right: DiffSegment[] = [];
  for (const op of ops) {
    if (op.type === "equal") {
      left.push({ text: a[op.a], changed: false });
      right.push({ text: b[op.b], changed: false });
    } else if (op.type === "delete") left.push({ text: a[op.a], changed: true });
    else right.push({ text: b[op.b], changed: true });
  }
  return { old: merge(left), new: merge(right) };
}

/** Unified hunks with `context` unchanged lines around each change, as in `diff -u`. */
export function buildHunks(lines: DiffLine[], context = 3): DiffHunk[] {
  const hunks: DiffHunk[] = [];
  for (const part of collapse(lines, context, 1)) {
    if (part.kind !== "lines") continue;
    const slice = lines.slice(part.start, part.end);
    if (!slice.some((line) => line.type !== "context")) continue;
    const before = lines.slice(0, part.start);
    const oldBefore = before.filter((line) => line.type !== "add").length;
    const newBefore = before.filter((line) => line.type !== "remove").length;
    const oldLines = slice.filter((line) => line.type !== "add").length;
    const newLines = slice.filter((line) => line.type !== "remove").length;
    // As in `diff -u`: an empty side starts at the line before it (0 at the top of the file).
    hunks.push({ oldStart: oldLines ? oldBefore + 1 : oldBefore, oldLines, newStart: newLines ? newBefore + 1 : newBefore, newLines, lines: slice });
  }
  return hunks;
}

export type DiffPart = { kind: "lines" | "hidden"; start: number; end: number };

/**
 * Splits the lines into visible runs and hidden runs of unchanged lines. `context` unchanged lines stay
 * around each change; a run is hidden only when it would hide at least `minHidden` lines.
 */
export function collapse(lines: DiffLine[], context = 3, minHidden = 2): DiffPart[] {
  const parts: DiffPart[] = [];
  const push = (kind: DiffPart["kind"], start: number, end: number) => {
    if (end <= start) return;
    const last = parts[parts.length - 1];
    if (last && last.kind === kind && last.end === start) last.end = end;
    else parts.push({ kind, start, end });
  };
  const keep = Math.max(0, context);
  let i = 0;
  while (i < lines.length) {
    if (lines[i].type !== "context") {
      const start = i;
      while (i < lines.length && lines[i].type !== "context") i++;
      push("lines", start, i);
      continue;
    }
    const start = i;
    while (i < lines.length && lines[i].type === "context") i++;
    const before = start === 0 ? 0 : keep;
    const after = i === lines.length ? 0 : keep;
    const hidden = i - start - before - after;
    if (hidden >= minHidden && !(start === 0 && i === lines.length)) {
      push("lines", start, start + before);
      push("hidden", start + before, i - after);
      push("lines", i - after, i);
    } else push("lines", start, i);
  }
  return parts;
}
