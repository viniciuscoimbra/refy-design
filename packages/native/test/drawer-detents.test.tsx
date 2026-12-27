import { act, create } from "react-test-renderer";
import { RefyProvider } from "../src";

type Props = Record<string, unknown>;
function hosts(tree: ReturnType<typeof create>, match: (p: Props) => boolean) {
  return tree.root.findAll((n) => typeof n.type === "string" && match(n.props as Props));
}

// Drawer com alturas: a alça troca de altura e diz a atual; sem modal ele fica fora do Modal do
// React Native, para a tela de trás continuar recebendo toques.
test("Drawer com alturas: a alça diz a altura e troca para a próxima", async () => {
  const { Drawer } = require("../src");
  const log: unknown[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Drawer open side="bottom" title="Corridas" detents={["peek", "medium", "large"]} detent="medium" onDetentChange={(d: unknown) => log.push(d)} onOpenChange={() => {}}>Corpo</Drawer></RefyProvider>); });
  await act(async () => {});
  const handle = hosts(tree, (p) => p.accessibilityLabel === "Altura do painel: média")[0];
  expect(handle.props.accessibilityRole).toBe("button");
  act(() => { handle.props.onClick({}); });
  expect(log).toEqual(["large"]);
  act(() => tree.unmount());
});

test("Drawer com alturas sem controle começa na primeira e guarda a própria", async () => {
  const { Drawer } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Drawer open side="bottom" title="Corridas" detents={["peek", 0.4]} onOpenChange={() => {}}>Corpo</Drawer></RefyProvider>); });
  await act(async () => {});
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Altura do painel: pequena")[0].props.onClick({}); });
  expect(hosts(tree, (p) => p.accessibilityLabel === "Altura do painel: 40% da tela")).toHaveLength(1);
  act(() => tree.unmount());
});

test("Drawer sem modal não abre um Modal do React Native", async () => {
  const { Drawer } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Drawer open modal={false} side="bottom" title="Corridas" detents={["medium"]} onOpenChange={() => {}}>Corpo</Drawer></RefyProvider>); });
  await act(async () => {});
  const modals = (t: ReturnType<typeof create>) => t.root.findAll((n) => (n.type as unknown) === "RCTModalHostView" || (n.type as { displayName?: string })?.displayName === "Modal").length;
  expect(modals(tree)).toBe(0);
  act(() => { tree.update(<RefyProvider><Drawer open side="bottom" title="Corridas" detents={["medium"]} onOpenChange={() => {}}>Corpo</Drawer></RefyProvider>); });
  await act(async () => {});
  expect(modals(tree)).toBeGreaterThan(0);
  expect(hosts(tree, (p) => typeof p.accessibilityLabel === "string" && (p.accessibilityLabel as string).startsWith("Altura do painel"))).toHaveLength(0);
  act(() => tree.unmount());
});

test("fração da tela: número de 0 a 1 ou porcentagem em texto, presa entre 0 e 1", () => {
  const { toFraction, ofScreen } = require("../src/fraction");
  expect(toFraction(0.5)).toBe(0.5);
  expect(toFraction("92%")).toBe(0.92);
  expect(toFraction(1.4)).toBe(1);
  expect(toFraction("-10%")).toBe(0);
  expect(toFraction("abc%" as never)).toBe(0);
  expect(ofScreen(0.9, 400)).toBe(360);
  expect(ofScreen("50%", 801)).toBe(401);
});
