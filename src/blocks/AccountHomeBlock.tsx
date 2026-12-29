"use client";
import { useState } from "react";
import { Avatar, Button, Card, IconButton, Item, MaskedValue, MaskedValueGroup, ProgressBar, useCurrency, useLocale, useMaskedValueGroup } from "../index";
import { BankShell } from "./BankShell";
import { photos } from "./photos";
import styles from "./AccountHomeBlock.module.css";

// Fixed dates and zone, so the preview and its tests read the same on any machine.
const TIME_ZONE = "America/Sao_Paulo";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);
const actions = [
  { id: "add", label: "Add money", icon: icon("M12 5v14M5 12h14") },
  { id: "pix", label: "Pix", icon: icon("M12 3l4.5 4.5L12 12 7.5 7.5zM12 12l4.5 4.5L12 21l-4.5-4.5zM3 12l4.5-4.5L12 12l-4.5 4.5zM12 12l4.5-4.5L21 12l-4.5 4.5z") },
  { id: "move", label: "Move", icon: icon("M4 8h14l-4-4M20 16H6l4 4") },
  { id: "more", label: "More", icon: icon("M5 12h.01M12 12h.01M19 12h.01") },
];

// A category icon says what the money was for in any language; people keep their photo.
const category = {
  bakery: icon("M5 13a7 5 0 0 1 14 0v5H5zM9 13v5M15 13v5"),
  groceries: icon("M3 5h2l2.4 10h10.2L20 8H7M10 19.5h.01M17 19.5h.01"),
  energy: icon("M13 3L5 14h6l-1 7 8-11h-6z"),
  transit: icon("M6 4h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4 11h16M8 21l2-4M16 21l-2-4M8 14h.01M16 14h.01"),
  salary: icon("M4 8h16v11H4zM9 8V5h6v3M4 13h16"),
};
// Money that left the account is negative; Intl writes the sign, so it reads without color.
const today = [
  { id: "t1", title: "Corner Bakery", detail: "Debit card", date: "2026-12-18T07:52:00-03:00", amount: -23.5, icon: category.bakery },
  { id: "t2", title: "Salary", detail: "Deposit", date: "2026-12-18T09:12:00-03:00", amount: 6850, icon: category.salary },
  { id: "t3", title: "Green Market", detail: "Debit card", date: "2026-12-18T12:40:00-03:00", amount: -184.32, icon: category.groceries },
  { id: "t4", title: "Ana Souza", detail: "Pix sent", date: "2026-12-18T13:18:00-03:00", amount: -120, photo: photos.personAna },
  { id: "t5", title: "Electricity bill", detail: "Bank slip", date: "2026-12-18T15:05:00-03:00", amount: -212.9, icon: category.energy },
  { id: "t6", title: "City Transit", detail: "Debit card", date: "2026-12-18T18:30:00-03:00", amount: -4.4, icon: category.transit },
];
const people = [
  { id: "ana", name: "Ana", src: photos.personAna },
  { id: "bruno", name: "Bruno", src: photos.personBruno },
];

const GOAL = 8000;
const SAVED = 3240;

/** The group's eye, drawn beside the "Balance" label instead of after the number. */
function BalanceEye() {
  const group = useMaskedValueGroup();
  if (!group) return null;
  return (
    <IconButton
      aria-label="Show balances"
      aria-pressed={group.visible}
      variant="ghost"
      size="sm"
      icon={icon(group.visible ? "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" : "M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A16.8 16.8 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6")}
      onClick={() => group.setVisible(!group.visible)}
    />
  );
}

/**
 * Account home: the balance is the screen. One big number, four round actions, the bank card in the
 * accent color, today's money in a single list, and the savings goal with its photo.
 */
// One whole sentence per menu item, so each language translates it as a sentence.
const opensHere: Record<string, string> = {
  pix: "Pix opens here in your app.",
  card: "Your card opens here in your app.",
  invest: "Your investments open here in your app.",
  statement: "Your full statement opens here in your app.",
};

export function AccountHomeBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const [notice, setNotice] = useState("");
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TIME_ZONE });
  const signed = { signDisplay: "exceptZero" } as const;

  return (
    <BankShell
      active="home"
      actions={
        <div className={styles.topActions}>
          <IconButton aria-label="Notifications" variant="ghost" icon={icon("M6 16V11a6 6 0 1112 0v5l1.5 2h-15zM10 20h4")} onClick={() => setNotice("Notifications open here in your app.")} />
          <Avatar src={photos.personClara} alt="Clara" size="sm" />
        </div>
      }
      onNavigate={(section) => section !== "home" && setNotice(opensHere[section])}>
      <div className={styles.page}>
        <MaskedValueGroup label="balances" defaultVisible togglePlacement="none" className={styles.money}>
          <section className={styles.hero} aria-labelledby="account-home-balance">
            <div className={styles.labelRow}>
              <p id="account-home-balance" className={styles.label}>Balance · Personal</p>
              <BalanceEye />
            </div>
            <MaskedValue value={12480.32} currency={currency} label="balance" size="lg" className={styles.balance} />
            <nav className={styles.actions} aria-label="Actions">
              {actions.map((action) => (
                <div key={action.id} className={styles.action}>
                  <IconButton aria-label={action.label} variant={action.id === "add" ? "solid" : "outline"} size="lg" icon={action.icon} onClick={() => setNotice(`${action.label} opens here in your app.`)} />
                  <span aria-hidden="true">{action.label}</span>
                </div>
              ))}
            </nav>
          </section>

          {/* The card is drawn, not photographed: accent color, last digits and the holder. */}
          <figure className={styles.card} aria-label="Debit card ending in 4821">
            <span className={styles.cardKind}>Debit</span>
            <span className={styles.chip} aria-hidden="true">
              <span />
            </span>
            <span className={styles.cardNumber} aria-hidden="true">•••• 4821</span>
            <span className={styles.cardHolder} aria-hidden="true">Clara Nunes</span>
          </figure>

          <Card padding="md" className={styles.today}>
            <div className={styles.head}>
              <h2 className={styles.title}>Today</h2>
              <Button variant="ghost" size="sm" onClick={() => setNotice("Your full statement opens here in your app.")}>See all</Button>
            </div>
            <ul className={styles.list}>
              {today.map((entry) => (
                <li key={entry.id}>
                  <Item
                    variant="plain"
                    title={entry.title}
                    description={`${time.format(new Date(entry.date))} · ${entry.detail}`}
                    media={entry.photo ? <Avatar src={entry.photo} alt="" size="md" /> : <span className={styles.category}>{entry.icon}</span>}
                    actions={<MaskedValue value={entry.amount} currency={currency} formatOptions={signed} label={entry.title} className={entry.amount > 0 ? styles.in : undefined} />}
                  />
                </li>
              ))}
            </ul>
          </Card>

          <div className={styles.side}>
            <Card padding="none" className={styles.goal}>
              <img className={styles.photo} src={photos.homePenthouse} alt="Balcony over the sea in a coastal town" decoding="async" />
              <div className={styles.goalBody}>
                <h2 className={styles.title}>Trip to the coast</h2>
                <p className={styles.goalAmount}>
                  <MaskedValue value={SAVED} currency={currency} label="saved" formatOptions={{ maximumFractionDigits: 0 }} />
                  <span>of</span>
                  <MaskedValue value={GOAL} currency={currency} label="goal" formatOptions={{ maximumFractionDigits: 0 }} size="sm" />
                </p>
                <ProgressBar value={(SAVED / GOAL) * 100} label="Saved for the trip" />
              </div>
            </Card>
            <Card padding="md">
              <h2 className={styles.title}>Send again</h2>
              <ul className={styles.people}>
                <li>
                  <div className={styles.newPerson}>
                    <IconButton aria-label="New contact" variant="outline" size="lg" icon={icon("M12 5v14M5 12h14")} onClick={() => setNotice("A new contact opens here in your app.")} />
                    <span aria-hidden="true">New</span>
                  </div>
                </li>
                {people.map((person) => (
                  <li key={person.id}>
                    <button type="button" className={styles.person} onClick={() => setNotice(`Pix to ${person.name} opens here in your app.`)}>
                      <Avatar src={person.src} alt="" size="md" />
                      <span>{person.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </MaskedValueGroup>
        <p className={styles.notice} role="status">
          {notice}
        </p>
      </div>
    </BankShell>
  );
}
