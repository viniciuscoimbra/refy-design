// Lógica pura do DiffView (src/components/DiffView/diff.ts): Myers por linha, pares de linha alterada,
// destaque por palavra, trechos no formato do `diff -u` e o recolhimento de linhas sem mudança.
// A tela (tabela, foco, contraste) é provada em tests/curated-stories-diff.spec.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildHunks, collapse, diffSequences, diffStats, diffText, diffWords, linesFromHunks, pairChanges, splitLines, splitRows, tokenize,
} from "../src/components/DiffView/diff.ts";

const cost = (ops) => ops.filter((op) => op.type !== "equal").length;
/** Applies an edit script: the equal and deleted items rebuild `a`, the equal and inserted ones rebuild `b`. */
function replay(ops, a, b) {
  const left = [];
  const right = [];
  for (const op of ops) {
    if (op.type !== "insert") left.push(a[op.a]);
    if (op.type !== "delete") right.push(b[op.b]);
  }
  return [left, right];
}
/** Classic LCS length by dynamic programming, to check that Myers finds the shortest script. */
function lcs(a, b) {
  const row = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j];
      row[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(row[j], row[j - 1]);
      prev = keep;
    }
  }
  return row[b.length];
}

test("Myers: o exemplo do artigo (ABCABBA → CBABAC) custa 5 edições e reconstrói os dois lados", () => {
  const a = [..."ABCABBA"];
  const b = [..."CBABAC"];
  const ops = diffSequences(a, b);
  assert.equal(cost(ops), 5);
  assert.deepEqual(replay(ops, a, b), [a, b]);
});

test("Myers acha o script mínimo (= n + m − 2·LCS) em 300 pares aleatórios", () => {
  let seed = 7;
  const random = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  for (let round = 0; round < 300; round++) {
    const make = () => Array.from({ length: Math.floor(random() * 14) }, () => "abcd"[Math.floor(random() * 4)]);
    const a = make();
    const b = make();
    const ops = diffSequences(a, b);
    assert.deepEqual(replay(ops, a, b), [a, b]);
    assert.equal(cost(ops), a.length + b.length - 2 * lcs(a, b), `${a.join("")} → ${b.join("")}`);
  }
});

test("acima do teto de edições, o meio vira tudo removido e tudo adicionado, sem perder o prefixo e o sufixo", () => {
  const a = ["same", ...Array.from({ length: 50 }, (_, i) => `old ${i}`), "end"];
  const b = ["same", ...Array.from({ length: 50 }, (_, i) => `new ${i}`), "end"];
  const ops = diffSequences(a, b, 10);
  assert.deepEqual(replay(ops, a, b), [a, b]);
  assert.equal(ops[0].type, "equal");
  assert.equal(ops.at(-1).type, "equal");
  assert.deepEqual(ops.slice(1, 51).map((op) => op.type), Array(50).fill("delete"));
  assert.deepEqual(ops.slice(51, 101).map((op) => op.type), Array(50).fill("insert"));
});

test("linhas: CRLF e CR viram LF e a quebra final não cria linha vazia", () => {
  assert.deepEqual(splitLines("a\r\nb\rc\n"), ["a", "b", "c"]);
  assert.deepEqual(splitLines("a\n\n"), ["a", ""]);
  assert.deepEqual(splitLines(""), []);
  assert.deepEqual(diffText("a\r\nb\r\n", "a\nb"), [
    { type: "context", text: "a", oldNumber: 1, newNumber: 1 },
    { type: "context", text: "b", oldNumber: 2, newNumber: 2 },
  ]);
});

test("diffText numera os dois lados e põe as removidas antes das adicionadas no mesmo bloco", () => {
  const lines = diffText("a\nb\nc\n", "a\nB\nc\nd\n");
  assert.deepEqual(lines, [
    { type: "context", text: "a", oldNumber: 1, newNumber: 1 },
    { type: "remove", text: "b", oldNumber: 2 },
    { type: "add", text: "B", newNumber: 2 },
    { type: "context", text: "c", oldNumber: 3, newNumber: 3 },
    { type: "add", text: "d", newNumber: 4 },
  ]);
  assert.deepEqual(diffStats(lines), { additions: 2, deletions: 1 });
  assert.deepEqual(diffText("", "x\ny"), [
    { type: "add", text: "x", newNumber: 1 },
    { type: "add", text: "y", newNumber: 2 },
  ]);
});

test("pares e linhas do lado a lado: a n-ésima removida com a n-ésima adicionada do bloco", () => {
  const lines = diffText("x\na\nb\ny\n", "x\nA\ny\nz\n");
  // x | -a -b +A | y | +z
  assert.deepEqual([...pairChanges(lines)].sort(), [[1, 3], [3, 1]]);
  assert.deepEqual(splitRows(lines), [{ left: 0, right: 0 }, { left: 1, right: 3 }, { left: 2, right: undefined }, { left: 4, right: 4 }, { left: undefined, right: 5 }]);
});

test("destaque por palavra marca só o que mudou e nada quando as linhas não têm palavra em comum", () => {
  assert.deepEqual(tokenize("a.b(c, 10)"), ["a", ".", "b", "(", "c", ",", " ", "10", ")"]);
  assert.deepEqual(diffWords("total += item.qty;", "total += item.quantity;"), {
    old: [{ text: "total += item.", changed: false }, { text: "qty", changed: true }, { text: ";", changed: false }],
    new: [{ text: "total += item.", changed: false }, { text: "quantity", changed: true }, { text: ";", changed: false }],
  });
  assert.deepEqual(diffWords("ação rápida", "ação lenta").new, [{ text: "ação ", changed: false }, { text: "lenta", changed: true }]);
  assert.deepEqual(diffWords("foo bar", "baz qux"), { old: [{ text: "foo bar", changed: false }], new: [{ text: "baz qux", changed: false }] });
});

test("trechos seguem o diff -u: contexto em volta e início 0 quando o lado está vazio", () => {
  const old = Array.from({ length: 20 }, (_, i) => `l${i + 1}`).join("\n");
  const next = old.replace("l5", "L5").replace("l18", "l18\nnew");
  const hunks = buildHunks(diffText(old, next), 3);
  assert.deepEqual(hunks.map((h) => [h.oldStart, h.oldLines, h.newStart, h.newLines]), [[2, 7, 2, 7], [16, 5, 16, 6]]);
  assert.deepEqual(buildHunks(diffText("", "a\nb"), 3).map((h) => [h.oldStart, h.oldLines, h.newStart, h.newLines]), [[0, 0, 1, 2]]);
  assert.deepEqual(buildHunks(diffText("a\nb", "a\nb"), 3), []);
});

test("recolher: guarda `context` linhas em volta, esconde o resto e não esconde uma linha só", () => {
  const old = Array.from({ length: 30 }, (_, i) => `l${i + 1}`).join("\n");
  const lines = diffText(old, old.replace("l15", "L15"));
  assert.deepEqual(collapse(lines, 3), [
    { kind: "hidden", start: 0, end: 11 },
    { kind: "lines", start: 11, end: 19 },
    { kind: "hidden", start: 19, end: 31 },
  ]);
  // 7 linhas entre as mudanças (3 + 3 de contexto e 1 escondida) e 4 no topo (3 + 1): um botão para
  // uma linha não compensa, então só o fim recolhe.
  const near = diffText(old, old.replace("l5", "L5").replace("l13", "L13"));
  assert.deepEqual(collapse(near, 3), [{ kind: "lines", start: 0, end: 18 }, { kind: "hidden", start: 18, end: 32 }]);
  assert.deepEqual(collapse(diffText("a\nb", "a\nb"), 0), [{ kind: "lines", start: 0, end: 2 }]);
});

test("trechos prontos ganham número a partir do início de cada trecho", () => {
  const [lines] = linesFromHunks([{ oldStart: 12, oldLines: 2, newStart: 12, newLines: 3, lines: [
    { type: "context", text: "a" }, { type: "remove", text: "b" }, { type: "add", text: "B" }, { type: "add", text: "C" },
  ] }]);
  assert.deepEqual(lines.map((l) => [l.oldNumber, l.newNumber]), [[12, 12], [13, undefined], [undefined, 13], [undefined, 14]]);
});
