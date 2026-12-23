import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button";
import styles from "./PlanCard.module.css";

import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
/** Props for the PlanCard component. */
export interface PlanCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  /** Plan name. E.g. "Pro". */
  name: ReactNode;
  /** Short text between the name and the price. E.g. "For small teams". */
  description?: ReactNode;
  /** Formatted price. E.g. "$ 199". */
  price: ReactNode;
  /** Price suffix. E.g. "/month". */
  period?: ReactNode;
  /** Note below the price. E.g. "$ 2,388 billed yearly". */
  priceNote?: ReactNode;
  /** List of features (one node per line). */
  features?: ReactNode[];
  /** Check icon for the features (via prop; the DS does not bundle icons). Has an internal fallback. */
  checkIcon?: ReactNode;
  /** Plan CTA, a slot for `Button`. Ignored when `current` (becomes a disabled button). */
  cta?: ReactNode;
  /** Where the CTA goes: after the price (`top`, default) or after the features, at the bottom of the card (`bottom`). */
  ctaPosition?: "top" | "bottom";
  /** The workspace's current plan: tag + disabled CTA. */
  current?: boolean;
  /** Tag/CTA text when `current`. */
  currentLabel?: string;
  /** Marks the recommended plan: stronger border and a tag above the name. */
  highlighted?: boolean;
  /** Text of the tag shown when `highlighted` is on and `current` is off. Default: "Recommended" in the interface language. */
  highlightLabel?: string;
  /** Image or cover at the top of the card, flush with its edges, such as a square photo of the plan inside an `AspectRatio`. */
  media?: ReactNode;
  /** @deprecated The card never showed `children`; put an image in `media` and the rest in `features` or `cta`. Removed in 2.0.0. */
  children?: ReactNode;
}

const defaultCheck = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="m5 12 5 5L20 7" />
  </svg>
);

/**
 * Card de plano (pricing): nome, preço/período, features com check e CTA.
 * `current` marca o plano vigente (tag + CTA desabilitada);
 * `highlighted` destaca o recomendado. A grade 2–4 colunas é do consumidor
 * (ver story "Grade de planos").
 */
export function PlanCard({
  name,
  description,
  price,
  period,
  priceNote,
  features,
  checkIcon,
  cta,
  ctaPosition = "top",
  current = false,
  currentLabel: currentLabelProp,
  highlighted = false,
  highlightLabel: highlightLabelProp,
  media,
  className,
  ...rest
}: PlanCardProps) {
  const m = useComponentMessages("planCard", enMessages.planCard);
  const currentLabel = currentLabelProp ?? m.current;
  const highlightLabel = highlightLabelProp ?? m.recommended;
  const tag = current ? currentLabel : highlighted ? highlightLabel : null;
  const action = (
    <div className={cn(styles.cta, ctaPosition === "bottom" && styles.ctaBottom)}>
      {current ? (
        <Button variant="secondary" block disabled>
          {currentLabel}
        </Button>
      ) : (
        cta
      )}
    </div>
  );
  return (
    <div
      className={cn(
        styles.plan,
        current && styles.current,
        highlighted && styles.highlighted,
        className
      )}
      {...rest}
    >
      {media != null && <div className={styles.media}>{media}</div>}
      {tag && (
        <span className={cn(styles.tag, current && !highlighted && styles.tagNeutral)}>{tag}</span>
      )}
      <h3 className={styles.name}>{name}</h3>
      {description && <p className={styles.description}>{description}</p>}
      <div className={styles.priceRow}>
        <span className={styles.price}>{price}</span>
        {period && <span className={styles.period}>{period}</span>}
      </div>
      <div className={styles.priceNote}>{priceNote}</div>
      {ctaPosition === "top" && action}
      {features && features.length > 0 && (
        <ul className={styles.features}>
          {features.map((feature, i) => (
            <li key={i} className={styles.feature}>
              <span className={styles.check} aria-hidden="true">
                {checkIcon ?? defaultCheck}
              </span>
              <span className={styles.featureText}>{feature}</span>
            </li>
          ))}
        </ul>
      )}
      {ctaPosition === "bottom" && action}
    </div>
  );
}
