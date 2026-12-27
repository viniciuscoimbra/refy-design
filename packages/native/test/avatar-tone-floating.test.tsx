import { act, create } from "react-test-renderer";
import { RefyProvider, Avatar, IconButton } from "../src";

// tone pinta as iniciais com o fundo suave e o texto forte da família; floating vira pílula translúcida.
const flat = (style: unknown) => Object.assign({}, ...([style].flat(Infinity) as object[]).filter(Boolean));

test("Avatar tone: fundo suave e texto da mesma família; auto é estável pela semente; com color o tom sai", () => {
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Avatar initials="AL" tone="good" /><Avatar initials="AL" tone="auto" seed="Ana Lima" /><Avatar initials="AL" tone="auto" seed="Ana Lima" /><Avatar initials="AL" tone="good" color="#123456" /></RefyProvider>); });
  const views = tree.root.findAll((n) => String(n.type) === "View" && n.props.importantForAccessibility === "yes");
  const texts = tree.root.findAll((n) => String(n.type) === "Text");
  const [good, autoA, autoB, custom] = views.map((v) => flat(v.props.style));
  expect(good.backgroundColor).toBeTruthy();
  expect(flat(texts[0].props.style).color).not.toBe(good.backgroundColor);
  expect(autoA.backgroundColor).toBe(autoB.backgroundColor);
  expect(custom.backgroundColor).toBe("#123456");
  expect(tree.root.findAll((n) => ["Svg", "RNSVGSvgView"].includes(String(n.type)))).toHaveLength(0);
});

test("IconButton floating: pílula, fundo translúcido e borda", () => {
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><IconButton icon={null} variant="floating" accessibilityLabel="Fechar" /></RefyProvider>); });
  const button = tree.root.findAll((n) => n.props.accessibilityLabel === "Fechar" && typeof n.props.style === "function")[0];
  const style = flat(button.props.style({ pressed: false }));
  expect(style.borderRadius).toBe(style.width / 2);
  expect(String(style.backgroundColor ?? style.experimental_backgroundImage ?? "")).not.toBe("");
});
