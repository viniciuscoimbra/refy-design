import { useState } from "react";
import { AccessibilityInfo, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { DataGridCellChange, DataGridCellValue, DataGridColumn, DataGridColumnType, DataGridCoreProps, DataGridOption } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { MIN_TOUCH } from "../primitives";
import { coerceGridValue, displayGridValue, editGridValue, isEmptyGridValue, dateFromIso, isoFromDate } from "../pure/gridValues";
import { Calendar } from "./Calendar";
import { Modal } from "./Modal";
import { Button } from "./Button";

export type { DataGridCellChange, DataGridCellValue, DataGridColumn, DataGridColumnType, DataGridOption };

export interface DataGridProps<Row = Record<string, unknown>> extends DataGridCoreProps<Row>, Omit<ViewProps, "children"> {
  /** Só no nativo: idioma dos números e datas (o pacote não tem contexto de idioma). Padrão "pt-BR". */
  locale?: string;
}

type Cell = { r: number; c: number };

const reasonText = { number: "Digite um número.", date: "Digite uma data.", option: "Escolha uma das opções." } as const;
const requiredText = "Esta célula não pode ficar vazia.";

/**
 * Tabela editável no toque: cada célula é um botão de 44 pt que lê coluna, linha, valor e erro.
 * Tocar em texto ou número abre um campo na própria célula (Enter do teclado confirma); a opção
 * abre a lista numa folha, a data abre o Calendar, a caixa alterna. Validação igual à web: o valor
 * que não serve mantém o campo aberto com a mensagem, anunciada. Sem seleção de intervalo, copiar e
 * colar várias células (DIVERGENCIAS.md).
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
  const [editing, setEditing] = useState<(Cell & { draft: string; error?: string }) | null>(null);
  const [sheet, setSheet] = useState<(Cell & { error?: string }) | null>(null);

  const valueAt = (row: Row, column: DataGridColumn<Row>) => (row as Record<string, unknown>)[column.key] as DataGridCellValue | undefined;
  const isReadOnly = (column: DataGridColumn<Row>) => readOnly || Boolean(column.readOnly);
  const validate = (value: DataGridCellValue | undefined, column: DataGridColumn<Row>, row: Row) => {
    if (column.required && isEmptyGridValue(value)) return requiredText;
    return column.validate?.(value ?? null, row) ?? undefined;
  };

  const apply = (cell: Cell, value: DataGridCellValue) => {
    const column = columns[cell.c];
    const row = data[cell.r];
    const previous = (valueAt(row, column) ?? null) as DataGridCellValue;
    if (previous === value) return;
    const next = data.slice();
    next[cell.r] = { ...(row as object), [column.key]: value } as Row;
    const change = { rowId: getRowId(row, cell.r), columnKey: column.key, value, previous };
    setData(next);
    onRowsChange?.(next, [change]);
    onCellChange?.(change);
  };

  const fail = (column: DataGridColumn<Row>, message: string) => AccessibilityInfo.announceForAccessibility(`${column.header}: ${message}`);

  const open = (cell: Cell) => {
    const column = columns[cell.c];
    if (isReadOnly(column)) return;
    const type = column.type ?? "text";
    if (type === "checkbox") return apply(cell, !valueAt(data[cell.r], column));
    if (type === "select" || type === "date") return setSheet(cell);
    setEditing({ ...cell, draft: editGridValue(valueAt(data[cell.r], column), column, locale) });
  };

  const commit = () => {
    if (!editing) return;
    const column = columns[editing.c];
    const result = coerceGridValue(editing.draft, column, locale);
    const error = result.ok ? validate(result.value, column, data[editing.r]) : reasonText[result.reason];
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
    const error = validate(value, column, data[sheet.r]);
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
  const widthOf = (column: DataGridColumn<Row>) => column.width ?? 120;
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

  const headerCell = (column: DataGridColumn<Row>, last: boolean) => (
    <View key={column.key} style={{ width: widthOf(column), minHeight: 36, paddingHorizontal: 12, justifyContent: "center", borderRightWidth: last ? 0 : 1, borderColor: lineSoft }}>
      <Text numberOfLines={1} style={{ color: ink3, fontSize: t.pick<number>("--text-eyebrow", 11), textTransform: "uppercase", letterSpacing: 1, textAlign: column.type === "number" ? "right" : "left", ...t.font(["--interface-detail-font", "--font-mono"], "--weight-medium") }}>
        {column.header}
      </Text>
    </View>
  );
  const headerRow = (from: number) => (
    <View accessibilityRole="header" style={{ flexDirection: "row", backgroundColor: surface2, borderBottomWidth: 1, borderColor: line }}>
      {columns.slice(from).map((column, i) => headerCell(column, from + i === columns.length - 1))}
    </View>
  );
  const rowsOf = (from: number, to: number) =>
    data.map((row, r) => (
      <View key={getRowId(row, r)} style={{ flexDirection: "row", borderBottomWidth: r < data.length - 1 ? 1 : 0, borderColor: lineSoft }}>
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
          <View accessibilityRole="header" style={{ flexDirection: "row", backgroundColor: surface2, borderBottomWidth: 1, borderColor: line }}>{headerCell(columns[0], true)}</View>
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
    <View {...rest} accessibilityLabel={label} style={[{ borderWidth: 1, borderColor: line, borderRadius: t.pick<number>("--radius-lg", 12), backgroundColor: surface, overflow: "hidden" }, style]}>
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
                value={dateFromIso(String(valueAt(data[sheet.r], sheetColumn) ?? ""))}
                onChange={(next) => {
                  if (next instanceof Date) pick(isoFromDate(next));
                }}
              />
              <Button variant="ghost" onPress={() => pick(null)}>Limpar</Button>
            </View>
          ) : (
            <View accessibilityRole="radiogroup" accessibilityLabel={`Opções de ${sheetColumn.header}`}>
              {(sheetColumn.options ?? []).map((option) => {
                const checked = valueAt(data[sheet.r], sheetColumn) === option.value;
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
