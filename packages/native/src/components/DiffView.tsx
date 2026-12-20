import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import type { TextStyle, ViewProps } from "react-native";
import type { DiffHunk, DiffLine, DiffLineType, DiffViewCoreProps, DiffViewMode } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText } from "../primitives";
import { collapse, diffStats, diffText, diffWords, linesFromHunks, pairChanges } from "../pure/diff";

export type { DiffHunk, DiffLine, DiffLineType, DiffViewMode };
export { diffText, diffWords, buildHunks, collapse } from "../pure/diff";
export interface DiffViewProps extends DiffViewCoreProps, Omit<ViewProps, "children"> {}

type Block = { kind: "lines" | "hidden"; start: number; end: number } | { kind: "hunk"; header: string };

/** "8 adições, 7 remoções": o mesmo texto da web em português. */
export function diffStatsLabel(additions: number, deletions: number) {
  return `${additions} ${additions === 1 ? "adição" : "adições"}, ${deletions} ${deletions === 1 ? "remoção" : "remoções"}`;
}

/**
 * Diferença de texto com o mesmo diff da web (cópia em src/pure/diff.ts). Só o modo unified: `mode="split"`
 * também desenha uma coluna. Cada linha é um texto para o leitor de tela ("adicionada, linha 4: ..."),
 * e o bloco rola de lado dentro dele.
 */
export function DiffView({ oldText = "", newText = "", hunks, filename, mode: _mode = "unified", context = 3, wordDiff = true, lineNumbers = true, label, style, ...rest }: DiffViewProps) {
  const t = useRefy();
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set());
  const { lines, blocks } = useMemo(() => {
    if (hunks) {
      const all: DiffLine[] = [];
      const list: Block[] = [];
      linesFromHunks(hunks).forEach((group, index) => {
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
  const pairs = useMemo(() => pairChanges(lines), [lines]);
  const stats = diffStats(lines);
  const changed = stats.additions + stats.deletions > 0;

  const mono = { ...t.font("--font-mono", "--weight-regular"), fontSize: t.pick<number>("--code-font-size", "--text-sm", 13), lineHeight: 20 };
  const ink1 = t.pick<string>("--ink-1");
  const ink2 = t.pick<string>("--ink-2");
  const goodSoft = t.pick<string>("--good-soft");
  const criticalSoft = t.pick<string>("--critical-soft");
  const goodInk = t.pick<string>("--good-ink", "--on-good", "--good");
  const criticalInk = t.pick<string>("--critical-ink", "--critical");
  const strongGood = t.mix(t.pick<string>("--good"), 24, goodSoft);
  const strongCritical = t.mix(t.pick<string>("--critical"), 22, criticalSoft);
  const numberWidth = Math.max(3, String(lines.length + 10).length) * 9 + 12;

  const words = (index: number) => {
    const line = lines[index];
    if (!wordDiff || line.type === "context" || !pairs.has(index)) return null;
    const partner = lines[pairs.get(index)!];
    const result = line.type === "remove" ? diffWords(line.text, partner.text).old : diffWords(partner.text, line.text).new;
    return result.some((s) => s.changed) ? result : null;
  };

  const row = (index: number) => {
    const line = lines[index];
    const bg = line.type === "add" ? goodSoft : line.type === "remove" ? criticalSoft : "transparent";
    const kind = line.type === "add" ? "adicionada" : line.type === "remove" ? "removida" : "sem mudança";
    const number = line.type === "remove" ? line.oldNumber : line.newNumber;
    const segments = words(index);
    const strong = line.type === "add" ? strongGood : strongCritical;
    const textStyle: TextStyle = { ...mono, color: ink1 };
    return (
      <View key={index} accessible accessibilityLabel={`${kind}, linha ${number ?? ""}: ${line.text}`} style={{ flexDirection: "row", backgroundColor: bg }}>
        {lineNumbers && (
          <>
            <Text style={{ ...mono, color: ink2, width: numberWidth, textAlign: "right", paddingRight: 8 }}>{line.oldNumber ?? ""}</Text>
            <Text style={{ ...mono, color: ink2, width: numberWidth, textAlign: "right", paddingRight: 8 }}>{line.newNumber ?? ""}</Text>
          </>
        )}
        <Text style={{ ...mono, width: 18, textAlign: "center", color: line.type === "add" ? goodInk : line.type === "remove" ? criticalInk : ink2 }}>{line.type === "add" ? "+" : line.type === "remove" ? "−" : " "}</Text>
        <Text style={{ ...textStyle, paddingRight: 16 }}>
          {segments ? segments.map((s, i) => <Text key={i} style={s.changed ? { backgroundColor: strong } : undefined}>{s.text}</Text>) : line.text}
        </Text>
      </View>
    );
  };

  const body = blocks.flatMap((block, i) => {
    if (block.kind === "hunk")
      return [
        <View key={`h${i}`} style={{ backgroundColor: t.pick<string>("--primary-soft"), paddingHorizontal: 12, paddingVertical: 4 }}>
          <Text style={{ ...mono, color: ink2 }}>{block.header}</Text>
        </View>,
      ];
    if (block.kind === "hidden" && !expanded.has(block.start)) {
      const count = block.end - block.start;
      return [
        <Pressable
          key={`g${block.start}`}
          accessibilityRole="button"
          accessibilityLabel={`Mostrar ${count} ${count === 1 ? "linha" : "linhas"}`}
          onPress={() => setExpanded((set) => new Set(set).add(block.start))}
          style={({ pressed }) => ({ minHeight: 44, justifyContent: "center", paddingHorizontal: 12, backgroundColor: pressed ? t.mix(t.pick<string>("--primary"), 18, t.pick<string>("--primary-soft")) : t.pick<string>("--primary-soft") })}
        >
          <Text style={baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--primary-ink", weight: "--weight-medium" })}>{`↕ Mostrar ${count} ${count === 1 ? "linha" : "linhas"}`}</Text>
        </Pressable>,
      ];
    }
    return Array.from({ length: block.end - block.start }, (_, k) => row(block.start + k));
  });

  return (
    <View
      accessibilityLabel={filename ?? label ?? "Alterações"}
      {...rest}
      style={[{ borderWidth: 1, borderColor: t.pick<string>("--line"), borderRadius: t.pick<number>("--code-radius", "--radius-lg", 12), overflow: "hidden", backgroundColor: t.pick<string>("--surface") }, style]}
    >
      {(filename || changed) && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.pick<string>("--line"), backgroundColor: t.pick<string>("--surface-2", "--surface") }}>
          {filename ? <Text numberOfLines={1} style={{ ...mono, color: ink1, flexShrink: 1, ...t.font("--font-mono", "--weight-semi") }}>{filename}</Text> : null}
          {changed && (
            <View accessible accessibilityLabel={diffStatsLabel(stats.additions, stats.deletions)} style={{ flexDirection: "row", gap: 8, marginLeft: "auto" }}>
              <Text style={{ ...mono, color: goodInk }}>{`+${stats.additions}`}</Text>
              <Text style={{ ...mono, color: criticalInk }}>{`−${stats.deletions}`}</Text>
            </View>
          )}
        </View>
      )}
      {changed ? (
        <ScrollView horizontal style={{ flexGrow: 0 }} contentContainerStyle={{ flexDirection: "column", minWidth: "100%" }}>
          <View>{body}</View>
        </ScrollView>
      ) : (
        <Text style={{ ...baseText(t, { size: t.pick<number>("--text-sm", 13) }), padding: 16 }}>Sem alterações</Text>
      )}
    </View>
  );
}
