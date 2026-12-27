"use client";
import { useRef, useState } from "react";
import { Button, Callout, PageHeader, SeatMap, WizardStepper, useCurrency, useLocale } from "../index";
import type { SeatAssignments, SeatCategory, SeatRow } from "../index";
import styles from "./SeatSelectBlock.module.css";

// A fictitious flight. The date is fixed so the page reads the same any day.
const FLIGHT = { number: "RF 2318", from: "São Paulo (GRU)", to: "Recife (REC)", departure: new Date(2027, 2, 14, 7, 40), duration: "3 h 05 min" };
const passengers = [
  { id: "p1", name: "Ana Souza" },
  { id: "p2", name: "Bruno Lima" },
];

// Prices in the page currency (useCurrency); Intl writes them the way the page's language does.
const categories: SeatCategory[] = [
  { id: "front", label: "Front rows", price: 119, tone: "primary" },
  { id: "exit", label: "Exit row", price: 89, tone: "info" },
  { id: "standard", label: "Standard", price: 39, tone: "neutral" },
];
const taken = new Set(["1A", "1F", "2C", "3D", "4A", "4B", "5E", "6C", "6D", "7F", "9A", "9B", "10C", "11D", "11E", "12A", "13F", "14B", "14C"]);
const blocked = new Set(["8C", "8D"]);
const rows: SeatRow[] = Array.from({ length: 14 }, (_, i) => {
  const row = String(i + 1);
  const category = i < 3 ? "front" : i === 7 || i === 8 ? "exit" : "standard";
  return {
    label: row,
    seats: ["A", "B", "C", null, "D", "E", "F"].map((letter) => {
      if (letter === null) return null;
      const id = `${row}${letter}`;
      return { id, label: id, category, status: taken.has(id) ? "occupied" : blocked.has(id) ? "blocked" : "available" };
    }),
  };
});
const seats = new Map(rows.flatMap((row) => row.seats.flatMap((seat) => (seat ? [[seat.id, seat] as const] : []))));
const categoryOf = (seatId: string) => categories.find((c) => c.id === seats.get(seatId)?.category);
const priceOf = (seatId: string) => seats.get(seatId)?.price ?? categoryOf(seatId)?.price ?? 0;

const steps = [
  { id: "flight", label: "Flight" },
  { id: "travelers", label: "Travelers" },
  { id: "seats", label: "Seats" },
  { id: "review", label: "Review" },
];

export function SeatSelectBlock() {
  const currency = useCurrency();
  const locale = useLocale();
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const when = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const [step, setStep] = useState("seats");
  // Who sits where: each traveler id points to a seat id.
  const [assignments, setAssignments] = useState<SeatAssignments>({});
  const selected = passengers.flatMap((p) => (assignments[p.id] ? [assignments[p.id]] : []));
  const headingRef = useRef<HTMLHeadingElement>(null);

  const index = steps.findIndex((s) => s.id === step);
  const missing = passengers.length - selected.length;
  const total = selected.reduce((sum, id) => sum + priceOf(id), 0);
  const ready = step !== "seats" || missing === 0;

  const go = (next: string) => {
    setStep(next);
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow={`Flight ${FLIGHT.number}`}
        title="Choose seats"
        lead={`${FLIGHT.from} to ${FLIGHT.to} · ${when.format(FLIGHT.departure)}`}
      />
      <WizardStepper steps={steps} current={step} label="Booking steps" variant="auto" onStepChange={go} />
      <div className={styles.layout}>
        <section className={styles.main} aria-labelledby="seat-step">
          {step === "flight" && (
            <>
              <h2 id="seat-step" ref={headingRef} tabIndex={-1} className={styles.title}>Flight</h2>
              <dl className={styles.facts}>
                <div><dt>Flight</dt><dd>{FLIGHT.number}</dd></div>
                <div><dt>From</dt><dd>{FLIGHT.from}</dd></div>
                <div><dt>To</dt><dd>{FLIGHT.to}</dd></div>
                <div><dt>Departure</dt><dd>{when.format(FLIGHT.departure)}</dd></div>
                <div><dt>Duration</dt><dd>{FLIGHT.duration}</dd></div>
              </dl>
            </>
          )}
          {step === "travelers" && (
            <>
              <h2 id="seat-step" ref={headingRef} tabIndex={-1} className={styles.title}>Travelers</h2>
              <ul className={styles.people}>
                {passengers.map((p) => (
                  <li key={p.id}>
                    <strong>{p.name}</strong>
                    <span className={styles.muted}>Adult · 1 carry-on bag</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {step === "seats" && (
            <>
              <h2 id="seat-step" ref={headingRef} tabIndex={-1} className={styles.title}>Pick a seat for each traveler</h2>
              <p className={styles.muted}>Pick the traveler, then a seat. Use the arrow keys to move between seats and Enter to pick one.</p>
              <SeatMap
                rows={rows}
                categories={categories}
                passengers={passengers}
                assignments={assignments}
                onAssignmentsChange={setAssignments}
                formatPrice={(n) => money.format(n)}
                label={`Seats for ${passengers.length} travelers`}
              />
            </>
          )}
          {step === "review" && (
            <>
              <h2 id="seat-step" ref={headingRef} tabIndex={-1} className={styles.title}>Seats held</h2>
              <p>{`Your seats are held for 15 minutes. ${money.format(total)} is added to the fare.`}</p>
              <Callout tone="info" title="Demo">
                Nothing was booked or charged.
              </Callout>
            </>
          )}
        </section>

        <aside className={styles.summary} aria-labelledby="seat-summary">
          <h2 id="seat-summary" className={styles.title}>Your seats</h2>
          <ul className={styles.assigned}>
            {passengers.map((p) => {
              const seat = assignments[p.id];
              const category = seat ? categoryOf(seat) : undefined;
              return (
                <li key={p.id}>
                  <div className={styles.who}>
                    <strong>{p.name}</strong>
                    <span className={styles.muted}>{seat && category ? `Seat ${seat} · ${category.label}` : "No seat yet"}</span>
                  </div>
                  <span className={styles.price}>{seat ? money.format(priceOf(seat)) : "—"}</span>
                </li>
              );
            })}
          </ul>
          <dl className={styles.totals}>
            <div className={styles.grand}>
              <dt>Total for seats</dt>
              <dd data-testid="seat-total">{money.format(total)}</dd>
            </div>
          </dl>
          {step === "seats" && (
            <p className={styles.muted} aria-live="polite">
              {missing === 0 ? "Every traveler has a seat." : missing === 1 ? "Pick 1 more seat to continue." : `Pick ${missing} more seats to continue.`}
            </p>
          )}
          <div className={styles.nav}>
            <Button variant="secondary" disabled={index === 0} onClick={() => go(steps[index - 1].id)}>Back</Button>
            {index < steps.length - 1 && (
              <Button variant="primary" disabled={!ready} onClick={() => go(steps[index + 1].id)}>Continue</Button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
