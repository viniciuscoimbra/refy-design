"use client";
import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import type { CountdownCoreProps, CountdownFormat, CountdownSize, CountdownTone, CountdownVariant } from "../../contracts/countdown";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { countdownParts, secondsLeft, spokenDuration, toTime } from "./countdownTime";
import styles from "./Countdown.module.css";

export type { CountdownFormat, CountdownSize, CountdownTone, CountdownVariant };

/** Props for the Countdown component. */
export interface CountdownProps extends CountdownCoreProps, Omit<HTMLAttributes<HTMLSpanElement>, "children"> {}

// No servidor o useLayoutEffect avisa; no navegador ele corrige o relógio antes da primeira pintura.
const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Countdown: contagem regressiva de oferta ou lançamento. O tique de cada segundo é só visual; o
 * leitor de tela lê "Termina em 2 horas e 5 minutos" no nome do `role="timer"`, que muda uma vez
 * por minuto, e o fim é anunciado uma vez. Pausa com a aba oculta e recalcula pelo relógio.
 */
export const Countdown = forwardRef<HTMLSpanElement, CountdownProps>(function Countdown(
  { to, now, format = "auto", variant = "inline", label, completedLabel, onComplete, size = "md", tone = "neutral", className, ...rest },
  ref,
) {
  const m = useComponentMessages("countdown", enMessages.countdown);
  const locale = useLocale();
  const target = toTime(to) ?? Number.NaN;
  const [current, setCurrent] = useState(() => toTime(now) ?? Date.now());
  const [announcement, setAnnouncement] = useState("");
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const fired = useRef(false);
  const ranWhileMounted = useRef(false);

  useClientLayoutEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      if (timer) clearTimeout(timer);
      timer = undefined;
      const time = Date.now();
      setCurrent(time);
      const left = target - time;
      // O próximo tique cai quando o segundo visível muda, medido pelo relógio, sem somar atraso.
      if (Number.isFinite(left) && left > 0 && document.visibilityState !== "hidden") timer = setTimeout(tick, left % 1000 || 1000);
    };
    const visibility = () => {
      if (document.visibilityState === "hidden") {
        if (timer) clearTimeout(timer);
        timer = undefined;
      } else tick();
    };
    tick();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [target]);

  const total = secondsLeft(target, current);
  const done = total === 0;
  const ended = completedLabel ?? m.completed;

  useEffect(() => {
    if (!done) {
      fired.current = false;
      ranWhileMounted.current = true;
      setAnnouncement("");
      return;
    }
    if (fired.current) return;
    fired.current = true;
    completeRef.current?.();
    // Só anuncia o fim visto acontecer; quem abre a página depois lê o rótulo no nome do timer.
    if (ranWhileMounted.current) setAnnouncement(ended);
  }, [done, ended]);

  const parts = countdownParts(total, format);
  const duration = spokenDuration(total, locale, m.lessThanMinute);
  const name = done ? ended : label ? `${label} ${duration}` : m.remaining(duration);
  const plural = new Intl.PluralRules(locale);
  const unitName = (unit: keyof typeof m.units, value: number) => {
    const forms = m.units[unit] as Record<string, string>;
    return forms[plural.select(value)] ?? forms.other;
  };

  const unitForms = (unit: keyof typeof m.units) => [...new Set(Object.values(m.units[unit] as Record<string, string>))];
  const unitChars = (unit: keyof typeof m.units) => Math.max(...unitForms(unit).map((form) => form.length));
  let visual;
  if (done) visual = <span className={styles.ended}>{ended}</span>;
  else if (variant === "boxes")
    visual = (
      <span className={styles.boxes}>
        {parts.map(({ unit, value }) => (
          <span key={unit} className={styles.box} data-unit={unit}>
            <span key={value} className={styles.digits} suppressHydrationWarning>
              {pad(value)}
            </span>
            {/* Todas as formas ocupam a mesma célula e só a da vez aparece: a caixa não muda de largura entre "segundo" e "segundos". */}
            <span className={styles.unit} style={{ "--unit-chars": unitChars(unit) } as CSSProperties}>
              {unitForms(unit).map((form) => (
                <span key={form} data-active={form === unitName(unit, value) || undefined} suppressHydrationWarning>
                  {form}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    );
  else {
    const day = parts[0].unit === "day" ? parts[0] : null;
    const clock = (day ? parts.slice(1) : parts).map((part) => pad(part.value)).join(":");
    visual = (
      <span className={styles.inline}>
        {day && (
          <span className={styles.days} suppressHydrationWarning>
            {new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "narrow" }).format(day.value)}
          </span>
        )}
        <span className={styles.clock} suppressHydrationWarning>
          {clock}
        </span>
      </span>
    );
  }

  return (
    <span
      ref={ref}
      role="timer"
      aria-label={name}
      suppressHydrationWarning
      data-done={done || undefined}
      className={cn(styles.root, styles[size], styles[tone], variant === "boxes" && styles.boxed, className)}
      {...rest}
    >
      {label && !done && (
        <span className={styles.label} aria-hidden="true">
          {label}
        </span>
      )}
      <span aria-hidden="true" className={styles.visual}>
        {visual}
      </span>
      <span role="status" className={styles.srOnly}>
        {announcement}
      </span>
    </span>
  );
});
