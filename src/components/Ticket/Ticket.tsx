"use client";
import type { HTMLAttributes } from "react";
import type {
  TicketAction,
  TicketBadge,
  TicketCode,
  TicketCodeType,
  TicketCoreProps,
  TicketField,
  TicketHeader,
  TicketPlace,
  TicketStatus,
  TicketTime,
  TicketVariant,
} from "../../contracts/ticket";
import { Badge } from "../Badge";
import type { BadgeTone } from "../Badge/Badge";
import { Button } from "../Button";
import { QRCode } from "../QRCode";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { orderedBadges, ticketTimes, visibleFields, type TicketTimeRow } from "./ticketData";
import styles from "./Ticket.module.css";

export type { TicketAction, TicketBadge, TicketCode, TicketCodeType, TicketField, TicketHeader, TicketPlace, TicketStatus, TicketTime, TicketVariant };

/** Props for the Ticket component. */
export interface TicketProps extends TicketCoreProps, Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {}

const statusTone: Record<TicketStatus, BadgeTone> = { onTime: "success", delayed: "warn", gateChanged: "warn", boarding: "info", cancelled: "danger" };

const arrow = (
  <svg className={styles.arrow} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

/** Uma hora: a original riscada e a nova ao lado; o leitor de tela ouve "era 08:00, agora 08:40". */
function TimeValue({ row, changed }: { row: TicketTimeRow; changed: (was: string, now: string) => string }) {
  if (!row.changed || !row.current) return <span className={styles.timeValue}>{row.scheduled}</span>;
  return (
    <>
      <span className={styles.srOnly}>{changed(row.scheduled, row.current)}</span>
      <span className={styles.timeValue} aria-hidden="true" data-changed="">
        <s className={styles.was}>{row.scheduled}</s> <span className={styles.now}>{row.current}</span>
      </span>
    </>
  );
}

/**
 * Ticket: bilhete genérico (cartão de embarque, ingresso, passagem de ônibus). Origem e destino com a hora
 * no fuso de cada lugar, campos que somem quando vazios, horário que mudou sem perder o original, status
 * com palavra e cor, e o código para ler na porta. `variant="row"` é a linha de uma lista de viagens.
 */
export function Ticket({
  header,
  from,
  to,
  title,
  fields,
  times,
  badges,
  code,
  status,
  actions,
  variant = "full",
  label,
  locale,
  timeZone,
  timeFormat,
  className,
  ...rest
}: TicketProps) {
  const m = useComponentMessages("ticket", enMessages.ticket);
  const pageLocale = useLocale();
  const rows = ticketTimes(times, { from, to, timeZone, locale: locale ?? pageLocale, format: timeFormat });
  const shownFields = visibleFields(fields);
  const shownBadges = orderedBadges(badges);
  const route = from && to ? m.route(from.city ? `${from.city} (${from.code})` : from.code, to.city ? `${to.city} (${to.code})` : to.code) : undefined;
  const name = label || title || route || header?.name || m.label;
  // Código sem nada para mostrar (tipo de imagem sem src e sem texto) não abre o canhoto vazio.
  const hasCode = !!code?.value && (code.type === "qr" || !!code.src || !!code.alternateText);
  const statusBadge = status && statusTone[status] ? (
    <Badge tone={statusTone[status]} dot className={styles.status} data-status={status}>
      {m.status[status]}
    </Badge>
  ) : null;

  const routeBlock = from && to && (
    <div className={styles.route}>
      <span className={styles.srOnly}>{route}</span>
      <div className={styles.place} aria-hidden="true">
        <span className={styles.code}>{from.code}</span>
        {from.city && <span className={styles.city}>{from.city}</span>}
      </div>
      {arrow}
      <div className={cn(styles.place, styles.placeEnd)} aria-hidden="true">
        <span className={styles.code}>{to.code}</span>
        {to.city && <span className={styles.city}>{to.city}</span>}
      </div>
    </div>
  );

  if (variant === "row") {
    const first = rows[0];
    return (
      <article className={cn(styles.root, styles.row, className)} data-variant="row" aria-label={name} {...rest}>
        {header?.name && (
          <span className={styles.rowIssuer}>
            {header.logo && <span className={styles.logo} aria-hidden="true">{header.logo}</span>}
            {header.name}
          </span>
        )}
        {routeBlock || (title && <span className={styles.rowTitle}>{title}</span>)}
        {first && (
          <span className={styles.rowTime}>
            <span className={styles.label}>{first.label}</span> <TimeValue row={first} changed={m.changed} />
          </span>
        )}
        {statusBadge}
      </article>
    );
  }

  return (
    <article className={cn(styles.root, className)} data-variant="full" aria-label={name} {...rest}>
      {(header?.name || statusBadge) && (
        <header className={styles.header}>
          {header?.name && (
            <span className={styles.issuer}>
              {header.logo && <span className={styles.logo} aria-hidden="true">{header.logo}</span>}
              {header.name}
            </span>
          )}
          {statusBadge}
        </header>
      )}
      {title && <p className={styles.title}>{title}</p>}
      {routeBlock}
      {rows.length > 0 && (
        <dl className={styles.grid} data-section="times">
          {rows.map((row, index) => (
            <div key={`${index}-${row.label}`} className={styles.item}>
              <dt className={styles.label}>{row.label}</dt>
              <dd className={styles.value}>
                <TimeValue row={row} changed={m.changed} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {shownFields.length > 0 && (
        <dl className={styles.grid} data-section="fields">
          {shownFields.map((field, index) => (
            <div key={`${index}-${field.label}`} className={styles.item}>
              <dt className={styles.label}>{field.label}</dt>
              <dd className={cn(styles.value, field.emphasis && styles.emphasis)}>{field.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {shownBadges.length > 0 && (
        <ul className={styles.badges}>
          {shownBadges.map((badge, index) => (
            <li key={`${index}-${badge.label}`} data-assistance={badge.assistance || undefined}>
              <Badge tone={badge.tone ?? (badge.assistance ? "info" : "neutral")}>{badge.label}</Badge>
            </li>
          ))}
        </ul>
      )}
      {code && hasCode && (
        <div className={styles.stub}>
          {code.type === "qr" ? (
            <QRCode value={code.value} label={code.label || m.code} size={168} caption={code.alternateText} />
          ) : code.src ? (
            <figure className={styles.image}>
              <span className={styles.plate} data-type={code.type}>
                <img src={code.src} alt={code.label || m.code} />
              </span>
              {code.alternateText && <figcaption className={styles.alternate}>{code.alternateText}</figcaption>}
            </figure>
          ) : (
            code.alternateText && <p className={styles.alternate}>{code.alternateText}</p>
          )}
        </div>
      )}
      {actions && actions.length > 0 && (
        <div className={styles.actions}>
          {actions.map((action, index) => (
            <Button key={index} variant={index === 0 ? "primary" : "secondary"} href={action.href} onClick={action.onClick}>
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </article>
  );
}
