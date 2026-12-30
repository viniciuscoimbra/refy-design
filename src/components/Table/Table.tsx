"use client";
import { InputControl } from "../Input/InputControl";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Pagination } from "../Pagination";
import { Select } from "../Select";
import { Skeleton } from "../Skeleton";
import { Checkbox } from "../Checkbox";
import type { TableRowTone } from "../../contracts/table";
import styles from "./Table.module.css";

import { useLocale, useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export interface Column<Row> {
  /** Chave única da coluna. */
  key: string;
  /** Cabeçalho. */
  header: ReactNode;
  /** Célula. Recebe a linha. */
  cell: (row: Row) => ReactNode;
  /** Alinhamento — 'num' usa mono + direita para números. */
  align?: "left" | "right" | "num";
  width?: string;
  /** Habilita ordenação pelo cabeçalho (asc → desc → sem ordenação). */
  sortable?: boolean;
  /** Valor de ordenação. Padrão: `row[key]`. Obrigatório quando a célula é composta. */
  sortValue?: (row: Row) => string | number | null;
  /** Gera um filtro facetado acima da tabela com os valores distintos da coluna. */
  filterable?: boolean;
  /** Valor de filtro. Padrão: `String(row[key])`. */
  filterValue?: (row: Row) => string | string[];
}

/** Props for the data table. */
export interface TableProps<Row> {
  columns: Column<Row>[];
  rows: Row[];
  /** Extracts the React key of each row. */
  rowKey: (row: Row, index: number) => string;
  onRowClick?: (row: Row) => void;
  /** Accessible name of an interactive row. */
  rowLabel?: (row: Row) => string;
  /** Accessible caption of the table, visually hidden. */
  caption?: string;
  /** Message when there are no rows. */
  empty?: ReactNode;
  /** Search field above the table filtering the rows. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Search criterion. Default: any value in the row contains the text. */
  searchMatch?: (row: Row, query: string) => boolean;
  /** Shows skeleton rows and marks the composition as busy. */
  loading?: boolean;
  /** Replaces the rows with an announced error. */
  error?: ReactNode;
  /** Built-in pagination reusing the Pagination component. */
  pagination?: {
    pageSize: number;
    /** Opções para o usuário alterar a quantidade de registros exibidos. */
    pageSizeOptions?: number[];
    page?: number;
    defaultPage?: number;
    onPageChange?: (page: number) => void;
  };
  /** Minimum table width; the container then scrolls horizontally. */
  minTableWidth?: number | string;
  /** Adds a checkbox at the start of each row and one in the header that checks every filtered row. */
  selectable?: boolean;
  /** Keys (`rowKey`) of the checked rows, in controlled mode. */
  selectedKeys?: string[];
  /** Rows checked at first, in uncontrolled mode. */
  defaultSelectedKeys?: string[];
  /** Receives the checked keys on every change. */
  onSelectionChange?: (keys: string[]) => void;
  /** Tone of the whole row, such as `warn` for low stock. Returning nothing keeps the row neutral. */
  rowTone?: (row: Row) => TableRowTone | undefined;
  className?: string;
}

type SortDir = "asc" | "desc";

function defaultSearchMatch<Row>(row: Row, query: string): boolean {
  return Object.values(row as Record<string, unknown>)
    .join(" ")
    .toLowerCase()
    .includes(query.toLowerCase());
}

/**
 * Tabela de dados. Cabeçalho mono uppercase, hover de linha, colunas
 * numéricas em mono. Colunas com `sortable` ordenam pelo cabeçalho
 * (asc → desc → original), `filterable` gera filtros facetados combináveis com os valores
 * distintos da coluna e `searchable` adiciona busca acima da tabela.
 */
export function Table<Row>({
  columns,
  rows,
  rowKey,
  onRowClick,
  rowLabel,
  caption,
  empty,
  searchable,
  searchPlaceholder: searchPlaceholderProp,
  searchMatch = defaultSearchMatch,
  loading = false,
  error,
  pagination,
  minTableWidth,
  selectable = false,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  rowTone,
  className,
}: TableProps<Row>) {
  const m = useComponentMessages("table", enMessages.table);
  const searchPlaceholder = searchPlaceholderProp ?? m.search;
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [filterSel, setFilterSel] = useState<Record<string, string[]>>({});
  const [openFacet, setOpenFacet] = useState<string | null>(null);
  const [internalPage, setInternalPage] = useState(pagination?.defaultPage ?? 1);
  const [internalPageSize, setInternalPageSize] = useState(pagination?.pageSize ?? 1);
  const filtersRef = useRef<HTMLDivElement>(null);
  const [internalSelected, setInternalSelected] = useState<string[]>(defaultSelectedKeys ?? []);
  const selected = selectedKeys ?? internalSelected;
  // A chave da seleção usa a posição em `rows`, não na tela: ordenar ou paginar não troca a linha marcada.
  const keyOf = (row: Row) => rowKey(row, rows.indexOf(row));
  function setSelected(next: string[]) {
    if (selectedKeys === undefined) setInternalSelected(next);
    onSelectionChange?.(next);
  }

  // fecha o menu de faceta ao clicar fora
  useEffect(() => {
    if (!openFacet) return;
    function onPointerDown(event: PointerEvent) {
      if (!filtersRef.current?.contains(event.target as Node)) setOpenFacet(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openFacet]);

  const filterCols = columns.filter((c) => c.filterable);
  const filterValueOf = (c: Column<Row>) =>
    c.filterValue ?? ((row: Row) => String((row as Record<string, unknown>)[c.key] ?? ""));
  const filterValues = (value: string | string[]) => Array.isArray(value) ? value : [value];

  function toggleFilter(colKey: string, value: string | null) {
    setFilterSel((prev) => {
      const current = prev[colKey] ?? [];
      if (value === null) return { ...prev, [colKey]: [] }; // "Todos"
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [colKey]: next };
    });
  }

  function toggleSort(column: Column<Row>) {
    if (!column.sortable) return;
    if (sortKey !== column.key) {
      setSortKey(column.key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null); // terceiro clique volta à ordem original
    }
  }

  const visible = useMemo(() => {
    let out = rows;
    if (searchable && query.trim()) {
      out = out.filter((row) => searchMatch(row, query.trim()));
    }
    for (const c of filterCols) {
      const sel = filterSel[c.key];
      if (sel?.length) {
        const getValue = filterValueOf(c);
        out = out.filter((row) => filterValues(getValue(row)).some((value) => sel.includes(value)));
      }
    }
    if (sortKey) {
      const column = columns.find((c) => c.key === sortKey);
      const getValue =
        column?.sortValue ?? ((row: Row) => (row as Record<string, unknown>)[sortKey] as string | number | null);
      const factor = sortDir === "asc" ? 1 : -1;
      out = [...out].sort((a, b) => {
        const va = getValue(a);
        const vb = getValue(b);
        if (va == null) return 1;
        if (vb == null) return -1;
        if (typeof va === "number" && typeof vb === "number") return (va - vb) * factor;
        return String(va).localeCompare(String(vb), locale, { numeric: true }) * factor;
      });
    }
    return out;
  }, [rows, searchable, query, searchMatch, sortKey, sortDir, columns, filterSel]);
  const visibleKeys = selectable ? visible.map(keyOf) : [];

  const pageSize = pagination ? internalPageSize : Math.max(visible.length, 1);
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const requestedPage = pagination?.page ?? internalPage;
  const currentPage = Math.min(Math.max(requestedPage, 1), pageCount);
  const displayed = pagination
    ? visible.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : visible;

  function changePage(next: number) {
    if (pagination?.page == null) setInternalPage(next);
    pagination?.onPageChange?.(next);
  }

  function resetPage() {
    if (pagination?.page == null) setInternalPage(1);
    pagination?.onPageChange?.(1);
  }

  function changePageSize(next: number) {
    setInternalPageSize(next);
    resetPage();
  }

  // Rolagem que o teclado não alcança é barreira (axe scrollable-region-focusable):
  // o contêiner só entra na ordem de foco quando a tabela é mais larga que ele.
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  const [clipped, setClipped] = useState(false);
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // Tabela só para leitor de tela (recorte de 1 px) "rola" sem ninguém ver. Sem tabindex o Chrome ainda põe
    // um contêiner que rola no Tab, com foco invisível; por isso, recortada, ela deixa de rolar.
    const measure = () => {
      const hidden = el.clientWidth <= 1 || el.getBoundingClientRect().width <= 1;
      setClipped(hidden);
      setScrolls(!hidden && el.scrollWidth > el.clientWidth + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);

  return (
    <div className={cn(styles.wrap, className)}>
      {searchable && (
        <div className={styles.toolbar}>
          <span className={styles.searchIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <InputControl
            type="search"
            className={styles.searchInput}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              resetPage();
            }}
          />
          {query && (
            <span className={styles.searchCount}>
              {visible.length} {m.of} {rows.length}
            </span>
          )}
        </div>
      )}
      {filterCols.length > 0 && (
        <div className={styles.filters} ref={filtersRef} onKeyDown={(e) => e.key === "Escape" && setOpenFacet(null)}>
          <span className={styles.filtersLabel}>{m.filters}</span>
          {filterCols.map((c) => {
            const getValue = filterValueOf(c);
            // contagem facetada: busca + filtros das OUTRAS colunas
            let base = rows;
            if (searchable && query.trim()) base = base.filter((row) => searchMatch(row, query.trim()));
            for (const other of filterCols) {
              if (other.key === c.key) continue;
              const otherSel = filterSel[other.key];
              if (otherSel?.length) {
                const gv = filterValueOf(other);
                base = base.filter((row) => filterValues(gv(row)).some((value) => otherSel.includes(value)));
              }
            }
            const counts = new Map<string, number>();
            for (const row of rows) for (const value of filterValues(getValue(row))) counts.set(value, 0);
            for (const row of base) for (const value of filterValues(getValue(row))) counts.set(value, (counts.get(value) ?? 0) + 1);
            const sel = filterSel[c.key] ?? [];
            const label = typeof c.header === "string" ? c.header : c.key;
            const open = openFacet === c.key;
            return (
              <div key={c.key} className={styles.facet}>
                <button
                  type="button"
                  className={cn(styles.facetBtn, (sel.length > 0 || open) && styles.facetActive)}
                  aria-haspopup="listbox"
                  aria-expanded={open}
                  onClick={() => setOpenFacet(open ? null : c.key)}
                >
                  {label}
                  {sel.length > 0 && <span className={styles.facetCount}>{sel.length}</span>}
                  <svg className={styles.facetCaret} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                {open && (
                  <div role="listbox" aria-multiselectable="true" aria-label={m.filterBy(label)} className={styles.facetMenu}>
                    {Array.from(counts).map(([value, count]) => {
                      const on = sel.includes(value);
                      return (
                        <div
                          key={value}
                          role="option"
                          aria-selected={on}
                          className={cn(styles.facetOpt, on && styles.facetOptOn)}
                          tabIndex={0}
                          onClick={() => {
                            toggleFilter(c.key, value);
                            resetPage();
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              toggleFilter(c.key, value);
                              resetPage();
                            }
                          }}
                        >
                          <span className={styles.facetCheck}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                          <span className={styles.facetValue}>{value}</span>
                          <span className={styles.facetOptCount}>{count}</span>
                        </div>
                      );
                    })}
                    {sel.length > 0 && (
                      <button type="button" className={styles.facetClear} onClick={() => { toggleFilter(c.key, null); resetPage(); }}>
                        {m.clear}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {Object.values(filterSel).some((v) => v.length > 0) && (
            <button type="button" className={styles.clearAll} onClick={() => { setFilterSel({}); resetPage(); }}>
              {m.clearFilters}
            </button>
          )}
        </div>
      )}
      <div
        ref={scrollerRef}
        className={styles.scroller}
        data-clipped={clipped || undefined}
        aria-busy={loading || undefined}
        tabIndex={scrolls ? 0 : undefined}
        role={scrolls ? "region" : undefined}
        aria-label={scrolls ? caption ?? m.scrollRegion : undefined}
      >
      <table className={styles.table} style={{ minWidth: minTableWidth }}>
        {caption && <caption className={styles.srOnly}>{caption}</caption>}
        <thead>
          <tr>
            {selectable && (
              <th className={cn(styles.th, styles.selectCell)}>
                <Checkbox
                  aria-label={m.selectAll}
                  checked={visibleKeys.length > 0 && visibleKeys.every((key) => selected.includes(key))}
                  indeterminate={visibleKeys.some((key) => selected.includes(key)) && !visibleKeys.every((key) => selected.includes(key))}
                  disabled={loading || visibleKeys.length === 0}
                  onChange={(event) => setSelected(event.target.checked
                    ? Array.from(new Set([...selected, ...visibleKeys]))
                    : selected.filter((key) => !visibleKeys.includes(key)))}
                />
              </th>
            )}
            {columns.map((c) => {
              const isSorted = sortKey === c.key;
              return (
                <th
                  key={c.key}
                  className={cn(styles.th, (c.align === "right" || c.align === "num") && styles.right)}
                  style={{ width: c.width }}
                  aria-sort={isSorted ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                >
                  {c.sortable ? (
                    <button
                      type="button"
                      className={cn(styles.sortBtn, isSorted && styles.sorted)}
                      onClick={() => toggleSort(c)}
                    >
                      {c.header}
                      <svg
                        className={cn(styles.sortIcon, isSorted && sortDir === "desc" && styles.sortDesc)}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        {isSorted ? <path d="m18 15-6-6-6 6" /> : <path d="M8 9l4-4 4 4M8 15l4 4 4-4" />}
                      </svg>
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: Math.min(pagination?.pageSize ?? 5, 5) }, (_, rowIndex) => (
              <tr key={`loading-${rowIndex}`}>
                {selectable && <td className={cn(styles.td, styles.selectCell)} />}
                {columns.map((column, columnIndex) => (
                  <td key={column.key} className={styles.td}>
                    <Skeleton width={columnIndex === 0 ? "72%" : columnIndex % 2 ? "54%" : "64%"} />
                  </td>
                ))}
              </tr>
            ))
          ) : error ? (
            <tr>
              <td className={styles.error} colSpan={columns.length + (selectable ? 1 : 0)} role="alert">
                {error}
              </td>
            </tr>
          ) : visible.length === 0 ? (
            <tr>
              <td className={styles.empty} colSpan={columns.length + (selectable ? 1 : 0)}>
                {query || Object.values(filterSel).some((v) => v.length) ? m.noMatch : empty ?? m.empty}
              </td>
            </tr>
          ) : (
            displayed.map((row, i) => {
              const tone = rowTone?.(row);
              const key = keyOf(row);
              const checked = selectable && selected.includes(key);
              return (
              <tr
                key={rowKey(row, i)}
                className={cn(onRowClick && styles.clickable, tone && styles[`tone-${tone}`], checked && styles.selected)}
                aria-selected={selectable ? checked : undefined}
                onClick={onRowClick ? (event) => {
                  if ((event.target as HTMLElement).closest("button, a, input, select, textarea")) return;
                  onRowClick(row);
                } : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                aria-label={onRowClick ? rowLabel?.(row) : undefined}
                onKeyDown={onRowClick ? (event) => {
                  if ((event.target as HTMLElement).closest("button, a, input, select, textarea")) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onRowClick(row);
                  }
                } : undefined}
              >
                {selectable && (
                  <td className={cn(styles.td, styles.selectCell)}>
                    <Checkbox
                      aria-label={m.selectRow(rowLabel?.(row) ?? key)}
                      checked={checked}
                      onChange={(event) => setSelected(event.target.checked ? [...selected, key] : selected.filter((k) => k !== key))}
                    />
                  </td>
                )}
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      styles.td,
                      (c.align === "right" || c.align === "num") && styles.right,
                      c.align === "num" && styles.num
                    )}
                  >
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
              );
            })
          )}
        </tbody>
      </table>
      </div>
      {pagination && !loading && !error && visible.length > 0 && (
        <div className={styles.paginationBar}>
          <div className={styles.paginationMeta}>
            <p className={styles.paginationSummary} aria-live="polite">
              {Math.min((currentPage - 1) * pageSize + 1, visible.length)}–{Math.min(currentPage * pageSize, visible.length)} {m.of} {visible.length}
            </p>
            {pagination.pageSizeOptions && pagination.pageSizeOptions.length > 0 && (
              <div className={styles.pageSizeControl}>
                <span>{m.perPage}</span>
                <Select
                  block={false}
                  aria-label={m.perPageLabel}
                  value={pageSize}
                  onChange={(event) => changePageSize(Number(event.target.value))}
                >
                  {Array.from(new Set([pagination.pageSize, ...pagination.pageSizeOptions])).map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </Select>
              </div>
            )}
          </div>
          <Pagination page={currentPage} pageCount={pageCount} onPageChange={changePage} />
        </div>
      )}
    </div>
  );
}
