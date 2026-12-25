import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import type { JsonTreeViewCoreProps, TreeNode } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText } from "../primitives";
import { Button } from "./Button";
import { TreeView } from "./TreeView";
import { jsonExpandedIds, jsonIndex, jsonPath, jsonRows, type JsonKind, type JsonRow } from "../pure/jsonTree";

export type { JsonValue, JsonPathFormat } from "@refy-design/web/contracts";
export interface JsonTreeViewProps extends JsonTreeViewCoreProps, Omit<ViewProps, "children"> {}

const glyph: Record<JsonKind, string> = { object: "{}", array: "[]", string: "“”", number: "#", boolean: "◐", null: "∅" };

/**
 * Um valor JSON como árvore que abre e fecha, sobre o TreeView: chave e valor em cada linha, contagem em
 * objeto e lista, e a barra com o caminho do item escolhido. O botão copiar só aparece com `onCopy`,
 * porque o pacote não traz biblioteca de área de transferência: o app copia (ex.: expo-clipboard).
 */
export function JsonTreeView({ label, data, rootName = "data", defaultExpandDepth = 1, pathFormat = "js", maxStringLength = 80, onSelect, onCopy, showPath = true, style, ...rest }: JsonTreeViewProps) {
  const t = useRefy();
  const rows = useMemo(() => jsonRows(data, { rootName, maxStringLength }), [data, rootName, maxStringLength]);
  const index = useMemo(() => jsonIndex(rows), [rows]);
  const [expanded, setExpanded] = useState(() => jsonExpandedIds(rows, defaultExpandDepth));
  const [selected, setSelected] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    setSelected((id) => (id && index.has(id) ? id : null));
    setExpanded((ids) => ids.filter((id) => index.has(id)));
  }, [index]);

  const items = useMemo(() => {
    const toNode = (r: JsonRow): TreeNode => ({
      id: r.id,
      label: r.label,
      icon: <Text accessibilityElementsHidden importantForAccessibility="no" style={{ ...baseText(t, { size: t.pick<number>("--text-xs"), color: r.children ? "--primary-ink" : "--ink-3", family: ["--interface-detail-font", "--font-mono"] }), minWidth: 18, textAlign: "center" }}>{glyph[r.kind]}</Text>,
      meta: r.children ? (r.kind === "array" ? (r.count === 1 ? "[1 item]" : `[${r.count} itens]`) : r.count === 1 ? "{1 chave}" : `{${r.count} chaves}`) : r.preview,
      children: r.children?.map(toNode),
    });
    return rows.map(toNode);
  }, [rows, t]);

  const row = selected ? index.get(selected) : undefined;
  const path = row ? jsonPath(row.segments, pathFormat, rootName) : null;
  const mono = { size: t.pick<number>("--text-xs"), family: ["--interface-detail-font", "--font-mono"] as [string, string] };

  return (
    <View {...rest} style={[{ gap: t.pick<number>("--space-2", 8) }, style]}>
      {showPath && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: t.pick<number>("--space-2", 8), paddingVertical: t.pick<number>("--space-1", 4), paddingLeft: t.pick<number>("--space-2", 8), paddingRight: t.pick<number>("--space-1", 4), borderWidth: 1, borderColor: t.pick<string>("--border"), borderRadius: t.pick<number>("--radius-sm"), backgroundColor: t.pick<string>("--surface-2") }}>
          <Text style={baseText(t, { size: t.pick<number>("--text-xs"), color: "--ink-3" })}>Caminho</Text>
          <Text numberOfLines={1} selectable style={{ ...baseText(t, path == null ? { size: t.pick<number>("--text-xs"), color: "--ink-3" } : { ...mono, color: "--ink-1" }), flex: 1 }}>
            {path == null ? "Escolha um item para ver o caminho" : path === "" ? "(raiz)" : path}
          </Text>
          {onCopy && (
            <Button
              size="sm"
              variant="ghost"
              disabled={path == null}
              onPress={() => {
                if (path == null) return;
                onCopy(path);
                setCopied(true);
                AccessibilityInfo.announceForAccessibility?.(`Caminho ${path} copiado`);
                clearTimeout(timer.current);
                timer.current = setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? "Copiado" : "Copiar caminho"}
            </Button>
          )}
        </View>
      )}
      <TreeView
        label={label}
        items={items}
        expanded={expanded}
        onExpandedChange={setExpanded}
        selected={selected}
        onSelect={(id) => {
          setSelected(id);
          setCopied(false);
          const picked = index.get(id);
          if (picked) onSelect?.(jsonPath(picked.segments, pathFormat, rootName), picked.value);
        }}
      />
    </View>
  );
}
