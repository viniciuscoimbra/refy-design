// Contrato do ModifierGroup (lote 1 por indústria, 23/12/2026): adicionais de um item de cardápio
// (ponto da carne, molhos, extras), com as regras dos cardápios de entrega: mínimo e máximo de
// opções, quantidade por opção, opções grátis e grupos dentro de uma opção. Web e Mobile
// implementam o mesmo contrato; as regras ficam em funções puras iguais nos dois.

/** One choice inside a ModifierGroup, such as "Bacon" or "Medium rare". */
export interface ModifierOption {
  /** Key in `value`. It must be unique in the whole tree, nested groups included. */
  id: string;
  /** Name shown and read aloud. */
  label: string;
  /** Short text under the name, e.g. "Spicy". */
  description?: string;
  /** Extra price for each unit, in the currency of `formatOptions`. Missing or 0 means included. */
  price?: number;
  /** Image URL shown at the start of the row. */
  image?: string;
  /** Out of stock: read as "sold out", can be focused but not chosen. */
  soldOut?: boolean;
  /** Turns off this option. */
  disabled?: boolean;
  /** Most units of this option. More than 1 turns the group into quantity steppers. Default 1. */
  max?: number;
  /**
   * Groups that open under this option while it is chosen, such as "Sauce" under "Fries". When the
   * option is cleared, every choice inside them leaves `value` too. An option with groups counts as 1 unit.
   */
  groups?: ModifierGroupData[];
}

/** A group of choices, as data. The ModifierGroup component takes the same fields as props. */
export interface ModifierGroupData {
  /** Id used by `validateModifiers` to say which group has an error. */
  id: string;
  /** Name of the group: "Choose the doneness", "Extras". */
  label: string;
  /** Text under the name. Default: the rule, e.g. "Required · choose 1" or "Choose up to 2". */
  description?: string;
  /** Fewest units the person must choose. 1 or more makes the group required. Default 0. */
  min?: number;
  /** Most units in the group. With `min` = `max` = 1 and no option `max`, the group is a radio. Default no limit. */
  max?: number;
  /** How many units are free. The cheapest units are free, whatever order they were chosen in. Default 0. */
  freeCount?: number;
  /** The choices, in order. */
  options: ModifierOption[];
}

/** Units chosen of each option, by option id, for the whole tree. Missing or 0 means not chosen. */
export type ModifierValue = Record<string, number>;

/** How the group draws its options, derived from its rules. */
export type ModifierGroupMode = "radio" | "checkbox" | "quantity";

/** Props for the ModifierGroup component. */
export interface ModifierGroupCoreProps extends Omit<ModifierGroupData, "id"> {
  /** Language and region the component formats dates and amounts with, such as "en-US", also in what it opens inside. On the web the default is the `LocaleProvider` locale and the texts keep coming from its messages; on mobile the default is "pt-BR", the texts are in Portuguese and the number counters keep their own format. */
  locale?: string;
  /** Id of the group, passed to `validateModifiers`. Default: generated. */
  id?: string;
  /** Units chosen by option id. Use with `onChange`. */
  value?: ModifierValue;
  /** Starting choices when `value` is not controlled, e.g. an option that comes checked. */
  defaultValue?: ModifierValue;
  /** Called with the whole value after each change. */
  onChange?: (value: ModifierValue) => void;
  /** How prices are written, the same `Intl.NumberFormat` options as NumberInput. Default `{ style: "currency", currency: "BRL" }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Error message from the screen, e.g. after "Add" with a required group empty. */
  error?: string;
  /** Error messages of the groups inside options, by group id, as `validateModifiers` reports them. */
  groupErrors?: Record<string, string>;
  /** Turns off the whole group. */
  disabled?: boolean;
}
