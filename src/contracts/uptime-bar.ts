// Contrato da UptimeBar (curadoria lote 3, 20/12/2026): disponibilidade por dia, como nas páginas de
// status do GitHub, da Vercel e do Atlassian Statuspage. Web e Mobile implementam o mesmo contrato.

/** State of a service on one day. "nodata" is a day without monitoring. */
export type UptimeStatus = "operational" | "degraded" | "partial" | "major" | "maintenance" | "nodata";

/** One day of the bar. */
export interface UptimeDay {
  /** The day, as "YYYY-MM-DD" or a Date. */
  date: string | Date;
  /** How the service did that day. */
  status: UptimeStatus;
  /** Short text for the tooltip, e.g. "Slow builds for 40 minutes". */
  note?: string;
  /** Share of the day the service was up, from 0 to 100. Without it, the status decides. */
  uptime?: number;
}

/** Props for the UptimeBar component. */
export interface UptimeBarCoreProps {
  /** Days from oldest to newest; the last one is today. Missing older days show as "nodata". */
  days: UptimeDay[];
  /** How many days the bar shows. Default 90. */
  range?: number;
  /** On narrow screens, shows only the last 60 or 30 days instead of scrolling sideways. Default `true`. */
  responsive?: boolean;
  /** Name of the service, shown above the bar, e.g. "API". */
  label?: string;
  /** Current state of the service, shown next to the name. */
  status?: UptimeStatus;
  /** Uptime percentage to show, from 0 to 100. Without it, it is calculated from the days shown: maintenance and "nodata" days do not count, "partial" counts as half a day. */
  uptime?: number;
}
