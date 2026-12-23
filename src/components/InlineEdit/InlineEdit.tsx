"use client";
import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { FocusEvent, HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import type { InlineEditCoreProps, InlineEditSize } from "../../contracts/inline-edit";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Input } from "../Input";
import { Textarea } from "../Textarea";
import styles from "./InlineEdit.module.css";

export type { InlineEditSize };

/** Props for the InlineEdit component. */
export interface InlineEditProps extends InlineEditCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange" | "defaultValue" | "placeholder"> {}

/** "Title" vira "title" dentro da frase; siglas como "URL" ficam como estão. */
const inSentence = (label: string) => (/^\p{Lu}\p{Ll}/u.test(label) ? label.charAt(0).toLocaleLowerCase() + label.slice(1) : label);

/**
 * InlineEdit: texto que vira campo ao clicar, com Enter ou F2. Enter confirma (Ctrl/Cmd + Enter no
 * multilinha), Esc cancela e devolve o valor, sair do campo confirma. `validate` bloqueia com erro
 * anunciado; `onConfirm` pode devolver Promise ("Salvando…"). O foco volta ao botão pelo teclado.
 */
export const InlineEdit = forwardRef<HTMLDivElement, InlineEditProps>(function InlineEdit(
  {
    label,
    value: valueProp,
    defaultValue = "",
    onConfirm,
    onCancel,
    validate,
    placeholder,
    multiline = false,
    confirmOnBlur = true,
    showActions = true,
    maxLength,
    size = "md",
    disabled = false,
    activateOn = "click",
    headingLevel,
    className,
    onBlur,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("inlineEdit", enMessages.inlineEdit);
  const hintId = useId();
  const errorId = useId();
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const root = useRef<HTMLDivElement | null>(null);
  const display = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  // Cada sessão de edição termina uma vez só: Enter seguido do blur não confirma duas vezes.
  const settled = useRef(true);
  const refocus = useRef(false);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);

  const name = inSentence(label);
  const empty = !value;
  const shown = placeholder ?? m.empty(name);

  useLayoutEffect(() => {
    if (editing) {
      field.current?.focus();
      field.current?.select();
    } else if (refocus.current) {
      refocus.current = false;
      // Só devolve o foco se ele não foi para outro lugar enquanto salvava.
      const active = root.current?.ownerDocument.activeElement;
      if (!active || active === root.current?.ownerDocument.body || root.current?.contains(active)) display.current?.focus();
    }
  }, [editing]);

  const start = () => {
    if (disabled || editing) return;
    settled.current = false;
    setDraft(value);
    setError(null);
    setStatus("");
    setEditing(true);
  };
  const close = (keyboard: boolean) => {
    settled.current = true;
    refocus.current = keyboard;
    setEditing(false);
    setError(null);
  };
  const cancel = (keyboard: boolean) => {
    if (settled.current || saving) return;
    close(keyboard);
    onCancel?.();
  };
  const confirm = (keyboard: boolean) => {
    if (settled.current || saving) return;
    const next = draft;
    if (next === value) return close(keyboard);
    const problem = validate?.(next);
    if (problem) {
      setError(problem);
      if (keyboard) field.current?.focus();
      return;
    }
    const done = () => {
      if (!alive.current) return;
      if (valueProp === undefined) setInner(next);
      setSaving(false);
      close(keyboard);
    };
    let result: void | Promise<void>;
    try {
      result = onConfirm?.(next);
    } catch (reason) {
      result = Promise.reject(reason);
    }
    if (!result || typeof (result as Promise<void>).then !== "function") return done();
    setSaving(true);
    setError(null);
    setStatus(m.saving);
    (result as Promise<void>).then(
      () => {
        done();
        if (alive.current) setStatus(m.saved);
      },
      (reason: unknown) => {
        if (!alive.current) return;
        setSaving(false);
        setStatus("");
        setError(typeof reason === "string" && reason ? reason : m.saveFailed);
        if (keyboard) field.current?.focus();
      },
    );
  };

  const keys = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing && (!multiline || event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      confirm(true);
    }
  };
  // Sair para os botões Salvar/Cancelar do próprio componente não conta como sair do campo.
  const leave = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event);
    if (!editing || event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    if (confirmOnBlur) confirm(false);
    else cancel(false);
  };

  const fieldProps = {
    ref: field,
    value: draft,
    "aria-label": label,
    "aria-describedby": hintId,
    "aria-busy": saving || undefined,
    readOnly: saving,
    maxLength,
    error: error ?? undefined,
    onChange: (event: { currentTarget: { value: string } }) => {
      setDraft(event.currentTarget.value);
      if (error) setError(null);
    },
    onKeyDown: keys,
  };

  const wrapHeading = (node: ReactNode) => {
    if (!headingLevel) return node;
    const Heading = `h${headingLevel}` as "h1";
    return <Heading className={styles.heading}>{node}</Heading>;
  };
  return (
    <div
      ref={(node) => {
        root.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn(styles.root, styles[size], className)} data-editing={editing || undefined} onBlur={leave} {...rest}>
      {editing ? (
        <div
          className={styles.editor}
          onKeyDown={(event) => {
            // Esc cancela de qualquer ponto da edição: no campo ou nos botões Salvar e Cancelar.
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            cancel(true);
          }}
        >
          <div className={styles.field}>
            {multiline ? (
              <Textarea {...fieldProps} rows={Math.max(2, Math.min(8, draft.split("\n").length))} />
            ) : (
              <Input {...fieldProps} />
            )}
            <span id={hintId} className={styles.srOnly}>
              {multiline ? m.hintMultiline : m.hint}
            </span>
          </div>
          {(showActions || saving) && (
            <div className={styles.actions}>
              {saving && <span className={styles.spinner} aria-hidden="true" />}
              {showActions && (
                <>
                  <button
                    type="button"
                    className={cn(styles.action, styles.confirm)}
                    aria-label={m.save}
                    title={m.save}
                    disabled={saving}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => confirm(true)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  </button>
                  <button
                    type="button"
                    className={styles.action}
                    aria-label={m.cancel}
                    title={m.cancel}
                    disabled={saving}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => cancel(true)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        wrapHeading(
        <button
          ref={display}
          type="button"
          className={cn(styles.display, empty && styles.placeholder, multiline && styles.multiline)}
          aria-label={empty ? undefined : m.edit(name, value)}
          disabled={disabled}
          onClick={(event) => {
            // detail 0 é Enter ou Espaço: o teclado abre na hora, mesmo com doubleClick.
            if (activateOn === "click" || event.detail === 0) start();
          }}
          onDoubleClick={activateOn === "doubleClick" ? start : undefined}
          onKeyDown={(event) => {
            if (event.key === "F2") {
              event.preventDefault();
              start();
            }
          }}
        >
          <span className={styles.text}>{empty ? shown : value}</span>
          {!disabled && (
            <svg className={styles.pencil} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 20h4L18.5 9.5l-4-4L4 16zM13.5 6.5l4 4" />
            </svg>
          )}
        </button>,
        )
      )}
      <span id={errorId} role="alert" className={styles.srOnly}>
        {error ?? ""}
      </span>
      <span role="status" className={styles.srOnly}>
        {status}
      </span>
    </div>
  );
});
