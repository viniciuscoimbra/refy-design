"use client";
import { useEffect, useState } from "react";
import {
  AreaChart,
  BarChart,
  DonutChart,
  LineChart,
  Segmented,
  Select,
  Sparkline,
  Switch,
  useLocale,
} from "../index";
import styles from "./blocks.module.css";
const labels = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const visits = [186, 305, 237, 273, 209, 314, 390, 450, 370, 520, 600, 680];
const downloads = [80, 200, 120, 190, 130, 210, 240, 280, 200, 300, 390, 420];
export function ChartExplorer() {
  const locale = useLocale();
  const [kind, setKind] = useState("area"),
    [period, setPeriod] = useState("all"),
    [curve, setCurve] = useState<"smooth" | "linear" | "step">("smooth"),
    [stacked, setStacked] = useState(false);
  // Below 480 px twelve month names touched or overlapped on the x axis: every other one is shown,
  // and each point still says its month.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(max-width: 480px)");
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const count = period === "quarter" ? 3 : period === "semester" ? 6 : 12;
  const data = visits.slice(-count),
    secondary = downloads.slice(-count),
    ticks = labels.slice(-count),
    axis = narrow && count > 6 ? ticks.map((label, index) => (index % 2 === 0 ? label : "")) : ticks;
  // With no data the chart gives way to the empty state; the app reaches it when the account has no visits yet.
  const empty = data.length === 0;
  const series = [
    { name: "Views", data, tone: "primary" as const },
    { name: "Downloads", data: secondary, tone: "info" as const },
  ];
  return (
    <section className={styles.stack} aria-label="Chart explorer">
      <Segmented
        label="Chart type"
        value={kind}
        onChange={setKind}
        options={[
          { value: "area", label: "Area" },
          { value: "line", label: "Line" },
          { value: "bar", label: "Bars" },
          { value: "donut", label: "Distribution" },
          { value: "spark", label: "Trend" },
        ]}
      />
      <div className={styles.chartPanel}>
        <header className={styles.chartHeader}>
          <div>
            <h3>Library activity</h3>
            <p>Views and downloads over the period.</p>
          </div>
          <Select
            label="Chart period"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option value="quarter">Last 3 months</option>
            <option value="semester">Last 6 months</option>
            <option value="all">Last 12 months</option>
          </Select>
        </header>
        {kind === "area" ? (
          <AreaChart
            title="Views and downloads"
            showTitle={false}
            label="Library activity"
            series={series}
            xLabels={axis}
            pointLabels={ticks}
            curve={curve}
            stacked={stacked}
            showLegend
          />
        ) : kind === "line" ? (
          <LineChart
            title="Views and downloads"
            showTitle={false}
            label="Library activity"
            series={series}
            xLabels={axis}
            pointLabels={ticks}
            curve={curve}
            area={false}
            showLegend
          />
        ) : kind === "bar" ? (
          <BarChart
            title="Views per month"
            showTitle={false}
            label="Views per month"
            items={data.map((value, index) => ({ label: ticks[index], value }))}
          />
        ) : kind === "donut" ? (
          empty ? (
            <p role="status">No data for this period.</p>
          ) : (
            <DonutChart
              label="Activity distribution"
              caption="Interactions"
              centerLabel={(
                data.reduce((a, b) => a + b, 0) +
                secondary.reduce((a, b) => a + b, 0)
              ).toLocaleString(locale)}
              segments={[
                {
                  label: "Views",
                  value: data.reduce((a, b) => a + b, 0),
                  tone: "primary",
                },
                {
                  label: "Downloads",
                  value: secondary.reduce((a, b) => a + b, 0),
                  tone: "info",
                },
              ]}
            />
          )
        ) : (
          <div className={styles.trend}>
            {/* The trend says the number it shows: before, a bare line and a raw list of values. */}
            <p className={styles.trendValue}>
              <strong>{(data[data.length - 1] ?? 0).toLocaleString(locale)}</strong>
              {` views in ${ticks[ticks.length - 1]}`}
            </p>
            <p className={styles.meta}>
              {data.length > 1
                ? `${data[data.length - 1] >= data[0] ? "Up" : "Down"} ${Math.abs(Math.round(((data[data.length - 1] - data[0]) / data[0]) * 100))}% since ${ticks[0]}`
                : "No data for this period."}
            </p>
            <Sparkline label={`Views from ${ticks[0]} to ${ticks[ticks.length - 1]}`} data={data} width={320} height={80} />
            <p className={styles.trendEnds} aria-hidden="true">
              <span>{ticks[0]}</span>
              <span>{ticks[ticks.length - 1]}</span>
            </p>
          </div>
        )}
        {(kind === "area" || kind === "line") && (
          <div className={styles.controls}>
            <Select
              label="Stroke"
              value={curve}
              onChange={(event) => setCurve(event.target.value as typeof curve)}
            >
              <option value="smooth">Smooth</option>
              <option value="linear">Linear</option>
              <option value="step">Steps</option>
            </Select>
            {kind === "area" && (
              <Switch
                label="Stack series"
                checked={stacked}
                onChange={(event) => setStacked(event.target.checked)}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
