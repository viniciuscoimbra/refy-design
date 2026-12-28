"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import { motionTiming } from "../../lib/motionTiming";
import * as enMessages from "../../lib/messages/en";
import type { LessonPathCoreProps, LessonStep, LessonStepKind, LessonStepStatus, LessonUnit } from "../../contracts/lesson-path";
import styles from "./LessonPath.module.css";

export type { LessonStep, LessonStepKind, LessonStepStatus, LessonUnit };

/** Props of the course path. */
export interface LessonPathProps extends LessonPathCoreProps, Omit<HTMLAttributes<HTMLElement>, "children"> {}

/** Deslocamento de cada passo na trilha em zigue-zague, em frações da largura útil. */
const ZIGZAG = [0, 1, 2, 1, 0, -1, -2, -1];

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const KIND_ICON: Record<LessonStepKind, ReactNode> = {
  lesson: svg(<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />),
  practice: svg(<><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 4v4h4" /><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 20v-4h-4" /></>),
  story: svg(<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />),
  test: svg(<><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" /></>),
};
const DONE_ICON = svg(<path d="M5 12.5l4.5 4.5L19 7.5" />);
const LOCK_ICON = svg(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>);

/**
 * LessonPath: trilha de um curso em unidades e passos, como um caminho que se segue passo a passo
 * (o desenho da tela inicial do Duolingo) com o estado de cada passo por texto e ícone além da cor
 * (os níveis de domínio do Khan Academy). `path` desenha a trilha em zigue-zague; `list` empilha
 * nome, estado e nível. O passo atual é controlado (`current`); quando ele sai da tela, um botão
 * flutuante leva de volta a ele. Passo concluído reabre; bloqueado não.
 */
export function LessonPath({ units, current, onStepSelect, layout = "path", label, resumeLabel, className, onKeyDown: onKeyDownProp, "aria-label": ariaLabel, ...rest }: LessonPathProps) {
  const m = useComponentMessages("lessonPath", enMessages.lessonPath);
  const currentId = useMemo(
    // O atual só vale para um passo que existe e não está bloqueado.
    () => {
      const steps = units.flatMap((unit) => unit.steps);
      const id = current ?? steps.find((step) => step.status === "current")?.id;
      return steps.some((step) => step.id === id && step.status !== "locked") ? id : undefined;
    },
    [current, units],
  );
  const idPrefix = useId();
  const rootRef = useRef<HTMLElement>(null);
  // O botão atual fica em estado, não só em ref: quando os dados chegam depois ou o passo atual sai
  // da lista, o observador acompanha o botão que está montado de fato.
  const [currentNode, setCurrentNode] = useState<HTMLButtonElement | null>(null);
  const [away, setAway] = useState<"above" | "below" | null>(null);

  useEffect(() => {
    const node = currentNode;
    if (!node) { setAway(null); return; }
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setAway(null);
      else setAway(entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) ? "above" : "below");
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [currentNode]);

  const resume = () => {
    const node = currentNode;
    if (!node) return;
    // Lê a preferência do sistema e a do tema (ThemeProvider ou painel de acessibilidade).
    node.scrollIntoView({ behavior: motionTiming(node, "context").duration ? "smooth" : "auto", block: "center" });
    node.focus({ preventScroll: true });
  };

  // Setas movem o foco entre os passos, na ordem da trilha; Home e End vão às pontas.
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDownProp?.(event);
    if (event.defaultPrevented) return;
    const keys = ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const buttons = Array.from(rootRef.current?.querySelectorAll<HTMLButtonElement>("[data-lesson-step]") ?? []);
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home" ? 0
      : event.key === "End" ? buttons.length - 1
      : event.key === "ArrowDown" || event.key === "ArrowRight" ? Math.min(buttons.length - 1, index + 1)
      : Math.max(0, index - 1);
    // O passo focado vai para o meio da tela, longe do botão flutuante de voltar.
    const target = buttons[next];
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center", behavior: motionTiming(target, "context").duration ? "smooth" : "auto" });
  };

  return (
    <nav {...rest} ref={rootRef} aria-label={label ?? ariaLabel ?? m.label} className={cn(styles.root, className)} data-layout={layout} onKeyDown={onKeyDown}>
      {units.map((unit) => {
        const total = unit.steps.length;
        return (
          <section key={unit.id} className={styles.unit} aria-labelledby={`${idPrefix}-${unit.id}-title`}>
            <header className={styles.header}>
              <div className={styles.headerText}>
                <h3 id={`${idPrefix}-${unit.id}-title`} className={styles.title}>{unit.title}</h3>
                {unit.description && <p className={styles.description}>{unit.description}</p>}
              </div>
              {unit.action && (unit.action.href
                ? <a className={styles.action} href={unit.action.href} onClick={unit.action.onPress}>{unit.action.label}</a>
                : <button type="button" className={styles.action} onClick={unit.action.onPress}>{unit.action.label}</button>)}
            </header>
            <ol className={styles.steps}>
              {unit.steps.map((step, index) => {
                const isCurrent = step.id === currentId;
                // Bloqueado vale mais que o atual: passo bloqueado não abre, mesmo se `current` apontar para ele.
                const locked = step.status === "locked";
                const status: LessonStepStatus = locked ? "locked" : isCurrent ? "current" : step.status === "current" ? "available" : step.status;
                const name = m.step(m.kinds[step.kind], index + 1, total, m.statuses[status], step.label) + (step.level ? `, ${step.level}` : "");
                const icon = status === "done" ? DONE_ICON : locked ? LOCK_ICON : KIND_ICON[step.kind];
                return (
                  <li key={step.id} className={styles.step} data-status={status} style={{ "--lesson-path-offset": ZIGZAG[index % ZIGZAG.length] } as CSSProperties}>
                    <button
                      ref={isCurrent && !locked ? setCurrentNode : undefined}
                      type="button"
                      data-lesson-step=""
                      className={styles.node}
                      aria-label={name}
                      aria-current={isCurrent && !locked ? "step" : undefined}
                      aria-disabled={locked || undefined}
                      onClick={() => { if (!locked) onStepSelect?.(step, unit); }}
                    >
                      <span className={styles.icon}>{icon}</span>
                    </button>
                    <span className={styles.text} aria-hidden="true">
                      <span className={styles.label}>{step.label}</span>
                      {layout === "list" && <span className={styles.meta}>{m.statuses[status]}{step.level ? ` · ${step.level}` : ""}</span>}
                      {layout === "path" && isCurrent && !locked && <span className={styles.here}>{m.here}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      {away && (
        // Redondo e no canto inicial: no meio da trilha, um botão largo cobria o nome dos passos.
        <button type="button" className={styles.resume} onClick={resume} data-direction={away} aria-label={resumeLabel ?? m.resume} title={resumeLabel ?? m.resume}>
          {svg(<path d={away === "above" ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6"} />)}
        </button>
      )}
    </nav>
  );
}
