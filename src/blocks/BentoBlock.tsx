"use client";
import { useEffect, useState } from "react";
import { Button, Card, Hero, Segmented, Sparkline, Stat, Table, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./BentoBlock.module.css";

// Numbers for a rent market home; in the app they come from your data source. Rent is in reais in
// every language, because the city is in Brazil: the page used to show dollars in English and euros
// in Spanish.
const headline = {
  month: { amount: 2850, change: "+1.8%", trend: "up", comparison: "vs. last month", chartLabel: "Median rent, last twelve months", series: [2610, 2620, 2655, 2640, 2690, 2710, 2730, 2725, 2760, 2790, 2800, 2850] },
  year: { amount: 2710, change: "+6.4%", trend: "up", comparison: "vs. last year", chartLabel: "Median rent, last six years", series: [2140, 2260, 2380, 2450, 2550, 2710] },
} as const;
type Period = keyof typeof headline;

const indicators = [
  { label: "Vacancy", chartLabel: "Vacancy, last six months", figure: "6.2", unit: "%", description: "Homes listed and empty for 30 days or more.", trend: [7.4, 7.1, 6.9, 6.8, 6.5, 6.2], tone: "good" },
  { label: "Days to rent", chartLabel: "Days to rent, last six months", figure: "23", unit: "days", description: "Median time from listing to signed lease.", trend: [31, 29, 27, 26, 24, 23], tone: "good" },
  { label: "Price per m²", chartLabel: "Price per m², last six months", figure: 38, money: true, unit: "/m²", description: "Median asking rent divided by usable area.", trend: [34, 35, 35, 36, 37, 38], tone: "bad" },
] as const;

// The north zone (Pampulha) leads, as the analysis below says.
const neighborhoods = [
  { id: "pampulha", name: "Pampulha", rent: 2300, change: 0.098, days: 15 },
  { id: "santa-tereza", name: "Santa Tereza", rent: 2450, change: 0.072, days: 18 },
  { id: "savassi", name: "Savassi", rent: 3900, change: 0.061, days: 19 },
  { id: "funcionarios", name: "Funcionários", rent: 3650, change: 0.055, days: 21 },
  { id: "lourdes", name: "Lourdes", rent: 4200, change: 0.048, days: 22 },
  { id: "buritis", name: "Buritis", rent: 2600, change: 0.034, days: 27 },
];

const analysis =
  "New bus lines cut the trip downtown, and two-bedroom listings near the stations now rent in under three weeks. Supply did not keep up: fewer homes came on the market than a year before, so asking prices moved first where the commute got shorter.";
const dataNote =
  "Median asking rent of two-bedroom homes listed on rental sites in Belo Horizonte in December 2026. Vacancy counts homes empty for 30 days or more. Updated December 28, 2026.";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "neighborhoods", label: "Neighborhoods" },
  { id: "method", label: "Method" },
];

export function BentoBlock() {
  const locale = useLocale();
  const percent = (value: number) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "always" }).format(value);
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
  const [period, setPeriod] = useState<Period>("month");
  // Below 600 px each neighborhood is one row: name and rent, with the change and the days under the
  // name. Four columns hid the change, the number the analysis below rests on.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(max-width: 600px)");
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener?.("change", sync);
    return () => query.removeEventListener?.("change", sync);
  }, []);
  const current = headline[period];
  // The pill marks the section the reader went to, by click or by the address (back and forward too).
  const [active, setActive] = useState("overview");
  useEffect(() => {
    const follow = () => {
      // No hash means the top of the page, so going back to it marks Overview again.
      const id = window.location.hash.slice(1) || "overview";
      if (sections.some((section) => section.id === id)) setActive(id);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  return (
    <div className={styles.stage}>
    <div className={styles.page}>
      <header className={styles.bar}>
        <Card padding="sm" elevation={2} className={styles.pill}>
          <nav aria-label="Main" className={styles.nav}>
            <span className={styles.brand}>Rent Atlas</span>
            {sections.map((section) => (
              <Button
                key={section.id}
                href={`#${section.id}`}
                variant={section.id === active ? "primary" : "ghost"}
                aria-current={section.id === active ? "location" : undefined}
                onClick={() => setActive(section.id)}
              >
                {section.label}
              </Button>
            ))}
          </nav>
        </Card>
      </header>
      <main id="overview" className={styles.grid} data-testid="bento-grid">
        <section className={`${styles.tile} ${styles.hero}`} data-testid="bento-hero" aria-label="Rent in Belo Horizonte">
          <img className={styles.photo} src={photos.homeBalcony} alt="" />
          <Card padding="md" elevation={2} className={styles.heroCard}>
            <Hero
              title="Rent in Belo Horizonte, neighborhood by neighborhood"
              lead="Asking rents and time to rent in six neighborhoods, updated each month."
              actions={
                <>
                  <Button variant="primary" href="#neighborhoods">See neighborhoods</Button>
                  <Button href="#method">How we measure</Button>
                </>
              }
            />
          </Card>
        </section>
        <Card padding="md" elevation={1} className={`${styles.tile} ${styles.headline}`} data-testid="bento-headline">
          <div className={styles.tileHead}>
            <Segmented
              label="Period"
              value={period}
              onChange={(value) => setPeriod(value as Period)}
              options={[
                { value: "month", label: "Month" },
                { value: "year", label: "Year" },
              ]}
            />
          </div>
          <figure className={styles.headChart}>
            <Sparkline data={[...current.series]} tone="bad" width={320} height={120} label={current.chartLabel} className={styles.headSpark} />
            <figcaption className={styles.headNote}>{current.chartLabel}</figcaption>
          </figure>
          <Stat
            size="lg"
            label="Median rent, two-bedroom"
            value={money(current.amount)}
            unit="/month"
            delta={{ value: current.change, trend: current.trend, sentiment: "negative" }}
            description={current.comparison}
          />
        </Card>
        {indicators.map((item, index) => (
          <Card key={item.label} padding="md" elevation={1} className={`${styles.tile} ${styles.third}`} data-testid={`bento-indicator-${index + 1}`}>
            <Stat
              label={item.label}
              value={"money" in item ? money(item.figure) : item.figure}
              unit={item.unit}
              description={item.description}
              chart={<Sparkline data={[...item.trend]} tone={item.tone} width={320} height={40} label={item.chartLabel} className={styles.spark} />}
            />
          </Card>
        ))}
        <Card padding="md" elevation={1} className={`${styles.tile} ${styles.areas}`} data-testid="bento-neighborhoods">
          <section id="neighborhoods" className={styles.article} aria-labelledby="bento-neighborhoods-title">
            <p className={styles.kicker}>Neighborhoods</p>
            <h2 id="bento-neighborhoods-title">Rent in each neighborhood</h2>
            <Table
              className={styles.areaTable}
              caption="Median rent of a two-bedroom home by neighborhood, December 2026"
              rows={neighborhoods}
              rowKey={(row) => row.id}
              columns={
                narrow
                  ? [
                      {
                        key: "name",
                        header: "Neighborhood",
                        cell: (row) => (
                          <span className={styles.areaCell}>
                            {row.name}
                            <span className={styles.areaMeta}>{`${percent(row.change)} in 12 months · ${row.days} days to rent`}</span>
                          </span>
                        ),
                      },
                      { key: "rent", header: "Median rent", align: "num", cell: (row) => money(row.rent) },
                    ]
                  : [
                      { key: "name", header: "Neighborhood", cell: (row) => row.name },
                      { key: "rent", header: "Median rent", align: "num", cell: (row) => money(row.rent) },
                      { key: "change", header: "In 12 months", align: "num", cell: (row) => percent(row.change) },
                      { key: "days", header: "Days to rent", align: "num", cell: (row) => row.days },
                    ]
              }
            />
          </section>
        </Card>
        <Card padding="md" elevation={1} className={`${styles.tile} ${styles.editorial}`} data-testid="bento-editorial">
          <article className={styles.article}>
            <p className={styles.kicker}>Analysis</p>
            <h2>Why rents rose faster in the north zone</h2>
            <p>{analysis}</p>
          </article>
        </Card>
        <Card padding="md" elevation={1} className={`${styles.tile} ${styles.note}`}>
          <section id="method" className={styles.article} aria-label="About this data">
            <p className={styles.kicker}>About this data</p>
            <p>{dataNote}</p>
          </section>
        </Card>
      </main>
    </div>
    </div>
  );
}
