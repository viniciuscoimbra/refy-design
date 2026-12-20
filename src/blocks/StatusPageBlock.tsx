"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { ActivityTimeline, Badge, Button, Callout, Input, PageHeader, UptimeBar, useLocale } from "../index";
import type { ActivityEvent, UptimeDay, UptimeStatus } from "../index";
import styles from "./StatusPageBlock.module.css";

// Fixed dates, so the preview and its tests render the same thing: "today" is the last day of data.
const TODAY = Date.UTC(2026, 11, 18);
const UPDATED_AT = "2026-12-18T14:20:00-03:00";
const RANGE = 90;

type Override = Partial<Omit<UptimeDay, "date">>;

/** 90 days ending today, all operational except the given days (counted back from today). */
function history(overrides: Record<number, Override>, monitoredDays = RANGE): UptimeDay[] {
  return Array.from({ length: monitoredDays }, (_, index) => {
    const daysAgo = monitoredDays - 1 - index;
    const date = new Date(TODAY - daysAgo * 86_400_000).toISOString().slice(0, 10);
    const day: UptimeDay = { date, status: "operational" };
    return { ...day, ...overrides[daysAgo] };
  });
}

interface ServiceComponent {
  id: string;
  name: string;
  status: UptimeStatus;
  days: UptimeDay[];
}

const components: ServiceComponent[] = [
  {
    id: "api",
    name: "API",
    status: "operational",
    days: history({ 41: { status: "degraded", uptime: 99.8, note: "Slow responses for 25 minutes" } }),
  },
  {
    id: "dashboard",
    name: "Dashboard",
    status: "operational",
    days: history({ 12: { status: "maintenance", note: "Scheduled maintenance from 2:00 to 3:00" } }),
  },
  {
    id: "webhooks",
    name: "Webhooks",
    status: "degraded",
    days: history({
      0: { status: "degraded", uptime: 99.1, note: "Deliveries delayed by up to 15 minutes" },
      63: { status: "partial", uptime: 91.6, note: "Some deliveries failed for 2 hours" },
    }),
  },
  {
    id: "payments",
    name: "Payments",
    status: "operational",
    days: history({ 27: { status: "major", uptime: 96.7, note: "Card payments were down for 48 minutes" } }),
  },
  {
    // Monitoring started 70 days ago: the older days show as "no data".
    id: "email",
    name: "Email notifications",
    status: "operational",
    days: history({}, 70),
  },
];

const updates: ActivityEvent[] = [
  {
    id: "u3",
    timestamp: "2026-12-18T14:20:00-03:00",
    title: "Fix deployed",
    description: "The fix is live and the delivery queue is draining. New events arrive in under a minute; older ones are still being sent.",
    status: { label: "Monitoring", tone: "info", pulse: true },
  },
  {
    id: "u2",
    timestamp: "2026-12-18T13:40:00-03:00",
    title: "Cause found",
    description: "A full disk on one queue server slowed down deliveries. We moved the traffic to the other servers.",
    status: { label: "Identified", tone: "warn" },
  },
  {
    id: "u1",
    timestamp: "2026-12-18T13:05:00-03:00",
    title: "Delays reported",
    description: "Webhook deliveries are arriving up to 15 minutes late. No events were lost.",
    status: { label: "Investigating", tone: "critical" },
  },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function StatusPageBlock() {
  // Dates and times are fixed; Intl writes them the way the page's language does.
  const updated = new Intl.DateTimeFormat(useLocale(), { dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(UPDATED_AT));
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [subscribed, setSubscribed] = useState("");
  const affected = components.filter((component) => component.status !== "operational");

  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError("Enter a valid email, like name@example.com.");
      setSubscribed("");
      return;
    }
    // Demo only: nothing is sent.
    setError("");
    setSubscribed(value);
    setEmail("");
  };

  return (
    <div className={styles.page}>
      <PageHeader eyebrow="Ondina" title="Service status" lead={`Updated ${updated}`} />

      {affected.length === 0 ? (
        <Callout tone="success" title="All systems operational" />
      ) : (
        <Callout tone="warn" title="Partial incident: webhooks are delayed" data-testid="status-summary">
          {`${components.length - affected.length} of ${components.length} systems are operating normally.`}
        </Callout>
      )}

      <section className={styles.card} aria-labelledby="status-components">
        <div className={styles.cardHead}>
          <h2 id="status-components" className={styles.title}>Systems</h2>
          <p className={styles.muted}>Uptime per day, newest on the right</p>
        </div>
        <ul className={styles.components}>
          {components.map((component) => (
            <li key={component.id} data-component={component.id}>
              <UptimeBar label={component.name} status={component.status} days={component.days} range={RANGE} />
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.card} aria-labelledby="status-incident">
        <div className={styles.cardHead}>
          <h2 id="status-incident" className={styles.title}>Webhook deliveries delayed</h2>
          <Badge tone="info">Monitoring</Badge>
        </div>
        <p className={styles.muted}>Affects: Webhooks</p>
        <ActivityTimeline events={updates} showHeader={false} timezone="America/Sao_Paulo" density="compact" />
      </section>

      <section className={styles.card} aria-labelledby="status-subscribe">
        <h2 id="status-subscribe" className={styles.title}>Get incident updates</h2>
        <p className={styles.muted}>We send an email when an incident starts, changes and is resolved.</p>
        <form className={styles.form} onSubmit={subscribe} noValidate>
          <div className={styles.field}>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              error={error || undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError("");
              }}
            />
          </div>
          <Button type="submit" variant="primary">Subscribe</Button>
        </form>
        <div role="status" className={styles.status}>
          {subscribed && (
            <Callout tone="success" title="You're subscribed">
              {`We'll write to ${subscribed} when something changes. In this demo nothing is sent.`}
            </Callout>
          )}
        </div>
      </section>
    </div>
  );
}
