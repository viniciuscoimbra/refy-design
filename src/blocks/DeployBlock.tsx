"use client";
import { useEffect, useState } from "react";
import { Badge, Button, KeyValueEditor, LogViewer, StatusDot, Tabs, useLocale } from "../index";
import type { KeyValuePair, LogEntry, LogGroup } from "../index";
import styles from "./DeployBlock.module.css";

// Fixed start and zone, so times read the same in the preview and in its tests.
const STARTED_AT = Date.parse("2027-01-13T14:02:00-03:00");
const TIME_ZONE = "America/Sao_Paulo";
// One new line every LINE_DELAY ms while the build runs.
const LINE_DELAY = 450;

const steps: LogGroup[] = [
  { id: "clone", title: "Clone repository", meta: "2s" },
  { id: "install", title: "Install dependencies", meta: "18s" },
  { id: "build", title: "Build", meta: "41s" },
  { id: "deploy", title: "Deploy", meta: "6s" },
];

// Build output stays as the tools print it.
const lines: Omit<LogEntry, "time">[] = [
  { group: "clone", level: "info", text: "Cloning repository, branch main, commit 4f2a9c1" },
  { group: "clone", level: "debug", text: "Using cached git objects" },
  { group: "clone", level: "info", text: "\u001b[32m✓\u001b[0m Cloned in 1.8s" },
  { group: "install", level: "info", text: "Running \"npm ci\"" },
  { group: "install", level: "debug", text: "Restored build cache" },
  { group: "install", level: "warn", text: "warn: package \"left-pad\" is deprecated" },
  { group: "install", level: "info", text: "added 812 packages in 17s" },
  { group: "build", level: "info", text: "Running \"npm run build\"" },
  { group: "build", level: "info", text: "\u001b[36mvite\u001b[0m building for production..." },
  { group: "build", level: "debug", text: "Transforming 1,204 modules" },
  { group: "build", level: "warn", text: "Some chunks are larger than 500 kB after minification" },
  { group: "build", level: "info", text: "\u001b[32m✓\u001b[0m 1,204 modules transformed" },
  { group: "build", level: "info", text: "dist/index.html   \u001b[2m0.46 kB\u001b[0m" },
  { group: "build", level: "info", text: "dist/assets/index.js   \u001b[1m\u001b[33m412.30 kB\u001b[0m" },
  { group: "build", level: "info", text: "\u001b[32m✓\u001b[0m built in 38.2s" },
  { group: "deploy", level: "info", text: "Uploading 38 assets" },
  { group: "deploy", level: "info", text: "Assigning domain shop.example.com" },
  { group: "deploy", level: "info", text: "\u001b[32m✓\u001b[0m Deployment ready" },
];
const entries: LogEntry[] = lines.map((line, i) => ({ ...line, time: new Date(STARTED_AT + i * 3500) }));

const variables: KeyValuePair[] = [
  { key: "DATABASE_URL", value: "postgres://shop:example@db.internal:5432/shop" },
  { key: "API_BASE_URL", value: "https://api.example.com", secret: false },
  { key: "SESSION_SECRET", value: "change-me-before-launch" },
  { key: "NODE_ENV", value: "production", secret: false },
];

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function DeployBlock() {
  const locale = useLocale();
  // How many log lines have arrived. With reduced motion the whole log shows at once.
  const [count, setCount] = useState(() => (reducedMotion() ? entries.length : 3));
  const [run, setRun] = useState(0);
  const [tab, setTab] = useState("logs");
  const [env, setEnv] = useState<KeyValuePair[]>(variables);
  const done = count >= entries.length;

  useEffect(() => {
    if (reducedMotion()) {
      setCount(entries.length);
      return;
    }
    // Stands in for the build server: one line at a time until the deploy is ready.
    const timer = window.setInterval(() => {
      setCount((value) => {
        if (value + 1 >= entries.length) window.clearInterval(timer);
        return Math.min(value + 1, entries.length);
      });
    }, LINE_DELAY);
    return () => window.clearInterval(timer);
  }, [run]);

  const arrived = entries.slice(0, count);
  const time = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: TIME_ZONE });
  const stepState = (id: string) => {
    const at = entries.findIndex((entry) => entry.group === id);
    const last = entries.map((entry) => entry.group).lastIndexOf(id);
    if (count > last) return "done";
    return count > at ? "running" : "waiting";
  };

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <div className={styles.heading}>
          <p className={styles.path}>shop-web · Production</p>
          <h1 className={styles.title}>Deploy 4f2a9c1</h1>
          <p className={styles.state} role="status">
            {done ? (
              <Badge tone="success" dot>
                Ready
              </Badge>
            ) : (
              <Badge tone="info" dot>
                Building
              </Badge>
            )}
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          disabled={!done}
          onClick={() => {
            setCount(reducedMotion() ? entries.length : 0);
            setRun((value) => value + 1);
          }}
        >
          Redeploy
        </Button>
      </header>

      <div className={styles.layout}>
        <aside className={styles.details} aria-label="Deploy details">
          <dl className={styles.facts}>
            <div>
              <dt>Branch</dt>
              <dd>main</dd>
            </div>
            <div>
              <dt>Commit</dt>
              <dd>Fix cart totals on phones</dd>
            </div>
            <div>
              <dt>Author</dt>
              <dd>Clara Reis</dd>
            </div>
            <div>
              <dt>Started</dt>
              <dd>{time.format(STARTED_AT)}</dd>
            </div>
            <div>
              <dt>Domain</dt>
              <dd>shop.example.com</dd>
            </div>
          </dl>

          <h2 className={styles.stepsTitle}>Steps</h2>
          <ol className={styles.steps}>
            {steps.map((step) => {
              const state = stepState(step.id);
              return (
                <li key={step.id} className={styles.step} data-state={state}>
                  <StatusDot tone={state === "done" ? "good" : state === "running" ? "info" : "neutral"} pulse={state === "running"} />
                  <span className={styles.stepName}>{step.title}</span>
                  <span className={styles.stepMeta}>{state === "done" ? step.meta : state === "running" ? "Running" : "Waiting"}</span>
                </li>
              );
            })}
          </ol>
        </aside>

        <main className={styles.main}>
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              {
                id: "logs",
                label: "Build log",
                content: <LogViewer label="Build log" entries={arrived} groups={steps} streaming={!done} height={420} timeFormat={{ hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: TIME_ZONE }} />,
              },
              {
                id: "env",
                label: "Environment variables",
                badge: env.length,
                content: <KeyValueEditor label="Environment variables" value={env} onChange={setEnv} allowExport />,
              },
            ]}
          />
        </main>
      </div>
    </div>
  );
}
