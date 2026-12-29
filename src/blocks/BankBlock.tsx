"use client";
import { useState } from "react";
import { ActivityItem, Button, Card, MaskedValue, MaskedValueGroup, ProgressBar, useCurrency, useLocale } from "../index";
import { BankShell } from "./BankShell";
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
  { id: "pix", label: "Pix", icon: icon("M12 3l4.5 4.5L12 12 7.5 7.5zM12 12l4.5 4.5L12 21l-4.5-4.5zM3 12l4.5-4.5L12 12l-4.5 4.5zM12 12l4.5-4.5L21 12l-4.5 4.5z") },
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

const CARD_LIMIT = 5000;
const CARD_BILL = 1240.9;

// Spending of the month by category, largest first; each bar is the share of the month's total.
const spending = [
  { id: "market", label: "Groceries", amount: 742.3 },
  { id: "restaurants", label: "Restaurants", amount: 401.02 },
  { id: "bills", label: "Bills", amount: 512.9 },
  { id: "transport", label: "Transport", amount: 318.4 },
  { id: "other", label: "Other", amount: 210 },
].sort((a, b) => b.amount - a.amount);
const spent = spending.reduce((sum, row) => sum + row.amount, 0);

const signed = { signDisplay: "exceptZero" } as const;

// One whole sentence per menu item, so each language translates it as a sentence.
const opensHere: Record<string, string> = {
  pix: "Pix opens here in your app.",
  card: "Your card opens here in your app.",
  invest: "Your investments open here in your app.",
  statement: "Your full statement opens here in your app.",
};

export function BankBlock() {
  const currency = useCurrency();
  const locale = useLocale();
  const [notice, setNotice] = useState("");
  const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: TIME_ZONE });
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE });
  const due = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: TIME_ZONE }).format(new Date(BILL_DUE));
  const used = Math.round((CARD_BILL / CARD_LIMIT) * 100);

  return (
    <BankShell active="home" onNavigate={(section) => section !== "home" && setNotice(opensHere[section])}>
      <div className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Checking account · Branch 0001</p>
          <h1 className={styles.title}>Good afternoon, Clara</h1>
        </header>

        {/* One eye hides and shows every amount on the screen at once. */}
        <MaskedValueGroup label="balances" defaultVisible className={styles.money}>
          <Card padding="lg" className={styles.hero}>
            <p className={styles.label}>Available balance</p>
            <MaskedValue value={8421.37} currency={currency} label="balance" size="lg" className={styles.balance} />
            <p className={styles.hint}>Ready to spend or transfer</p>
            <nav className={styles.shortcuts} aria-label="Shortcuts">
              {shortcuts.map((shortcut, index) => (
                <Button
                  key={shortcut.id}
                  variant={index === 0 ? "primary" : "secondary"}
                  leadingIcon={shortcut.icon}
                  onClick={() => setNotice(`${shortcut.label} opens here in your app.`)}
                >
                  {shortcut.label}
                </Button>
              ))}
            </nav>
            <p className={styles.notice} role="status">
              {notice}
            </p>
          </Card>

          <Card padding="lg" className={styles.bill}>
            <div className={styles.cardHead}>
              <p className={styles.label}>Card bill</p>
              <span className={styles.cardNumber}>Visa •• 4821</span>
            </div>
            <MaskedValue value={CARD_BILL} currency={currency} label="card bill" size="lg" />
            <p className={styles.hint}>{`Closes on ${due}`}</p>
            <ProgressBar value={used} label={`${used}% of the limit used`} size="sm" />
            <p className={styles.limit}>
              <span>Available limit</span>
              <MaskedValue value={CARD_LIMIT - CARD_BILL} currency={currency} label="available limit" size="sm" />
            </p>
          </Card>

          <Card padding="lg" className={styles.spending}>
            <section aria-labelledby="bank-spending">
              <div className={styles.sectionHead}>
                <h2 id="bank-spending" className={styles.sectionTitle}>
                  Spending in December
                </h2>
                <MaskedValue value={spent} currency={currency} label="spending in December" />
              </div>
              <ul className={styles.categories}>
                {spending.map((row) => (
                  <li key={row.id}>
                    <span className={styles.category}>{row.label}</span>
                    <MaskedValue value={row.amount} currency={currency} label={row.label} size="sm" />
                    <ProgressBar value={Math.round((row.amount / spent) * 100)} aria-label={`${row.label}: share of the month`} size="sm" />
                  </li>
                ))}
              </ul>
            </section>
          </Card>

          <Card padding="lg" className={styles.activityCard}>
            <section className={styles.activity} aria-labelledby="bank-activity">
              <div className={styles.sectionHead}>
                <h2 id="bank-activity" className={styles.sectionTitle}>
                  Recent activity
                </h2>
              </div>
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
          </Card>
        </MaskedValueGroup>
      </div>
    </BankShell>
  );
}
