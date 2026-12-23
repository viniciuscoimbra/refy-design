"use client";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { ClipboardEvent, HTMLAttributes } from "react";
import type { KeyValueEditorCoreProps, KeyValuePair } from "../../contracts/key-value-editor";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Button } from "../Button";
import { IconButton } from "../IconButton";
import { Input } from "../Input";
import { MaskedValue } from "../MaskedValue";
import { Textarea } from "../Textarea";
import { ENV_KEY_PATTERN, envKeyProblems, looksLikeEnv, parseEnv, toEnv } from "./envText";
import styles from "./KeyValueEditor.module.css";

export type { KeyValuePair };
export { parseEnv, toEnv, envKeyProblems, ENV_KEY_PATTERN };

/** Props for the KeyValueEditor component. */
export interface KeyValueEditorProps extends KeyValueEditorCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "defaultValue" | "onChange"> {}

const MASK = "••••••••";
let nextId = 1;

function Eye({ visible }: { visible: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {!visible && <path d="M4 4l16 16" />}
    </svg>
  );
}
const icons = {
  remove: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>,
  add: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>,
  paste: <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3" width="9" height="11" rx="1.5" /><path d="M6 3V2h4v1M6 7h4M6 10h4" /></svg>,
  copy: <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5" /><path d="M10.5 5V3.5A1.5 1.5 0 009 2H3.5A1.5 1.5 0 002 3.5V9a1.5 1.5 0 001.5 1.5H5" /></svg>,
};

/**
 * KeyValueEditor: variáveis de ambiente em pares chave/valor. A chave segue o padrão de nome de
 * variável e a repetida é marcada como erro; o valor salvo fica oculto atrás do olho do MaskedValue
 * (oculto, nem chega ao DOM). Colar um .env inteiro no campo de chave ou em "Colar .env" vira várias
 * linhas (comentários, aspas e export aceitos); a chave que já existe tem o valor atualizado.
 */
export const KeyValueEditor = forwardRef<HTMLDivElement, KeyValueEditorProps>(function KeyValueEditor(
  {
    value,
    defaultValue,
    onChange,
    label,
    maskValues = true,
    allowAdd = true,
    allowRemove = true,
    keyPattern = ENV_KEY_PATTERN,
    allowPaste = true,
    allowExport = false,
    readOnly = false,
    keyLabel,
    valueLabel,
    addLabel,
    keyPlaceholder,
    valuePlaceholder,
    className,
    ...rest
  },
  ref,
) {
  const base = useComponentMessages("keyValueEditor", enMessages.keyValueEditor);
  const m = {
    ...base,
    key: keyLabel ?? base.key,
    value: valueLabel ?? base.value,
    add: addLabel ?? base.add,
    keyPlaceholder: keyPlaceholder ?? base.keyPlaceholder,
    valuePlaceholder: valuePlaceholder ?? base.valuePlaceholder,
    // As linhas leem o nome da coluna: "Campo, linha 2" em vez de "Chave, linha 2".
    keyOf: (row: number) => (keyLabel ? base.keyOf(row).replace(base.key, keyLabel) : base.keyOf(row)),
    valueOf: (key: string, row: number) => (valueLabel ? base.valueOf(key, row).replace(base.value, valueLabel) : base.valueOf(key, row)),
  };
  const uid = useId();
  const [inner, setInner] = useState<KeyValuePair[]>(() => [...(defaultValue ?? [])]);
  const pairs = value ?? inner;

  // Ids internos por linha: o foco e o "mostrar" seguem a linha quando outra sai da lista.
  const ids = useRef<number[]>([]);
  if (ids.current.length < pairs.length) ids.current = [...ids.current, ...Array.from({ length: pairs.length - ids.current.length }, () => nextId++)];
  else if (ids.current.length > pairs.length) ids.current = ids.current.slice(0, pairs.length);

  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [announce, setAnnounce] = useState("");
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const focusNext = useRef<{ id: number; part: "key" | "eye" | "masked" } | "add" | "paste" | null>(null);
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const target = focusNext.current;
    if (!target || !root.current) return;
    focusNext.current = null;
    let el: HTMLElement | null = null;
    if (target === "add") el = root.current.querySelector<HTMLElement>("[data-kv-add]");
    else if (target === "paste") el = root.current.querySelector<HTMLElement>("[data-kv-paste]");
    else {
      const row = root.current.querySelector<HTMLElement>(`[data-kv-row="${target.id}"]`);
      el = target.part === "key" ? row?.querySelector<HTMLElement>("[data-kv-key]") ?? null : target.part === "eye" ? row?.querySelector<HTMLElement>("[data-kv-eye]") ?? null : row?.querySelector<HTMLElement>("[data-kv-masked] button") ?? null;
    }
    el?.focus();
  });

  const commit = (next: KeyValuePair[], nextIds: number[]) => {
    ids.current = nextIds;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const reveal = (id: number, on: boolean) =>
    setRevealed((s) => {
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });

  const update = (index: number, patch: Partial<KeyValuePair>) => {
    const next = pairs.map((p, i) => (i === index ? { ...p, ...patch } : p));
    commit(next, ids.current);
  };

  const add = () => {
    const id = nextId++;
    reveal(id, true);
    focusNext.current = { id, part: "key" };
    commit([...pairs, { key: "", value: "" }], [...ids.current, id]);
  };

  const remove = (index: number) => {
    const removed = pairs[index];
    const nextIds = ids.current.filter((_, i) => i !== index);
    const after = nextIds[index] ?? nextIds[index - 1];
    focusNext.current = after !== undefined ? { id: after, part: "key" } : allowAdd ? "add" : null;
    commit(
      pairs.filter((_, i) => i !== index),
      nextIds,
    );
    setAnnounce(m.removed(removed.key.trim()));
  };

  /** Junta um .env à lista: chave que já existe tem o valor trocado; a linha vazia em `at` dá lugar à primeira nova. */
  const insertEnv = (text: string, at?: number) => {
    const parsed = parseEnv(text).pairs;
    if (!parsed.length) {
      setAnnounce(m.pastedNone);
      return false;
    }
    const next = [...pairs];
    const nextIds = [...ids.current];
    let slot = at !== undefined && !pairs[at]?.key.trim() && !pairs[at]?.value ? at : -1;
    for (const p of parsed) {
      const existing = next.findIndex((q, i) => i !== slot && q.key.trim() === p.key);
      if (existing !== -1) next[existing] = { ...next[existing], value: p.value };
      else if (slot !== -1) {
        next[slot] = { ...next[slot], key: p.key, value: p.value };
        slot = -1;
      } else {
        next.push({ key: p.key, value: p.value });
        nextIds.push(nextId++);
      }
    }
    // A linha onde se colou e não recebeu nada (todas as chaves já existiam) sai da lista.
    if (slot !== -1) {
      next.splice(slot, 1);
      nextIds.splice(slot, 1);
    }
    commit(next, nextIds);
    setAnnounce(m.pasted(parsed.length));
    return true;
  };

  const onKeyPaste = (index: number) => (event: ClipboardEvent<HTMLInputElement>) => {
    if (!allowPaste || readOnly) return;
    const text = event.clipboardData.getData("text/plain");
    if (!looksLikeEnv(text)) return;
    event.preventDefault();
    const id = ids.current[index];
    if (insertEnv(text, index)) {
      const at = ids.current.indexOf(id);
      focusNext.current = at !== -1 ? { id, part: "key" } : null;
    }
  };

  const copyEnv = async () => {
    const text = toEnv(pairs);
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      return;
    }
    setAnnounce(m.copied(pairs.filter((p) => p.key.trim()).length));
  };

  const problems = envKeyProblems(pairs, keyPattern);
  const message = { invalid: m.invalid, duplicate: m.duplicate, empty: m.empty };
  const pasteId = `${uid}-paste`;
  const titleId = `${uid}-title`;

  return (
    <div
      role="group"
      ref={(node) => {
        root.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn(styles.root, className)}
      aria-labelledby={titleId}
      {...rest}
    >
      <div className={styles.header}>
        <span id={titleId} className={styles.title}>{label}</span>
        <span className={styles.count}>{m.count(pairs.length)}</span>
      </div>
      {pairs.length ? (
        <div className={styles.columns} aria-hidden="true">
          <span>{m.key}</span>
          <span>{m.value}</span>
        </div>
      ) : (
        <p className={styles.none}>{m.none}</p>
      )}
      <ol className={styles.rows}>
        {pairs.map((pair, index) => {
          const id = ids.current[index];
          const n = index + 1;
          const key = pair.key.trim();
          const masked = (pair.secret ?? maskValues) && pair.value !== "" && !revealed.has(id);
          const canMask = (pair.secret ?? maskValues) && pair.value !== "";
          const problem = problems[index];
          return (
            <li key={id} className={styles.row} data-kv-row={id}>
              <Input
                data-kv-key=""
                className={styles.key}
                aria-label={m.keyOf(n)}
                placeholder={m.keyPlaceholder}
                value={pair.key}
                readOnly={readOnly}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                error={problem ? message[problem] : undefined}
                onChange={(event) => update(index, { key: event.target.value })}
                onPaste={onKeyPaste(index)}
              />
              {masked ? (
                <div className={styles.masked} data-kv-masked="">
                  <MaskedValue
                    value={pair.value}
                    label={key || m.value.toLowerCase()}
                    mask={MASK}
                    visible={false}
                    size="sm"
                    onVisibleChange={(v) => {
                      if (!v) return;
                      reveal(id, true);
                      focusNext.current = { id, part: "eye" };
                    }}
                  />
                </div>
              ) : (
                <Input
                  className={styles.value}
                  aria-label={m.valueOf(key, n)}
                  placeholder={m.valuePlaceholder}
                  value={pair.value}
                  readOnly={readOnly}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                  onChange={(event) => {
                    if (!revealed.has(id)) reveal(id, true);
                    update(index, { value: event.target.value });
                  }}
                  suffix={
                    canMask ? (
                      <button
                        type="button"
                        data-kv-eye=""
                        className={styles.eye}
                        aria-label={m.show(key)}
                        aria-pressed={true}
                        onClick={() => {
                          reveal(id, false);
                          focusNext.current = { id, part: "masked" };
                        }}
                      >
                        <Eye visible />
                      </button>
                    ) : undefined
                  }
                />
              )}
              {allowRemove && !readOnly ? (
                <IconButton type="button" size="sm" className={styles.remove} aria-label={m.remove(key, n)} icon={icons.remove} onClick={() => remove(index)} />
              ) : null}
            </li>
          );
        })}
      </ol>
      {(allowAdd || allowPaste || allowExport) && !readOnly ? (
        <div className={styles.actions}>
          {allowAdd ? (
            <Button type="button" size="sm" variant="secondary" data-kv-add="" leadingIcon={icons.add} onClick={add}>
              {m.add}
            </Button>
          ) : null}
          {allowPaste ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              data-kv-paste=""
              leadingIcon={icons.paste}
              aria-expanded={pasteOpen}
              aria-controls={pasteOpen ? pasteId : undefined}
              onClick={() => setPasteOpen((o) => !o)}
            >
              {m.pasteEnv}
            </Button>
          ) : null}
          {allowExport ? (
            <Button type="button" size="sm" variant="ghost" leadingIcon={icons.copy} disabled={!pairs.some((p) => p.key.trim())} onClick={copyEnv}>
              {m.copyEnv}
            </Button>
          ) : null}
        </div>
      ) : allowExport ? (
        <div className={styles.actions}>
          <Button type="button" size="sm" variant="ghost" leadingIcon={icons.copy} disabled={!pairs.some((p) => p.key.trim())} onClick={copyEnv}>
            {m.copyEnv}
          </Button>
        </div>
      ) : null}
      {pasteOpen && allowPaste && !readOnly ? (
        <div id={pasteId} className={styles.paste}>
          <Textarea
            label={m.pasteField}
            hint={m.pasteHint}
            rows={5}
            spellCheck={false}
            className={styles.pasteField}
            value={pasteText}
            autoFocus
            onChange={(event) => setPasteText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setPasteOpen(false);
                focusNext.current = "paste";
              }
            }}
          />
          <div className={styles.pasteActions}>
            <Button
              type="button"
              size="sm"
              disabled={!pasteText.trim()}
              onClick={() => {
                if (!insertEnv(pasteText)) return;
                setPasteText("");
                setPasteOpen(false);
                focusNext.current = "paste";
              }}
            >
              {m.pasteApply}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setPasteOpen(false);
                focusNext.current = "paste";
              }}
            >
              {m.cancel}
            </Button>
          </div>
        </div>
      ) : null}
      <span role="status" className={styles.srOnly}>
        {announce}
      </span>
    </div>
  );
});
