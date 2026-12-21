"use client";
// Lista do SlashMenu, compartilhada com o RichTextEditor. Usa o visual dos itens do Command (ícone,
// nome com o trecho buscado em destaque, descrição e títulos de seção), mas como listbox ligado a
// um campo por aria-activedescendant: o foco nunca sai do texto.
import type { CSSProperties } from "react";
import type { SlashMenuItem } from "../../contracts/slash-menu";
import { cn } from "../../lib/cn";
import command from "../Command/Command.module.css";
import { matchRange } from "../Mentions/mentionText";
import styles from "./SlashMenu.module.css";

function Highlighted({ label, query }: { label: string; query: string }) {
  const range = matchRange(label, query);
  if (!range) return <>{label}</>;
  return (
    <>
      {label.slice(0, range[0])}
      <b className={command.mark}>{label.slice(range[0], range[1])}</b>
      {label.slice(range[1])}
    </>
  );
}

export interface SlashListProps {
  id: string;
  /** Nome acessível da lista. */
  label: string;
  items: SlashMenuItem[];
  active: number;
  query: string;
  optionId: (index: number) => string;
  onChoose: (item: SlashMenuItem) => void;
  onActive: (index: number) => void;
  style?: CSSProperties;
  side?: "top" | "bottom";
}

export function SlashList({ id, label, items, active, query, optionId, onChoose, onActive, style, side = "bottom" }: SlashListProps) {
  // Seções na ordem em que aparecem; o índice segue a ordem visual para as setas.
  const groups: { name: string; entries: { item: SlashMenuItem; index: number }[] }[] = [];
  items.forEach((item, index) => {
    const name = item.group ?? "";
    let group = groups.find((g) => g.name === name);
    if (!group) groups.push((group = { name, entries: [] }));
    group.entries.push({ item, index });
  });
  return (
    <div id={id} role="listbox" aria-label={label} className={styles.popup} data-side={side} style={style}>
      {groups.map((group) => {
        const options = group.entries.map(({ item, index }) => (
          <div
            key={item.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === active}
            className={cn(command.item, styles.option, index === active && command.active)}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => onActive(index)}
            onClick={() => onChoose(item)}
          >
            {item.icon && <span className={cn(command.icon, styles.icon)} aria-hidden="true">{item.icon}</span>}
            {item.description ? (
              <span className={command.itemText}>
                <span className={command.label}><Highlighted label={item.label} query={query} /></span>
                <span className={command.description}>{item.description}</span>
              </span>
            ) : (
              <span className={command.label}><Highlighted label={item.label} query={query} /></span>
            )}
          </div>
        ));
        if (!group.name) return options;
        const headId = `${id}-group-${groups.indexOf(group)}`;
        return (
          <div key={group.name} role="group" aria-labelledby={headId}>
            <div id={headId} className={command.groupLabel}>{group.name}</div>
            {options}
          </div>
        );
      })}
    </div>
  );
}
