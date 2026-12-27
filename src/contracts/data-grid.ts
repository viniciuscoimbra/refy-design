// Contrato do DataGrid (curadoria lote 6, 20/12/2026): tabela editável célula a célula com teclado de
// planilha, como as planilhas e as bases de dados em tabela. Web e Mobile implementam o mesmo contrato.

/** Kind of data a DataGrid column holds. It sets how the cell shows, edits, pastes and validates its value. */
export type DataGridColumnType = "text" | "number" | "select" | "checkbox" | "date";

/** Value stored in a cell: text, a number, true or false, a date as "YYYY-MM-DD", or `null` when empty. */
export type DataGridCellValue = string | number | boolean | null;

/** One choice of a `select` column. */
export interface DataGridOption {
  /** Value stored in the row. */
  value: string;
  /** Text shown in the cell and in the list. Pasting matches it as well as `value`. */
  label: string;
}

/** One column of a DataGrid. */
export interface DataGridColumn<Row = Record<string, unknown>> {
  /** Key of the value in each row, e.g. "price". Also identifies the column in changes. */
  key: string;
  /** Header text, also the accessible name of the column and of the cell editor. */
  header: string;
  /** Kind of data. Default "text". */
  type?: DataGridColumnType;
  /** Choices of a `select` column. */
  options?: DataGridOption[];
  /** Column width in pixels. Without it the column takes its share of the space. */
  width?: number;
  /** Cells of this column can be read, selected and copied, but not edited, cleared or pasted over. */
  readOnly?: boolean;
  /** An empty value is an error. */
  required?: boolean;
  /** Number format of a `number` column, in the `locale`, e.g. `{ style: "currency", currency: "USD" }`. */
  format?: Intl.NumberFormatOptions;
  /** Checks a value before it is saved. Return the error message, or nothing when it is valid. */
  validate?: (value: DataGridCellValue, row: Row) => string | null | undefined;
  /** The header sorts the rows: ascending, descending, then back to the original order. */
  sortable?: boolean;
}

/** Column and direction the rows are sorted by. */
export interface DataGridSort {
  /** Key of the sorted column. */
  columnKey: string;
  /** Direction, with the names of `aria-sort`. */
  direction: "ascending" | "descending";
}

/** One cell that changed, as `onRowsChange` and `onCellChange` report it. */
export interface DataGridCellChange {
  /** Id of the row, from `getRowId`. */
  rowId: string;
  /** Key of the column. */
  columnKey: string;
  /** New value. */
  value: DataGridCellValue;
  /** Value before the change. */
  previous: DataGridCellValue;
}

/** Props for the DataGrid component. */
export interface DataGridCoreProps<Row = Record<string, unknown>> {
  /** Language and region the component formats dates and amounts with, such as "en-US", also in what it opens inside. On the web the default is the `LocaleProvider` locale and the texts keep coming from its messages; on mobile the default is "pt-BR", the texts are in Portuguese and the number counters keep their own format. On the web, the date editor is the browser's own field, shown in the browser's language. */
  locale?: string;
  /** Accessible name of the grid, e.g. "Inventory". */
  label: string;
  /** Each header gets a handle to change the column width: drag it, or use the arrow keys on the web and the adjust gestures of the screen reader on mobile. Width between 64 and 1200. */
  resizableColumns?: boolean;
  /** Called with the new width when a column is resized, at the end of a drag and on each keyboard or screen reader step. */
  onColumnResize?: (columnKey: string, width: number) => void;
  /** Columns, in order. */
  columns: DataGridColumn<Row>[];
  /** Rows. Each value is read from `row[column.key]`. */
  rows: Row[];
  /** Stable id of a row, used in the changes. */
  getRowId: (row: Row, index: number) => string;
  /** Called with the new rows and the cells that changed, once per edit, paste or clear. */
  onRowsChange?: (rows: Row[], changes: DataGridCellChange[]) => void;
  /** Called once for each cell that changed. */
  onCellChange?: (change: DataGridCellChange) => void;
  /** Turns off editing in every column. Cells can still be selected and copied. */
  readOnly?: boolean;
  /** Keeps the first column in place while the grid scrolls sideways. Default `false`. */
  stickyFirstColumn?: boolean;
  /** Height after which the rows scroll under the fixed header, e.g. 320 or "50vh". */
  maxHeight?: number | string;
  /**
   * Sort in controlled mode; `null` keeps the original order. The order is taken when the sort
   * changes: editing a cell of the sorted column does not move its row.
   */
  sort?: DataGridSort | null;
  /** Sort at the start, in uncontrolled mode. */
  defaultSort?: DataGridSort | null;
  /** Called with the new sort, or `null` when it goes back to the original order. */
  onSortChange?: (sort: DataGridSort | null) => void;
  /** Adds a checkbox at the start of each row and one in the header that checks every row. */
  selectable?: boolean;
  /** Ids (`getRowId`) of the checked rows, in controlled mode. */
  selectedKeys?: string[];
  /** Rows checked at the start, in uncontrolled mode. */
  defaultSelectedKeys?: string[];
  /** Called with the checked ids on every change. */
  onSelectionChange?: (keys: string[]) => void;
}
