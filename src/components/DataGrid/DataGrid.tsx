"use client";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ClipboardEvent as ReactClipboardEvent, FocusEvent as ReactFocusEvent, HTMLAttributes, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import type { DataGridCellChange, DataGridCellValue, DataGridColumn, DataGridColumnType, DataGridCoreProps, DataGridOption } from "../../contracts/data-grid";
import { AnchoredSurface } from "../../lib/AnchoredSurface";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import tableStyles from "../Table/Table.module.css";
import { coerceGridValue, copyGridValue, displayGridValue, editGridValue, isEmptyGridValue, parseTsv, toTsv } from "./gridValues";
import styles from "./DataGrid.module.css";
import { inlineKey } from "../../lib/direction";

export type { DataGridCellChange, DataGridCellValue, DataGridColumn, DataGridColumnType, DataGridOption };

/** Props for the DataGrid component. */
export interface DataGridProps<Row = Record<string, unknown>> extends DataGridCoreProps<Row>, Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {}

type Cell = { r: number; c: number };
type Editing = Cell & { draft: string; filter: boolean; highlight: number; error?: string };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/**
 * DataGrid: tabela editável célula a célula com teclado de planilha, no padrão ARIA grid. Uma célula
 * por vez está na ordem do Tab (tabindex móvel); setas movem, Shift + setas e arrastar selecionam um
 * intervalo, Enter, F2 ou digitar abre o editor, Enter confirma e desce, Tab confirma e vai à direita,
 * Esc cancela e Delete limpa. Copiar sai em TSV e colar TSV preenche a partir da célula ativa, lendo
 * cada valor pelo tipo da coluna e pulando o que não vale. Reaproveita a casca, o cabeçalho e as
 * células da Table (Table.module.css) e os mesmos ganchos de tema.
 */
export function DataGrid<Row = Record<string, unknown>>({
  label,
  columns,
  rows,
  getRowId,
  onRowsChange,
  onCellChange,
  readOnly = false,
  stickyFirstColumn = false,
  maxHeight,
  className,
  style,
  ...rest
}: DataGridProps<Row>) {
  const m = useComponentMessages("dataGrid", enMessages.dataGrid);
  const locale = useLocale();
  const baseId = useId();
  const gridRef = useRef<HTMLTableElement>(null);
  const editorRef = useRef<HTMLInputElement>(null);

  // Linhas internas: seguem `rows` quando o pai manda outras, e guardam a edição quando ele só escuta onCellChange.
  const [data, setData] = useState(rows);
  const [sourceRows, setSourceRows] = useState(rows);
  if (rows !== sourceRows) {
    setSourceRows(rows);
    setData(rows);
  }

  const rowCount = data.length;
  const colCount = columns.length;
  const [active, setActive] = useState<Cell>({ r: 0, c: 0 });
  const [anchor, setAnchor] = useState<Cell>({ r: 0, c: 0 });
  const [editing, setEditingState] = useState<Editing | null>(null);
  // Espelho síncrono: o blur que chega depois de Enter, Tab ou Esc não confirma de novo.
  const editingRef = useRef<Editing | null>(null);
  const setEditing = (next: Editing | null) => {
    editingRef.current = next;
    setEditingState(next);
  };
  const [announcement, setAnnouncement] = useState("");
  const wantFocus = useRef(false);
  const dragging = useRef(false);

  // Sem linhas ou colunas novas, a célula ativa não pode ficar fora da grade.
  const safeActive = { r: clamp(active.r, 0, Math.max(0, rowCount - 1)), c: clamp(active.c, 0, Math.max(0, colCount - 1)) };
  const safeAnchor = { r: clamp(anchor.r, 0, Math.max(0, rowCount - 1)), c: clamp(anchor.c, 0, Math.max(0, colCount - 1)) };
  const range = {
    top: Math.min(safeActive.r, safeAnchor.r),
    bottom: Math.max(safeActive.r, safeAnchor.r),
    left: Math.min(safeActive.c, safeAnchor.c),
    right: Math.max(safeActive.c, safeAnchor.c),
  };
  const inRange = (r: number, c: number) => r >= range.top && r <= range.bottom && c >= range.left && c <= range.right;

  const announce = useCallback((text: string) => {
    // A mesma frase duas vezes seguidas precisa ser dita de novo: troca o texto por um instante.
    setAnnouncement((previous) => (previous === text ? `${text}\u00a0` : text));
  }, []);

  const isReadOnly = (column: DataGridColumn<Row>) => readOnly || Boolean(column.readOnly);
  const valueAt = (row: Row, column: DataGridColumn<Row>) => (row as Record<string, unknown>)[column.key] as DataGridCellValue | undefined;

  const reasonText = (reason: "number" | "date" | "option") => (reason === "number" ? m.invalidNumber : reason === "date" ? m.invalidDate : m.invalidOption);
  const validate = (value: DataGridCellValue | undefined, column: DataGridColumn<Row>, row: Row): string | undefined => {
    if (column.required && isEmptyGridValue(value)) return m.required;
    return column.validate?.(value ?? null, row) ?? undefined;
  };

  const errors = useMemo(() => {
    const map = new Map<string, string>();
    data.forEach((row, r) => {
      columns.forEach((column, c) => {
        if (column.required || column.validate) {
          const message = (column.required && isEmptyGridValue(valueAt(row, column))) ? m.required : column.validate?.(valueAt(row, column) ?? null, row);
          if (message) map.set(`${r}:${c}`, message);
        }
      });
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, columns, m]);

  /** Aplica um lote de mudanças de uma vez: um onRowsChange por edição, colagem ou limpeza. */
  const apply = (entries: { r: number; c: number; value: DataGridCellValue }[]) => {
    const changes: DataGridCellChange[] = [];
    const next = data.slice();
    for (const { r, c, value } of entries) {
      const column = columns[c];
      const row = next[r];
      const previous = (valueAt(row, column) ?? null) as DataGridCellValue;
      if (previous === value) continue;
      next[r] = { ...(row as object), [column.key]: value } as Row;
      changes.push({ rowId: getRowId(data[r], r), columnKey: column.key, value, previous });
    }
    if (!changes.length) return 0;
    setData(next);
    onRowsChange?.(next, changes);
    changes.forEach((change) => onCellChange?.(change));
    return changes.length;
  };

  const focusCell = (cell: Cell, extend = false) => {
    wantFocus.current = true;
    setActive(cell);
    if (!extend) setAnchor(cell);
  };

  useLayoutEffect(() => {
    if (!wantFocus.current || editing) return;
    wantFocus.current = false;
    const element = gridRef.current?.querySelector<HTMLElement>(`[data-cell="${safeActive.r}:${safeActive.c}"]`);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  });

  useEffect(() => {
    if (!editing) return;
    const input = editorRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    if (input.type === "text" && document.activeElement === input) {
      const end = input.value.length;
      input.setSelectionRange(end, end);
    }
    // Só ao abrir o editor: a cada tecla o cursor fica onde a pessoa deixou.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing?.r, editing?.c]);

  useEffect(() => {
    const stop = () => {
      if (!dragging.current) return;
      dragging.current = false;
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const startEdit = (cell: Cell, initial?: string) => {
    const column = columns[cell.c];
    if (!column || !data[cell.r]) return;
    if (isReadOnly(column)) {
      announce(m.readOnly);
      return;
    }
    const type = column.type ?? "text";
    if (type === "checkbox") {
      toggleCheckbox(cell);
      return;
    }
    const current = valueAt(data[cell.r], column);
    const options = column.options ?? [];
    const draft = initial !== undefined && type !== "date" ? initial : editGridValue(current, column, locale);
    const highlight = Math.max(0, options.findIndex((option) => option.value === current));
    setActive(cell);
    setAnchor(cell);
    setEditing({ ...cell, draft, filter: initial !== undefined, highlight: initial !== undefined ? 0 : highlight });
  };

  const toggleCheckbox = (cell: Cell) => {
    const column = columns[cell.c];
    if (isReadOnly(column)) {
      announce(m.readOnly);
      return;
    }
    apply([{ ...cell, value: !valueAt(data[cell.r], column) }]);
  };

  const filteredOptions = (column: DataGridColumn<Row>, state: Editing) => {
    const options = column.options ?? [];
    if (!state.filter) return options;
    const query = state.draft.trim().toLocaleLowerCase();
    return query ? options.filter((option) => option.label.toLocaleLowerCase().includes(query)) : options;
  };

  const moveFrom = (cell: Cell, move: "down" | "up" | "right" | "left" | null): Cell => {
    if (move === "down") return { r: Math.min(rowCount - 1, cell.r + 1), c: cell.c };
    if (move === "up") return { r: Math.max(0, cell.r - 1), c: cell.c };
    if (move === "right") return cell.c < colCount - 1 ? { r: cell.r, c: cell.c + 1 } : { r: Math.min(rowCount - 1, cell.r + 1), c: cell.r < rowCount - 1 ? 0 : cell.c };
    if (move === "left") return cell.c > 0 ? { r: cell.r, c: cell.c - 1 } : { r: Math.max(0, cell.r - 1), c: cell.r > 0 ? colCount - 1 : 0 };
    return cell;
  };

  /** Confirma o editor. Valor que não serve mantém o editor aberto com o erro, salvo ao perder o foco. */
  const commit = (move: "down" | "up" | "right" | "left" | null, fromBlur = false) => {
    const editing = editingRef.current;
    if (!editing) return;
    const column = columns[editing.c];
    const row = data[editing.r];
    let text = editing.draft;
    if ((column.type ?? "text") === "select") {
      const list = filteredOptions(column, editing);
      const chosen = list[editing.highlight];
      if (text.trim() === "") text = "";
      else if (chosen) text = chosen.value;
    }
    const result = coerceGridValue(text, column, locale);
    const error = result.ok ? validate(result.value, column, row) : reasonText(result.reason);
    if (error) {
      if (fromBlur) {
        setEditing(null);
        return;
      }
      setEditing({ ...editing, error });
      announce(m.error(column.header, error));
      return;
    }
    apply([{ r: editing.r, c: editing.c, value: (result as { value: DataGridCellValue }).value }]);
    setEditing(null);
    if (fromBlur) return;
    focusCell(moveFrom(editing, move));
  };

  const cancel = () => {
    const editing = editingRef.current;
    if (!editing) return;
    const cell = { r: editing.r, c: editing.c };
    setEditing(null);
    focusCell(cell);
  };

  const onEditorKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (!editing) return;
    const column = columns[editing.c];
    const isSelect = (column.type ?? "text") === "select";
    const list = isSelect ? filteredOptions(column, editing) : [];
    const key = event.key;
    if (key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    } else if (key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      commit(event.shiftKey ? "up" : "down");
    } else if (key === "Tab") {
      event.preventDefault();
      event.stopPropagation();
      commit(event.shiftKey ? "left" : "right");
    } else if (isSelect && (key === "ArrowDown" || key === "ArrowUp")) {
      event.preventDefault();
      event.stopPropagation();
      if (!list.length) return;
      const delta = key === "ArrowDown" ? 1 : -1;
      setEditing({ ...editing, highlight: (editing.highlight + delta + list.length) % list.length });
    } else {
      event.stopPropagation();
    }
  };

  const clearRange = () => {
    const entries: { r: number; c: number; value: DataGridCellValue }[] = [];
    for (let r = range.top; r <= range.bottom; r += 1)
      for (let c = range.left; c <= range.right; c += 1) {
        const column = columns[c];
        if (isReadOnly(column)) continue;
        entries.push({ r, c, value: (column.type ?? "text") === "checkbox" ? false : null });
      }
    if (!entries.length) {
      announce(m.readOnly);
      return;
    }
    announce(m.cleared(apply(entries)));
  };

  const selectionText = () => {
    const matrix: string[][] = [];
    for (let r = range.top; r <= range.bottom; r += 1) {
      const line: string[] = [];
      for (let c = range.left; c <= range.right; c += 1) line.push(copyGridValue(valueAt(data[r], columns[c]), columns[c]));
      matrix.push(line);
    }
    return toTsv(matrix);
  };
  const selectionSize = (range.bottom - range.top + 1) * (range.right - range.left + 1);

  const onCopy = (event: ReactClipboardEvent<HTMLTableElement>) => {
    if (editing || !rowCount) return;
    event.preventDefault();
    event.clipboardData.setData("text/plain", selectionText());
    announce(m.copied(selectionSize));
  };
  const onCut = (event: ReactClipboardEvent<HTMLTableElement>) => {
    if (editing || !rowCount) return;
    event.preventDefault();
    event.clipboardData.setData("text/plain", selectionText());
    clearRange();
  };

  const onPaste = (event: ReactClipboardEvent<HTMLTableElement>) => {
    if (editing || !rowCount) return;
    const text = event.clipboardData.getData("text/plain");
    if (!text) return;
    event.preventDefault();
    let matrix = parseTsv(text);
    // Um valor só sobre um intervalo selecionado preenche o intervalo inteiro, como nas planilhas.
    if (matrix.length === 1 && matrix[0].length === 1 && selectionSize > 1)
      matrix = Array.from({ length: range.bottom - range.top + 1 }, () => Array.from({ length: range.right - range.left + 1 }, () => matrix[0][0]));
    const entries: { r: number; c: number; value: DataGridCellValue }[] = [];
    let skipped = 0;
    let lastR = range.top;
    let lastC = range.left;
    matrix.forEach((line, i) => {
      const r = range.top + i;
      if (r >= rowCount) return;
      line.forEach((field, j) => {
        const c = range.left + j;
        if (c >= colCount) return;
        lastR = Math.max(lastR, r);
        lastC = Math.max(lastC, c);
        const column = columns[c];
        if (isReadOnly(column)) {
          skipped += 1;
          return;
        }
        const result = coerceGridValue(field, column, locale);
        if (!result.ok || validate(result.value, column, data[r])) {
          skipped += 1;
          return;
        }
        entries.push({ r, c, value: result.value });
      });
    });
    apply(entries);
    setAnchor({ r: range.top, c: range.left });
    setActive({ r: lastR, c: lastC });
    wantFocus.current = true;
    announce(m.pasted(entries.length, skipped));
  };

  const onGridKeyDown = (event: ReactKeyboardEvent<HTMLTableElement>) => {
    if (editing || !rowCount || !colCount) return;
    const target = event.target as HTMLElement;
    if (!target.closest("[data-cell]")) return;
    const mod = event.ctrlKey || event.metaKey;
    const { shiftKey } = event;
    const key = inlineKey(event);
    const cell = safeActive;
    const go = (next: Cell) => {
      event.preventDefault();
      focusCell({ r: clamp(next.r, 0, rowCount - 1), c: clamp(next.c, 0, colCount - 1) }, shiftKey);
      if (shiftKey) {
        const rows = Math.abs(next.r - safeAnchor.r) + 1;
        const cols = Math.abs(clamp(next.c, 0, colCount - 1) - safeAnchor.c) + 1;
        announce(m.selected(Math.min(rows, rowCount), cols));
      }
    };
    switch (key) {
      case "ArrowDown":
        return go({ r: mod ? rowCount - 1 : cell.r + 1, c: cell.c });
      case "ArrowUp":
        return go({ r: mod ? 0 : cell.r - 1, c: cell.c });
      case "ArrowRight":
        return go({ r: cell.r, c: mod ? colCount - 1 : cell.c + 1 });
      case "ArrowLeft":
        return go({ r: cell.r, c: mod ? 0 : cell.c - 1 });
      case "Home":
        return go({ r: mod ? 0 : cell.r, c: 0 });
      case "End":
        return go({ r: mod ? rowCount - 1 : cell.r, c: colCount - 1 });
      case "PageDown":
        return go({ r: cell.r + 10, c: cell.c });
      case "PageUp":
        return go({ r: cell.r - 10, c: cell.c });
      case "Enter":
      case "F2":
        event.preventDefault();
        return startEdit(cell);
      case "Delete":
      case "Backspace":
        event.preventDefault();
        return clearRange();
      case " ":
        if ((columns[cell.c].type ?? "text") === "checkbox") {
          event.preventDefault();
          return toggleCheckbox(cell);
        }
        break;
      default:
        break;
    }
    if (mod && key.toLowerCase() === "a") {
      event.preventDefault();
      setAnchor({ r: 0, c: 0 });
      setActive({ r: rowCount - 1, c: colCount - 1 });
      wantFocus.current = true;
      announce(m.selected(rowCount, colCount));
      return;
    }
    if (key.length === 1 && !mod && !event.altKey) {
      const type = columns[cell.c].type ?? "text";
      if (type === "checkbox") return;
      event.preventDefault();
      startEdit(cell, key);
    }
  };

  const onCellPointerDown = (event: ReactPointerEvent<HTMLElement>, cell: Cell) => {
    if (event.button !== 0) return;
    if (editing && editing.r === cell.r && editing.c === cell.c) return;
    if (event.shiftKey) {
      event.preventDefault();
      focusCell(cell, true);
      return;
    }
    dragging.current = true;
    focusCell(cell);
  };
  const onCellPointerEnter = (cell: Cell) => {
    if (!dragging.current) return;
    setActive(cell);
    wantFocus.current = true;
    announce(m.selected(Math.abs(cell.r - safeAnchor.r) + 1, Math.abs(cell.c - safeAnchor.c) + 1));
  };

  const editorFor = (column: DataGridColumn<Row>, state: Editing, rowNumber: number) => {
    const type = column.type ?? "text";
    const errorId = state.error ? `${baseId}-message` : undefined;
    const common = {
      ref: editorRef,
      className: styles.editor,
      "aria-label": m.editor(column.header, rowNumber),
      "aria-invalid": state.error ? true : undefined,
      "aria-describedby": errorId,
      onKeyDown: onEditorKeyDown,
      onBlur: (event: ReactFocusEvent<HTMLInputElement>) => {
        if (!editingRef.current) return;
        const next = event.relatedTarget as Node | null;
        if (next && event.currentTarget.parentElement?.contains(next)) return;
        commit(null, true);
      },
    };
    if (type === "date")
      return <input {...common} type="date" value={state.draft} onChange={(event) => setEditing({ ...state, draft: event.target.value, error: undefined })} />;
    if (type === "select") {
      const list = filteredOptions(column, state);
      const listId = `${baseId}-options`;
      const highlighted = list[state.highlight];
      return (
        <>
          <input
            {...common}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={highlighted ? `${listId}-${state.highlight}` : undefined}
            autoComplete="off"
            value={state.draft}
            onChange={(event) => setEditing({ ...state, draft: event.target.value, filter: true, highlight: 0, error: undefined })}
          />
          <AnchoredSurface open onClose={cancel} matchWidth className={styles.listSurface}>
            <ul id={listId} role="listbox" aria-label={m.options(column.header)} className={styles.list}>
              {list.length === 0 ? (
                <li role="presentation" className={styles.noOptions}>{m.noOptions}</li>
              ) : (
                list.map((option, index) => (
                  <li
                    key={option.value}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={index === state.highlight}
                    className={cn(styles.option, index === state.highlight && styles.optionActive)}
                    onPointerDown={(event) => event.preventDefault()}
                    onPointerEnter={() => setEditing({ ...state, highlight: index })}
                    onClick={() => {
                      const value = option.value;
                      const error = validate(value, column, data[state.r]);
                      if (error) {
                        setEditing({ ...state, highlight: index, error });
                        announce(m.error(column.header, error));
                        return;
                      }
                      apply([{ r: state.r, c: state.c, value }]);
                      setEditing(null);
                      focusCell({ r: state.r, c: state.c });
                    }}
                  >
                    {option.label}
                  </li>
                ))
              )}
            </ul>
          </AnchoredSurface>
        </>
      );
    }
    return (
      <input
        {...common}
        type="text"
        inputMode={type === "number" ? "decimal" : undefined}
        autoComplete="off"
        value={state.draft}
        onChange={(event) => setEditing({ ...state, draft: event.target.value, error: undefined })}
      />
    );
  };

  const activeError = editing?.error ?? (rowCount ? errors.get(`${safeActive.r}:${safeActive.c}`) : undefined);
  const activeColumn = columns[editing ? editing.c : safeActive.c];

  return (
    <div className={cn(tableStyles.wrap, styles.root, className)} style={style} {...rest}>
      <div
        className={cn(tableStyles.scroller, styles.scroller)}
        style={maxHeight !== undefined ? { maxHeight } : undefined}
      >
        <table
          ref={gridRef}
          role="grid"
          aria-label={label}
          aria-rowcount={rowCount + 1}
          aria-colcount={colCount}
          aria-multiselectable="true"
          aria-readonly={readOnly || undefined}
          className={cn(tableStyles.table, styles.grid)}
          data-sticky-first={stickyFirstColumn || undefined}
          onKeyDown={onGridKeyDown}
          onCopy={onCopy}
          onCut={onCut}
          onPaste={onPaste}
        >
          <thead>
            <tr role="row" aria-rowindex={1}>
              {columns.map((column, c) => (
                <th
                  key={column.key}
                  role="columnheader"
                  aria-colindex={c + 1}
                  scope="col"
                  className={cn(tableStyles.th, styles.th, (column.type === "number") && tableStyles.right)}
                  style={column.width ? { width: column.width, minWidth: column.width } : undefined}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, r) => (
              <tr key={getRowId(row, r)} role="row" aria-rowindex={r + 2}>
                {columns.map((column, c) => {
                  const type = column.type ?? "text";
                  const value = valueAt(row, column);
                  const isActive = safeActive.r === r && safeActive.c === c;
                  const isEditing = editing?.r === r && editing?.c === c;
                  const error = errors.get(`${r}:${c}`);
                  const errorId = error ? `${baseId}-error-${r}-${c}` : undefined;
                  const ro = isReadOnly(column);
                  const selected = selectionSize > 1 && inRange(r, c);
                  return (
                    <td
                      key={column.key}
                      role="gridcell"
                      aria-colindex={c + 1}
                      aria-selected={inRange(r, c)}
                      aria-readonly={ro || undefined}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={errorId}
                      tabIndex={isActive && !isEditing ? 0 : -1}
                      data-cell={`${r}:${c}`}
                      data-active={isActive || undefined}
                      data-selected={selected || undefined}
                      data-editing={isEditing || undefined}
                      data-invalid={error ? "" : undefined}
                      data-readonly={ro || undefined}
                      data-type={type}
                      className={cn(tableStyles.td, styles.cell, type === "number" && tableStyles.num, type === "number" && tableStyles.right)}
                      onPointerDown={(event) => onCellPointerDown(event, { r, c })}
                      onPointerEnter={() => onCellPointerEnter({ r, c })}
                      onDoubleClick={() => type !== "checkbox" && startEdit({ r, c })}
                    >
                      {isEditing && editing ? (
                        <div className={styles.editorWrap}>{editorFor(column, editing, r + 1)}</div>
                      ) : type === "checkbox" ? (
                        <span className={styles.checkCell}>
                          <span
                            className={styles.check}
                            data-checked={value ? "" : undefined}
                            aria-hidden="true"
                            onClick={() => toggleCheckbox({ r, c })}
                          >
                            {value ? <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}
                          </span>
                          <span className={tableStyles.srOnly}>{value ? m.yes : m.no}</span>
                        </span>
                      ) : (
                        <span className={styles.value}>{displayGridValue(value, column, locale)}</span>
                      )}
                      {error && !isEditing ? <span id={errorId} className={tableStyles.srOnly}>{error}</span> : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {activeError && activeColumn ? (
        <p id={`${baseId}-message`} className={styles.message}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5M12 16.5v.5" /><circle cx="12" cy="12" r="9" /></svg>
          {m.error(activeColumn.header, activeError)}
        </p>
      ) : null}
      <div role="status" aria-live="polite" className={tableStyles.srOnly}>{announcement}</div>
    </div>
  );
}
