"use client";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { HTMLAttributes, PointerEvent } from "react";
import type { SignaturePadCoreProps, SignaturePoint, SignatureValue } from "../../contracts/signature-pad";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Button } from "../Button";
import field from "../Input/Field.module.css";
import { CURSIVE, PAD, normalize, signatureToSvg, strokePath, toPad } from "./signature";
import styles from "./SignaturePad.module.css";

export type { SignaturePoint, SignatureValue };
export { signatureToSvg };

/** Props for the SignaturePad component. */
export interface SignaturePadProps extends SignaturePadCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange" | "defaultValue"> {}

/**
 * SignaturePad: área para assinar com dedo, caneta ou mouse, com Desfazer e Limpar, linha de base e
 * o nome de quem assina. Quem não consegue desenhar escolhe "Digitar o nome" pelo teclado, e o nome
 * vira a assinatura em letra cursiva. O valor tem o mesmo formato nos dois casos.
 */
export const SignaturePad = forwardRef<HTMLDivElement, SignaturePadProps>(function SignaturePad(
  { label, signer, value, defaultValue, onChange, allowTyped = true, disabled, required, hint, className, id, ...rest },
  ref,
) {
  const m = useComponentMessages("signaturePad", enMessages.signaturePad);
  const [inner, setInner] = useState<SignatureValue | null>(() => normalize(value !== undefined ? value : defaultValue));
  const current = value !== undefined ? normalize(value) : inner;
  const [mode, setMode] = useState<"drawn" | "typed">(current?.kind ?? "drawn");
  const [live, setLive] = useState<SignaturePoint[] | null>(null);
  const [touched, setTouched] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const generated = useId();
  const baseId = id ?? generated;

  useEffect(() => {
    if (value !== undefined && value?.kind) setMode(value.kind);
  }, [value]);

  const commit = (next: SignatureValue | null) => {
    const clean = normalize(next);
    if (value === undefined) setInner(clean);
    onChange?.(clean);
    setTouched(true);
  };

  const strokes = current?.kind === "drawn" ? current.strokes : [];
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return toPad(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || mode !== "drawn" || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
    setLive([point(event)]);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!live) return;
    const next = point(event);
    const last = live[live.length - 1];
    // Pontos a menos de 1,5 unidade do anterior não mudam o traço e só pesam no valor.
    if (Math.hypot(next[0] - last[0], next[1] - last[1]) >= 1.5) setLive([...live, next]);
  };
  const up = () => {
    if (!live) return;
    const first = strokes.length === 0;
    commit({ kind: "drawn", strokes: [...strokes, live] });
    setLive(null);
    if (first) setAnnouncement(m.signed);
  };
  const undo = () => {
    commit(strokes.length > 1 ? { kind: "drawn", strokes: strokes.slice(0, -1) } : null);
    setAnnouncement(strokes.length > 1 ? m.undone : m.cleared);
  };
  const clear = () => {
    commit(null);
    setAnnouncement(m.cleared);
  };
  const switchTo = (next: "drawn" | "typed") => {
    if (next === mode) return;
    setMode(next);
    commit(null);
  };

  const empty = !current && !live;
  const error = required && touched && empty ? m.required : undefined;
  const helpId = error || hint ? `${baseId}-help` : undefined;
  const labelId = `${baseId}-label`;
  const typedText = current?.kind === "typed" ? current.text : "";

  return (
    <div ref={ref} className={cn(styles.root, className)} data-empty={empty || undefined} data-disabled={disabled || undefined} {...rest}>
      <div className={styles.header}>
        <span id={labelId} className={field.label}>
          {label}
        </span>
        {allowTyped && (
          <div className={styles.modes} role="group" aria-label={m.how}>
            <button type="button" className={styles.mode} aria-pressed={mode === "drawn"} disabled={disabled} onClick={() => switchTo("drawn")}>
              {m.draw}
            </button>
            <button type="button" className={styles.mode} aria-pressed={mode === "typed"} disabled={disabled} onClick={() => switchTo("typed")}>
              {m.type}
            </button>
          </div>
        )}
      </div>
      <div
        ref={box}
        role="img"
        aria-describedby={helpId}
        aria-roledescription={m.roleDescription}
        aria-label={`${label}. ${empty ? m.emptyState : current?.kind === "typed" ? m.typedState(typedText.trim()) : m.drawnState}`}
        className={cn(styles.pad, error && styles.padError)}
        data-mode={mode}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <svg viewBox={`0 0 ${PAD.width} ${PAD.height}`} preserveAspectRatio="none" aria-hidden="true" className={styles.drawing}>
          <line x1={24} x2={PAD.width - 24} y1={PAD.baseline} y2={PAD.baseline} className={styles.baseline} />
          <g className={styles.ink}>
            {strokes.map((stroke, i) => (
              <path key={i} d={strokePath(stroke)} />
            ))}
            {live && <path d={strokePath(live)} />}
          </g>
        </svg>
        {mode === "typed" && typedText.trim() && (
          <span className={styles.typed} style={{ fontFamily: CURSIVE }} aria-hidden="true">
            {typedText.trim()}
          </span>
        )}
        {empty && mode === "drawn" && (
          <span className={styles.placeholder} aria-hidden="true">
            {m.placeholder}
          </span>
        )}
        {signer && (
          <span className={styles.signer} aria-hidden="true">
            {signer}
          </span>
        )}
      </div>
      {mode === "typed" && (
        <input
          className={cn(field.surface, styles.typeInput)}
          aria-label={m.typeLabel}
          value={typedText}
          disabled={disabled}
          autoComplete="name"
          placeholder={signer ?? m.typePlaceholder}
          onChange={(event) => commit({ kind: "typed", text: event.currentTarget.value })}
        />
      )}
      <div className={styles.actions}>
        {mode === "drawn" && (
          <Button size="sm" variant="ghost" onClick={undo} disabled={disabled || strokes.length === 0}>
            {m.undo}
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={clear} disabled={disabled || empty}>
          {m.clear}
        </Button>
      </div>
      {(error || hint) && (
        <p id={helpId} className={cn(styles.help, error && styles.helpError)}>
          {error || hint}
        </p>
      )}
      <span role="status" className={styles.srOnly}>
        {announcement}
      </span>
    </div>
  );
});
