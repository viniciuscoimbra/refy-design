"use client";
import { useEffect, useState } from "react";
import { Button, ChoiceCard, ChoiceCardGroup, Drawer, IconButton, LineChart, NumberInput, Segmented, useCurrency, useLocale } from "../index";
import { BankShell } from "./BankShell";
import styles from "./InvestmentsBlock.module.css";

const glyph = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

type Period = "1m" | "6m" | "1y" | "all";
type Kind = "fixed" | "funds" | "stocks";

// Money in the checking account of the bank home, the most a new investment can take from it.
const CHECKING = 8421.37;

// What each holding earned in each period. The total of the screen is the sum of these numbers, so
// the headline, the chart and the list always agree.
const holdings: { id: string; name: string; detail: string; kind: Kind; value: number; earned: Record<Period, number> }[] = [
  { id: "cdb", name: "Aurora CDB", detail: "110% of CDI", kind: "fixed", value: 18400, earned: { "1m": 172.1, "6m": 1011.2, "1y": 2010.5, all: 2870 } },
  { id: "treasury", name: "Selic 2029", detail: "Treasury bond", kind: "fixed", value: 11930.15, earned: { "1m": 108.4, "6m": 642.3, "1y": 1296.4, all: 1844.15 } },
  { id: "fund", name: "Horizon Fund", detail: "Multimarket", kind: "funds", value: 11250, earned: { "1m": 96.3, "6m": 318.9, "1y": 802.14, all: 1150 } },
  { id: "etf", name: "Brazil 50 ETF", detail: "Index fund", kind: "stocks", value: 7340, earned: { "1m": 36, "6m": -688.1, "1y": -202.6, all: 256 } },
];

const kinds: { id: Kind; label: string }[] = [
  { id: "fixed", label: "Fixed income" },
  { id: "funds", label: "Funds" },
  { id: "stocks", label: "Stocks" },
];

const periods: { value: Period; label: string; span: string }[] = [
  { value: "1m", label: "1M", span: "in 1 month" },
  { value: "6m", label: "6M", span: "in 6 months" },
  { value: "1y", label: "12M", span: "in 12 months" },
  { value: "all", label: "All", span: "since March 2024" },
];

// The path of the gain inside each period, as a share of the final gain; the stock fall in October
// shows as the dip of the six-month and one-year lines.
const shape: Record<Period, { labels: string[]; steps: number[] }> = {
  "1m": { labels: ["Dec 1", "Dec 8", "Dec 15", "Dec 22", "Dec 28"], steps: [0, 0.22, 0.47, 0.71, 1] },
  "6m": { labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], steps: [0, 0.24, 0.46, 0.31, 0.68, 1] },
  "1y": { labels: ["Jan", "Mar", "May", "Jul", "Sep", "Oct", "Dec"], steps: [0, 0.18, 0.37, 0.55, 0.74, 0.62, 1] },
  all: { labels: ["2024", "Sep 2024", "2025", "Sep 2025", "2026", "Dec 2026"], steps: [0, 0.14, 0.31, 0.5, 0.72, 1] },
};

const cents = (value: number) => Math.round(value * 100) / 100;

/** The big amount with a small currency sign, as bank apps write the balance. */
function BigAmount({ value, currency, locale, hidden }: { value: number; currency: string; locale: string; hidden: boolean }) {
  if (hidden)
    return (
      <span className={styles.big}>
        <span aria-hidden="true">••••••</span>
        <span className={styles.srOnly}>Amount hidden</span>
      </span>
    );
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

export function InvestmentsBlock() {
  const currency = useCurrency();
  const locale = useLocale();
  const [period, setPeriod] = useState<Period>("6m");
  const [hidden, setHidden] = useState(false);
  const [added, setAdded] = useState<Record<string, number>>({});
  const [investing, setInvesting] = useState(false);
  const [target, setTarget] = useState("cdb");
  const [amount, setAmount] = useState<number | null>(500);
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
  const signedMoney = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, signDisplay: "exceptZero" }).format(value);
  const percent = (value: number) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(value);
  // Short numbers on the axis, without the currency: "R$ 1,5 mil" does not fit the label width on a phone.
  const compact = (value: number) => new Intl.NumberFormat(locale, { notation: "compact", maximumSignificantDigits: 3 }).format(value);
  const mask = (text: string) =>
    hidden ? (
      <>
        <span aria-hidden="true">••••</span>
        <span className={styles.srOnly}>hidden</span>
      </>
    ) : (
      text
    );

  const rows = holdings.map((h) => ({ ...h, value: cents(h.value + (added[h.id] ?? 0)) }));
  const total = cents(rows.reduce((sum, h) => sum + h.value, 0));
  const earned = cents(rows.reduce((sum, h) => sum + h.earned[period], 0));
  const spent = cents(Object.values(added).reduce((sum, value) => sum + value, 0));
  // What was invested today has not earned yet: it stays out of the base of the period's return.
  const start = total - spent - earned;
  const span = periods.find((p) => p.value === period)!.span;
  const curve = shape[period];
  const available = cents(CHECKING - spent);
  const amountError = amount === null || amount < 100 ? `Invest at least ${money(100)}` : amount > available ? (hidden ? "More than you have in your account" : `You have ${money(available)} in your account`) : undefined;
  const chosen = holdings.find((h) => h.id === target)!;

  const invest = () => {
    if (amountError || amount === null) return;
    setAdded((map) => ({ ...map, [target]: cents((map[target] ?? 0) + amount) }));
    setInvesting(false);
    // With the amounts hidden the confirmation does not say the amount either.
    setNotice(hidden ? `Invested in ${chosen.name}. It starts earning on the next business day.` : `${money(amount)} invested in ${chosen.name}. It starts earning on the next business day.`);
  };

  return (
    <BankShell active="invest">
      <div className={styles.page}>
        <div className={styles.layout}>
          <section className={styles.summary} aria-labelledby="invest-title">
            <h1 className={styles.eyebrow} id="invest-title">
              Total invested
            </h1>
            <BigAmount value={total} currency={currency} locale={locale} hidden={hidden} />
            <p className={styles.gain} data-direction={earned < 0 ? "down" : "up"}>
              {hidden ? `Earnings hidden · ${span}` : `${signedMoney(earned)} (${percent(earned / start)}) ${span}`}
            </p>
            <div className={styles.actions}>
              <div className={styles.action}>
                <IconButton variant="solid" size="lg" icon={glyph("M12 5v14M5 12h14")} aria-label="Invest" onClick={() => setInvesting(true)} />
                <span aria-hidden="true">Invest</span>
              </div>
              <div className={styles.action}>
                <IconButton
                  variant="outline"
                  size="lg"
                  icon={hidden ? glyph("M3 12c0-2 4-7 9-7s9 5 9 7-4 7-9 7-9-5-9-7zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z") : glyph("M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A9.7 9.7 0 0 1 12 5c5 0 9 5 9 7a11 11 0 0 1-2.4 3.4M6.6 6.6C4.4 8 3 10.4 3 12c0 2 4 7 9 7a9.6 9.6 0 0 0 4.3-1")}
                  aria-label={hidden ? "Show amounts" : "Hide amounts"}
                  onClick={() => {
                    // Hiding also clears the last confirmation, which says the amount invested.
                    if (!hidden) setNotice("");
                    setHidden(!hidden);
                  }}
                />
                <span aria-hidden="true">{hidden ? "Show" : "Hide"}</span>
              </div>
            </div>
            <p className={styles.notice} role="status">
              {notice}
            </p>
          </section>

          <section className={styles.chartBox} aria-labelledby="invest-chart">
            <div className={styles.sectionHead}>
              <h2 id="invest-chart" className={styles.sectionTitle}>
                Earnings
              </h2>
              <Segmented label="Period" value={period} onChange={(value) => setPeriod(value as Period)} options={periods.map(({ value, label }) => ({ value, label }))} />
            </div>
            {hidden ? (
              <p className={styles.hiddenChart}>Amounts hidden. Tap Show to see the chart.</p>
            ) : (
              <LineChart
                // The title is hidden and only reads inside "See data for …": lowercase, as a phrase.
                title="earnings in the period"
                showTitle={false}
                label={`Earnings ${span}, from zero to ${money(earned)}`}
                data={curve.steps.map((step) => cents(Math.max(earned, 0) * step))}
                xLabels={curve.labels}
                formatY={(value) => compact(value)}
                area
              />
            )}
          </section>

          <section className={styles.mix} aria-labelledby="invest-mix">
            <h2 id="invest-mix" className={styles.sectionTitle}>
              Where your money is
            </h2>
            <div className={styles.share} aria-hidden="true">
              {kinds.map((kind) => (
                <span key={kind.id} style={{ flexGrow: rows.filter((h) => h.kind === kind.id).reduce((sum, h) => sum + h.value, 0) }} />
              ))}
            </div>
            <ul className={styles.legend}>
              {kinds.map((kind, index) => {
                const value = rows.filter((h) => h.kind === kind.id).reduce((sum, h) => sum + h.value, 0);
                return (
                  <li key={kind.id} data-tint={index}>
                    <span className={styles.swatch} aria-hidden="true" />
                    <span className={styles.legendName}>{kind.label}</span>
                    <span className={styles.legendShare}>{new Intl.NumberFormat(locale, { style: "percent" }).format(value / total)}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className={styles.holdings} aria-labelledby="invest-holdings">
            <h2 id="invest-holdings" className={styles.sectionTitle}>
              Your investments
            </h2>
            <ul className={styles.list}>
              {rows.map((h) => (
                <li key={h.id} className={styles.row}>
                  <span className={styles.icon} data-kind={h.kind} aria-hidden="true">
                    {h.kind === "fixed" ? glyph("M4 19h16M6 16V9M10 16V6M14 16v-5M18 16V8") : h.kind === "funds" ? glyph("M12 3a9 9 0 1 0 9 9h-9z M14 3.3A9 9 0 0 1 20.7 10H14z") : glyph("M4 17l5-5 4 3 7-8M15 7h5v5")}
                  </span>
                  <span className={styles.rowText}>
                    <span className={styles.rowName}>{h.name}</span>
                    <span className={styles.rowMeta}>{h.detail}</span>
                  </span>
                  <span className={styles.rowFigures}>
                    <span className={styles.rowValue}>{mask(money(h.value))}</span>
                    <span className={styles.rowGain} data-direction={h.earned[period] < 0 ? "down" : "up"}>
                      {mask(signedMoney(h.earned[period]))}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <Drawer
        open={investing}
        onOpenChange={setInvesting}
        side={phone ? "bottom" : "right"}
        title="Invest"
        footer={
          <Button variant="primary" block disabled={Boolean(amountError)} onClick={invest}>
            {amount && !amountError ? `Invest ${money(amount)}` : "Invest"}
          </Button>
        }
      >
        <div className={styles.investBody}>
          <ChoiceCardGroup label="Where to" columns={1} value={target} onChange={(value) => setTarget(value as string)}>
            {holdings
              .filter((h) => h.kind !== "stocks")
              .map((h) => (
                <ChoiceCard key={h.id} value={h.id} title={h.name} description={h.detail} />
              ))}
          </ChoiceCardGroup>
          <NumberInput
            label="Amount"
            value={amount}
            onChange={setAmount}
            min={0}
            step={100}
            formatOptions={{ style: "currency", currency }}
            hint={hidden ? "Your balance is hidden. Tap Show to see it." : `Available in your account: ${money(available)}`}
            error={amountError}
          />
        </div>
      </Drawer>
    </BankShell>
  );
}
