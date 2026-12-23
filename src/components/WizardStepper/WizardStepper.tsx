"use client";
import type { WizardStepperCoreProps } from "../../contracts/wizard-stepper";
import { useMemo, useRef } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { cn } from "../../lib/cn";
import { IconButton } from "../IconButton";
import styles from "./WizardStepper.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { inlineKey } from "../../lib/direction";
export interface WizardStep {
  id: string;
  label: string;
  /** Impede retorno/navegação direta para esta etapa. */
  disabled?: boolean;
}

export interface WizardStepperProps extends WizardStepperCoreProps {
  steps: WizardStep[];
  /** Current step ID. */
  current: string;
  /** Journey title, announced together with the progress. */
  label?: string;
  /** `auto` switches to compact when the steps no longer fit their labels; the other options force the layout. */
  variant?: "auto" | "horizontal" | "compact";
  /** By default only completed steps and the current one can be opened. */
  allowFutureNavigation?: boolean;
  onStepChange?: (id: string) => void;
  /** Back action; uses the canonical IconButton. */
  onBack?: () => void;
  backLabel?: string;
  className?: string;
}

type StepState = "complete" | "current" | "future";

/** Width each step needs to show its label on up to two lines; below it, `auto` goes compact. */
const STEP_MIN_WIDTH = 96;

const check = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m20 6-11 11-5-5" />
  </svg>
);

/**
 * Progresso navegável de wizard. Uma única marca de progresso por layout:
 * etapas ligadas por segmentos quando há espaço; "Etapa 4 de 7", nome da etapa,
 * barra segmentada e próxima etapa quando não há. Etapas futuras ficam
 * bloqueadas por padrão.
 */
export function WizardStepper({
  steps,
  current,
  label: labelProp,
  variant = "auto",
  allowFutureNavigation = false,
  onStepChange,
  onBack,
  backLabel: backLabelProp,
  className,
}: WizardStepperProps) {
  const m = useComponentMessages("wizardStepper", enMessages.wizardStepper);
  const label = labelProp ?? m.label;
  const backLabel = backLabelProp ?? m.back;
  const total = steps.length;
  const currentIndex = Math.max(0, steps.findIndex((step) => step.id === current));
  const currentStep = steps[currentIndex];
  const nextStep = steps[currentIndex + 1];
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const listRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const navigable = useMemo(
    () => steps.filter((step, index) => !step.disabled && (allowFutureNavigation || index <= currentIndex)),
    [steps, currentIndex, allowFutureNavigation]
  );
  const stateOf = (index: number): StepState => (index < currentIndex ? "complete" : index === currentIndex ? "current" : "future");
  const canOpen = (step: WizardStep, index: number) => !step.disabled && (allowFutureNavigation || index <= currentIndex);
  const statusText = (state: StepState, step: WizardStep) =>
    step.disabled && state === "future" ? m.unavailable : state === "complete" ? m.complete : state === "current" ? m.current : m.notStarted;

  function onStepKey(event: KeyboardEvent<HTMLButtonElement>, id: string, keys: readonly [string, string], pool: Record<string, HTMLButtonElement | null>) {
    const key = inlineKey(event);
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      onStepChange?.(id);
      return;
    }
    if (![keys[0], keys[1], "Home", "End"].includes(key)) return;
    event.preventDefault();
    const index = navigable.findIndex((step) => step.id === id);
    let next = index;
    if (key === "Home") next = 0;
    else if (key === "End") next = navigable.length - 1;
    else if (key === keys[0]) next = (index - 1 + navigable.length) % navigable.length;
    else next = (index + 1) % navigable.length;
    const target = navigable[next];
    if (target) pool[target.id]?.focus();
  }

  function renderStep(step: WizardStep, index: number, layout: "row" | "column") {
    const state = stateOf(index);
    const open = canOpen(step, index);
    const pool = layout === "row" ? refs.current : listRefs.current;
    return (
      <li
        key={step.id}
        className={cn(styles.step, styles[state], step.disabled && styles.disabled, index < currentIndex && styles.done)}
      >
        <button
          ref={(node) => { pool[step.id] = node; }}
          type="button"
          className={styles.stepButton}
          aria-current={state === "current" ? "step" : undefined}
          disabled={!open}
          tabIndex={state === "current" ? 0 : -1}
          onClick={() => onStepChange?.(step.id)}
          onKeyDown={(event) => onStepKey(event, step.id, layout === "row" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"], pool)}
        >
          <span className={styles.marker} aria-hidden="true">
            {state === "complete" ? check : index + 1}
          </span>
          <span className={styles.stepLabel}>{step.label}</span>
          <span className={styles.srOnly}>, {statusText(state, step)}</span>
        </button>
      </li>
    );
  }

  const back = onBack ? (
    <IconButton
      className={styles.back}
      size="sm"
      variant="ghost"
      aria-label={backLabel}
      disabled={currentIndex === 0}
      onClick={onBack}
      icon={
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
      }
    />
  ) : null;

  const fit = Math.min(Math.max(total, 2), 12);

  return (
    <nav
      className={cn(styles.root, styles[variant], className)}
      aria-label={label}
      data-steps={fit}
      style={{ "--step-count": Math.max(total, 1), "--step-min": `${STEP_MIN_WIDTH}px` } as CSSProperties}
    >
      {/* Wide layout: the steps themselves are the progress. */}
      <div className={styles.wide}>
        {(back || labelProp) && (
          <div className={styles.header}>
            {back}
            {labelProp && <span className={styles.journey}>{labelProp}</span>}
          </div>
        )}
        <ol className={styles.steps}>{steps.map((step, index) => renderStep(step, index, "row"))}</ol>
      </div>

      {/* Narrow layout: position in words, one segment per step, what comes next. */}
      <div className={styles.narrow}>
        <div className={styles.header}>
          {back}
          <div className={styles.copy}>
            <span className={styles.count}>{m.count(Math.min(currentIndex + 1, total), total)}</span>
            <strong className={styles.currentName} aria-current="step">{currentStep?.label ?? m.step}</strong>
          </div>
        </div>
        <div className={styles.segments} aria-hidden="true">
          {steps.map((step, index) => (
            <span key={step.id} className={cn(styles.segment, styles[`seg-${stateOf(index)}`])} />
          ))}
        </div>
        <div className={styles.footer}>
          <span className={styles.next}>{nextStep ? m.next(nextStep.label) : m.last}</span>
          {total > 1 && (
            <details className={styles.all}>
              <summary className={styles.allToggle}>{m.allSteps}</summary>
              <ol className={styles.list}>{steps.map((step, index) => renderStep(step, index, "column"))}</ol>
            </details>
          )}
        </div>
      </div>
    </nav>
  );
}
