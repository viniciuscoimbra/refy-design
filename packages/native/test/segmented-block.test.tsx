import { act, create } from "react-test-renderer";
import { RefyProvider, Segmented } from "../src";

// block ocupa a largura do contêiner e divide o espaço igual entre os segmentos, como na web.
const flat = (style: unknown) => Object.assign({}, ...([style].flat(Infinity) as object[]).filter(Boolean));
const options = [{ value: "lista", label: "Lista" }, { value: "quadro", label: "Quadro" }];

function render(block?: boolean) {
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Segmented label="Ver" options={options} block={block} /></RefyProvider>); });
  const group = tree.root.findAll((n) => n.props.accessibilityRole === "radiogroup" && typeof n.type !== "string")[0];
  const radios = tree.root.findAll((n) => n.props.accessibilityRole === "radio" && typeof n.props.style === "function");
  return { group: flat(group.props.style), radios: radios.map((r) => flat(r.props.style({ pressed: false }))) };
}

test("Segmented block estica o grupo e dá flex 1 a cada segmento; sem block nada muda", () => {
  const block = render(true), compact = render();
  expect(block.group.alignSelf).toBe("stretch");
  expect(block.radios).toHaveLength(2);
  for (const radio of block.radios) expect(radio.flex).toBe(1);
  expect(compact.group.alignSelf).toBe("flex-start");
  for (const radio of compact.radios) expect(radio.flex).toBeUndefined();
});
