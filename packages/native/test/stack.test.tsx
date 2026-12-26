// Stack no celular: direção, espaço tirado do tema, alinhamento, distribuição e quebra de linha.
import { act, create } from "react-test-renderer";
import { Text, View } from "react-native";
import { RefyProvider, Stack } from "../src";

function rootStyle(tree: ReturnType<typeof create>) {
  const view = tree.root.findAll((n) => n.type === View && n.props.testID === "stack")[0];
  const style = ([] as object[]).concat(view.props.style).flat(Infinity as 1).filter(Boolean);
  return Object.assign({}, ...style) as Record<string, unknown>;
}

test("padrão: coluna, espaço md (--space-4), estica no eixo cruzado e não quebra", () => {
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Stack testID="stack"><Text>Um</Text><Text>Dois</Text></Stack></RefyProvider>); });
  expect(rootStyle(tree)).toMatchObject({ flexDirection: "column", gap: 16, alignItems: "stretch", justifyContent: "flex-start", flexWrap: "nowrap" });
});

test("horizontal com sm, centro, space-between e quebra", () => {
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Stack testID="stack" direction="horizontal" gap="sm" align="center" justify="space-between" wrap><Text>A</Text></Stack></RefyProvider>); });
  expect(rootStyle(tree)).toMatchObject({ flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" });
});

test("cada degrau segue o token do tema, e um tema que muda --space-* muda o espaço", () => {
  const steps = { none: 0, xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
  for (const [gap, px] of Object.entries(steps)) {
    let tree!: ReturnType<typeof create>;
    act(() => { tree = create(<RefyProvider><Stack testID="stack" gap={gap as keyof typeof steps}><Text>A</Text></Stack></RefyProvider>); });
    expect(rootStyle(tree).gap).toBe(px);
  }
  const roomy = { name: "roomy", tokens: { "--space-4": "20px" } };
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider theme={roomy as never}><Stack testID="stack"><Text>A</Text></Stack></RefyProvider>); });
  expect(rootStyle(tree).gap).toBe(20);
});

test("o style de quem usa vem por último e ganha", () => {
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Stack testID="stack" style={{ gap: 3, padding: 12 }}><Text>A</Text></Stack></RefyProvider>); });
  expect(rootStyle(tree)).toMatchObject({ gap: 3, padding: 12, flexDirection: "column" });
});
