// Contrato de props do LevelMeter: o que a web e o nativo implementam igual.

/** Props for the stepped level meter. */
export interface LevelMeterCoreProps {
  /** Step labels, from the lowest to the highest level (Low, Medium, High). */
  levels: string[];
  /** Index of the current level (0 = first step); steps up to it are lit. Out-of-range values are clamped. */
  value: number;
  /** Accessible name of the measure ("Priority"). */
  label: string;
  /** Shows the label of each step below the bar. Default true. */
  showLabels?: boolean;
}
