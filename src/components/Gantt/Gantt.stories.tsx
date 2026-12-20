import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Gantt } from "./Gantt";
import type { GanttItem } from "./Gantt";

const roadmap: GanttItem[] = [
  { id: "research", label: "User research", start: "2027-01-11", end: "2027-01-29", group: "Design", progress: 100, status: "done", owner: "Ana" },
  { id: "wireframes", label: "Wireframes", start: "2027-01-25", end: "2027-02-12", group: "Design", progress: 100, status: "done", owner: "Bruno", dependsOn: ["research"] },
  { id: "visual", label: "Visual design", start: "2027-02-08", end: "2027-03-05", group: "Design", progress: 80, status: "at-risk", owner: "Clara", dependsOn: ["wireframes"] },
  { id: "api", label: "Payments API", start: "2027-02-01", end: "2027-03-19", group: "Build", progress: 55, status: "on-track", owner: "Diego" },
  { id: "app", label: "Mobile app", start: "2027-02-22", end: "2027-04-16", group: "Build", progress: 30, status: "late", owner: "Eva", dependsOn: ["visual"] },
  { id: "beta", label: "Beta launch", start: "2027-03-03", end: "2027-03-21", group: "Launch", progress: 60, status: "late", owner: "Fábio", dependsOn: ["api"] },
  { id: "public", label: "Public launch", start: "2027-04-30", end: "2027-04-30", group: "Launch", milestone: true, status: "planned", dependsOn: ["app", "beta"] },
];

const meta = {
  id: "components-organisms-gantt",
  title: "Components/Organisms/Gantt",
  component: Gantt,
  tags: ["autodocs"],
  args: { items: roadmap, today: "2027-03-12", label: "Product roadmap" },
} satisfies Meta<typeof Gantt>;
export default meta;
type Story = StoryObj<typeof Gantt>;

export const Padrao: Story = { name: "Default" };

export const PorSemana: Story = {
  name: "By week",
  args: { scale: "week" },
};

export const PorTrimestre: Story = {
  name: "By quarter",
  args: {
    scale: "quarter",
    items: [
      { id: "q-search", label: "New search", start: "2027-01-04", end: "2027-03-26", progress: 100, status: "done", owner: "Ana" },
      { id: "q-checkout", label: "One-page checkout", start: "2027-02-15", end: "2027-06-25", progress: 40, status: "on-track", owner: "Diego", dependsOn: ["q-search"] },
      { id: "q-loyalty", label: "Loyalty program", start: "2027-05-03", end: "2027-09-24", progress: 10, status: "at-risk", owner: "Clara" },
      { id: "q-ga", label: "General availability", start: "2027-10-01", end: "2027-10-01", milestone: true, status: "planned", dependsOn: ["q-checkout", "q-loyalty"] },
    ],
  },
};

function OpenItemDemo() {
  const [open, setOpen] = useState<GanttItem | null>(null);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <Gantt items={roadmap} today="2027-03-12" label="Product roadmap" defaultCollapsed={["Design"]} onItemClick={setOpen} selectedId={open?.id} />
      <p role="status" style={{ margin: 0, color: "var(--ink-2)" }}>
        {open ? `Opened: ${open.label}` : "Click a row or press Enter to open an item."}
      </p>
    </div>
  );
}
export const AbrirItem: Story = { name: "Open an item", render: () => <OpenItemDemo /> };

export const SemGrupos: Story = {
  name: "Without groups",
  args: {
    items: [
      { id: "s-copy", label: "Write the copy", start: "2027-03-01", end: "2027-03-10", progress: 100, status: "done" },
      { id: "s-photos", label: "Product photos", start: "2027-03-08", end: "2027-03-19", progress: 50, status: "on-track" },
      { id: "s-page", label: "Landing page", start: "2027-03-15", end: "2027-03-31", progress: 0, status: "planned", dependsOn: ["s-copy", "s-photos"] },
    ],
    scale: "week",
  },
};

export const Celular: Story = {
  name: "Phone",
  render: (args) => (
    <div style={{ maxWidth: 375 }}>
      <Gantt {...args} />
    </div>
  ),
};

export const NomesLongos: Story = {
  name: "Long names on a phone",
  args: {
    label: "Release plan",
    items: [
      { id: "l-interviews", label: "Customer interviews round", start: "2027-02-01", end: "2027-02-19", group: "Discovery and research", progress: 100, status: "done", owner: "Ana" },
      { id: "l-a11y", label: "Accessibility review of checkout", start: "2027-02-15", end: "2027-03-12", group: "Discovery and research", progress: 70, status: "on-track", owner: "Bruno", dependsOn: ["l-interviews"] },
      { id: "l-system", label: "Design system update", start: "2027-03-01", end: "2027-03-26", group: "Build", progress: 40, status: "at-risk", owner: "Clara" },
      { id: "l-offline", label: "Offline mode for the mobile app", start: "2027-03-08", end: "2027-04-23", group: "Build", progress: 20, status: "late", owner: "Diego", dependsOn: ["l-a11y"] },
      { id: "l-release", label: "Public release", start: "2027-04-30", end: "2027-04-30", group: "Build", milestone: true, status: "planned", dependsOn: ["l-offline"] },
    ],
  },
  render: (args) => (
    <div style={{ maxWidth: 375 }}>
      <Gantt {...args} />
    </div>
  ),
};
