import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../Button";
import { LogViewer } from "./LogViewer";
import type { LogEntry, LogGroup } from "./LogViewer";

const start = Date.UTC(2026, 10, 20, 14, 2, 0);
const at = (second: number) => new Date(start + second * 1000);

const groups: LogGroup[] = [
  { id: "clone", title: "Clone repository", meta: "2s" },
  { id: "install", title: "Install dependencies", meta: "18s" },
  { id: "build", title: "Build", meta: "41s" },
  { id: "deploy", title: "Deploy", meta: "6s" },
];

const buildEntries: LogEntry[] = [
  { group: "clone", level: "info", text: "Cloning repository, branch main" },
  { group: "clone", level: "debug", text: "Using cached git objects" },
  { group: "clone", level: "info", text: "\u001b[32m✓\u001b[0m Cloned in 1.8s" },
  { group: "install", level: "info", text: "Installing dependencies with npm ci" },
  { group: "install", level: "debug", text: "Restored build cache from the previous deploy" },
  { group: "install", level: "warn", text: "warn: package \"left-pad\" is deprecated, use String.prototype.padStart" },
  { group: "install", level: "info", text: "added 812 packages in 17s" },
  { group: "build", level: "info", text: "Running \"npm run build\"" },
  { group: "build", level: "info", text: "\u001b[36mvite\u001b[0m building for production..." },
  { group: "build", level: "debug", text: "Transforming 1,204 modules" },
  { group: "build", level: "warn", text: "Some chunks are larger than 500 kB after minification" },
  { group: "build", level: "error", text: "Error: Cannot find module './config' imported from src/app.ts" },
  { group: "build", level: "info", text: "Retrying with the fallback configuration" },
  { group: "build", level: "info", text: "\u001b[32m✓\u001b[0m 1,204 modules transformed" },
  { group: "build", level: "info", text: "dist/index.html   \u001b[2m0.46 kB\u001b[0m" },
  { group: "build", level: "info", text: "dist/assets/index.js   \u001b[1m\u001b[33m612.30 kB\u001b[0m" },
  { group: "deploy", level: "info", text: "Uploading 38 files" },
  { group: "deploy", level: "info", text: "Assigning the production domain" },
  { group: "deploy", level: "info", text: "\u001b[32m✓\u001b[0m Deployment ready" },
].map((entry, i) => ({ ...entry, time: at(i * 3) }) as LogEntry);

const meta = {
  id: "components-organisms-logviewer",
  title: "Components/Organisms/LogViewer",
  component: LogViewer,
  tags: ["autodocs"],
  args: { label: "Build log", entries: buildEntries, groups, height: 360 },
} satisfies Meta<typeof LogViewer>;
export default meta;
type Story = StoryObj<typeof LogViewer>;

export const Padrao: Story = { name: "Default" };

const templates: Pick<LogEntry, "level" | "text">[] = [
  { level: "info", text: "GET /api/orders 200 in 42ms" },
  { level: "debug", text: "cache hit for key orders:list" },
  { level: "info", text: "POST /api/checkout 201 in 118ms" },
  { level: "warn", text: "Slow query on orders (812ms)" },
  { level: "info", text: "GET /api/products 200 in 35ms" },
  { level: "error", text: "Error: connection reset by the payment service" },
];
const serverLine = (i: number): LogEntry => ({ ...templates[i % templates.length], time: at(i) });

function StreamingDemo() {
  const [entries, setEntries] = useState<LogEntry[]>(() => Array.from({ length: 40 }, (_, i) => serverLine(i)));
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setEntries((list) => [...list, serverLine(list.length)]), 400);
    return () => clearInterval(timer);
  }, [running]);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
        <Button size="sm" variant={running ? "secondary" : "primary"} onClick={() => setRunning((r) => !r)}>
          {running ? "Stop streaming" : "Start streaming"}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setEntries((list) => [...list, ...Array.from({ length: 30 }, (_, i) => serverLine(list.length + i))])}>
          Add 30 lines
        </Button>
      </div>
      <LogViewer label="Server log" entries={entries} streaming={running} height={320} />
    </div>
  );
}
export const AoVivo: Story = { name: "Streaming", render: () => <StreamingDemo /> };

const manyLines = Array.from({ length: 5000 }, (_, i) => {
  const t = templates[i % templates.length];
  return `${t.level === "error" ? "ERROR" : t.level === "warn" ? "WARN" : t.level === "debug" ? "DEBUG" : "INFO"} ${t.text}`;
});
export const MilharesDeLinhas: Story = {
  name: "Thousands of lines",
  args: { label: "Request log", entries: undefined, groups: undefined, lines: manyLines, height: 420 },
};

const ansiLines = [
  "\u001b[1mTest suite\u001b[0m",
  "\u001b[32m  ✓ renders the header\u001b[0m \u001b[2m(12 ms)\u001b[0m",
  "\u001b[32m  ✓ opens the menu with the keyboard\u001b[0m \u001b[2m(31 ms)\u001b[0m",
  "\u001b[31m  ✗ saves the draft\u001b[0m",
  "\u001b[31m    Expected: \"Saved\"\u001b[0m",
  "\u001b[32m    Received: \"Saving\"\u001b[0m",
  "\u001b[33mwarn\u001b[0m 1 test was skipped",
  "\u001b[41m\u001b[37m FAIL \u001b[0m 1 failed, 2 passed, 3 total",
];
export const CoresAnsi: Story = {
  name: "ANSI colors",
  args: { label: "Test output", entries: undefined, groups: undefined, lines: ansiLines, height: 260 },
};

export const QuebraDeLinha: Story = {
  name: "Wrapped lines",
  args: {
    label: "Build log",
    groups: undefined,
    defaultWrap: true,
    showTimestamps: false,
    defaultLevels: ["info", "warn", "error"],
    entries: [
      { level: "info", text: "Starting the build of the documentation site with the default theme and every locale enabled" },
      { level: "debug", text: "Reading the configuration file" },
      { level: "warn", text: "The image docs/hero.png is 2.4 MB; images over 1 MB slow down the first visit on mobile connections. Consider compressing it." },
      { level: "error", text: "Error: the page /guides/start links to /guides/setup, which does not exist. Fix the link or add the page before publishing." },
      { level: "info", text: "Build finished with 1 error and 1 warning" },
    ],
  },
};

function SelectDemo() {
  const lines = Array.from({ length: 40 }, (_, i) => serverLine(i));
  const [selected, setSelected] = useState<number | undefined>(6);
  const entry = selected ? lines[selected - 1] : undefined;
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <LogViewer label="Server log" entries={lines} height={260} selectedLine={selected} onLineSelect={setSelected} />
      <p style={{ margin: 0 }}>{entry ? `Line ${selected}: ${entry.level} ${entry.text}` : "Choose a line"}</p>
    </div>
  );
}

export const LinhaSelecionavel: Story = { name: "Selectable line", render: () => <SelectDemo /> };

/** Only three level filters, with "Critical" in place of "Error". */
export const FiltrosProprios: Story = {
  name: "Own level filters",
  args: { label: "Server log", levelFilters: ["info", "warn", "error"], levelLabels: { error: "Critical" }, height: 260 },
};
