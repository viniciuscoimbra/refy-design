import { useState } from "react";
import type { ReactElement } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { TreeNode, TreeViewCoreProps } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, renderText } from "../primitives";

export type { TreeNode };
export interface TreeViewProps extends TreeViewCoreProps, Omit<ViewProps, "children"> {}

const FOLDER = "M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2.2h8.8A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z";
const FILE = "M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5";

/**
 * Árvore de pastas e arquivos. Cada linha é um botão que abre a pasta e escolhe o item; o leitor
 * de tela ouve nível, aberto ou fechado e selecionado. Filhos sob demanda com `loadChildren`.
 */
export function TreeView({ label, items, expanded: expandedProp, defaultExpanded = [], onExpandedChange, selected: selectedProp, defaultSelected = null, onSelect, loadChildren, showIcons = true, style, ...rest }: TreeViewProps) {
  const t = useRefy();
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded);
  const [innerSelected, setInnerSelected] = useState(defaultSelected);
  const [loaded, setLoaded] = useState<Record<string, TreeNode[]>>({});
  const [loading, setLoading] = useState<string[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  const expanded = expandedProp ?? innerExpanded;
  const selected = selectedProp !== undefined ? selectedProp : innerSelected;
  const setExpanded = (next: string[]) => { if (expandedProp === undefined) setInnerExpanded(next); onExpandedChange?.(next); };
  const folderOf = (node: TreeNode) => Boolean(node.children || node.hasChildren || loaded[node.id]);
  const load = (node: TreeNode) => {
    if (!loadChildren || node.children || loaded[node.id]) return;
    setLoading((ids) => [...ids, node.id]);
    setFailed((ids) => ids.filter((id) => id !== node.id));
    loadChildren(node).then((kids) => setLoaded((map) => ({ ...map, [node.id]: kids })), () => setFailed((ids) => [...ids, node.id])).finally(() => setLoading((ids) => ids.filter((id) => id !== node.id)));
  };
  const press = (node: TreeNode) => {
    if (folderOf(node)) {
      if (expanded.includes(node.id)) setExpanded(expanded.filter((id) => id !== node.id));
      else { load(node); setExpanded([...expanded, node.id]); }
    }
    if (node.disabled) return;
    if (selectedProp === undefined) setInnerSelected(node.id);
    onSelect?.(node.id, node);
  };
  const ink3 = t.pick<string>("--ink-3");
  const rows = (nodes: TreeNode[], level: number): ReactElement[] => nodes.flatMap((node, i) => {
    const folder = folderOf(node);
    const open = folder && expanded.includes(node.id);
    const isSelected = selected === node.id;
    const kids = node.children ?? loaded[node.id];
    const busy = loading.includes(node.id);
    const row = (
      <Pressable
        key={node.id}
        accessibilityRole="button"
        accessibilityLabel={`${node.label}${typeof node.meta === "string" || typeof node.meta === "number" ? `, ${node.meta}` : ""}, nível ${level}, ${i + 1} de ${nodes.length}`}
        accessibilityState={{ expanded: folder ? open : undefined, selected: isSelected, disabled: node.disabled, busy }}
        onPress={() => press(node)}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, paddingLeft: 4 + (level - 1) * 20, paddingRight: 8, borderRadius: t.pick<number>("--radius-sm"), backgroundColor: isSelected ? t.pick<string>("--primary-soft") : pressed ? t.pick<string>("--surface-2") : "transparent", opacity: node.disabled ? t.pick<number>("--control-disabled-opacity", 0.5) : 1 })}
      >
        <View style={{ width: 16, alignItems: "center" }}>
          {busy ? <ActivityIndicator size="small" color={t.pick<string>("--primary")} /> : folder ? <Svg width={14} height={14} viewBox="0 0 24 24" style={{ transform: [{ rotate: open ? "90deg" : "0deg" }] }}><Path d="M9 6l6 6-6 6" stroke={ink3} strokeWidth={1.7} fill="none" strokeLinecap="round" /></Svg> : null}
        </View>
        {showIcons && (node.icon ?? <Svg width={16} height={16} viewBox="0 0 24 24"><Path d={folder ? FOLDER : FILE} stroke={folder ? t.pick<string>("--primary-ink") : ink3} strokeWidth={1.7} fill="none" strokeLinejoin="round" /></Svg>)}
        <Text numberOfLines={1} style={{ ...baseText(t, { size: t.pick<number>("--text-sm"), color: isSelected ? "--ink-1" : "--ink-2", weight: isSelected ? "--weight-medium" : "--weight-regular" }), flex: 1 }}>{node.label}</Text>
        {failed.includes(node.id) ? <Text style={baseText(t, { size: t.pick<number>("--text-xs"), color: "--critical" })}>Não foi possível carregar</Text> : node.meta != null ? renderText(node.meta, baseText(t, { size: t.pick<number>("--text-xs"), color: "--ink-4", family: ["--interface-detail-font", "--font-mono"] })) : null}
      </Pressable>
    );
    return open && kids ? [row, ...rows(kids, level + 1)] : [row];
  });
  return <View accessibilityLabel={label} {...rest} style={style}>{rows(items, 1)}</View>;
}
