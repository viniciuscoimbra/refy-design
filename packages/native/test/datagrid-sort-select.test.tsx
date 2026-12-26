// DataGrid no celular: ordenar pelo cabeçalho em três toques e selecionar linhas, com a mesma regra da web.
import { act, create } from "react-test-renderer";
import { AccessibilityInfo, TextInput } from "react-native";
import { DataGrid, RefyProvider } from "../src";

type Row = { id: string; name: string; price: number | null; kind: string | null };
const rows: Row[] = [
  { id: "a", name: "Luminária", price: 49.9, kind: "luz" },
  { id: "b", name: "Estante", price: 189, kind: "movel" },
  { id: "c", name: "Tapete", price: null, kind: null },
  { id: "d", name: "Vaso", price: 35.5, kind: "decor" },
];
const columns = [
  { key: "name", header: "Produto", sortable: true },
  { key: "price", header: "Preço", type: "number" as const, sortable: true },
  { key: "kind", header: "Categoria", type: "select" as const, sortable: true, options: [{ value: "luz", label: "Iluminação" }, { value: "movel", label: "Móveis" }, { value: "decor", label: "Decoração" }] },
];

afterEach(() => jest.restoreAllMocks());

function setup(extra: Record<string, unknown> = {}) {
  let tree!: ReturnType<typeof create>;
  const changes: unknown[] = [];
  act(() => {
    tree = create(<RefyProvider><DataGrid label="Estoque" columns={columns} rows={rows} getRowId={(row: Row) => row.id} onRowsChange={(_n: Row[], list: unknown[]) => changes.push(...list)} {...extra} /></RefyProvider>);
  });
  const host = (pred: (n: { props: Record<string, unknown> }) => boolean) => tree.root.findAll((n) => typeof n.type === "string" && pred(n as never));
  const names = () => host((n) => typeof n.props.accessibilityLabel === "string" && (n.props.accessibilityLabel as string).startsWith("Produto, linha")).map((n) => (n.props.accessibilityLabel as string).split(": ")[1]);
  const header = (start: string) => host((n) => n.props.accessibilityRole === "button" && typeof n.props.accessibilityLabel === "string" && (n.props.accessibilityLabel as string).startsWith(start))[0];
  const press = (node: { props: Record<string, unknown> }) => act(() => { if (typeof node.props.onClick === "function") (node.props.onClick as () => void)(); else (node.props.onPress as () => void)(); });
  return { tree, changes, host, names, header, press };
}

test("cabeçalho ordena crescente, decrescente e volta à ordem original, com vazio no fim e anúncio", () => {
  const spy = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const { names, header, press } = setup();
  expect(names()).toEqual(["Luminária", "Estante", "Tapete", "Vaso"]);
  press(header("Preço"));
  expect(names()).toEqual(["Vaso", "Luminária", "Estante", "Tapete"]);
  expect(header("Preço").props.accessibilityLabel).toBe("Preço, ordenado crescente");
  expect(spy).toHaveBeenLastCalledWith("Ordenado por Preço, crescente");
  press(header("Preço"));
  expect(names()).toEqual(["Estante", "Luminária", "Vaso", "Tapete"]);
  press(header("Preço"));
  expect(names()).toEqual(["Luminária", "Estante", "Tapete", "Vaso"]);
  expect(spy).toHaveBeenLastCalledWith("Ordem original");
  // Opção ordena pelo texto que aparece: Decoração, Iluminação, Móveis.
  press(header("Categoria"));
  expect(names()).toEqual(["Vaso", "Luminária", "Estante", "Tapete"]);
});

test("ordenação inicial, aviso da troca, e editar na coluna ordenada não faz a linha pular", () => {
  const sorts: unknown[] = [];
  const { tree, names, header, press, host, changes } = setup({ defaultSort: { columnKey: "price", direction: "ascending" }, onSortChange: (s: unknown) => sorts.push(s) });
  expect(names()).toEqual(["Vaso", "Luminária", "Estante", "Tapete"]);
  press(host((n) => typeof n.props.accessibilityLabel === "string" && (n.props.accessibilityLabel as string).startsWith("Preço, linha 1"))[0]);
  const input = tree.root.findAllByType(TextInput)[0];
  act(() => { input.props.onChangeText("999"); });
  act(() => { input.props.onSubmitEditing(); });
  expect(changes).toEqual([{ rowId: "d", columnKey: "price", value: 999, previous: 35.5 }]);
  expect(names()).toEqual(["Vaso", "Luminária", "Estante", "Tapete"]);
  press(header("Preço"));
  expect(sorts).toEqual([{ columnKey: "price", direction: "descending" }]);
  expect(names()).toEqual(["Vaso", "Estante", "Luminária", "Tapete"]);
});

test("seleção: caixa por linha e no cabeçalho, com estado lido e ids na ordem do toque", () => {
  jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const picks: string[][] = [];
  const { host, press, header } = setup({ selectable: true, defaultSelectedKeys: ["b"], onSelectionChange: (keys: string[]) => picks.push(keys) });
  const box = (label: string) => host((n) => n.props.accessibilityRole === "checkbox" && n.props.accessibilityLabel === label)[0];
  expect(box("Selecionar linha 2").props.accessibilityState).toEqual({ checked: true });
  expect(box("Selecionar todas as linhas").props.accessibilityState.checked).toBe("mixed");
  press(box("Selecionar linha 1"));
  expect(picks.at(-1)).toEqual(["b", "a"]);
  press(box("Selecionar todas as linhas"));
  expect(picks.at(-1)).toEqual(["a", "b", "c", "d"]);
  expect(box("Selecionar todas as linhas").props.accessibilityState.checked).toBe(true);
  // A seleção segue a linha quando a ordem muda: depois de ordenar, a linha 1 é o Vaso.
  press(box("Selecionar todas as linhas"));
  press(header("Preço"));
  press(box("Selecionar linha 1"));
  expect(picks.at(-1)).toEqual(["d"]);
});
