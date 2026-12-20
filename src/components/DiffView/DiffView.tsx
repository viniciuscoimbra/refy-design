"use client";
import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import type { DiffHunk, DiffLine, DiffLineType, DiffViewCoreProps, DiffViewMode } from "../../contracts/diff-view";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { collapse, diffStats, diffText, diffWords, linesFromHunks, pairChanges, splitRows } from "./diff";
import type { DiffSegment } from "./diff";
import styles from "./DiffView.module.css";

export type { DiffHunk, DiffLine, DiffLineType, DiffViewMode };

/** Props for the DiffView component. */
export interface DiffViewProps extends DiffViewCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {}

type Block =
  | { kind: "lines"; start: number; end: number }
  | { kind: "hidden"; start: number; end: number }
  | { kind: "hunk"; header: string };

/**
 * DiffView: diferença de texto como no GitHub. Calcula o diff por linha (Myers) e, dentro da linha
 * alterada, por palavra; modos unified e split, números de linha e trechos sem mudança recolhidos em
 * "Mostrar N linhas". Tabela com cabeçalhos; "adicionada"/"removida" vão em texto oculto, não só na cor.
 */
export const DiffView = forwardRef<HTMLDivElement, DiffViewProps>(function DiffView(
  { oldText = "", newText = "", hunks, filename, mode = "unified", context = 3, wordDiff = true, lineNumbers = true, label, className, ...rest },
  ref,
) {
  const m = useComponentMessages("diffView", enMessages.diffView);
  const locale = useLocale();
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set());
  const focusLine = useRef<number | null>(null);
  const table = useRef<HTMLTableElement>(null);

  // Linhas e blocos: do texto (com recolhimento) ou dos trechos prontos (separados pelo cabeçalho @@).
  const { lines, blocks } = useMemo(() => {
    if (hunks) {
      const groups = linesFromHunks(hunks);
      const all: DiffLine[] = [];
      const list: Block[] = [];
      groups.forEach((group, index) => {
        const h = hunks[index];
        list.push({ kind: "hunk", header: `@@ -${h.oldStart},${h.oldLines} +${h.newStart},${h.newLines} @@` });
        list.push({ kind: "lines", start: all.length, end: all.length + group.length });
        all.push(...group);
      });
      return { lines: all, blocks: list };
    }
    const all = diffText(oldText, newText);
    return { lines: all, blocks: collapse(all, context) as Block[] };
  }, [hunks, oldText, newText, context]);

  useEffect(() => setExpanded(new Set()), [lines]);
  useEffect(() => {
    if (focusLine.current == null) return;
    table.current?.querySelector<HTMLElement>(`[data-line="${focusLine.current}"]`)?.focus();
    focusLine.current = null;
  });

  const pairs = useMemo(() => pairChanges(lines), [lines]);
  const words = useMemo(() => new Map<number, DiffSegment[]>(), [lines]);
  const stats = diffStats(lines);
  const changed = stats.additions + stats.deletions > 0;
  const format = new Intl.NumberFormat(locale);
  const name = filename ?? label ?? m.label;
  const split = mode === "split";
  const columns = split ? (lineNumbers ? 4 : 2) : lineNumbers ? 3 : 1;

  const segmentsOf = (index: number): DiffSegment[] | null => {
    const line = lines[index];
    if (!wordDiff || line.type === "context" || !pairs.has(index)) return null;
    if (!words.has(index)) {
      const partner = pairs.get(index)!;
      const [removed, added] = line.type === "remove" ? [index, partner] : [partner, index];
      const result = diffWords(lines[removed].text, lines[added].text);
      words.set(removed, result.old);
      words.set(added, result.new);
    }
    return words.get(index)!;
  };

  const text = (index: number): ReactNode => {
    const line = lines[index];
    const segments = segmentsOf(index);
    if (!segments || !segments.some((s) => s.changed)) return line.text;
    const Mark = line.type === "add" ? "ins" : "del";
    return segments.map((s, i) => (s.changed ? <Mark key={i} className={styles.word}>{s.text}</Mark> : <span key={i}>{s.text}</span>));
  };

  const codeCell = (index: number | undefined, extra?: string) => {
    if (index == null) return <td className={cn(styles.code, styles.empty, extra)} />;
    const line = lines[index];
    return (
      <td className={cn(styles.code, extra)}>
        {line.type !== "context" && <span className={styles.srOnly}>{line.type === "add" ? m.added : m.removed}: </span>}
        <span className={styles.sign} aria-hidden="true">{line.type === "add" ? "+" : line.type === "remove" ? "−" : " "}</span>
        <span className={styles.text}>{text(index)}</span>
      </td>
    );
  };
  const numberCell = (value: number | undefined) => <td className={styles.number}>{value ?? ""}</td>;

  const rowsOf = (start: number, end: number) => {
    const slice = Array.from({ length: end - start }, (_, i) => start + i);
    if (!split)
      return slice.map((index) => {
        const line = lines[index];
        return (
          <tr key={index} className={styles[line.type]} data-line={index} tabIndex={-1}>
            {lineNumbers && numberCell(line.oldNumber)}
            {lineNumbers && numberCell(line.newNumber)}
            {codeCell(index)}
          </tr>
        );
      });
    const local = lines.slice(start, end);
    return splitRows(local).map(({ left, right }) => {
      const l = left == null ? undefined : left + start;
      const r = right == null ? undefined : right + start;
      const leftType = l == null ? undefined : lines[l].type;
      const rightType = r == null ? undefined : lines[r].type;
      const first = l ?? r!;
      return (
        <tr key={first} data-line={first} tabIndex={-1} className={cn(leftType === "context" && styles.context)}>
          {lineNumbers && <td className={cn(styles.number, leftType && styles[leftType])}>{l == null ? "" : lines[l].oldNumber}</td>}
          {codeCell(l, leftType && leftType !== "context" ? styles[leftType] : undefined)}
          {lineNumbers && <td className={cn(styles.number, styles.divide, rightType && rightType !== "context" && styles[rightType])}>{r == null ? "" : lines[r].newNumber}</td>}
          {codeCell(r, rightType && rightType !== "context" ? styles[rightType] : lineNumbers ? undefined : styles.divide)}
        </tr>
      );
    });
  };

  const body = blocks.flatMap((block, i) => {
    if (block.kind === "hunk")
      return [
        <tr key={`h${i}`} className={styles.hunk}>
          <td colSpan={columns}>{block.header}</td>
        </tr>,
      ];
    if (block.kind === "hidden" && !expanded.has(block.start)) {
      const count = block.end - block.start;
      return [
        <tr key={`g${block.start}`} className={styles.gap}>
          <td colSpan={columns}>
            <button
              type="button"
              className={styles.expand}
              onClick={() => {
                focusLine.current = block.start;
                setExpanded((set) => new Set(set).add(block.start));
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
              </svg>
              {m.showLines(count)}
            </button>
          </td>
        </tr>,
      ];
    }
    return rowsOf(block.start, block.end);
  });

  return (
    <div ref={ref} className={cn(styles.root, className)} {...rest}>
      {(filename || changed) && (
        <div className={styles.header}>
          {filename && <span className={styles.file}>{filename}</span>}
          {changed && (
            <span className={styles.stats}>
              <span className={styles.srOnly}>{m.stats(stats.additions, stats.deletions)}</span>
              <span className={styles.plus} aria-hidden="true">+{format.format(stats.additions)}</span>
              <span className={styles.minus} aria-hidden="true">−{format.format(stats.deletions)}</span>
            </span>
          )}
        </div>
      )}
      {changed ? (
        <div className={styles.scroll} role="region" aria-label={name} tabIndex={0}>
          <table ref={table} className={cn(styles.table, split && styles.split)}>
            <caption className={styles.srOnly}>{`${name}: ${m.stats(stats.additions, stats.deletions)}`}</caption>
            <thead className={styles.srOnly}>
              <tr>
                {split ? (
                  <>
                    {lineNumbers && <th scope="col">{m.oldLine}</th>}
                    <th scope="col">{m.oldCode}</th>
                    {lineNumbers && <th scope="col">{m.newLine}</th>}
                    <th scope="col">{m.newCode}</th>
                  </>
                ) : (
                  <>
                    {lineNumbers && <th scope="col">{m.oldLine}</th>}
                    {lineNumbers && <th scope="col">{m.newLine}</th>}
                    <th scope="col">{m.code}</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>{body}</tbody>
          </table>
        </div>
      ) : (
        <p className={styles.none}>{m.noChanges}</p>
      )}
    </div>
  );
});
