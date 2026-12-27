// Money, LevelMeter e MediaRail no celular: texto do valor, nível falado e cartões tocáveis.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type React from "react";
import { act, create } from "react-test-renderer";
import { Linking, Text, View } from "react-native";
import { RefyProvider, Money, LevelMeter, MediaRail } from "../src";

const render = (node: React.ReactElement) => { let tree!: ReturnType<typeof create>; act(() => { tree = create(<RefyProvider>{node}</RefyProvider>); }); return tree; };
const textOf = (tree: ReturnType<typeof create>) => tree.root.findAllByType(Text).map((n) => ([] as unknown[]).concat(n.props.children).join(""));

test("pure/currencyOf.ts é cópia idêntica da web", () => {
  expect(readFileSync(join(__dirname, "../src/pure/currencyOf.ts"), "utf8")).toBe(readFileSync(join(__dirname, "../../../src/lib/currencyOf.ts"), "utf8"));
});

test("Money: moeda pelo idioma, ordem do idioma, sinal e números tabulares", () => {
  expect(textOf(render(<Money value={12480.5} locale="en-US" />))).toEqual(["$12,480.50"]);
  expect(textOf(render(<Money value={12480.5} locale="pt-BR" />))[0]).toMatch(/^R\$\u200912\.480,50$/);
  expect(textOf(render(<Money value={12480.5} locale="es-ES" />))[0]).toMatch(/^12\.480,50\u2009€$/);
  expect(textOf(render(<Money value={1250} locale="en-US" currency="EUR" signed />))).toEqual(["+€1,250.00"]);
  const style = Object.assign({}, ...([] as object[]).concat(render(<Money value={1} locale="en-US" />).root.findByType(Text).props.style).flat(Infinity as 1).filter(Boolean));
  expect(style.fontVariant).toEqual(["tabular-nums"]);
});

test("LevelMeter: barra de progresso com o nome do nível; fora da faixa vai para a ponta", () => {
  const meter = (value: number) => render(<LevelMeter label="Priority" levels={["Low", "Medium", "High", "Urgent"]} value={value} />).root.findAll((n) => n.type === View && n.props.accessibilityRole === "progressbar")[0];
  expect(meter(1).props.accessibilityLabel).toBe("Priority");
  expect(meter(1).props.accessibilityValue).toEqual({ min: 0, max: 3, now: 1, text: "Medium" });
  expect(meter(9).props.accessibilityValue.now).toBe(3);
  expect(meter(-2).props.accessibilityValue.now).toBe(0);
});

test("MediaRail: lista com nome, cartão com href é link que abre pelo Linking e onItemPress manda", () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
  const items = [{ title: "Teapot", media: null, href: "https://example.com/teapot" }, { title: "Mug", media: null }];
  const tree = render(<MediaRail label="Recently viewed" items={items} />);
  const cards = (t: ReturnType<typeof create>) => t.root.findAll((n) => typeof n.type !== "string" && typeof n.props.onPress === "function" && /link|button/.test(n.props.accessibilityRole ?? "")).filter((n, _i, all) => !all.some((o) => o !== n && o.findAll((x) => x === n).length));
  expect(tree.root.findAll((n) => n.type === View && n.props.accessibilityRole === "list")[0].props.accessibilityLabel).toBe("Recently viewed");
  const links = cards(tree);
  expect(links).toHaveLength(1);
  expect(links[0].props.accessibilityRole).toBe("link");
  act(() => links[0].props.onPress());
  expect(open).toHaveBeenCalledWith("https://example.com/teapot");
  const pressed: string[] = [];
  const both = cards(render(<MediaRail label="Shop" items={items} onItemPress={(item) => pressed.push(item.title)} />));
  expect(both.map((p) => p.props.accessibilityRole)).toEqual(["link", "button"]);
  act(() => both[1].props.onPress());
  expect(pressed).toEqual(["Mug"]);
  open.mockRestore();
});
