"use client";
import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import type {
  PropertyPickerCoreProps,
  PropertyPickerOption,
  PropertyPickerProperty,
  PropertyPickerTone,
  PropertyPickerType,
  PropertyPickerValue,
} from "../../contracts/property-picker";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale, LocaleOverride } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Avatar } from "../Avatar";
import { Button } from "../Button";
import { Calendar } from "../Calendar";
import commandStyles from "../Command/Command.module.css";
import { Kbd } from "../Kbd";
import { Popover } from "../Popover";
import { StatusDot } from "../StatusDot";
import styles from "./PropertyPicker.module.css";

export type { PropertyPickerOption, PropertyPickerProperty, PropertyPickerTone, PropertyPickerType, PropertyPickerValue };

/** Props for the PropertyPicker component. */
export interface PropertyPickerProps extends PropertyPickerCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {}

type Messages = typeof enMessages.propertyPicker;

/** Níveis de prioridade quando a propriedade não traz opções: de "Sem prioridade" a "Urgente". */
const priorityValues = ["none", "low", "medium", "high", "urgent"] as const;
const defaultPriorityOptions = (m: Messages): PropertyPickerOption[] =>
  priorityValues.map((value, level) => ({ value, label: m.priority[level], level: level as PropertyPickerOption["level"] })).reverse();

const optionsOf = (property: PropertyPickerProperty, m: Messages) =>
  property.options ?? (property.type === "priority" ? defaultPriorityOptions(m) : []);

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const dateFromIso = (iso: string | null | undefined) => {
  const match = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
};
const isoFromDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** Barras da prioridade: 0 tracejado, 1 a 3 barras cheias, 4 o quadrado com exclamação. */
function PriorityIcon({ level = 0 }: { level?: number }) {
  if (level >= 4)
    return (
      <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true" data-urgent="">
        <rect x="1.5" y="1.5" width="13" height="13" rx="3" fill="currentColor" />
        <path d="M8 4.5v4.5M8 11.2v.3" stroke="var(--surface)" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
      {[0, 1, 2].map((bar) => {
        const x = 2 + bar * 4.5;
        const height = 4 + bar * 3.5;
        return level === 0 ? (
          <rect key={bar} x={x} y={7.25} width="3" height="1.5" rx="0.75" fill="currentColor" opacity="0.55" />
        ) : (
          <rect key={bar} x={x} y={14 - height} width="3" height={height} rx="1" fill="currentColor" opacity={bar < level ? 1 : 0.3} />
        );
      })}
    </svg>
  );
}

function OptionIcon({ type, option }: { type: PropertyPickerType; option?: PropertyPickerOption }) {
  if (type === "status" || type === "label")
    return option ? <StatusDot tone={option.tone ?? "neutral"} aria-hidden="true" className={styles.dot} /> : <span className={styles.emptyDot} aria-hidden="true" />;
  if (type === "priority") return <PriorityIcon level={option?.level ?? 0} />;
  if (type === "assignee")
    return option ? (
      <Avatar size="xs" src={option.avatarSrc} initials={option.initials ?? initialsOf(option.label)} seed={option.label} aria-hidden="true" className={styles.avatar} />
    ) : (
      <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2.4 2" />
      </svg>
    );
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
      <rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * PropertyPicker: linha de propriedades editáveis em linha, como nos rastreadores de tarefas. Cada
 * propriedade é um botão compacto ("Status: In progress") que abre um Popover com busca: o campo é
 * um combobox com a lista (`aria-activedescendant`, setas, Enter), a data abre o Calendar e as
 * etiquetas escolhem várias e a lista fica aberta. Escolher ou Esc devolvem o foco ao botão. Com o
 * foco dentro do grupo, o atalho da propriedade abre o menu dela; o atalho aparece no menu.
 */
export const PropertyPicker = forwardRef<HTMLDivElement, PropertyPickerProps>(function PropertyPicker(props, ref) {
  return (
    <LocaleOverride locale={props.locale}>
      <PropertyPickerScoped {...props} ref={ref} />
    </LocaleOverride>
  );
});

/** O corpo do PropertyPicker, já dentro do idioma da prop `locale`. */
const PropertyPickerScoped = forwardRef<HTMLDivElement, PropertyPickerProps>(function PropertyPickerScoped(
  { locale: _locale, properties, value, defaultValue, onChange, layout = "horizontal", label, disabled = false, className, onKeyDown, ...rest },
  ref,
) {
  const m = useComponentMessages("propertyPicker", enMessages.propertyPicker);
  const locale = useLocale();
  const baseId = useId();
  const [inner, setInner] = useState<Record<string, PropertyPickerValue>>(() => defaultValue ?? {});
  const values = value ?? inner;
  const [openId, setOpenId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const triggers = useRef(new Map<string, HTMLButtonElement>());

  const valueText = (property: PropertyPickerProperty, current: PropertyPickerValue | undefined) => {
    const options = optionsOf(property, m);
    if (property.type === "date") {
      const date = dateFromIso(typeof current === "string" ? current : null);
      if (!date) return null;
      const sameYear = date.getFullYear() === new Date().getFullYear();
      return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: sameYear ? undefined : "numeric" }).format(date);
    }
    if (property.type === "label") {
      const list = Array.isArray(current) ? current : current ? [current] : [];
      const chosen = options.filter((option) => list.includes(option.value));
      if (!chosen.length) return null;
      return chosen.length <= 2 ? chosen.map((option) => option.label).join(", ") : m.labels(chosen.length);
    }
    return options.find((option) => option.value === current)?.label ?? null;
  };
  const placeholderOf = (property: PropertyPickerProperty) =>
    property.placeholder ??
    { status: m.none, priority: m.noPriority, assignee: m.unassigned, date: m.noDate, label: m.noLabels }[property.type];

  const change = (property: PropertyPickerProperty, next: PropertyPickerValue) => {
    const all = { ...values, [property.id]: next };
    if (value === undefined) setInner(all);
    onChange?.(all, property.id);
    setAnnouncement(m.changed(property.label, valueText(property, next) ?? placeholderOf(property)));
  };

  // Esc fecha pelo Popover (escuta na captura do documento) sem dizer o motivo. A janela ouve antes do
  // documento: aqui se sabe que foi Esc e o foco volta ao botão; clique fora deixa o foco onde caiu.
  const escaped = useRef(false);
  useEffect(() => {
    if (!openId) return;
    escaped.current = false;
    const onKey = (event: KeyboardEvent) => {
      escaped.current = event.key === "Escape";
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [openId]);

  // The focus goes back to the button in the next frame. A shortcut pressed before that frame opens
  // another menu, and the late return would pull the focus out of it (and the Popover closes on that):
  // opening cancels a return still waiting.
  const pendingReturn = useRef(0);
  const openMenu = (id: string) => {
    cancelAnimationFrame(pendingReturn.current);
    setOpenId(id);
  };
  const close = (restore: boolean) => {
    const id = openId;
    setOpenId(null);
    cancelAnimationFrame(pendingReturn.current);
    if (restore && id) pendingReturn.current = requestAnimationFrame(() => triggers.current.get(id)?.focus());
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || openId || event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, [contenteditable='true']")) return;
    const property = properties.find((entry) => entry.shortcut && entry.shortcut.toLowerCase() === event.key.toLowerCase());
    if (!property || property.disabled || disabled) return;
    event.preventDefault();
    openMenu(property.id);
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label ?? m.label}
      className={cn(styles.root, className)}
      data-layout={layout}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {properties.map((property) => {
        const current = values[property.id];
        const text = valueText(property, current);
        const options = optionsOf(property, m);
        const isOff = disabled || property.disabled;
        const open = openId === property.id;
        const labelId = `${baseId}-${property.id}-label`;
        const chosenOption =
          property.type === "label"
            ? options.filter((option) => (Array.isArray(current) ? current : []).includes(option.value))
            : options.find((option) => option.value === current);
        const icon =
          property.type === "label" ? (
            Array.isArray(chosenOption) && chosenOption.length ? (
              <span className={styles.dots} aria-hidden="true">
                {chosenOption.slice(0, 3).map((option) => (
                  <StatusDot key={option.value} tone={option.tone ?? "neutral"} className={styles.dot} />
                ))}
              </span>
            ) : (
              <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 3.5v4l6.5 6.5 5-5L7 2.5H3a1 1 0 0 0-1 1Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                <circle cx="5" cy="5.5" r="1" fill="currentColor" />
              </svg>
            )
          ) : (
            <OptionIcon type={property.type} option={Array.isArray(chosenOption) ? undefined : chosenOption} />
          );
        const trigger = (
          <button
            type="button"
            ref={(node) => {
              if (node) triggers.current.set(property.id, node);
              else triggers.current.delete(property.id);
            }}
            className={styles.trigger}
            data-empty={text ? undefined : ""}
            aria-keyshortcuts={property.shortcut}
            disabled={isOff}
            onClick={() => (open ? close(false) : openMenu(property.id))}
          >
            <span className={styles.srOnly}>{`${property.label}: `}</span>
            {icon}
            <span className={styles.triggerText}>{text ?? placeholderOf(property)}</span>
          </button>
        );
        const menu = open ? (
          <PropertyMenu
            property={property}
            options={options}
            current={current}
            m={m}
            onPick={(next, keepOpen) => {
              change(property, next);
              if (!keepOpen) close(true);
            }}
            onEscape={() => close(true)}
          />
        ) : null;
        const popover = (
          <Popover open={open} onOpenChange={(next) => (next ? openMenu(property.id) : close(escaped.current))} label={m.change(property.label)} content={menu}>
            {trigger}
          </Popover>
        );
        return layout === "vertical" ? (
          <div key={property.id} className={styles.row}>
            <span id={labelId} className={styles.rowLabel} aria-hidden="true">{property.label}</span>
            {popover}
          </div>
        ) : (
          <div key={property.id} className={styles.item}>{popover}</div>
        );
      })}
      <div role="status" aria-live="polite" className={styles.srOnly}>{announcement}</div>
    </div>
  );
});

interface PropertyMenuProps {
  property: PropertyPickerProperty;
  options: PropertyPickerOption[];
  current: PropertyPickerValue | undefined;
  m: Messages;
  onPick: (next: PropertyPickerValue, keepOpen?: boolean) => void;
  onEscape: () => void;
}

/** Conteúdo do Popover: cabeçalho com o atalho, busca em combobox e lista, ou o Calendar na data. */
function PropertyMenu({ property, options, current, m, onPick, onEscape }: PropertyMenuProps) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const multiple = property.type === "label";
  const selected = useMemo(() => (Array.isArray(current) ? current : current ? [current] : []), [current]);
  const entries = useMemo(() => {
    const q = plain(query.trim());
    const list: (PropertyPickerOption & { clear?: boolean })[] =
      property.type === "assignee" ? [{ value: "", label: m.unassigned, clear: true }, ...options] : options;
    return q ? list.filter((option) => plain(`${option.label} ${option.keywords ?? ""}`).includes(q)) : list;
  }, [query, options, property.type, m.unassigned]);
  const [active, setActive] = useState(() => {
    const index = entries.findIndex((option) => selected.includes(option.value) || (!selected.length && option.clear));
    return Math.max(0, index);
  });
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // O Popover já foca o primeiro campo; reabrir logo depois de fechar pode perder esse foco para a volta ao botão.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (inputRef.current && document.activeElement !== inputRef.current) inputRef.current.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (active >= entries.length) setActive(0);
  }, [entries.length, active]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [active]);

  const choose = (option: PropertyPickerOption & { clear?: boolean }) => {
    if (option.clear) return onPick(null);
    if (multiple) {
      const next = selected.includes(option.value) ? selected.filter((entry) => entry !== option.value) : [...selected, option.value];
      return onPick(next, true);
    }
    onPick(option.value);
  };

  const onWrapperKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    onEscape();
  };

  const header: ReactNode = (
    <div className={styles.menuHeader}>
      <span className={styles.menuTitle}>{m.change(property.label)}</span>
      {property.shortcut ? <Kbd className={styles.menuKbd} aria-hidden="true">{property.shortcut.toUpperCase()}</Kbd> : null}
    </div>
  );

  if (property.type === "date") {
    const date = dateFromIso(typeof current === "string" ? current : null);
    return (
      <div className={styles.menu} onKeyDown={onWrapperKeyDown}>
        {header}
        <Calendar
          mode="single"
          value={date}
          defaultMonth={date ?? undefined}
          onChange={(next) => {
            if (next instanceof Date) onPick(isoFromDate(next));
          }}
        />
        {date ? (
          <Button variant="ghost" size="sm" onClick={() => onPick(null)}>
            {m.clear}
          </Button>
        ) : null}
      </div>
    );
  }

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!entries.length) return;
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => (index + delta + entries.length) % entries.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = entries[active];
      if (option) choose(option);
    } else if (!query && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const option = entries.find((entry) => entry.shortcut && entry.shortcut.toLowerCase() === event.key.toLowerCase());
      if (option) {
        event.preventDefault();
        choose(option);
      }
    }
  };

  return (
    <div className={styles.menu} onKeyDown={onWrapperKeyDown}>
      {header}
      <input
        ref={inputRef}
        className={styles.search}
        type="text"
        role="combobox"
        aria-label={m.searchLabel(property.label)}
        aria-expanded="true"
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={entries[active] ? `${listId}-${active}` : undefined}
        placeholder={m.search}
        autoComplete="off"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={onInputKeyDown}
      />
      <ul ref={listRef} id={listId} role="listbox" aria-label={property.label} aria-multiselectable={multiple || undefined} className={styles.list}>
        {entries.length === 0 ? (
          <li role="presentation" className={commandStyles.empty}>{m.empty}</li>
        ) : (
          entries.map((option, index) => {
            const isSelected = option.clear ? !selected.length : selected.includes(option.value);
            return (
              <li
                key={option.value || "__clear"}
                id={`${listId}-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                className={cn(commandStyles.item, styles.option, index === active && commandStyles.active)}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(option)}
              >
                <OptionIcon type={property.type} option={option.clear ? undefined : option} />
                <span className={commandStyles.label}>{option.label}</span>
                {option.shortcut ? <Kbd className={commandStyles.shortcut} aria-hidden="true">{option.shortcut}</Kbd> : null}
                <svg className={styles.check} data-on={isSelected ? "" : undefined} viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
