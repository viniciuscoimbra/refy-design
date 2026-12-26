// Contrato do PropertyPicker (curadoria lote 6, 20/12/2026): linha de propriedades editáveis em linha
// (estado, prioridade, responsável, data, etiquetas), cada uma num botão compacto que abre um menu
// com busca. Web e Mobile implementam o mesmo contrato.

/** Kind of property. It sets the icon, the menu and the kind of value. */
export type PropertyPickerType = "status" | "priority" | "assignee" | "date" | "label";

/** Color of a status or a label: the same tones as StatusDot. */
export type PropertyPickerTone = "good" | "ok" | "warn" | "critical" | "info" | "neutral";

/** One choice in the menu of a property. */
export interface PropertyPickerOption {
  /** Value stored for the property. */
  value: string;
  /** Text shown in the button and in the menu, and matched by the search. */
  label: string;
  /** Dot color of a status or a label. */
  tone?: PropertyPickerTone;
  /** Bars of a priority, from 0 (none) to 4 (urgent). */
  level?: 0 | 1 | 2 | 3 | 4;
  /** Photo of a person (assignee). */
  avatarSrc?: string;
  /** Initials of a person when there is no photo. Default: from `label`. */
  initials?: string;
  /** Extra words the search matches, e.g. an email. */
  keywords?: string;
  /** Key that picks this choice while the menu is open and the search is empty, e.g. "1". Shown next to it. */
  shortcut?: string;
}

/** One property of a PropertyPicker. */
export interface PropertyPickerProperty {
  /** Key of the property in `value`, e.g. "status". */
  id: string;
  /** Kind of property. */
  type: PropertyPickerType;
  /** Name of the property, e.g. "Status". Read with the value: "Status: In progress". */
  label: string;
  /** Choices of the menu. A priority without options gets the five levels from No priority to Urgent. Not used by `date`. */
  options?: PropertyPickerOption[];
  /** Text of the button while the property is empty. Default from the locale, e.g. "No priority". */
  placeholder?: string;
  /** Key that opens this menu while focus is inside the picker, e.g. "s". Shown in the menu and given to `aria-keyshortcuts`. */
  shortcut?: string;
  /** Turns off this property only. */
  disabled?: boolean;
}

/** Value of one property: an option value, a list of values for `label`, a date as "YYYY-MM-DD", or `null` when empty. */
export type PropertyPickerValue = string | string[] | null;

/** Props for the PropertyPicker component. */
export interface PropertyPickerCoreProps {
  /** Language and region the component formats dates and amounts with, such as "en-US", also in what it opens inside. On the web the default is the `LocaleProvider` locale and the texts keep coming from its messages; on mobile the default is "pt-BR", the texts are in Portuguese and the number counters keep their own format. The day numbers of the calendar are not formatted. */
  locale?: string;
  /** The properties, in order. */
  properties: PropertyPickerProperty[];
  /** Values by property id (controlled). */
  value?: Record<string, PropertyPickerValue>;
  /** Values at first when `value` is not controlled. */
  defaultValue?: Record<string, PropertyPickerValue>;
  /** Called with all the values and the id of the property that changed. */
  onChange?: (value: Record<string, PropertyPickerValue>, changed: string) => void;
  /** "horizontal" puts the buttons in a row; "vertical" lists each property name beside its button. Default "horizontal". */
  layout?: "horizontal" | "vertical";
  /** Accessible name of the group. Default from the locale ("Properties"). */
  label?: string;
  /** Turns off every property. */
  disabled?: boolean;
}
