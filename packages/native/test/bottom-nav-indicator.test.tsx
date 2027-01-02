import { act, create } from "react-test-renderer";
import { RefyProvider } from "../src";
import { IconSlot } from "../src/icon";
import cobalto from "../../../src/themes/cobalto.json";

// O ícone do item atual fica sobre o indicador: com --primary-ink dava 1,25:1 no Refy claro e 1,63:1 no cobalto claro.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

for (const [name, theme] of [["refy", undefined], ["cobalto", cobalto]] as const) {
  for (const mode of ["light", "dark"] as const) {
    test(`BottomNav: ícone do item atual legível sobre o indicador (${name}, ${mode})`, () => {
      const { BottomNav } = require("../src");
      const items = [
        { id: "inicio", label: "Início", icon: null },
        { id: "busca", label: "Busca", icon: null },
      ];
      let tree!: ReturnType<typeof create>;
      act(() => { tree = create(<RefyProvider theme={theme as never} mode={mode}><BottomNav items={items} defaultValue="inicio" /></RefyProvider>); });
      const slot = tree.root.findAllByType(IconSlot)[0];
      const pill = slot.parent!;
      const styles = [pill.props.style].flat(Infinity) as Array<{ backgroundColor?: string } | null>;
      const background = styles.find((s) => s && s.backgroundColor)?.backgroundColor as string;
      expect(background).toMatch(/^#[0-9a-f]{6}$/i);
      expect(contrast(slot.props.color, background)).toBeGreaterThanOrEqual(3);
    });
  }
}
