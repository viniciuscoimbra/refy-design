"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { HTMLAttributes } from "react";
import type { JsonTreeViewCoreProps } from "../../contracts/json-tree-view";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { TreeView, type TreeNode } from "../TreeView/TreeView";
import { jsonExpandedIds, jsonIndex, jsonPath, jsonRows, type JsonKind, type JsonRow } from "./jsonTree";
import styles from "./JsonTreeView.module.css";

export type { JsonValue, JsonPathFormat } from "../../contracts/json-tree-view";

/** Props for the JsonTreeView component. */
export interface JsonTreeViewProps extends JsonTreeViewCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "onCopy" | "children"> {}

const glyph: Record<JsonKind, string> = { object: "{}", array: "[]", string: "“”", number: "#", boolean: "◐", null: "∅" };

/**
 * JsonTreeView: um valor JSON como árvore que abre e fecha (o TreeView por baixo, com o mesmo teclado).
 * Cada linha mostra chave e valor com a cor do tipo; a barra de cima mostra o caminho da linha escolhida
 * e copia esse caminho, em JavaScript ou JSON Pointer.
 */
export function JsonTreeView({
  label,
  data,
  rootName = "data",
  defaultExpandDepth = 1,
  pathFormat = "js",
  maxStringLength = 80,
  onSelect,
  onCopy,
  showPath = true,
  className,
  ...rest
}: JsonTreeViewProps) {
  const m = useComponentMessages("jsonTreeView", enMessages.jsonTreeView);
  const rows = useMemo(() => jsonRows(data, { rootName, maxStringLength }), [data, rootName, maxStringLength]);
  const index = useMemo(() => jsonIndex(rows), [rows]);
  const [expanded, setExpanded] = useState(() => jsonExpandedIds(rows, defaultExpandDepth));
  const [selected, setSelected] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Valor novo: a linha escolhida pode ter sumido; o que estava aberto e ainda existe continua aberto.
  useEffect(() => {
    setSelected((id) => (id && index.has(id) ? id : null));
    setExpanded((ids) => ids.filter((id) => index.has(id)));
  }, [index]);

  const items = useMemo(() => {
    const toNode = (r: JsonRow): TreeNode => ({
      id: r.id,
      label: r.label,
      icon: <span className={styles.glyph} data-kind={r.kind}>{glyph[r.kind]}</span>,
      meta: (
        <span className={styles.value} data-kind={r.kind}>
          {r.children ? (r.kind === "array" ? m.items(r.count) : m.keys(r.count)) : r.preview}
        </span>
      ),
      children: r.children?.map(toNode),
    });
    return rows.map(toNode);
  }, [rows, m]);

  const row = selected ? index.get(selected) : undefined;
  const path = row ? jsonPath(row.segments, pathFormat, rootName) : null;
  const copy = async () => {
    if (path == null) return;
    try {
      await navigator.clipboard?.writeText(path);
      onCopy?.(path);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={cn(styles.root, className)} {...rest}>
      {showPath && (
        <div className={styles.bar}>
          <span className={styles.pathLabel}>{m.path}</span>
          <code className={cn(styles.path, path == null && styles.empty)} dir="ltr">
            {path == null ? m.none : path === "" ? m.root : path}
          </code>
          <button type="button" className={styles.copy} onClick={copy} disabled={path == null} data-copied={copied || undefined}>
            {copied ? m.copied : m.copy}
          </button>
          <span className={styles.srOnly} role="status">{copied ? m.copiedPath(path ?? "") : ""}</span>
        </div>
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
    </div>
  );
}
