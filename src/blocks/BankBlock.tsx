"use client";
import { useState } from "react";
import { ActivityItem, Button, Card, MaskedValue, MaskedValueGroup, Stat, useCurrency, useLocale } from "../index";
import styles from "./BankBlock.module.css";

// Fixed dates and zone, so the preview and its tests read the same on any machine.
const TIME_ZONE = "America/Sao_Paulo";
const BILL_DUE = "2027-01-10T12:00:00-03:00";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);
const shortcuts = [
  { id: "transfer", label: "Transfer", icon: icon("M4 8h14l-4-4M20 16H6l4 4") },
  { id: "pay", label: "Pay", icon: icon("M4 6h16v12H4zM4 10h16M8 15h3") },
  { id: "request", label: "Request", icon: icon("M12 4v12M7 11l5 5 5-5M5 20h14") },
];

// Money that left the account is negative; Intl writes the sign, so it reads without color.
const activity = [
  { id: "t1", title: "Salary", detail: "Transfer received", date: "2026-12-18T09:12:00-03:00", amount: 6850 },
  { id: "t2", title: "Green Market", detail: "Debit card", date: "2026-12-17T19:40:00-03:00", amount: -184.32 },
  { id: "t3", title: "Electricity bill", detail: "Bill payment", date: "2026-12-16T08:05:00-03:00", amount: -212.9 },
  { id: "t4", title: "Marina Costa", detail: "Transfer sent", date: "2026-12-15T21:18:00-03:00", amount: -120 },
  { id: "t5", title: "Corner Bakery", detail: "Debit card", date: "2026-12-15T07:52:00-03:00", amount: -23.5 },
];

const signed = { signDisplay: "exceptZero" } as const;

export function BankBlock() {
  const currency = useCurrency();
  const locale = useLocale();
  const [notice, setNotice] = useState("");
  const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: TIME_ZONE });
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE });
  const due = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: TIME_ZONE }).format(new Date(BILL_DUE));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Checking account · Branch 0001</p>
        <h1 className={styles.title}>Good afternoon, Clara</h1>
      </header>

      {/* One eye hides and shows every amount on the screen at once. */}
      <MaskedValueGroup label="balances" defaultVisible className={styles.money}>
        <div className={styles.cards}>
          <Card padding="md" className={styles.card}>
            <Stat
              label="Available balance"
              size="lg"
              value={<MaskedValue value={8421.37} currency={currency} label="balance" size="lg" />}
              description="Ready to spend or transfer"
            />
          </Card>
          <Card padding="md" className={styles.card}>
            <Stat
              label="Card bill"
              value={<MaskedValue value={1240.9} currency={currency} label="card bill" />}
              description={`Closes on ${due}`}
            />
          </Card>
        </div>

        <nav className={styles.shortcuts} aria-label="Shortcuts">
          {shortcuts.map((shortcut) => (
            <Button key={shortcut.id} variant="secondary" leadingIcon={shortcut.icon} onClick={() => setNotice(`${shortcut.label} opens here in your app.`)}>
              {shortcut.label}
            </Button>
          ))}
        </nav>
        <p className={styles.notice} role="status">
          {notice}
        </p>

        <section className={styles.activity} aria-labelledby="bank-activity">
          <h2 id="bank-activity" className={styles.sectionTitle}>
            Recent activity
          </h2>
          <ul className={styles.list}>
            {activity.map((entry) => {
              const date = new Date(entry.date);
              return (
                <li key={entry.id}>
                  <ActivityItem
                    density="compact"
                    title={entry.title}
                    timestamp={`${day.format(date)}, ${time.format(date)} · ${entry.detail}`}
                    action={
                      <span className={styles.amount} data-direction={entry.amount < 0 ? "out" : "in"}>
                        <MaskedValue value={entry.amount} currency={currency} formatOptions={signed} label={entry.title} />
                      </span>
                    }
                  />
                </li>
              );
            })}
          </ul>
        </section>
      </MaskedValueGroup>
    </div>
  );
}
