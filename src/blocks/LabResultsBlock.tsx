"use client";
import { useState } from "react";
import { Badge, Callout, D3Chart, EmptyState, Item, ReferenceRange, Skeleton, referenceStatus, useLocale } from "../index";
import type { BadgeTone, ReferenceRangeStatus } from "../index";
import styles from "./LabResultsBlock.module.css";

// Lab results as in patient portals: the list of tests with a status badge, and the chosen test with
// its reference range, the history with the normal range shaded behind the line, the doctor's note and
// a link to learn more. A test the doctor has not released yet shows when it is expected, never a value.
// Made-up data; a real app loads it from the lab.

/** "results" is the normal screen; "loading" is the first load; "empty" is a person with no tests yet. */
export type LabResultsState = "results" | "loading" | "empty";

interface Exam {
  id: string;
  name: string;
  unit: string;
  low: number;
  high: number;
  criticalLow?: number;
  criticalHigh?: number;
  decimals: number;
  /** Oldest first; the last one is today's result. */
  history?: { date: string; value: number }[];
  note?: string;
  /** Not released yet: the day the doctor is expected to release it. */
  expected?: string;
}

const COLLECTED = "2026-12-18T08:30:00-03:00";
const EXAMS: Exam[] = [
  {
    id: "glucose",
    name: "Fasting glucose",
    unit: "mg/dL",
    low: 70,
    high: 99,
    criticalLow: 40,
    criticalHigh: 400,
    decimals: 0,
    history: [
      { date: "2026-03-10", value: 88 },
      { date: "2026-06-12", value: 95 },
      { date: "2026-09-15", value: 101 },
      { date: "2026-12-18", value: 92 },
    ],
    note: "Back in the normal range. Keep the walks after dinner; we check again in six months.",
  },
  {
    id: "ldl",
    name: "LDL cholesterol",
    unit: "mg/dL",
    low: 0,
    high: 129,
    decimals: 0,
    history: [
      { date: "2026-03-10", value: 148 },
      { date: "2026-06-12", value: 171 },
      { date: "2026-09-15", value: 158 },
      { date: "2026-12-18", value: 162 },
    ],
    note: "Still above the range. Let's talk about the diet changes at your next visit before thinking about medicine.",
  },
  {
    id: "potassium",
    name: "Potassium",
    unit: "mmol/L",
    low: 3.5,
    high: 5.1,
    criticalLow: 2.5,
    criticalHigh: 6.5,
    decimals: 1,
    history: [
      { date: "2026-03-10", value: 4.4 },
      { date: "2026-06-12", value: 4.9 },
      { date: "2026-09-15", value: 5.3 },
      { date: "2026-12-18", value: 6.8 },
    ],
    note: "This value needs a new sample today. The clinic will call you to schedule it.",
  },
  {
    id: "hemoglobin",
    name: "Hemoglobin",
    unit: "g/dL",
    low: 12,
    high: 15.5,
    decimals: 1,
    history: [
      { date: "2026-06-12", value: 13.2 },
      { date: "2026-12-18", value: 13.9 },
    ],
  },
  { id: "vitamin-d", name: "Vitamin D", unit: "ng/mL", low: 30, high: 100, decimals: 0, expected: "2026-12-22" },
];

const TONE: Record<ReferenceRangeStatus, BadgeTone> = { criticalLow: "danger", low: "warn", normal: "success", high: "warn", criticalHigh: "danger" };
const DOCTOR = "Dr. Helena Ramos";

export function LabResultsBlock({ state = "results" }: { state?: LabResultsState }) {
  const locale = useLocale();
  const [selected, setSelected] = useState("potassium");
  const zone = "America/Sao_Paulo";
  const longDate = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: zone });
  const shortDate = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const day = (iso: string) => new Date(`${iso}T12:00:00Z`);
  const statusWord: Record<ReferenceRangeStatus, string> = {
    criticalLow: "Critical low",
    low: "Low",
    normal: "Normal",
    high: "High",
    criticalHigh: "Critical high",
  };

  if (state === "loading") {
    return (
      <div className={styles.page} aria-busy="true">
        <Skeleton width="40%" height={28} />
        <Skeleton width="60%" height={14} />
        <div className={styles.layout}>
          <div className={styles.list}>
            {[0, 1, 2, 3].map((row) => <Skeleton key={row} height={56} />)}
          </div>
          <div className={styles.detail}>
            <Skeleton width="50%" height={22} />
            <Skeleton height={64} />
            <Skeleton height={200} />
          </div>
        </div>
        <span role="status" className={styles.srOnly}>Loading your results</span>
      </div>
    );
  }

  if (state === "empty") {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Test results</h1>
        <EmptyState title="No results yet" message="When a test is done and your doctor releases it, the result shows here." />
      </div>
    );
  }

  const exam = EXAMS.find((e) => e.id === selected) ?? EXAMS[0];
  const last = exam.history?.[exam.history.length - 1];
  const status = last ? referenceStatus(last.value, exam) : null;
  const format = { minimumFractionDigits: exam.decimals, maximumFractionDigits: exam.decimals };
  const number = new Intl.NumberFormat(locale, format);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Test results</h1>
        <p className={styles.meta}>Blood panel collected on {longDate.format(new Date(COLLECTED))}</p>
      </header>
      <div className={styles.layout}>
        <ul className={styles.list} aria-label="Tests">
          {EXAMS.map((e) => {
            const value = e.history?.[e.history.length - 1]?.value;
            const s = value === undefined ? null : referenceStatus(value, e);
            return (
              <li key={e.id}>
                <Item
                  title={e.name}
                  selected={e.id === exam.id}
                  onClick={() => setSelected(e.id)}
                  description={
                    <span className={styles.row}>
                      {value === undefined ? (
                        <Badge tone="neutral">Not released yet</Badge>
                      ) : (
                        <>
                          <span className={styles.rowValue}>{new Intl.NumberFormat(locale, { minimumFractionDigits: e.decimals, maximumFractionDigits: e.decimals }).format(value)} {e.unit}</span>
                          <Badge tone={TONE[s!]}>{statusWord[s!]}</Badge>
                        </>
                      )}
                    </span>
                  }
                />
              </li>
            );
          })}
        </ul>
        <section className={styles.detail} aria-labelledby="lab-detail-title">
          <h2 id="lab-detail-title" className={styles.subtitle}>{exam.name}</h2>
          {!last ? (
            <Callout tone="info" title="Not released yet">
              Your doctor reviews this result before it shows here. Expected by {longDate.format(day(exam.expected!))}.
            </Callout>
          ) : (
            <>
              <ReferenceRange label={exam.name} value={last.value} unit={exam.unit} low={exam.low} high={exam.high} criticalLow={exam.criticalLow} criticalHigh={exam.criticalHigh} formatOptions={format} />
              {(status === "criticalLow" || status === "criticalHigh") && (
                <Callout tone="danger" title="Critical result">
                  Your care team has been told. If you feel unwell, with weakness or a racing heart, seek care now.
                </Callout>
              )}
              {exam.history && exam.history.length > 1 && (
                <figure className={styles.chart}>
                  <D3Chart
                    type="line"
                    title={`${exam.name} history`}
                    label={`${exam.name} over the last results, with the normal range shaded`}
                    series={[{ id: exam.id, label: exam.name, data: exam.history.map((p) => ({ x: day(p.date), y: p.value })) }]}
                    height={200}
                    dots
                    legend={false}
                    showTitle={false}
                    dataTable="screen-reader"
                    locale={locale}
                    xAxis={{ domain: dateDomain(exam), tickValues: exam.history.map((p) => day(p.date)), format: (v) => shortDate.format(v as Date) }}
                    yAxis={{ domain: chartDomain(exam), format: (v) => number.format(v as number), title: exam.unit }}
                    renderOverlay={({ scene, left, width, right }) => {
                      if (!scene.yScale) return null;
                      const top = scene.yScale(exam.high);
                      const bottom = scene.yScale(exam.low);
                      return <rect className={styles.band} x={left} width={width - left - right} y={Math.min(top, bottom)} height={Math.abs(bottom - top)} aria-hidden="true" pointerEvents="none" />;
                    }}
                  />
                  <figcaption className={styles.caption}>
                    <span className={styles.swatch} aria-hidden="true" />
                    Shaded area: normal range, {number.format(exam.low)} to {number.format(exam.high)} {exam.unit}
                  </figcaption>
                </figure>
              )}
              {exam.note && (
                <Callout tone="note" title={`Note from ${DOCTOR}`}>
                  {exam.note}
                </Callout>
              )}
            </>
          )}
          <a className={styles.link} href={`https://example.com/tests/${exam.id}`} target="_blank" rel="noreferrer">
            Learn more about this test
          </a>
        </section>
      </div>
    </div>
  );
}

/** X axis with room on both sides, so the first and last dots and their dates are not cut. */
function dateDomain(exam: Exam): [Date, Date] {
  const times = (exam.history ?? []).map((p) => new Date(`${p.date}T12:00:00Z`).getTime());
  const pad = (Math.max(...times) - Math.min(...times)) * 0.08 || 86400000 * 15;
  return [new Date(Math.min(...times) - pad), new Date(Math.max(...times) + pad)];
}

/** Y axis that holds the normal range and every result, with a little room above and below. */
function chartDomain(exam: Exam): [number, number] {
  const values = [exam.low, exam.high, ...(exam.history ?? []).map((p) => p.value)];
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = (hi - lo) * 0.15 || 1;
  return [Math.max(0, lo - pad), hi + pad];
}
