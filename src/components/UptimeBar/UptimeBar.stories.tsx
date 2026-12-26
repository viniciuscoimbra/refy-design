import type { Meta, StoryObj } from "@storybook/react";
import { LocaleProvider as PortugueseProvider } from "../../locales/pt";
import { LocaleProvider as SpanishProvider } from "../../locales/es";
import { UptimeBar } from "./UptimeBar";
import type { UptimeDay } from "./UptimeBar";

// Dias fixos terminando em 19/12/2026: a prévia e o teste não mudam com o relógio.
function history(count: number, incidents: Record<number, Omit<UptimeDay, "date">> = {}): UptimeDay[] {
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(2026, 11, 19 - (count - 1 - i));
    const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    return { date, ...(incidents[count - 1 - i] ?? { status: "operational" }) };
  });
}

const api = history(90, {
  3: { status: "partial", uptime: 98.38, note: "Errors on 4% of requests for 23 minutes" },
  21: { status: "maintenance", note: "Database upgrade, announced a week before" },
  40: { status: "degraded", note: "Slow responses in one region" },
  64: { status: "major", uptime: 94.5, note: "API unavailable for 79 minutes" },
});

const meta = {
  id: "components-molecules-uptimebar",
  title: "Components/Molecules/UptimeBar",
  component: UptimeBar,
  tags: ["autodocs"],
  args: { days: api, label: "API", status: "operational" },
} satisfies Meta<typeof UptimeBar>;
export default meta;
type Story = StoryObj<typeof UptimeBar>;

export const Padrao: Story = { name: "Default" };

export const PaginaDeStatus: Story = {
  name: "Status page",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-6)", maxWidth: 760 }}>
      <UptimeBar label="API" status="operational" days={api} />
      <UptimeBar
        label="Dashboard"
        status="degraded"
        days={history(90, { 0: { status: "degraded", note: "Charts load slowly" }, 12: { status: "degraded", uptime: 99.6 } })}
      />
      <UptimeBar label="Webhooks" status="operational" days={history(90)} />
    </div>
  ),
};

export const IncidenteAtual: Story = {
  name: "Ongoing incident",
  args: {
    label: "Payments",
    status: "major",
    days: history(90, { 0: { status: "major", uptime: 91.2, note: "Card payments failing since 14:05" }, 1: { status: "partial", uptime: 99.1 } }),
  },
};

export const SemHistorico: Story = {
  name: "New service",
  args: { label: "Search", status: "operational", days: history(18) },
};

export const TrintaDias: Story = { name: "30 days", args: { range: 30 } };

export const TodosOsEstados: Story = {
  name: "Every status",
  args: {
    label: "Legend",
    status: undefined,
    range: 6,
    responsive: false,
    days: [
      { date: "2026-12-14", status: "operational" },
      { date: "2026-12-15", status: "degraded" },
      { date: "2026-12-16", status: "partial" },
      { date: "2026-12-17", status: "major" },
      { date: "2026-12-18", status: "maintenance" },
      { date: "2026-12-19", status: "nodata" },
    ],
  },
};

export const Idiomas: Story = {
  name: "Languages",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-6)", maxWidth: 760 }}>
      <PortugueseProvider>
        <UptimeBar label="API" status="operational" days={api} />
      </PortugueseProvider>
      <SpanishProvider>
        <UptimeBar label="API" status="operational" days={api} />
      </SpanishProvider>
    </div>
  ),
};
