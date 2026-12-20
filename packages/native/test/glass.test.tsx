import { act, create } from "react-test-renderer";
import type { ReactElement } from "react";
import { View } from "react-native";
import { Accordion, Button, Card, Checkbox, GlassFill, Input, RefyProvider, Segmented, Slider, Switch, Toast, registerGlassRenderer } from "../src";
import type { GlassRenderProps } from "../src";
import vidro from "../../../src/themes/vidro.json";
import refy from "../../../src/themes/refy.json";

const screen = () => (
  <>
    <Button>Salvar</Button>
    <Button variant="primary">Enviar</Button>
    <Card><Input accessibilityLabel="Nome" /></Card>
    <Switch accessibilityLabel="Avisos" />
    <Checkbox label="Ofertas" defaultChecked />
    <Slider label="Volume" defaultValue={40} />
    <Segmented accessibilityLabel="Vista" options={[{ value: "a", label: "Lista" }, { value: "b", label: "Grade" }]} defaultValue="a" />
    <Accordion items={[{ id: "1", title: "Prazo", content: "Sete dias" }]} />
    <Toast id="t1" title="Salvo" />
  </>
);

// Segmented e Accordion de vidro animam por requestAnimationFrame (useFrameLoop): árvore que fica
// montada segue pedindo quadros depois do fim do arquivo ("Cannot log after tests are done").
const mounted: ReturnType<typeof create>[] = [];
const mount = (el: ReactElement) => {
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(el); });
  mounted.push(tree);
  return tree;
};
afterEach(() => {
  act(() => { mounted.splice(0).forEach((tree) => tree.unmount()); });
});

const fills = (theme: unknown, mode: "light" | "dark" = "light") => {
  const tree = mount(<RefyProvider theme={theme as never} mode={mode}>{screen()}</RefyProvider>);
  return tree.root.findAllByType(GlassFill).length;
};

test("o tema de vidro desenha vidro nos controles, claro e escuro, e o tema sólido não", () => {
  expect(fills(vidro)).toBeGreaterThanOrEqual(9);
  expect(fills(vidro, "dark")).toBe(fills(vidro));
  const tree = mount(<RefyProvider theme={refy as never}>{screen()}</RefyProvider>);
  expect(tree.root.findAll((n) => n.type === GlassFill && n.children.length > 0).length).toBe(0);
});

test("com um renderizador registrado, o vidro troca o fosco por ele e volta ao fosco quando sai", () => {
  const seen: GlassRenderProps[] = [];
  const Fake = (p: GlassRenderProps) => { seen.push(p); return <View testID="fake-glass" />; };
  let off!: () => void;
  act(() => { off = registerGlassRenderer(Fake); });
  const tree = mount(<RefyProvider theme={vidro as never}>{screen()}</RefyProvider>);
  const drawn = tree.root.findAllByProps({ testID: "fake-glass" }).filter((n) => typeof n.type === "string").length;
  expect(drawn).toBe(fills(vidro));
  expect(new Set(seen.map((p) => p.kind))).toEqual(new Set(["control", "surface", "field", "tile", "toast"]));
  act(() => { off(); });
  expect(tree.root.findAllByProps({ testID: "fake-glass" }).length).toBe(0);
});
