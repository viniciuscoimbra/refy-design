// Contrato do TimePicker (curadoria lote 2, 20/12/2026): horário com fuso, como no Calendly,
// no Linear e no Google Agenda. Web e Mobile implementam o mesmo contrato.

export type TimePickerSize = "sm" | "md";

/** A time zone the person can choose. A plain IANA id also works. */
export interface TimeZoneOption {
  /** IANA id, e.g. "Europe/Lisbon". */
  value: string;
  /** Name shown in the list. Default: the zone name from `Intl` in the current language. */
  label?: string;
}

/** Props for the TimePicker component. */
export interface TimePickerCoreProps {
  /** Visible label above the field, also its accessible name. E.g. "Start time". */
  label: string;
  /** Controlled value as "HH:mm" (24h), whatever the display. `null` is an empty field. */
  value?: string | null;
  /** Initial value (uncontrolled), as "HH:mm". Default `null`. */
  defaultValue?: string | null;
  /** Called with "HH:mm" when a time is picked from the list or typed and confirmed (Enter or leaving the field). */
  onChange?: (value: string | null) => void;
  /** Minutes between the times in the list. Default 15. Typed times do not need to fall on a step. */
  step?: number;
  /** Earliest time, as "HH:mm". Default "00:00". */
  min?: string;
  /** Latest time, as "HH:mm". Default "23:59". */
  max?: string;
  /** IANA time zone of the value, e.g. "America/Sao_Paulo". Default: the device's zone. */
  timeZone?: string;
  /** Called with the IANA id chosen in the time zone list. */
  onTimeZoneChange?: (timeZone: string) => void;
  /** Zones offered next to the field. When passed, shows a time zone list with each name and offset ("GMT-3"), both from `Intl`. */
  timeZones?: Array<string | TimeZoneOption>;
  /** When `timeZone` differs from the device's zone, shows the same time in the device's zone below the field ("14:00 in Lisbon = 10:00 here"). */
  showLocalTime?: boolean;
  /** Language of the display: 24h in pt-BR and es, 12h with AM/PM in en. Default: the active language. */
  locale?: string;
  /** Text below the field. */
  hint?: string;
  /** Error below the field; colors the border. */
  error?: string;
  /** Turns off the field and the time zone list. */
  disabled?: boolean;
  /** Field size. Default "md". */
  size?: TimePickerSize;
}
