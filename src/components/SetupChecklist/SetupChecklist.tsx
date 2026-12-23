"use client";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { HTMLAttributes } from "react";
import type { SetupChecklistAction, SetupChecklistCoreProps, SetupChecklistItem } from "../../contracts/setup-checklist";
import { DisclosureRegion } from "../../lib/DisclosureRegion";
import { cn } from "../../lib/cn";
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Button } from "../Button";
import { ProgressBar } from "../ProgressBar";
import styles from "./SetupChecklist.module.css";

export type { SetupChecklistAction, SetupChecklistItem };

/** Props for the SetupChecklist component. */
export interface SetupChecklistProps extends SetupChecklistCoreProps, Omit<HTMLAttributes<HTMLElement>, "title" | "onChange" | "defaultValue"> {}

/** Primeiro passo ainda aberto: é ele que a lista mostra aberto de início. */
const firstPending = (items: SetupChecklistItem[]) => {
  const item = items.find((entry) => !entry.done);
  return item ? [item.id] : [];
};

/**
 * SetupChecklist: primeiros passos de uma conta, com "3 de 5 concluídos" e a barra, como o guia de
 * configuração de um painel de pagamentos. Cada passo é um botão com `aria-expanded`/`aria-controls`
 * que abre a descrição e a ação (a mesma expansão do Accordion, pelo DisclosureRegion). O passo
 * concluído mostra o check e é lido como "concluído"; quando um passo vira concluído, uma região
 * polida anuncia. A lista se recolhe (fica o título e o progresso) e, com `onDismiss`, se dispensa.
 */
export const SetupChecklist = forwardRef<HTMLElement, SetupChecklistProps>(function SetupChecklist(
  {
    title,
    description,
    items,
    type = "single",
    value,
    defaultValue,
    onChange,
    collapsible = true,
    collapsed: collapsedProp,
    defaultCollapsed = false,
    onCollapsedChange,
    onDismiss,
    countMode = "done",
    className,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("setupChecklist", enMessages.setupChecklist);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const countId = `${baseId}-count`;
  const foldId = `${baseId}-fold`;
  const stepsId = `${baseId}-steps`;
  const [innerOpen, setInnerOpen] = useState<string[]>(() => defaultValue ?? firstPending(items));
  const open = value ?? innerOpen;
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const collapsed = collapsible && (collapsedProp ?? innerCollapsed);
  const total = items.length;
  const done = items.filter((item) => item.done).length;
  const [announcement, setAnnouncement] = useState("");

  // Anuncia só a passagem para concluído, nunca na primeira pintura.
  const previous = useRef<Set<string> | null>(null);
  useEffect(() => {
    const now = new Set(items.filter((item) => item.done).map((item) => item.id));
    const before = previous.current;
    previous.current = now;
    if (!before) return;
    const finished = items.filter((item) => item.done && !before.has(item.id));
    if (!finished.length) return;
    const last = finished[finished.length - 1];
    setAnnouncement(now.size === total ? `${m.itemDone(last.title)} ${m.allDone}` : `${m.itemDone(last.title)} ${m.progress(now.size, total)}.`);
  }, [items, total, m]);

  const toggle = (id: string) => {
    const isOpen = open.includes(id);
    const next = type === "single" ? (isOpen ? [] : [id]) : isOpen ? open.filter((entry) => entry !== id) : [...open, id];
    if (value === undefined) setInnerOpen(next);
    onChange?.(next);
  };
  const fold = () => {
    const next = !collapsed;
    if (collapsedProp === undefined) setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };

  const renderAction = (action: SetupChecklistAction, variant: "primary" | "ghost") => (
    <Button size="sm" variant={variant} href={action.href} onClick={action.onSelect}>
      {action.label}
    </Button>
  );

  return (
    <section ref={ref} aria-labelledby={titleId} className={cn(styles.root, className)} data-collapsed={collapsed || undefined} {...rest}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id={titleId} className={styles.title}>{title}</h2>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        <div className={styles.tools}>
          {collapsible && (
            <button
              type="button"
              id={foldId}
              className={styles.tool}
              aria-label={m.steps}
              aria-expanded={!collapsed}
              aria-controls={stepsId}
              onClick={fold}
            >
              <svg className={styles.foldIcon} viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          )}
          {onDismiss && (
            <button type="button" className={styles.tool} aria-label={m.dismiss} onClick={onDismiss}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg>
            </button>
          )}
        </div>
        <div className={styles.progress}>
          <span id={countId} className={styles.count}>{countMode === "remaining" ? m.remaining(total - done, total) : m.progress(done, total)}</span>
          <ProgressBar value={total ? (done / total) * 100 : 0} size="sm" aria-labelledby={countId} className={styles.bar} />
        </div>
      </header>
      <DisclosureRegion open={!collapsed} id={stepsId} role="group" aria-labelledby={collapsible ? foldId : titleId} className={styles.stepsRegion}>
        <ol className={styles.steps}>
          {items.map((item, index) => {
            const isOpen = open.includes(item.id);
            const triggerId = `${baseId}-trigger-${index}`;
            const panelId = `${baseId}-panel-${index}`;
            const hasBody = Boolean(item.description || item.action || item.secondaryAction);
            // Passo sem nada dentro não abre: é texto, não um botão que não faz nada.
            const Trigger = hasBody ? "button" : "span";
            return (
              <li key={item.id} className={cn(styles.step, isOpen && styles.stepOpen)} data-done={item.done || undefined}>
                <h3 className={styles.stepHeading}>
                  <Trigger
                    {...(hasBody
                      ? { type: "button" as const, "aria-expanded": isOpen, "aria-controls": panelId, onClick: () => toggle(item.id) }
                      : {})}
                    id={triggerId}
                    className={styles.trigger}
                    data-static={hasBody ? undefined : ""}
                  >
                    <span className={styles.marker} aria-hidden="true">
                      {item.done ? (
                        <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                      ) : (
                        <span className={styles.number}>{index + 1}</span>
                      )}
                    </span>
                    <span className={styles.stepTitle}>
                      {item.title}
                      {item.done && <span className={styles.srOnly}>{`, ${m.completed}`}</span>}
                    </span>
                    {hasBody && (
                      <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                    )}
                  </Trigger>
                </h3>
                {hasBody && (
                  <DisclosureRegion open={isOpen} id={panelId} role="region" aria-labelledby={triggerId} className={styles.panel}>
                    <div className={styles.panelInner}>
                      {item.description && <div className={styles.stepDescription}>{item.description}</div>}
                      {(item.action || item.secondaryAction) && (
                        <div className={styles.actions}>
                          {item.action && renderAction(item.action, "primary")}
                          {item.secondaryAction && renderAction(item.secondaryAction, "ghost")}
                        </div>
                      )}
                    </div>
                  </DisclosureRegion>
                )}
              </li>
            );
          })}
        </ol>
      </DisclosureRegion>
      <div role="status" aria-live="polite" className={styles.srOnly}>{announcement}</div>
    </section>
  );
});
