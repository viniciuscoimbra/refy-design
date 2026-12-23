"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import type { TreeNode, TreeViewCoreProps } from "../../contracts/curated";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import styles from "./TreeView.module.css";
import { inlineKey } from "../../lib/direction";

export type { TreeNode };

/** Props for the TreeView component. */
export interface TreeViewProps extends TreeViewCoreProps, Omit<HTMLAttributes<HTMLUListElement>, "onSelect" | "children"> {}

interface Row {
  node: TreeNode;
  level: number;
  parent: string | null;
  folder: boolean;
}

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const chevron = svg(<path d="M9 6l6 6-6 6" />);
const folderClosed = svg(<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2.2h8.8A1.5 1.5 0 0 1 21 8.7v9.8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />);
const folderOpen = svg(<path d="M3 18.5V6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2.2h7.8A1.5 1.5 0 0 1 20 8.7V10M3 18.5l2.6-7.1A1.5 1.5 0 0 1 7 10.4h14l-2.8 8.3a1.5 1.5 0 0 1-1.4 1H4.5A1.5 1.5 0 0 1 3 18.5z" />);
const fileIcon = svg(<><path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M14 3v5h5" /></>);

const isFolder = (node: TreeNode, loaded: Record<string, TreeNode[]>) => Boolean(node.children || node.hasChildren || loaded[node.id]);

/**
 * TreeView: árvore de pastas e arquivos no padrão WAI-ARIA tree. Um item tabulável; setas navegam,
 * abrem e fecham; Home/End; `*` abre os irmãos; letras buscam pelo nome. Filhos sob demanda com `loadChildren`.
 */
export function TreeView({
  label,
  items,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  loadChildren,
  showIcons = true,
  className,
  onKeyDown,
  ...rest
}: TreeViewProps) {
  const m = useComponentMessages("treeView", enMessages.treeView);
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded);
  const [innerSelected, setInnerSelected] = useState(defaultSelected);
  const [loaded, setLoaded] = useState<Record<string, TreeNode[]>>({});
  const [loading, setLoading] = useState<string[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  const [focused, setFocused] = useState<string | null>(null);
  const expanded = expandedProp ?? innerExpanded;
  const selected = selectedProp !== undefined ? selectedProp : innerSelected;
  const refs = useRef(new Map<string, HTMLLIElement>());
  const typed = useRef({ text: "", at: 0 });
  const moved = useRef(false);

  const childrenOf = (node: TreeNode) => node.children ?? loaded[node.id];
  const rows = useMemo(() => {
    const out: Row[] = [];
    const walk = (nodes: TreeNode[], level: number, parent: string | null) => {
      for (const node of nodes) {
        const folder = isFolder(node, loaded);
        out.push({ node, level, parent, folder });
        const kids = node.children ?? loaded[node.id];
        if (folder && kids && expanded.includes(node.id)) walk(kids, level + 1, node.id);
      }
    };
    walk(items, 1, null);
    return out;
  }, [items, loaded, expanded]);
  const index = (id: string | null) => rows.findIndex((row) => row.node.id === id);
  const tabbable = index(focused) >= 0 ? focused : index(selected) >= 0 ? selected : rows[0]?.node.id ?? null;

  useEffect(() => {
    if (!moved.current || !focused) return;
    moved.current = false;
    refs.current.get(focused)?.focus();
  }, [focused]);
  const focus = (id: string | undefined) => {
    if (!id) return;
    moved.current = true;
    setFocused(id);
    if (id === focused) refs.current.get(id)?.focus();
  };

  const setExpanded = (next: string[]) => {
    if (expandedProp === undefined) setInnerExpanded(next);
    onExpandedChange?.(next);
  };
  const load = (node: TreeNode) => {
    if (!loadChildren || node.children || loaded[node.id] || loading.includes(node.id)) return;
    setLoading((ids) => [...ids, node.id]);
    setFailed((ids) => ids.filter((id) => id !== node.id));
    loadChildren(node).then(
      (kids) => setLoaded((map) => ({ ...map, [node.id]: kids })),
      () => setFailed((ids) => [...ids, node.id]),
    ).finally(() => setLoading((ids) => ids.filter((id) => id !== node.id)));
  };
  const open = (ids: TreeNode[]) => {
    const add = ids.filter((node) => isFolder(node, loaded) && !expanded.includes(node.id));
    if (!add.length) return;
    add.forEach(load);
    setExpanded([...expanded, ...add.map((node) => node.id)]);
  };
  const close = (id: string) => setExpanded(expanded.filter((x) => x !== id));
  const toggle = (row: Row) => (expanded.includes(row.node.id) ? close(row.node.id) : open([row.node]));
  const choose = (node: TreeNode) => {
    if (node.disabled) return;
    if (selectedProp === undefined) setInnerSelected(node.id);
    onSelect?.(node.id, node);
  };

  const keys = (event: KeyboardEvent<HTMLUListElement>) => {
    const key = inlineKey(event);
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const at = index(tabbable);
    const row = rows[at];
    if (!row) return;
    const isOpen = expanded.includes(row.node.id);
    const handled = () => event.preventDefault();
    switch (key) {
      case "ArrowDown": handled(); return focus(rows[at + 1]?.node.id);
      case "ArrowUp": handled(); return focus(rows[at - 1]?.node.id);
      case "Home": handled(); return focus(rows[0]?.node.id);
      case "End": handled(); return focus(rows[rows.length - 1]?.node.id);
      case "ArrowRight":
        handled();
        if (!row.folder) return;
        if (!isOpen) return open([row.node]);
        if (rows[at + 1]?.parent === row.node.id) return focus(rows[at + 1].node.id);
        return;
      case "ArrowLeft":
        handled();
        if (row.folder && isOpen) return close(row.node.id);
        return focus(row.parent ?? undefined);
      case "Enter":
      case " ":
        handled();
        if (failed.includes(row.node.id)) return load(row.node);
        return choose(row.node);
      case "*": {
        handled();
        return open(rows.filter((other) => other.parent === row.parent).map((other) => other.node));
      }
    }
    if (key.length === 1 && /\S/.test(key)) {
      handled();
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + key.toLowerCase(), at: now };
      const query = typed.current.text;
      const start = query.length > 1 ? at : at + 1;
      const order = [...rows.slice(start), ...rows.slice(0, start)];
      const hit = order.find((other) => other.node.label.toLowerCase().startsWith(query));
      if (hit) focus(hit.node.id);
    }
  };

  const render = (nodes: TreeNode[], level: number): ReactNode =>
    nodes.map((node, i) => {
      const folder = isFolder(node, loaded);
      const isOpen = folder && expanded.includes(node.id);
      const busy = loading.includes(node.id);
      const error = failed.includes(node.id);
      const kids = childrenOf(node);
      const row: Row = { node, level, parent: null, folder };
      return (
        <li
          key={node.id}
          ref={(el) => {
            if (el) refs.current.set(node.id, el);
            else refs.current.delete(node.id);
          }}
          role="treeitem"
          aria-level={level}
          aria-setsize={nodes.length}
          aria-posinset={i + 1}
          aria-expanded={folder ? isOpen : undefined}
          aria-selected={node.disabled ? undefined : selected === node.id}
          aria-disabled={node.disabled || undefined}
          aria-busy={busy || undefined}
          tabIndex={node.id === tabbable ? 0 : -1}
          className={styles.item}
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocused(node.id);
          }}
        >
          <div
            className={cn(styles.row, selected === node.id && styles.selected, node.disabled && styles.disabled)}
            style={{ paddingInlineStart: `calc(${level - 1} * var(--tree-indent, 20px) + var(--space-1))` }}
            onClick={(event) => {
              event.stopPropagation();
              focus(node.id);
              if (error) return load(node);
              if (folder) toggle(row);
              choose(node);
            }}
          >
            <span className={cn(styles.twisty, isOpen && styles.open)} aria-hidden="true">
              {busy ? <span className={styles.spin} /> : folder ? chevron : null}
            </span>
            {showIcons && <span className={cn(styles.icon, folder && styles.folderIcon)} aria-hidden="true">{node.icon ?? (folder ? (isOpen ? folderOpen : folderClosed) : fileIcon)}</span>}
            <span className={styles.label}>{node.label}</span>
            {error ? <span className={styles.error}>{m.loadError}</span> : node.meta != null && <span className={styles.meta}>{node.meta}</span>}
            {busy && <span className={styles.srOnly}>{m.loading}</span>}
          </div>
          {isOpen && kids && kids.length > 0 && <ul role="group" className={styles.group}>{render(kids, level + 1)}</ul>}
        </li>
      );
    });

  return (
    <ul role="tree" aria-label={label} className={cn(styles.tree, className)} onKeyDown={keys} {...rest}>
      {render(items, 1)}
    </ul>
  );
}
