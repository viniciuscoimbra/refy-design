import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { photos } from "../../blocks/photos";
import { VariantPicker } from "./VariantPicker";
import type { VariantOption } from "./VariantPicker";

// Product data: the swatch colors come from the catalog, not from the theme.
const colors: VariantOption[] = [
  { value: "navy", label: "Navy", color: "#1f2a44" },
  { value: "white", label: "White", color: "#ffffff" },
  { value: "sage", label: "Sage", color: "#9caf88" },
  { value: "terracotta", label: "Terracotta", color: "#c56a4a", unavailable: true },
  { value: "mustard", label: "Mustard", color: "#d9a520", hint: "Only 2 left" },
];
const sizes: VariantOption[] = [
  { value: "pp", label: "XS" },
  { value: "p", label: "S" },
  { value: "m", label: "M" },
  { value: "g", label: "L", unavailable: true },
  { value: "gg", label: "XL" },
];

const meta = {
  id: "components-molecules-variantpicker",
  title: "Components/Molecules/VariantPicker",
  component: VariantPicker,
  tags: ["autodocs"],
  args: { label: "Color", type: "swatch", options: colors, defaultValue: "navy" },
} satisfies Meta<typeof VariantPicker>;
export default meta;
type Story = StoryObj<typeof VariantPicker>;

export const Padrao: Story = { name: "Default" };

export const Tamanhos: Story = { name: "Sizes", args: { label: "Size", type: "text", options: sizes, defaultValue: null } };

// Which shoe sizes exist in each color: the app works out the combinations, the picker only shows them.
const stock: Record<string, string[]> = {
  navy: ["38", "39", "40", "42"],
  white: ["39", "40", "41"],
  sage: ["38", "41", "42"],
};
const shoeColors: VariantOption[] = [
  { value: "navy", label: "Navy", color: "#1f2a44" },
  { value: "white", label: "White", color: "#ffffff" },
  { value: "sage", label: "Sage", color: "#9caf88" },
];
function ColorAndSizeDemo() {
  const [color, setColor] = useState<string | null>("navy");
  const [size, setSize] = useState<string | null>(null);
  const available = color ? stock[color] : [];
  const shoeSizes: VariantOption[] = ["38", "39", "40", "41", "42"].map((n) => ({ value: n, label: n, unavailable: !available.includes(n) }));
  return (
    <div style={{ display: "grid", gap: "var(--space-5)", maxWidth: 360 }}>
      <VariantPicker
        label="Color"
        type="swatch"
        options={shoeColors}
        value={color}
        onChange={(next) => {
          setColor(next);
          if (size && !stock[next].includes(size)) setSize(null);
        }}
      />
      <VariantPicker label="Size" options={shoeSizes} value={size} onChange={setSize} />
    </div>
  );
}
export const CorETamanho: Story = { name: "Color and size", render: () => <ColorAndSizeDemo /> };

function NotifyDemo() {
  const [size, setSize] = useState<string | null>("m");
  const soldOut = sizes.find((option) => option.value === size)?.unavailable;
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", maxWidth: 360 }}>
      <VariantPicker label="Size" options={sizes} value={size} onChange={setSize} allowUnavailable />
      <p role="status" style={{ margin: 0, color: "var(--ink-2)", fontSize: "var(--text-sm)" }}>
        {soldOut ? "Sold out in this size. We can email you when it is back." : "In stock, ships tomorrow."}
      </p>
    </div>
  );
}
export const AviseMe: Story = { name: "Notify me", render: () => <NotifyDemo /> };

export const Estampas: Story = {
  name: "Pattern swatches",
  args: {
    label: "Fabric",
    defaultValue: "blanket",
    options: [
      { value: "blanket", label: "Woven", image: photos.shopBlanket },
      { value: "notebook", label: "Linen", image: photos.shopNotebook },
      { value: "vase", label: "Clay", image: photos.shopVase, unavailable: true },
    ],
  },
};

export const Pequeno: Story = { name: "Small", args: { size: "sm" } };
