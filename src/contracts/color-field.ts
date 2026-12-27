// Contrato do ColorField. `name` (campo de formulário do HTML) e `className` ficam só na web.

/** Props for the ColorField component. */
export interface ColorFieldCoreProps {
  /** Field name, shown above it and used as the accessible name of the swatch and the sliders. */
  label: string;
  /** Controlled color in hexadecimal (`#rrggbb`). */
  value?: string;
  /** Initial color (uncontrolled). Default black, #000000. */
  defaultValue?: string;
  /** Called with `#rrggbb` in lowercase whenever the color changes. */
  onChange?: (hex: string) => void;
  /** Colors offered as one-click swatches in the picker (e.g. the theme palette). */
  presets?: readonly string[];
  /** Help text below the field. */
  hint?: string;
  disabled?: boolean;
  /**
   * `field` (default): label, swatch and hexadecimal input. `swatch`: only a swatch that fills the
   * width, with the value below; `label` stays as the accessible name. For palettes in a row.
   */
  appearance?: "field" | "swatch";
}
