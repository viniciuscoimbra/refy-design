import { useRef, useState } from "react";
import { AccessibilityInfo, PanResponder, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { DataGridCellChange, DataGridCellValue, DataGridColumn, DataGridColumnType, DataGridCoreProps, DataGridOption, DataGridSort } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { MIN_TOUCH } from "../primitives";
import { coerceGridValue, displayGridValue, editGridValue, isEmptyGridValue, dateFromIso, isoFromDate, reconcileGridOrder, sortGridRows } from "../pure/gridValues";
import { Calendar } from "./Calendar";
import { Modal } from "./Modal";
import { Button } from "./Button";

export type { DataGridCellChange, DataGridCellValue, DataGridColumn, DataGridColumnType, DataGridOption, DataGridSort };

export interface DataGridProps<Row = Record<string, unknown>> extends DataGridCoreProps<Row>, Omit<ViewProps, "children"> {
}

type Cell = { r: number; c: number };

const reasonText = { number: "Digite um número.", date: "Digite uma data.", option: "Escolha uma das opções." } as const;
const requiredText = "Esta célula não pode ficar vazia.";
const SELECT_WIDTH = 48;
// Mesmos limites e passo do teclado da web (DataGrid.tsx).
const MIN_COLUMN_WIDTH = 64;
const MAX_COLUMN_WIDTH = 1200;
const RESIZE_STEP = 16;
const clampWidth = (width: number) => Math.max(MIN_COLUMN_WIDTH, Math.min(MAX_COLUMN_WIDTH, Math.round(width)));

/**
 * Alça de largura na borda direita do cabeçalho: arrastar muda a largura e avisa no fim, como o
 * ponteiro da web; o leitor de tela ajusta de 16 em 16 com os gestos de aumentar e diminuir, como as setas.
 */
function ResizeHandle({ label, width, color, onResize }: { label: string; width: number; color: string; onResize: (width: number, report: boolean) => number }) {
  const live = useRef({ width, onResize, start: width, last: width });
  live.current.width = width;
  live.current.onResize = onResize;
  const [active, setActive] = useState(false);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => {
      live.current.start = live.current.last = live.current.width;
      setActive(true);
    },
    onPanResponderMove: (_, g) => {
      live.current.last = live.current.onResize(live.current.start + g.dx, false);
    },
    onPanResponderRelease: () => {
      setActive(false);
      live.current.onResize(live.current.last, true);
    },
    onPanResponderTerminate: () => {
      setActive(false);
      live.current.onResize(live.current.last, true);
    },
  })).current;
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: MIN_COLUMN_WIDTH, max: MAX_COLUMN_WIDTH, now: width }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => onResize(width + (e.nativeEvent.actionName === "increment" ? RESIZE_STEP : -RESIZE_STEP), true)}
      {...pan.panHandlers}
      style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 20, alignItems: "flex-end" }}
    >
      <View style={{ width: active ? 3 : 2, height: "100%", backgroundColor: color, opacity: active ? 1 : 0.6 }} />
    </View>
  );
}
const sameSort = (a: DataGridSort | null, b: DataGridSort | null) => (a?.columnKey ?? null) === (b?.columnKey ?? null) && (a?.direction ?? null) === (b?.direction ?? null);
const directionText = { ascending: "crescente", descending: "decrescente" } as const;

/**
 * Tabela editável no toque: cada célula é um botão de 44 pt que lê coluna, linha, valor e erro.
 * Tocar em texto ou número abre um campo na própria célula (Enter do teclado confirma); a opção
 * abre a lista numa folha, a data abre o Calendar, a caixa alterna. Validação igual à web: o valor
 * que não serve mantém o campo aberto com a mensagem, anunciada. Sem seleção de intervalo, copiar e
 * colar várias células (DIVERGENCIAS.md). O cabeçalho de coluna `sortable` ordena em três toques
 * (crescente, decrescente, original) e `selectable` põe uma caixa no começo de cada linha.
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
  locale = "pt-BR",
  resizableColumns = false,
  onColumnResize,
  sort,
  defaultSort = null,
  onSortChange,
  selectable = false,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  style,
  ...rest
}: DataGridProps<Row>) {
  const t = useRefy();
  const [data, setData] = useState(rows);
  const [source, setSource] = useState(rows);
  if (rows !== source) {
    setSource(rows);
    setData(rows);
  }
  const valueOf = (row: Row, column: DataGridColumn<Row>) => (row as Record<string, unknown>)[column.key] as DataGridCellValue | undefined;
  // Mesma regra da web: a ordem é tirada quando a ordenação muda e guardada por id.
  const ids = data.map((row, index) => getRowId(row, index));
  const [sortState, setSortState] = useState<DataGridSort | null>(defaultSort);
  const currentSort = sort !== undefined ? sort : sortState;
  const orderFor = (next: DataGridSort | null) => {
    const column = next ? columns.find((item) => item.key === next.columnKey) : undefined;
    if (!next || !column) return null;
    return sortGridRows(data.map((row) => valueOf(row, column)), column, locale, next.direction).map((index) => ids[index]);
  };
  const [orderIds, setOrderIds] = useState<string[] | null>(() => orderFor(currentSort));
  const [appliedSort, setAppliedSort] = useState<DataGridSort | null>(currentSort);
  if (!sameSort(currentSort, appliedSort)) {
    setAppliedSort(currentSort);
    setOrderIds(orderFor(currentSort));
  }
  const order = orderIds ? reconcileGridOrder(orderIds, ids) : ids.map((_, index) => index);
  const view = order.map((index) => data[index]);
  const [selectedState, setSelectedState] = useState<string[]>(defaultSelectedKeys ?? []);
  const checked = new Set(selectedKeys ?? selectedState);
  const setSelection = (keys: string[]) => {
    if (selectedKeys === undefined) setSelectedState(keys);
    onSelectionChange?.(keys);
    AccessibilityInfo.announceForAccessibility(`${keys.length} ${keys.length === 1 ? "linha selecionada" : "linhas selecionadas"}`);
  };
  const toggleRow = (r: number) => {
    const id = ids[order[r]];
    setSelection(checked.has(id) ? [...checked].filter((key) => key !== id) : [...checked, id]);
  };
  const allChecked = ids.length > 0 && ids.every((id) => checked.has(id));
  const someChecked = ids.some((id) => checked.has(id));
  const toggleSort = (column: DataGridColumn<Row>) => {
    const next: DataGridSort | null =
      currentSort?.columnKey !== column.key ? { columnKey: column.key, direction: "ascending" }
      : currentSort.direction === "ascending" ? { columnKey: column.key, direction: "descending" }
      : null;
    if (sort === undefined) setSortState(next);
    onSortChange?.(next);
    AccessibilityInfo.announceForAccessibility(next ? `Ordenado por ${column.header}, ${directionText[next.direction]}` : "Ordem original");
  };
  const [editing, setEditing] = useState<(Cell & { draft: string; error?: string }) | null>(null);
  const [sheet, setSheet] = useState<(Cell & { error?: string }) | null>(null);

  const valueAt = valueOf;
  const isReadOnly = (column: DataGridColumn<Row>) => readOnly || Boolean(column.readOnly);
  const validate = (value: DataGridCellValue | undefined, column: DataGridColumn<Row>, row: Row) => {
    if (column.required && isEmptyGridValue(value)) return requiredText;
    return column.validate?.(value ?? null, row) ?? undefined;
  };

  const apply = (cell: Cell, value: DataGridCellValue) => {
    const column = columns[cell.c];
    const index = order[cell.r];
    const row = data[index];
    const previous = (valueAt(row, column) ?? null) as DataGridCellValue;
    if (previous === value) return;
    const next = data.slice();
    next[index] = { ...(row as object), [column.key]: value } as Row;
    const change = { rowId: ids[index], columnKey: column.key, value, previous };
    setData(next);
    onRowsChange?.(next, [change]);
    onCellChange?.(change);
  };

  const fail = (column: DataGridColumn<Row>, message: string) => AccessibilityInfo.announceForAccessibility(`${column.header}: ${message}`);

  const open = (cell: Cell) => {
    const column = columns[cell.c];
    if (isReadOnly(column)) return;
    const type = column.type ?? "text";
    if (type === "checkbox") return apply(cell, !valueAt(view[cell.r], column));
    if (type === "select" || type === "date") return setSheet(cell);
    setEditing({ ...cell, draft: editGridValue(valueAt(view[cell.r], column), column, locale) });
  };

  const commit = () => {
    if (!editing) return;
    const column = columns[editing.c];
    const result = coerceGridValue(editing.draft, column, locale);
    const error = result.ok ? validate(result.value, column, view[editing.r]) : reasonText[result.reason];
    if (error) {
      setEditing({ ...editing, error });
      fail(column, error);
      return;
    }
    apply(editing, (result as { value: DataGridCellValue }).value);
    setEditing(null);
  };

  const pick = (value: DataGridCellValue) => {
    if (!sheet) return;
    const column = columns[sheet.c];
    const error = validate(value, column, view[sheet.r]);
    if (error) {
      setSheet({ ...sheet, error });
      fail(column, error);
      return;
    }
    apply(sheet, value);
    setSheet(null);
  };

  const ink1 = t.pick<string>("--ink-1");
  const ink3 = t.pick<string>("--ink-3");
  const line = t.pick<string>("--line");
  const lineSoft = t.pick<string>("--line-soft", line);
  const surface = t.pick<string>("--surface");
  const surface2 = t.pick<string>("--surface-2");
  const critical = t.pick<string>("--critical");
  const criticalInk = t.pick<string>("--critical-ink", critical);
  const primaryInk = t.pick<string>("--primary-ink", "--primary");
  const small = t.pick<number>("--text-sm", 13);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [gridWidth, setGridWidth] = useState(0);
  const stickyMax = () => Math.max(MIN_COLUMN_WIDTH, gridWidth - (selectable ? SELECT_WIDTH : 0) - 64);
  const isSticky = (column: DataGridColumn<Row>) => stickyFirstColumn && columns.length > 1 && column.key === columns[0].key && gridWidth > 0;
  // A largura (ajustada ou de column.width) é guardada como foi pedida; a coluna fixa é limitada na hora
  // de desenhar, também quando a grade encolhe depois (giro de tela), para as outras continuarem
  // alcançáveis pela rolagem.
  // Só chave própria: uma coluna com key "constructor" não pode ler o protótipo do objeto.
  const widthOf = (column: DataGridColumn<Row>) => {
    const own = (Object.prototype.hasOwnProperty.call(widths, column.key) ? widths[column.key] : undefined) ?? column.width ?? 120;
    return isSticky(column) ? Math.min(own, stickyMax()) : own;
  };
  const resizeTo = (column: DataGridColumn<Row>, width: number, report: boolean) => {
    // A primeira coluna fixa fica fora da rolagem: mais larga que a grade, ela cortaria a própria
    // alça e não teria como voltar. Sobra sempre a caixa de seleção e uma faixa da parte que rola.
    const next = isSticky(column) ? Math.min(clampWidth(width), stickyMax()) : clampWidth(width);
    setWidths((all) => (all[column.key] === next ? all : { ...all, [column.key]: next }));
    if (report) onColumnResize?.(column.key, next);
    return next;
  };
  const rowHeight = Math.max(MIN_TOUCH, t.pick<number>("--data-grid-row-height", 44));
  const editingColumn = editing ? columns[editing.c] : null;
  const sheetColumn = sheet ? columns[sheet.c] : null;

  const renderCell = (row: Row, r: number, column: DataGridColumn<Row>, c: number) => {
    const type = column.type ?? "text";
    const value = valueAt(row, column);
    const error = validate(value, column, row);
    const ro = isReadOnly(column);
    const isEditing = editing?.r === r && editing?.c === c;
    const text = type === "checkbox" ? (value ? "Sim" : "Não") : displayGridValue(value, column, locale);
    const cellStyle = {
      width: widthOf(column),
      minHeight: rowHeight,
      paddingHorizontal: 12,
      justifyContent: "center" as const,
      borderRightWidth: c < columns.length - 1 ? 1 : 0,
      borderColor: lineSoft,
      backgroundColor: error ? t.mix(critical, 8, surface) : surface,
    };
    if (isEditing && editing) {
      return (
        <View key={column.key} style={[cellStyle, { borderWidth: 2, borderColor: primaryInk }]}>
          <TextInput
            autoFocus
            accessibilityLabel={`${column.header}, linha ${r + 1}`}
            accessibilityHint={editing.error}
            value={editing.draft}
            keyboardType={type === "number" ? "decimal-pad" : "default"}
            returnKeyType="done"
            onChangeText={(draft) => setEditing({ ...editing, draft, error: undefined })}
            onSubmitEditing={commit}
            onBlur={() => {
              if (!editing.error) commit();
            }}
            style={{ color: ink1, fontSize: small, padding: 0, ...t.font("--font-body", "--weight-regular") }}
          />
        </View>
      );
    }
    const name = `${column.header}, linha ${r + 1}: ${text || "vazia"}${error ? `. ${error}` : ""}`;
    return (
      <Pressable
        key={column.key}
        accessibilityRole={type === "checkbox" ? "checkbox" : "button"}
        accessibilityLabel={name}
        accessibilityState={type === "checkbox" ? { checked: Boolean(value), disabled: ro } : { disabled: ro }}
        accessibilityHint={ro ? "Somente leitura" : type === "checkbox" ? undefined : "Toque para editar"}
        onPress={ro ? undefined : () => open({ r, c })}
        style={({ pressed }) => [cellStyle, pressed && !ro ? { backgroundColor: surface2 } : null]}
      >
        {type === "checkbox" ? (
          <View style={{ alignItems: "center" }}>
            <View style={{ width: 20, height: 20, borderRadius: t.pick<number>("--radius-sm", 4), borderWidth: 1.5, borderColor: value ? primaryInk : t.pick<string>("--line-strong", line), backgroundColor: value ? primaryInk : surface, alignItems: "center", justifyContent: "center" }}>
              {value ? (
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.pick<string>("--on-primary", surface)} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M5 12.5l4.5 4.5L19 7.5" />
                </Svg>
              ) : null}
            </View>
          </View>
        ) : (
          <Text numberOfLines={1} style={{ color: error ? criticalInk : ro ? ink3 : ink1, fontSize: small, textAlign: type === "number" ? "right" : "left", ...t.font(type === "number" ? ["--interface-detail-font", "--font-mono"] : "--font-body", "--weight-regular") }}>
            {text}
          </Text>
        )}
      </Pressable>
    );
  };

  const checkBox = (on: boolean, mixed = false) => (
    <View style={{ width: 20, height: 20, borderRadius: t.pick<number>("--radius-sm", 4), borderWidth: 1.5, borderColor: on || mixed ? primaryInk : t.pick<string>("--line-strong", line), backgroundColor: on || mixed ? primaryInk : surface, alignItems: "center", justifyContent: "center" }}>
      {on || mixed ? (
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={t.pick<string>("--on-primary", surface)} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <Path d={on ? "M5 12.5l4.5 4.5L19 7.5" : "M6 12h12"} />
        </Svg>
      ) : null}
    </View>
  );
  const headerText = (column: DataGridColumn<Row>, sorted?: "ascending" | "descending") => (
    <Text numberOfLines={1} style={{ flexShrink: 1, color: sorted ? ink1 : ink3, fontSize: t.pick<number>("--text-eyebrow", 11), textTransform: "uppercase", letterSpacing: 1, textAlign: column.type === "number" ? "right" : "left", ...t.font(["--interface-detail-font", "--font-mono"], "--weight-medium") }}>
      {column.header}
    </Text>
  );
  const headerCell = (column: DataGridColumn<Row>, last: boolean) => {
    const cell = sortableHeader(column, last);
    if (!resizableColumns) return cell;
    return (
      <View key={column.key}>
        {cell}
        <ResizeHandle label={`Redimensionar ${column.header}`} width={widthOf(column)} color={t.pick<string>("--line-strong", line)} onResize={(width, report) => resizeTo(column, width, report)} />
      </View>
    );
  };
  const sortableHeader = (column: DataGridColumn<Row>, last: boolean) => {
    const box = { width: widthOf(column), minHeight: 36, paddingLeft: 12, paddingRight: resizableColumns ? 24 : 12, justifyContent: "center" as const, borderRightWidth: last ? 0 : 1, borderColor: lineSoft };
    if (!column.sortable) return <View key={column.key} style={box}>{headerText(column)}</View>;
    const sorted = currentSort?.columnKey === column.key ? currentSort.direction : undefined;
    return (
      <Pressable
        key={column.key}
        accessibilityRole="button"
        accessibilityLabel={sorted ? `${column.header}, ordenado ${directionText[sorted]}` : column.header}
        accessibilityHint="Toque para ordenar"
        onPress={() => toggleSort(column)}
        style={({ pressed }) => [box, { minHeight: MIN_TOUCH, flexDirection: "row", alignItems: "center", gap: 4, justifyContent: column.type === "number" ? "flex-end" : "flex-start" }, pressed ? { backgroundColor: t.mix(ink1, 8, surface2) } : null]}
      >
        {headerText(column, sorted)}
        <Svg width={11} height={11} viewBox="0 0 24 24" fill="none" stroke={sorted ? primaryInk : ink3} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" style={sorted === "descending" ? { transform: [{ rotate: "180deg" }] } : undefined}>
          <Path d={sorted ? "m18 15-6-6-6 6" : "M8 9l4-4 4 4M8 15l4 4 4-4"} />
        </Svg>
      </Pressable>
    );
  };
  const selectHeader = () => (
    <Pressable
      key="select"
      accessibilityRole="checkbox"
      accessibilityLabel="Selecionar todas as linhas"
      accessibilityState={{ checked: allChecked ? true : someChecked ? "mixed" : false, disabled: ids.length === 0 }}
      onPress={ids.length ? () => setSelection(allChecked ? [] : ids.slice()) : undefined}
      style={{ width: SELECT_WIDTH, minHeight: MIN_TOUCH, alignItems: "center", justifyContent: "center", borderRightWidth: 1, borderColor: lineSoft }}
    >
      {checkBox(allChecked, someChecked && !allChecked)}
    </Pressable>
  );
  const selectCell = (r: number) => {
    const on = checked.has(ids[order[r]]);
    return (
      <Pressable
        key="select"
        accessibilityRole="checkbox"
        accessibilityLabel={`Selecionar linha ${r + 1}`}
        accessibilityState={{ checked: on }}
        onPress={() => toggleRow(r)}
        style={{ width: SELECT_WIDTH, minHeight: rowHeight, alignItems: "center", justifyContent: "center", borderRightWidth: 1, borderColor: lineSoft, backgroundColor: surface }}
      >
        {checkBox(on)}
      </Pressable>
    );
  };
  const headerRow = (from: number) => (
    <View accessibilityRole="header" style={{ flexDirection: "row", backgroundColor: surface2, borderBottomWidth: 1, borderColor: line }}>
      {selectable && from === 0 ? selectHeader() : null}
      {columns.slice(from).map((column, i) => headerCell(column, from + i === columns.length - 1))}
    </View>
  );
  const rowsOf = (from: number, to: number) =>
    view.map((row, r) => (
      <View key={ids[order[r]]} accessibilityState={selectable ? { selected: checked.has(ids[order[r]]) } : undefined} style={{ flexDirection: "row", borderBottomWidth: r < view.length - 1 ? 1 : 0, borderColor: lineSoft }}>
        {selectable && from === 0 ? selectCell(r) : null}
        {columns.slice(from, to).map((column, i) => renderCell(row, r, column, from + i))}
      </View>
    ));
  const scrollHeight = typeof maxHeight === "number" ? { maxHeight } : undefined;
  // Sem primeira coluna fixa, o cabeçalho fica parado e só as linhas rolam. Com ela, a primeira coluna
  // fica fora da rolagem lateral e o cabeçalho rola junto com as linhas (RN não tem position: sticky).
  const grid = stickyFirstColumn && columns.length > 1 ? (
    <ScrollView style={scrollHeight} nestedScrollEnabled>
      <View style={{ flexDirection: "row" }}>
        <View style={{ borderRightWidth: 1, borderColor: line }}>
          <View accessibilityRole="header" style={{ flexDirection: "row", backgroundColor: surface2, borderBottomWidth: 1, borderColor: line }}>{selectable ? selectHeader() : null}{headerCell(columns[0], true)}</View>
          {rowsOf(0, 1)}
        </View>
        <ScrollView horizontal>
          <View>
            {headerRow(1)}
            {rowsOf(1, columns.length)}
          </View>
        </ScrollView>
      </View>
    </ScrollView>
  ) : (
    <ScrollView horizontal>
      <View>
        {headerRow(0)}
        <ScrollView style={scrollHeight} nestedScrollEnabled>{rowsOf(0, columns.length)}</ScrollView>
      </View>
    </ScrollView>
  );

  return (
    <View {...rest} onLayout={(e) => { setGridWidth(e.nativeEvent.layout.width); rest.onLayout?.(e); }} accessibilityLabel={label} style={[{ borderWidth: 1, borderColor: line, borderRadius: t.pick<number>("--radius-lg", 12), backgroundColor: surface, overflow: "hidden" }, style]}>
      {grid}
      {editing?.error && editingColumn ? (
        <Text accessibilityLiveRegion="polite" style={{ color: criticalInk, fontSize: t.pick<number>("--text-xs", 12), paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: 1, borderColor: line }}>
          {`${editingColumn.header}: ${editing.error}`}
        </Text>
      ) : null}
      {sheet && sheetColumn ? (
        <Modal open onClose={() => setSheet(null)} title={`${sheetColumn.header}, linha ${sheet.r + 1}`}>
          {(sheetColumn.type ?? "text") === "date" ? (
            <View style={{ gap: 8 }}>
              <Calendar
                mode="single"
                locale={locale}
                value={dateFromIso(String(valueAt(view[sheet.r], sheetColumn) ?? ""))}
                onChange={(next) => {
                  if (next instanceof Date) pick(isoFromDate(next));
                }}
              />
              <Button variant="ghost" onPress={() => pick(null)}>Limpar</Button>
            </View>
          ) : (
            <View accessibilityRole="radiogroup" accessibilityLabel={`Opções de ${sheetColumn.header}`}>
              {(sheetColumn.options ?? []).map((option) => {
                const checked = valueAt(view[sheet.r], sheetColumn) === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityLabel={option.label}
                    accessibilityState={{ checked }}
                    onPress={() => pick(option.value)}
                    style={({ pressed }) => ({ minHeight: MIN_TOUCH, paddingHorizontal: 12, justifyContent: "center", borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: pressed || checked ? surface2 : "transparent" })}
                  >
                    <Text style={{ color: ink1, fontSize: t.pick<number>("--text-md", 15), ...t.font("--font-body", checked ? "--weight-semi" : "--weight-regular") }}>{option.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          {sheet.error ? <Text accessibilityLiveRegion="polite" style={{ color: criticalInk, fontSize: small, marginTop: 8 }}>{sheet.error}</Text> : null}
        </Modal>
      ) : null}
    </View>
  );
}
