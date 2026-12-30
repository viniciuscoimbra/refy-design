"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, DataGrid, Input, useCurrency, useLocale } from "../index";
import type { DataGridColumn } from "../index";
import styles from "./SpreadsheetBlock.module.css";

type Order = {
  id: string;
  item: string;
  supplier: string;
  price: number | null;
  quantity: number | null;
  stage: string | null;
  arrives: string | null;
  paid: boolean;
};


const start: Order[] = [
  { id: "o1", item: "Office chair", supplier: "Casa Norte", price: 899, quantity: 6, stage: "received", arrives: "2027-01-08", paid: true },
  { id: "o2", item: "Standing desk", supplier: "Casa Norte", price: 2150, quantity: 3, stage: "shipped", arrives: "2027-01-15", paid: true },
  { id: "o3", item: "Monitor 27\"", supplier: "Tela Viva", price: 1480, quantity: 8, stage: "ordered", arrives: "2027-01-22", paid: false },
  { id: "o4", item: "Desk lamp", supplier: "Lume Design", price: 189.9, quantity: 10, stage: "received", arrives: "2027-01-06", paid: true },
  { id: "o5", item: "Headset", supplier: "Som Claro", price: 420, quantity: 12, stage: "late", arrives: "2027-01-12", paid: false },
  { id: "o6", item: "Whiteboard", supplier: "Lume Design", price: 310, quantity: 2, stage: "draft", arrives: null, paid: false },
];

// On a phone the first two columns are narrower, so the price column shows its edge past the frame:
// at full width the supplier column ended exactly at the screen edge and nothing looked cut.
const columnsIn = (currency: string, narrow: boolean): DataGridColumn<Order>[] => [
  { key: "item", header: "Item", required: true, width: narrow ? 150 : 200 },
  { key: "supplier", header: "Supplier", width: narrow ? 120 : 150 },
  {
    key: "price",
    header: "Unit price",
    type: "number",
    width: 140,
    format: { style: "currency", currency },
    validate: (value) => (typeof value === "number" && value < 0 ? "Price can't be negative." : undefined),
  },
  {
    key: "quantity",
    header: "Qty",
    type: "number",
    width: 90,
    validate: (value) => (typeof value === "number" && !Number.isInteger(value) ? "Use a whole number." : undefined),
  },
  {
    key: "stage",
    header: "Status",
    type: "select",
    width: 150,
    options: [
      { value: "draft", label: "Draft" },
      { value: "ordered", label: "Ordered" },
      { value: "shipped", label: "Shipped" },
      { value: "received", label: "Received" },
      { value: "late", label: "Late" },
    ],
  },
  { key: "arrives", header: "Arrives", type: "date", width: 150 },
  { key: "paid", header: "Paid", type: "checkbox", width: 90 },
];

const searchIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export function SpreadsheetBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(max-width: 640px)");
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener?.("change", sync);
    return () => query.removeEventListener?.("change", sync);
  }, []);
  const columns = useMemo(() => columnsIn(currency, narrow), [currency, narrow]);
  const [rows, setRows] = useState(start);
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const nextId = useRef(start.length + 1);

  const words = query.trim().toLocaleLowerCase(locale);
  const shown = words ? rows.filter((row) => `${row.item} ${row.supplier}`.toLocaleLowerCase(locale).includes(words)) : rows;
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  // Totals count every row, also the ones the filter hides.
  const total = rows.reduce((sum, row) => sum + (row.price ?? 0) * (row.quantity ?? 0), 0);
  const unpaid = rows.filter((row) => !row.paid).reduce((sum, row) => sum + (row.price ?? 0) * (row.quantity ?? 0), 0);
  const units = rows.reduce((sum, row) => sum + (row.quantity ?? 0), 0);
  const paidCount = rows.filter((row) => row.paid).length;

  const addRow = () => {
    const id = `o${nextId.current++}`;
    setQuery("");
    setRows((list) => [...list, { id, item: "New item", supplier: "", price: null, quantity: 1, stage: "draft", arrives: null, paid: false }]);
    setNote("Row added at the end. Select its cells to fill them in.");
  };

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Office purchases</h1>
          <Badge tone="neutral">{rows.length === 1 ? "1 row" : `${rows.length} rows`}</Badge>
        </div>
        <div className={styles.tools} role="toolbar" aria-label="Sheet tools">
          <Input
            className={styles.search}
            type="search"
            aria-label="Filter rows"
            placeholder="Filter by item or supplier"
            prefix={searchIcon}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Button size="sm" onClick={addRow}>
            Add row
          </Button>
        </div>
      </header>

      <main className={styles.main}>
        {shown.length ? (
          <>
          {narrow && <p className={styles.scrollHint}>Swipe the table sideways for price, quantity, status and paid.</p>}
          <div className={styles.gridFrame} data-narrow={narrow || undefined}>
          <DataGrid
            label="Office purchases"
            columns={columns}
            rows={shown}
            getRowId={(row) => row.id}
            stickyFirstColumn
            // The grid gets only the rows that pass the filter: put its changes back into the whole list.
            onRowsChange={(next) => {
              const changed = new Map(next.map((row) => [row.id, row]));
              setRows((list) => list.map((row) => changed.get(row.id) ?? row));
            }}
          />
          </div>
          </>
        ) : (
          <p className={styles.empty}>No rows match the filter.</p>
        )}
        <p className={styles.note} role="status">
          {note}
        </p>

        <dl className={styles.totals} aria-label="Totals">
          <div className={styles.total}>
            <dt>Total</dt>
            <dd>{money.format(total)}</dd>
          </div>
          <div className={styles.total}>
            <dt>To pay</dt>
            <dd>{money.format(unpaid)}</dd>
          </div>
          <div className={styles.total}>
            <dt>Units</dt>
            <dd>{new Intl.NumberFormat(locale).format(units)}</dd>
          </div>
          <div className={styles.total}>
            <dt>Paid orders</dt>
            <dd>{`${paidCount} of ${rows.length}`}</dd>
          </div>
        </dl>
      </main>
    </div>
  );
}
