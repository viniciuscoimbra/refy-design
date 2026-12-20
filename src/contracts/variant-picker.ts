// Contrato do VariantPicker (curadoria lote 3, 20/12/2026): cor e tamanho de produto, com
// esgotado riscado, como em Amazon, Nike e Shopify. Web e Mobile implementam o mesmo contrato.

/** One choice in a VariantPicker, such as a color or a size. */
export interface VariantOption {
  /** Id returned by `onChange`. */
  value: string;
  /** Name shown and read aloud: "Navy", "M", "39". */
  label: string;
  /** Color of the swatch, from the product data (not from the theme), e.g. "#1f2a44". */
  color?: string;
  /** Image URL for a swatch with a pattern or a photo of the fabric. Wins over `color`. */
  image?: string;
  /** Out of stock: crossed out and read as "sold out". It can be focused but not chosen, unless `allowUnavailable`. */
  unavailable?: boolean;
  /** Short extra note read with the option, e.g. "Only 2 left". */
  hint?: string;
}

export type VariantPickerType = "swatch" | "text";
export type VariantPickerSize = "sm" | "md";

/** Props for the VariantPicker component. */
export interface VariantPickerCoreProps {
  /** Name of the group, shown above it with the chosen value: "Color: Navy". */
  label: string;
  /** The choices, in order. */
  options: VariantOption[];
  /** "swatch" draws color circles; "text" draws boxes with the label, for sizes. Default "text". */
  type?: VariantPickerType;
  /** Chosen `value`, or `null` for none. Use with `onChange`. */
  value?: string | null;
  /** Starting choice when `value` is not controlled. */
  defaultValue?: string | null;
  /** Called with the `value` of the option the person chose. */
  onChange?: (value: string) => void;
  /** Lets the person choose a sold-out option, e.g. to sign up for "notify me". Default `false`. */
  allowUnavailable?: boolean;
  /** Turns off the whole group. */
  disabled?: boolean;
  /** Option size. "sm" fits a product card. Default "md". */
  size?: VariantPickerSize;
}
