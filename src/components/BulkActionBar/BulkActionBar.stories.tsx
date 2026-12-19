import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "../Checkbox";
import { Table } from "../Table";
import { BulkActionBar } from "./BulkActionBar";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const actions = [
  { id: "archive", label: "Archive", icon: icon("M3 7h18M5 7v12h14V7M9 11h6") },
  { id: "label", label: "Label", icon: icon("M3 12V4h8l10 10-8 8z") },
  { id: "move", label: "Move to", icon: icon("M3 7h6l2 2h10v10H3z") },
  { id: "read", label: "Mark as read" },
  { id: "delete", label: "Delete", tone: "danger" as const, icon: icon("M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13") },
];

const meta = {
  id: "components-molecules-bulkactionbar",
  title: "Components/Molecules/BulkActionBar",
  component: BulkActionBar,
  tags: ["autodocs"],
  args: { count: 3, total: 48, actions, onAction: () => {}, onClear: () => {}, onSelectAll: () => {} },
} satisfies Meta<typeof BulkActionBar>;
export default meta;
type Story = StoryObj<typeof BulkActionBar>;

export const Padrao: Story = { name: "Default" };

interface File { id: string; name: string; owner: string; size: string }
const files: File[] = [
  { id: "1", name: "Q4 report.pdf", owner: "Ana", size: "2.4 MB" },
  { id: "2", name: "Brand guide.fig", owner: "Bruno", size: "18 MB" },
  { id: "3", name: "Invoices 2026.xlsx", owner: "Clara", size: "640 KB" },
  { id: "4", name: "Launch plan.docx", owner: "Ana", size: "120 KB" },
  { id: "5", name: "Team photo.jpg", owner: "Bruno", size: "4.1 MB" },
];

export const ComTabela: Story = {
  name: "With Table",
  render: () => {
    const [rows, setRows] = useState(files);
    const [selected, setSelected] = useState<string[]>(["1", "3"]);
    const tableRef = useRef<HTMLDivElement>(null);
    const toggle = (id: string) => setSelected((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
    const all = selected.length === rows.length && rows.length > 0;
    return (
      <div style={{ display: "grid", gap: "var(--space-3)" }}>
        <BulkActionBar
          count={selected.length}
          total={rows.length}
          actions={actions.slice(0, 3).concat(actions[4])}
          onSelectAll={() => setSelected(rows.map((row) => row.id))}
          onClear={() => setSelected([])}
          onAction={(id) => {
            if (id === "delete") setRows((list) => list.filter((row) => !selected.includes(row.id)));
            setSelected([]);
          }}
          returnFocusRef={tableRef}
        />
        <div ref={tableRef} tabIndex={-1} aria-label="Files">
          <Table
            caption="Files"
            rowKey={(row) => row.id}
            rows={rows}
            columns={[
              {
                key: "pick",
                width: "44px",
                header: <Checkbox aria-label="Select all files" checked={all} onChange={() => setSelected(all ? [] : rows.map((row) => row.id))} />,
                cell: (row) => <Checkbox aria-label={`Select ${row.name}`} checked={selected.includes(row.id)} onChange={() => toggle(row.id)} />,
              },
              { key: "name", header: "Name", cell: (row) => row.name },
              { key: "owner", header: "Owner", cell: (row) => row.owner },
              { key: "size", header: "Size", align: "num", cell: (row) => row.size },
            ]}
          />
        </div>
      </div>
    );
  },
};

export const Flutuante: Story = {
  name: "Floating",
  args: { placement: "floating", count: 12, total: 240 },
  parameters: { layout: "fullscreen" },
  decorators: [(Story) => <div style={{ minHeight: 220 }}><Story /></div>],
};
