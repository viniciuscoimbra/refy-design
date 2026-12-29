"use client";
import { useEffect, useRef, useState } from "react";
import { ActivityItem, Button, ChoiceCard, ChoiceCardGroup, Drawer, IconButton, ProgressBar, useCurrency, useLocale } from "../index";
import { BankShell } from "./BankShell";
import styles from "./CardBillBlock.module.css";

// Fixed dates and zone, so the preview and its tests read the same on any machine.
const TIME_ZONE = "America/Sao_Paulo";
const CLOSES = "2027-01-10T12:00:00-03:00";
const DUE = "2027-01-17T12:00:00-03:00";
const LIMIT = 5000;
const MINIMUM = 186.14;

const glyph = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

type Category = { id: string; label: string; icon: ReturnType<typeof glyph>; buys: { id: string; place: string; date: string; amount: number }[] };

// The bill of the card on the home screen (R$ 1,240.90 of a R$ 5,000 limit), split by where it went.
const categories: Category[] = [
  {
    id: "groceries",
    label: "Groceries",
    icon: glyph("M5 7h14l-1.5 9h-11zM9 7V5a3 3 0 0 1 6 0v2"),
    buys: [
      { id: "g1", place: "Green Market", date: "2026-12-17T19:40:00-03:00", amount: 184.32 },
      { id: "g2", place: "Grove Produce", date: "2026-12-12T10:05:00-03:00", amount: 96.4 },
      { id: "g3", place: "Lima Deli", date: "2026-12-22T17:22:00-03:00", amount: 131.76 },
    ],
  },
  {
    id: "restaurants",
    label: "Restaurants",
    icon: glyph("M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M16 3c-1.7 1.2-2.5 3.4-2.5 6.5V13H17v8M17 3v10"),
    buys: [
      { id: "r1", place: "Lume Bistro", date: "2026-12-19T21:10:00-03:00", amount: 132.62 },
      { id: "r2", place: "Village Cantina", date: "2026-12-13T13:30:00-03:00", amount: 158.4 },
      { id: "r3", place: "Corner Bakery", date: "2026-12-23T07:52:00-03:00", amount: 27.6 },
    ],
  },
  {
    id: "bills",
    label: "Bills",
    icon: glyph("M13 3L5 14h6l-1 7 8-11h-6z"),
    buys: [
      { id: "b1", place: "Fiber internet", date: "2026-12-15T08:00:00-03:00", amount: 129.9 },
      { id: "b2", place: "Phone plan", date: "2026-12-11T08:00:00-03:00", amount: 89.9 },
    ],
  },
  {
    id: "transport",
    label: "Transport",
    icon: glyph("M5 16V9l2-4h10l2 4v7M5 16h14M5 16v2M19 16v2M8 12.5h.01M16 12.5h.01"),
    buys: [
      { id: "t1", place: "Avenue Fuel", date: "2026-12-14T18:45:00-03:00", amount: 130.6 },
      { id: "t2", place: "Ride to Central Station", date: "2026-12-18T08:12:00-03:00", amount: 39.5 },
    ],
  },
  {
    id: "other",
    label: "Other",
    icon: glyph("M4 6h16M4 12h16M4 18h10"),
    buys: [{ id: "o1", place: "Leaf Bookstore", date: "2026-12-21T16:20:00-03:00", amount: 119.9 }],
  },
];

const totalOf = (c: Category) => Math.round(c.buys.reduce((sum, b) => sum + b.amount * 100, 0)) / 100;
const ranked = [...categories].sort((a, b) => totalOf(b) - totalOf(a));
const BILL = Math.round(categories.reduce((sum, c) => sum + totalOf(c) * 100, 0)) / 100;
// Whole percentages by the largest remainder, so the shares on screen add up to 100 and not 101.
const shares = (() => {
  const exact = ranked.map((c) => ({ id: c.id, value: (totalOf(c) / BILL) * 100 }));
  const floor = exact.map((e) => ({ ...e, whole: Math.floor(e.value) }));
  let left = 100 - floor.reduce((sum, e) => sum + e.whole, 0);
  [...floor].sort((a, b) => b.value - b.whole - (a.value - a.whole)).forEach((e) => {
    if (left > 0) {
      e.whole += 1;
      left -= 1;
    }
  });
  return Object.fromEntries(floor.map((e) => [e.id, e.whole]));
})();

/** The big amount with a small currency sign, as bank apps write the balance. */
function BigAmount({ value, currency, locale }: { value: number; currency: string; locale: string }) {
  const parts = new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(value);
  return (
    <span className={styles.big}>
      {/* The sign and the space next to it go small together: a full-size space opened a wide gap. */}
      {parts.map((part, index) =>
        part.type === "currency" || (part.type === "literal" && /^\s+$/.test(part.value)) ? (
          <span key={index} className={styles.sign}>
            {part.value}
          </span>
        ) : (
          part.value
        ),
      )}
    </span>
  );
}

export function CardBillBlock() {
  const currency = useCurrency();
  const locale = useLocale();
  const purchasesRef = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState(ranked[0].id);
  const [revealed, setRevealed] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [choice, setChoice] = useState("total");
  const [paid, setPaid] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [phone, setPhone] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const sync = () => setPhone(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
  const longDay = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: TIME_ZONE });
  const shortDay = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: TIME_ZONE });
  const used = Math.round((BILL / LIMIT) * 100);
  const category = categories.find((c) => c.id === picked)!;
  const amountToPay = choice === "total" ? BILL : MINIMUM;

  const pay = () => {
    setPaid(amountToPay);
    setPaying(false);
    setNotice(`Payment of ${money(amountToPay)} scheduled for ${longDay.format(new Date(DUE))}.`);
  };

  return (
    <BankShell active="card">
      <div className={styles.page}>
        <div className={styles.layout}>
        <section className={styles.summary} aria-labelledby="bill-title">
          <h1 className={styles.eyebrow} id="bill-title">
            December bill · closes on {longDay.format(new Date(CLOSES))}
          </h1>
          <BigAmount value={BILL} currency={currency} locale={locale} />
          <p className={styles.due}>
            {paid === null ? `Due on ${longDay.format(new Date(DUE))}` : `${money(paid)} scheduled for ${shortDay.format(new Date(DUE))}`}
          </p>

          <div className={styles.actions}>
            <div className={styles.action}>
              <IconButton variant="solid" size="lg" icon={glyph("M4 6h16v12H4zM4 10h16M8 15h3")} className={styles.round} aria-label="Pay bill" onClick={() => setPaying(true)} />
              <span aria-hidden="true">Pay</span>
            </div>
            <div className={styles.action}>
              <IconButton
                variant="outline"
                size="lg"
                icon={revealed ? glyph("M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A9.7 9.7 0 0 1 12 5c5 0 9 5 9 7a11 11 0 0 1-2.4 3.4M6.6 6.6C4.4 8 3 10.4 3 12c0 2 4 7 9 7a9.6 9.6 0 0 0 4.3-1") : glyph("M3 12c0-2 4-7 9-7s9 5 9 7-4 7-9 7-9-5-9-7zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z")}
                aria-label={revealed ? "Hide card details" : "Show card details"}
                onClick={() => setRevealed((value) => !value)}
              />
              <span aria-hidden="true">{revealed ? "Hide" : "Details"}</span>
            </div>
            <div className={styles.action}>
              <IconButton
                variant="outline"
                size="lg"
                icon={glyph("M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3")}
                aria-label={frozen ? "Unlock card" : "Lock card"}
                onClick={() => {
                  setFrozen((value) => !value);
                  setNotice(frozen ? "Card unlocked. Purchases go through again." : "Card locked. New purchases are declined until you unlock it.");
                }}
              />
              <span aria-hidden="true">{frozen ? "Unlock" : "Lock"}</span>
            </div>
          </div>
          <p className={styles.notice} role="status">
            {notice}
          </p>

          <div className={styles.card} data-frozen={frozen || undefined}>
            <div className={styles.cardTop}>
              <span>Aurora</span>
              <span>{frozen ? "Locked" : "Credit"}</span>
            </div>
            <span className={styles.chip} aria-hidden="true" />
            <p className={styles.cardNumber}>
              {revealed ? (
                <>
                  <span className={styles.srOnly}>Card number </span>5162 3390 1174 4821
                </>
              ) : (
                <>
                  <span className={styles.srOnly}>Card ending in </span>
                  <span aria-hidden="true">•••• </span>4821
                </>
              )}
            </p>
            <div className={styles.cardBottom}>
              <span>Clara Nunes</span>
              {revealed && <span>Exp 08/31 · CVV 418</span>}
            </div>
          </div>

          <div className={styles.limit}>
            <ProgressBar value={used} label={`${used}% of the limit used`} size="sm" />
            <p>
              <span>Available limit</span>
              <span className={styles.figure}>{money(Math.round((LIMIT - BILL) * 100) / 100)}</span>
            </p>
          </div>
        </section>

        <section className={styles.breakdown} aria-labelledby="bill-categories">
          <h2 id="bill-categories" className={styles.sectionTitle}>
            Where it went
          </h2>
          <div className={styles.share} aria-hidden="true">
            {ranked.map((c) => (
              <span key={c.id} style={{ flexGrow: totalOf(c) }} />
            ))}
          </div>
          <ul className={styles.categories}>
            {ranked.map((c, index) => {
              const total = totalOf(c);
              return (
                <li key={c.id}>
                  <Button
                    variant="ghost"
                    className={styles.category}
                    data-tint={index}
                    aria-pressed={c.id === picked}
                    onClick={() => {
                      setPicked(c.id);
                      // On a phone the purchases sit far below the list: take the person there.
                      if (window.matchMedia("(max-width: 859px)").matches)
                        requestAnimationFrame(() => purchasesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
                    }}
                  >
                    <span className={styles.icon}>{c.icon}</span>
                    <span className={styles.categoryText}>
                      <span className={styles.categoryName}>{c.label}</span>
                      <span className={styles.categoryMeta}>
                        <span className={styles.swatch} aria-hidden="true" />
                        {`${shares[c.id]}% · ${c.buys.length === 1 ? "1 purchase" : `${c.buys.length} purchases`}`}
                      </span>
                    </span>
                    <span className={styles.categoryAmount}>{money(total)}</span>
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>

        <section ref={purchasesRef} className={styles.purchases} aria-labelledby="bill-purchases">
          <div className={styles.sectionHead}>
            <h2 id="bill-purchases" className={styles.sectionTitle}>
              {category.label}
            </h2>
            <span className={styles.sectionAmount}>{money(totalOf(category))}</span>
          </div>
          <ul className={styles.list}>
            {/* Newest first, like a bank statement: the data order is not the date order. */}
            {[...category.buys].sort((a, b) => b.date.localeCompare(a.date)).map((buy) => (
              <li key={buy.id}>
                <ActivityItem
                  density="compact"
                  title={buy.place}
                  description={shortDay.format(new Date(buy.date))}
                  action={<span className={styles.figure}>{money(buy.amount)}</span>}
                />
              </li>
            ))}
          </ul>
        </section>
        </div>
      </div>

      <Drawer
        open={paying}
        onOpenChange={setPaying}
        side={phone ? "bottom" : "right"}
        title="Pay bill"
        footer={
          <Button variant="primary" block onClick={pay}>
            {`Pay ${money(amountToPay)}`}
          </Button>
        }
      >
        <div className={styles.payBody}>
          <p className={styles.payHint}>{`From your checking account, on ${longDay.format(new Date(DUE))}.`}</p>
          <ChoiceCardGroup label="How much" columns={1} value={choice} onChange={(value) => setChoice(value as string)}>
            <ChoiceCard value="total" title="Full bill" description="No interest" meta={money(BILL)} />
            <ChoiceCard value="minimum" title="Minimum" description="The rest goes to next month, with 9.9% interest a month" meta={money(MINIMUM)} />
          </ChoiceCardGroup>
        </div>
      </Drawer>
    </BankShell>
  );
}
