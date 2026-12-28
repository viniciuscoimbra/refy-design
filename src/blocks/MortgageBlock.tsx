"use client";
import { useMemo, useState } from "react";
import { Callout, Card, LineChart, NumberInput, PageHeader, Segmented, Slider, Stat, StatGroup, useCurrency, useLocale } from "../index";
import styles from "./MortgageBlock.module.css";

// A mortgage simulation: the price of the home, the down payment, the term and the yearly rate on the
// left; the first and last payment, the interest and the balance year by year on the right. Two ways
// to pay back: payments that start higher and go down (the same share of the loan every month, plus
// interest on what is left), or the same payment every month. Every number recalculates as the
// controls move. The 30% income limit is a rule of this screen, set in INCOME_LIMIT.
const INCOME_LIMIT = 0.3;
type Method = "decreasing" | "fixed";

interface Plan {
  loan: number;
  first: number;
  last: number;
  interest: number;
  /** Balance at the start and at the end of each year. */
  balance: number[];
}

function simulate(price: number, downShare: number, years: number, yearlyRate: number, method: Method): Plan {
  // The loan is what is left after the down payment rounded to whole units, so the two add up to the price on screen.
  // Multiplica pelo percentual inteiro antes de dividir: 650005 * 0.35 em ponto flutuante dá 227501,7499 e arredondaria para baixo.
  const loan = Math.max(0, price - Math.round((price * Math.round(downShare * 100)) / 100));
  const months = Math.max(1, years * 12);
  const rate = (1 + yearlyRate) ** (1 / 12) - 1;
  const balance: number[] = [];
  if (method === "fixed") {
    const payment = rate === 0 ? loan / months : (loan * rate) / (1 - (1 + rate) ** -months);
    for (let year = 0; year <= years; year += 1) {
      const k = year * 12;
      balance.push(Math.max(0, rate === 0 ? loan - payment * k : loan * (1 + rate) ** k - (payment * ((1 + rate) ** k - 1)) / rate));
    }
    return { loan, first: payment, last: payment, interest: payment * months - loan, balance };
  }
  const share = loan / months;
  for (let year = 0; year <= years; year += 1) balance.push(Math.max(0, loan - share * year * 12));
  return { loan, first: share + loan * rate, last: share * (1 + rate), interest: (rate * loan * (months + 1)) / 2, balance };
}

export function MortgageBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  const percent = (n: number, digits = 0) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
  const [price, setPrice] = useState<number | null>(650000);
  const [down, setDown] = useState(30);
  const [years, setYears] = useState(30);
  const [rate, setRate] = useState(11.5);
  const [income, setIncome] = useState<number | null>(20000);
  const [method, setMethod] = useState<Method>("decreasing");
  const plan = useMemo(() => simulate(price ?? 0, down / 100, years, rate / 100, method), [price, down, years, rate, method]);
  // Zero income is an answer, not a blank field: the warning shows for it too.
  const hasIncome = income !== null;
  const share = income ? plan.first / income : 0;
  const tooHigh = hasIncome && plan.first > (income ?? 0) * INCOME_LIMIT;
  // Rounded up to the unit shown, so the income it suggests passes its own check.
  const incomeNeeded = Math.ceil(plan.first / INCOME_LIMIT);
  const compact = (n: number) => new Intl.NumberFormat(locale, { notation: "compact", maximumSignificantDigits: 3 }).format(n);

  return (
    <div className={styles.page}>
      <PageHeader eyebrow="Home loan" title="Simulate your mortgage" lead="Move the values and see the payments, the interest and how the balance goes down." />
      <div className={styles.layout}>
        <Card padding="lg">
          <div className={styles.form}>
            <NumberInput
              label="Home price"
              value={price}
              onChange={setPrice}
              min={50000}
              max={99999999}
              step={10000}
              formatOptions={{ style: "currency", currency, maximumFractionDigits: 0 }}
              hint={`Up to ${money(99999999)}`}
              error={price === null ? "Enter the price of the home" : undefined}
            />
            <Slider label="Down payment" min={20} max={80} step={5} value={down} onChange={setDown} formatValue={(v) => `${percent(v / 100)} · ${money(Math.round(((price ?? 0) * v) / 100))}`} ticks={[percent(0.2), percent(0.8)]} />
            <Slider label="Term" min={5} max={35} step={1} value={years} onChange={setYears} formatValue={(v) => `${v} years`} ticks={["5 years", "35 years"]} />
            <Slider label="Yearly interest rate" min={8} max={14} step={0.25} value={rate} onChange={setRate} formatValue={(v) => percent(v / 100, 2)} ticks={[percent(0.08), percent(0.14)]} />
            <Segmented
              label="Payments"
              block
              value={method}
              onChange={(value) => setMethod(value as Method)}
              options={[
                { value: "decreasing", label: "Decreasing" },
                { value: "fixed", label: "Fixed" },
              ]}
            />
            <NumberInput
              label="Monthly household income"
              value={income}
              onChange={setIncome}
              min={0}
              step={500}
              formatOptions={{ style: "currency", currency, maximumFractionDigits: 0 }}
              hint={`The first payment can take up to ${percent(INCOME_LIMIT)} of it`}
            />
          </div>
        </Card>
        <div className={styles.result} aria-live="polite">
          <StatGroup className={styles.stats}>
            <Card>
              <Stat label="First payment" value={money(plan.first)} description={income ? `${percent(share)} of your income` : undefined} size="md" />
            </Card>
            <Card>
              <Stat label="Last payment" value={money(plan.last)} description={method === "fixed" ? "Same as the first" : `In ${years} years`} size="sm" />
            </Card>
            <Card>
              <Stat label="Loan" value={money(plan.loan)} description={`Price minus ${percent(down / 100)} down`} size="sm" />
            </Card>
            <Card>
              <Stat label="Total interest" value={money(plan.interest)} description={`Over ${years * 12} payments`} size="sm" />
            </Card>
          </StatGroup>
          {tooHigh && (
            <Callout tone="warn" title={`The first payment takes more than ${percent(INCOME_LIMIT)} of your income`}>
              {`Try a longer term or a larger down payment. Income needed: ${money(incomeNeeded)}.`}
            </Callout>
          )}
          <Card padding="lg">
            <LineChart
              title="Balance owed by year"
              label="Balance owed at the start of each year"
              data={plan.balance}
              // Every fifth year on the axis, so 35 labels do not pile up on a phone; each point keeps its year.
              xLabels={plan.balance.map((_, year) => (year % 5 === 0 ? `${year}` : ""))}
              pointLabels={plan.balance.map((_, year) => `Year ${year}`)}
              xTitle="Year"
              // Short numbers on the axis: full amounts in reais do not fit its label width. The cards above have the exact values.
              formatY={(value) => compact(value)}
              area
            />
          </Card>
          <p className={styles.note}>A simulation, not an offer. The bank sets the final rate and adds insurance and fees to each payment.</p>
        </div>
      </div>
    </div>
  );
}
