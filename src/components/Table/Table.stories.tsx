import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { PageHeader } from "../PageHeader";
import { Stack } from "../Stack";
import { Table } from "./Table";
import type { Column } from "./Table";

interface Invoice {
  number: string;
  date: string;
  isoDate: string;
  description: string;
  status: "Paid" | "Pending" | "Closed";
  price: string;
  amount: number;
}

const rows: Invoice[] = [
  ["DOC-2026-0512", "May 02, 2026", "2026-05-02", "Team Pro plan", "Paid", 2388],
  ["DOC-2026-0488", "Apr 28, 2026", "2026-04-28", "2,000 credits pack", "Paid", 299],
  ["DOC-2026-0441", "Apr 17, 2026", "2026-04-17", "Individual plan", "Pending", 149],
  ["DOC-2026-0398", "Apr 02, 2026", "2026-04-02", "Monthly subscription", "Paid", 199],
  ["DOC-2026-0312", "Mar 14, 2026", "2026-03-14", "Extra credits", "Paid", 79],
  ["DOC-2026-0277", "Mar 03, 2026", "2026-03-03", "Team Starter plan", "Closed", 948],
  ["DOC-2026-0204", "Feb 21, 2026", "2026-02-21", "Monthly subscription", "Paid", 199],
  ["DOC-2026-0182", "Feb 08, 2026", "2026-02-08", "Message pack", "Pending", 59],
  ["DOC-2026-0121", "Jan 19, 2026", "2026-01-19", "Individual plan", "Paid", 149],
  ["DOC-2025-1192", "Dec 18, 2025", "2025-12-18", "Extra credits", "Paid", 79],
  ["DOC-2025-1161", "Dec 05, 2025", "2025-12-05", "Monthly subscription", "Closed", 199],
  ["DOC-2025-1102", "Nov 02, 2025", "2025-11-02", "Team Pro plan", "Paid", 2388],
].map(([number, date, isoDate, description, status, amount]) => ({
  number: String(number),
  date: String(date),
  isoDate: String(isoDate),
  description: String(description),
  status: status as Invoice["status"],
  amount: Number(amount),
  price: Number(amount).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
}));

const columns: Column<Invoice>[] = [
  { key: "number", header: "Number", sortable: true, cell: (row) => <code>{row.number}</code> },
  { key: "date", header: "Date", sortable: true, sortValue: (row) => row.isoDate, filterable: true, filterValue: (row) => row.isoDate.slice(0, 4), cell: (row) => row.date },
  { key: "description", header: "Description", filterable: true, cell: (row) => row.description },
  { key: "status", header: "Status", sortable: true, filterable: true, cell: (row) => <Badge tone={row.status === "Paid" ? "success" : row.status === "Pending" ? "warn" : "neutral"}>{row.status}</Badge> },
  { key: "value", header: "Amount", align: "num", sortable: true, sortValue: (row) => row.amount, filterable: true, filterValue: (row) => (row.amount >= 1000 ? "≥ R$ 1.000" : "< R$ 1.000"), cell: (row) => row.price },
];

const meta = {
  id: "components-organisms-table",
  title: "Components/Organisms/Table",
  component: Table,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Canonical Data Table: combines search, facets, sorting, pagination and a rows-per-page selector. `loading`, `error` and `empty` are mutually exclusive states; interactive rows respond to click, Enter and Space. Wide content scrolls inside its own container.",
      },
    },
  },
  argTypes: {
    columns: { control: false }, rows: { control: false }, rowKey: { control: false },
    rowLabel: { control: false }, searchMatch: { control: false }, pagination: { control: false },
    empty: { control: "text" }, searchable: { control: "boolean" }, searchPlaceholder: { control: "text" },
    loading: { control: "boolean" }, error: { control: "text" }, onRowClick: { action: "row-click" },
  },
} satisfies Meta<typeof Table>;
export default meta;

type Story = StoryObj<typeof Table>;

/** Faithful composition: search, four facets, sorting, pagination and actionable rows. */
export const DataTable: Story = {
  render: (args) => {
    const [selected, setSelected] = useState("No invoice open.");
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <Table
          {...args}
          caption="Account invoices"
          searchable
          searchPlaceholder="Search invoices…"
          columns={columns}
          rows={rows}
          rowKey={(row: Invoice) => row.number}
          rowLabel={(row: Invoice) => `Open invoice ${row.number}`}
          onRowClick={(row: Invoice) => setSelected(`Invoice ${row.number} opened.`)}
          pagination={{ pageSize: 5, pageSizeOptions: [5, 10, 20] }}
          minTableWidth={760}
        />
        <p aria-live="polite" style={{ margin: 0 }}>{selected}</p>
      </div>
    );
  },
};

/** The same component switches loading → real content. */
export const Loading: Story = {
  render: (args) => {
    const [loading, setLoading] = useState(true);
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <Button size="sm" style={{ justifySelf: "start" }} onClick={() => setLoading((value) => !value)}>
          {loading ? "Finish loading" : "Load again"}
        </Button>
        <Table {...args} caption="Invoices loading" columns={columns} rows={rows.slice(0, 4)} rowKey={(row: Invoice) => row.number} loading={loading} />
      </div>
    );
  },
};

/** Retry removes the error and reveals the rows. */
export const Erro: Story = { name: "Error",
  render: (args) => {
    const [failed, setFailed] = useState(true);
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <Table
          {...args}
          caption="Invoices that failed to load"
          columns={columns}
          rows={rows.slice(0, 3)}
          rowKey={(row: Invoice) => row.number}
          error={failed ? "The invoices could not be loaded." : undefined}
        />
        {failed && <Button size="sm" style={{ justifySelf: "start" }} onClick={() => setFailed(false)}>Try again</Button>}
      </div>
    );
  },
};

/** No rows: a neutral empty state, without an orange surface. */
export const Vazia: Story = { name: "Empty",
  render: (args) => <Table {...args} caption="No invoices" columns={columns} rows={[]} rowKey={(row: Invoice) => row.number} empty="No invoices yet." />,
};

/** Extreme columns and texts stay readable with local horizontal scrolling. */
export const ConteudoLongo: Story = { name: "Long content",
  render: (args) => (
    <div style={{ maxWidth: 620 }}>
      <Table
        {...args}
        caption="Invoice with long content"
        columns={[
          ...columns.slice(0, 3),
          { key: "note", header: "Detailed operational note", width: "420px", cell: () => "Reconciliation pending after the billing owner changed and the organization's charge was reprocessed automatically." },
          ...columns.slice(3),
        ]}
        rows={rows.slice(0, 3)}
        rowKey={(row: Invoice) => row.number}
        minTableWidth={1180}
      />
    </div>
  ),
};

/** Checkbox per row and in the header; the header checks every filtered row and turns indeterminate when only some are checked. */
export const Selecionavel: Story = { name: "Row selection",
  render: (args) => {
    const [checked, setChecked] = useState<string[]>([]);
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <Button size="sm" style={{ justifySelf: "start" }} disabled={checked.length === 0}>
          Download selected ({checked.length})
        </Button>
        <Table
          {...args}
          caption="Invoices to download"
          columns={columns}
          rows={rows.slice(0, 5)}
          rowKey={(row: Invoice) => row.number}
          rowLabel={(row: Invoice) => `invoice ${row.number}`}
          selectable
          selectedKeys={checked}
          onSelectionChange={setChecked}
        />
      </div>
    );
  },
};

/** `rowTone` tints the whole row and marks its start, such as pending invoices in `warn`. */
export const TomDaLinha: Story = { name: "Row tone",
  render: (args) => (
    <Table
      {...args}
      caption="Invoices with pending ones flagged"
      columns={columns}
      rows={rows.slice(0, 6)}
      rowKey={(row: Invoice) => row.number}
      rowTone={(row: Invoice) => (row.status === "Pending" ? "warn" : undefined)}
    />
  ),
};

/** A table on a whole page: the page title and its action go in `PageHeader` (`title`, `lead`, `actions`), never in a loose `h1` or a header row of your own above the table. On the real page the wrapper is a `Stack` with `as="main"`; inside the docs it is a section, so the page keeps one `main`. */
export const TabelaNaPagina: Story = { name: "Table on a whole page",
  render: () => {
    type Shipment = { code: string; destination: string; carrier: string; eta: string };
    const shipments: Shipment[] = [
      { code: "SHP-1042", destination: "Lisbon", carrier: "North Freight", eta: "Jan 08, 2027" },
      { code: "SHP-1043", destination: "Porto", carrier: "Blue Line", eta: "Jan 05, 2027" },
      { code: "SHP-1044", destination: "Faro", carrier: "North Freight", eta: "Jan 11, 2027" },
    ];
    return (
      <Stack as="section" gap="lg">
        <PageHeader
          title="Shipments"
          lead="3 on the way"
          actions={<Button variant="primary">New shipment</Button>}
        />
        <Table
          caption="Shipments on the way"
          minTableWidth={560}
          columns={[
            { key: "code", header: "Code", cell: (row: Shipment) => row.code },
            { key: "destination", header: "Destination", cell: (row: Shipment) => row.destination },
            { key: "carrier", header: "Carrier", cell: (row: Shipment) => row.carrier },
            { key: "eta", header: "Arrives", sortable: true, cell: (row: Shipment) => row.eta },
          ]}
          rows={shipments}
          rowKey={(row: Shipment) => row.code}
        />
      </Stack>
    );
  },
};
