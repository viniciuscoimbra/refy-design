import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { DataGrid } from "./DataGrid";
import type { DataGridCellChange, DataGridColumn } from "./DataGrid";

const meta = {
  id: "components-organisms-datagrid",
  title: "Components/Organisms/DataGrid",
  component: DataGrid,
  tags: ["autodocs"],
  decorators: [(Story) => <div style={{ maxWidth: 920 }}><Story /></div>],
} satisfies Meta<typeof DataGrid>;
export default meta;
type Story = StoryObj<typeof DataGrid>;

type Product = { id: string; name: string; sku: string; category: string | null; price: number | null; stock: number | null; active: boolean; restock: string | null };

const products: Product[] = [
  { id: "p1", name: "Desk lamp", sku: "LMP-001", category: "lighting", price: 49.9, stock: 120, active: true, restock: "2027-01-15" },
  { id: "p2", name: "Oak shelf", sku: "SHF-014", category: "furniture", price: 189, stock: 12, active: true, restock: "2027-02-03" },
  { id: "p3", name: "Wool rug", sku: "RUG-220", category: "textiles", price: 320, stock: 0, active: false, restock: null },
  { id: "p4", name: "Ceramic vase", sku: "VAS-031", category: "decor", price: 35.5, stock: 64, active: true, restock: "2027-01-28" },
  { id: "p5", name: "Linen curtain", sku: "CRT-107", category: "textiles", price: 78, stock: 30, active: true, restock: null },
];

const columns: DataGridColumn<Product>[] = [
  { key: "name", header: "Product", required: true, width: 180 },
  { key: "sku", header: "SKU", readOnly: true, width: 110 },
  {
    key: "category",
    header: "Category",
    type: "select",
    width: 140,
    options: [
      { value: "lighting", label: "Lighting" },
      { value: "furniture", label: "Furniture" },
      { value: "textiles", label: "Textiles" },
      { value: "decor", label: "Decor" },
    ],
  },
  {
    key: "price",
    header: "Price",
    type: "number",
    width: 120,
    format: { style: "currency", currency: "USD" },
    validate: (value) => (typeof value === "number" && value < 0 ? "Price can't be negative." : undefined),
  },
  {
    key: "stock",
    header: "Stock",
    type: "number",
    width: 100,
    validate: (value) => (typeof value === "number" && !Number.isInteger(value) ? "Use a whole number." : undefined),
  },
  { key: "active", header: "Active", type: "checkbox", width: 90 },
  { key: "restock", header: "Restock", type: "date", width: 150 },
];

/** Edits arrive in `onRowsChange` with the cells that changed; the last batch shows below the grid. */
function Inventory({ initial = products, ...props }: { initial?: Product[]; stickyFirstColumn?: boolean; maxHeight?: number; readOnly?: boolean }) {
  const [rows, setRows] = useState(initial);
  const [last, setLast] = useState<DataGridCellChange[]>([]);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <DataGrid
        label="Inventory"
        columns={columns}
        rows={rows}
        getRowId={(row) => row.id}
        onRowsChange={(next, changes) => {
          setRows(next);
          setLast(changes);
        }}
        {...props}
      />
      <p style={{ margin: 0 }}>
        {last.length ? `Last change: ${last.length} ${last.length === 1 ? "cell" : "cells"}` : "No changes yet"}
      </p>
    </div>
  );
}

/** Spreadsheet keys: arrows move, Enter, F2 or typing edits, Enter saves and moves down, Tab saves and moves right, Esc cancels, Delete clears. Copy and paste work with any spreadsheet. */
export const Padrao: Story = {
  name: "Default",
  render: () => <Inventory />,
};

const errorRows: Product[] = [
  { ...products[0], price: -12 },
  { ...products[1], name: "" },
  { ...products[2], stock: 2.5 },
  products[3],
];

/** Each invalid cell is marked and its message is read with it; the message of the active cell shows under the grid. */
export const Validacao: Story = {
  name: "Validation",
  render: () => <Inventory initial={errorRows} />,
};

const manyRows: Product[] = Array.from({ length: 40 }, (_, index) => {
  const base = products[index % products.length];
  return { ...base, id: `row-${index + 1}`, sku: `${base.sku.slice(0, 4)}${String(100 + index)}`, name: `${base.name} ${index + 1}` };
});

/** With `maxHeight` the header stays in place while the rows scroll, and `stickyFirstColumn` keeps the product names in view sideways. */
export const CabecalhoFixo: Story = {
  name: "Fixed header and first column",
  render: () => (
    <div style={{ maxWidth: 560 }}>
      <Inventory initial={manyRows} maxHeight={320} stickyFirstColumn />
    </div>
  ),
};

/** `readOnly` keeps selection and copy but turns off editing, clearing and pasting. */
export const SomenteLeitura: Story = {
  name: "Read-only",
  render: () => <Inventory readOnly />,
};

type Task = { id: string; task: string; owner: string; hours: number | null; done: boolean };
const tasks: Task[] = [
  { id: "t1", task: "Write the release notes", owner: "Sam", hours: 3, done: false },
  { id: "t2", task: "Review the pricing page", owner: "Ada", hours: 1.5, done: true },
  { id: "t3", task: "Prepare the demo data", owner: "Lee", hours: 4, done: false },
];

/** Only `onCellChange`: the grid keeps the edits itself and reports each cell. */
function TaskList() {
  const [log, setLog] = useState("Edit a cell");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", maxWidth: 560 }}>
      <DataGrid
        label="Tasks"
        rows={tasks}
        getRowId={(row) => row.id}
        columns={[
          { key: "task", header: "Task" },
          { key: "owner", header: "Owner", width: 110 },
          { key: "hours", header: "Hours", type: "number", width: 90 },
          { key: "done", header: "Done", type: "checkbox", width: 80 },
        ]}
        onCellChange={(change) => setLog(`${change.columnKey} changed in ${change.rowId}`)}
      />
      <p style={{ margin: 0 }}>{log}</p>
    </div>
  );
}

/** Only `onCellChange`: the grid keeps the edits itself and reports each cell. */
export const Simples: Story = {
  name: "Simple list",
  render: () => <TaskList />,
};

const sortableColumns: DataGridColumn<Product>[] = columns.map((column) => (column.key === "sku" ? column : { ...column, sortable: true }));

/** Selected rows and the sort come back in `onSelectionChange` and `onSortChange`; the line below the grid shows them. */
function SortAndSelect() {
  const [rows, setRows] = useState(products);
  const [selected, setSelected] = useState<string[]>(["p2"]);
  const [sortText, setSortText] = useState("Price, ascending");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <DataGrid
        label="Inventory"
        columns={sortableColumns}
        rows={rows}
        getRowId={(row) => row.id}
        onRowsChange={(next) => setRows(next)}
        defaultSort={{ columnKey: "price", direction: "ascending" }}
        onSortChange={(sort) => setSortText(sort ? `${columns.find((column) => column.key === sort.columnKey)?.header}, ${sort.direction}` : "Original order")}
        selectable
        selectedKeys={selected}
        onSelectionChange={setSelected}
      />
      <p style={{ margin: 0 }}>
        {`Sorted by ${sortText}. ${selected.length} ${selected.length === 1 ? "row" : "rows"} selected`}
      </p>
    </div>
  );
}

/**
 * The header of a `sortable` column sorts ascending, descending, then back to the original order. The
 * order is taken when you sort: editing a price keeps the row in place. `selectable` adds a checkbox
 * to each row, toggled by click or by Space on its cell, and one in the header for every row.
 */
export const OrdenarSelecionar: Story = {
  name: "Sort and select rows",
  render: () => <SortAndSelect />,
};

/** With `resizableColumns`, drag the edge of a header, or focus it and use the arrow keys (Shift for bigger steps, Home for the narrowest). */
export const ColunasRedimensionaveis: Story = {
  name: "Resizable columns",
  render: () => (
    <DataGrid
      label="Tasks"
      rows={tasks}
      getRowId={(row) => row.id}
      resizableColumns
      columns={[
        { key: "task", header: "Task", width: 240 },
        { key: "owner", header: "Owner", width: 120 },
        { key: "hours", header: "Hours", type: "number", width: 100 },
        { key: "done", header: "Done", type: "checkbox", width: 90 },
      ]}
    />
  ),
};
