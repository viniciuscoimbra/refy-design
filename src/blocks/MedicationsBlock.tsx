"use client";
import { useState } from "react";
import { Button, Card, Item, ProgressBar, useLocale } from "../index";
import styles from "./MedicationsBlock.module.css";

// Today's medicines as in medication reminder apps: the doses of the day by time of day, each with
// the dose and how to take it, one tap to mark it taken (with undo), a late dose marked as late, the
// refill that is running out and how the week went. Made-up data; a real app loads the schedule from
// the prescription and the clock from the phone. The screen is frozen at 1:20 pm on December 28.

type Shape = "round" | "oval" | "capsule";
type Status = "taken" | "skipped" | "open";

interface Dose {
  id: string;
  name: string;
  amount: string;
  how: string;
  /** Minutes after midnight. */
  at: number;
  shape: Shape;
  /** Index into the pill colors, so each medicine keeps its color in every dose. */
  color: number;
  /** Minutes after midnight when it was taken, for the doses already taken when the screen opens. */
  takenAt?: number;
}

const NOW = 13 * 60 + 20;
// A dose is late half an hour after its time, as most reminder apps count it.
const LATE_AFTER = 30;
const DAY = "2026-12-28";

const DOSES: Dose[] = [
  { id: "losartan-am", name: "Losartan 50 mg", amount: "1 tablet", how: "With water", at: 8 * 60, shape: "round", color: 0, takenAt: 8 * 60 + 4 },
  { id: "metformin-am", name: "Metformin 850 mg", amount: "1 tablet", how: "With breakfast", at: 8 * 60, shape: "oval", color: 1, takenAt: 8 * 60 + 12 },
  { id: "vitamin-d", name: "Vitamin D 2,000 IU", amount: "1 capsule", how: "With lunch", at: 12 * 60 + 30, shape: "capsule", color: 2 },
  { id: "metformin-pm", name: "Metformin 850 mg", amount: "1 tablet", how: "With dinner", at: 20 * 60, shape: "oval", color: 1 },
  { id: "atorvastatin", name: "Atorvastatin 20 mg", amount: "1 tablet", how: "At bedtime", at: 22 * 60, shape: "round", color: 3 },
];

const PERIODS = [
  { id: "morning", title: "Morning", until: 12 * 60 },
  { id: "afternoon", title: "Afternoon", until: 18 * 60 },
  { id: "night", title: "Night", until: 24 * 60 },
];

// The week so far: doses taken out of doses planned, Monday first. Today is counted live.
const WEEK = [
  { day: "Tue", taken: 5, planned: 5 },
  { day: "Wed", taken: 5, planned: 5 },
  { day: "Thu", taken: 4, planned: 5 },
  { day: "Fri", taken: 5, planned: 5 },
  { day: "Sat", taken: 5, planned: 5 },
  { day: "Sun", taken: 3, planned: 5 },
];

function Pill({ shape, color }: { shape: Shape; color: number }) {
  return (
    <span className={styles.pillBox} data-color={color} aria-hidden="true">
      <svg viewBox="0 0 32 32" className={styles.pill}>
        {shape === "round" && <circle cx="16" cy="16" r="9" />}
        {shape === "oval" && <ellipse cx="16" cy="16" rx="11" ry="7" transform="rotate(-30 16 16)" />}
        {shape === "capsule" && (
          <g transform="rotate(-40 16 16)">
            <rect x="5" y="11" width="22" height="10" rx="5" />
            <path className={styles.half} d="M16 11h6a5 5 0 0 1 0 10h-6Z" />
          </g>
        )}
      </svg>
    </span>
  );
}

export function MedicationsBlock() {
  const locale = useLocale();
  const clock = (minutes: number) =>
    new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(
      new Date(`${DAY}T${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}:00`),
    );
  const [status, setStatus] = useState<Record<string, { state: Status; at?: number }>>(() =>
    Object.fromEntries(DOSES.map((dose) => [dose.id, dose.takenAt ? { state: "taken", at: dose.takenAt } : { state: "open" }])),
  );
  const [notice, setNotice] = useState("");
  const [refill, setRefill] = useState(false);

  const taken = DOSES.filter((dose) => status[dose.id].state === "taken").length;
  const mark = (dose: Dose, state: Status) => {
    setStatus((current) => ({ ...current, [dose.id]: state === "taken" ? { state, at: NOW } : { state } }));
    setNotice(
      state === "taken"
        ? `${dose.name} marked as taken at ${clock(NOW)}`
        : state === "skipped"
          ? `${dose.name} skipped. Your doctor sees skipped doses in the report.`
          : `${dose.name} is back on the list`,
    );
  };
  const weekTaken = WEEK.reduce((sum, day) => sum + day.taken, 0) + taken;
  const weekPlanned = WEEK.reduce((sum, day) => sum + day.planned, 0) + DOSES.length;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Monday, December 28</p>
        <h1 className={styles.title}>Today's medicines</h1>
        <ProgressBar
          className={styles.progress}
          value={(taken / DOSES.length) * 100}
          label={`${taken} of ${DOSES.length} doses taken`}
        />
      </header>

      <section className={styles.day} aria-label="Doses of the day">
        {PERIODS.map((period, index) => {
          const from = index === 0 ? 0 : PERIODS[index - 1].until;
          const doses = DOSES.filter((dose) => dose.at >= from && dose.at < period.until);
          return (
            <section key={period.id} className={styles.period} aria-labelledby={`period-${period.id}`}>
              <h2 id={`period-${period.id}`} className={styles.periodTitle}>
                {period.title}
              </h2>
              <ul className={styles.items}>
                {doses.map((dose) => {
                  const current = status[dose.id];
                  const late = current.state === "open" && NOW > dose.at + LATE_AFTER;
                  const due = current.state === "open" && !late && NOW >= dose.at - LATE_AFTER;
                  return (
                    <li key={dose.id} data-state={current.state} data-late={late ? "" : undefined}>
                      <Item
                        variant="plain"
                        title={dose.name}
                        media={<Pill shape={dose.shape} color={dose.color} />}
                        description={
                          <span className={styles.meta}>
                            <span>
                              {clock(dose.at)} · {dose.amount} · {dose.how}
                            </span>
                            {late && <span className={styles.late}>Late</span>}
                            {current.state === "taken" && current.at !== undefined && (
                              <span className={styles.done}>Taken at {clock(current.at)}</span>
                            )}
                            {current.state === "skipped" && <span className={styles.done}>Skipped</span>}
                          </span>
                        }
                        actions={
                          current.state === "open" ? (
                            <span className={styles.actions}>
                              <Button size="sm" variant="ghost" onClick={() => mark(dose, "skipped")} aria-label={`Skip ${dose.name}, ${clock(dose.at)}`}>
                                Skip
                              </Button>
                              <Button size="sm" variant={late || due ? "primary" : "secondary"} onClick={() => mark(dose, "taken")} aria-label={`Take ${dose.name}, ${clock(dose.at)}`}>
                                Take
                              </Button>
                            </span>
                          ) : (
                            <Button size="sm" variant="ghost" onClick={() => mark(dose, "open")} aria-label={`Undo ${dose.name}, ${clock(dose.at)}`}>
                              Undo
                            </Button>
                          )
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        <p className={styles.notice} role="status">
          {notice}
        </p>
      </section>

      <aside className={styles.aside}>
        <Card padding="lg" className={styles.card}>
          <h2 className={styles.cardTitle}>Refill soon</h2>
          <div className={styles.refill}>
            <Pill shape="oval" color={1} />
            <div>
              <p className={styles.refillName}>Metformin 850 mg</p>
              <p className={styles.muted}>4 tablets left, about 2 days</p>
            </div>
          </div>
          <ProgressBar value={4 / 60 * 100} tone="warn" size="sm" label="Tablets left in the box" />
          {refill ? (
            <p className={styles.muted} role="status">
              Requested at Bosque Pharmacy. Ready tomorrow after 10 am.
            </p>
          ) : (
            <>
              <Button block variant="primary" onClick={() => setRefill(true)}>
                Request a refill
              </Button>
              <p className={styles.muted} role="status" />
            </>
          )}
        </Card>

        <Card padding="lg" className={styles.card}>
          <h2 className={styles.cardTitle}>This week</h2>
          <p className={styles.week}>
            <strong>{Math.round((weekTaken / weekPlanned) * 100)}%</strong> of the doses taken
          </p>
          <ol className={styles.days} aria-label="Doses taken each day">
            {[...WEEK, { day: "Mon", taken, planned: DOSES.length }].map((day, index) => (
              <li key={day.day} data-today={index === WEEK.length ? "" : undefined}>
                <span className={styles.bar} aria-hidden="true">
                  <span style={{ blockSize: `${(day.taken / day.planned) * 100}%` }} />
                </span>
                <span className={styles.dayName}>{day.day}</span>
                <span className={styles.srOnly}>
                  {day.taken} of {day.planned}
                </span>
              </li>
            ))}
          </ol>
          <p className={styles.muted}>Next dose: Metformin 850 mg at {clock(20 * 60)}, with dinner.</p>
        </Card>
      </aside>
    </div>
  );
}
