// Contrato do Ticket (lote 2 por indústria, viagem, 25/12/2026): bilhete genérico para cartão de
// embarque, ingresso e passagem de ônibus. Fontes: o modelo de cartão de embarque do Google Wallet e as
// semantic tags do Apple Wallet (hora no fuso do lugar, horário original e atual, valor sem a palavra do
// rótulo). Web e Mobile implementam o mesmo contrato.
import type { ReactNode } from "react";

/** Where the trip starts or ends. */
export interface TicketPlace {
  /** Short code shown big, such as an airport or station code: "PCL". */
  code: string;
  /** City or venue under the code: "Porto Claro". */
  city?: string;
  /** IANA time zone of the place, such as "America/Sao_Paulo". Times at this place show in this zone. */
  timeZone?: string;
}

/** Top of the ticket: who issued it. */
export interface TicketHeader {
  /** Name of the airline, bus company or venue. */
  name: string;
  /** Logo next to the name, such as an `<img alt="">` or an icon. Decorative: the name is the text. */
  logo?: ReactNode;
}

/** One label and value, such as "Gate" and "12". */
export interface TicketField {
  label: string;
  /** The value without the word of the label: "12", not "Gate 12". Empty (undefined, null or blank text) hides the field. */
  value?: string | number | null;
  /** Shows the value bigger, for what the person looks for first (gate, seat). */
  emphasis?: boolean;
}

/** One time on the ticket, such as boarding, departure or doors open. */
export interface TicketTime {
  /** "Boarding", "Departure", "Doors". */
  label: string;
  /** The time first planned. ISO 8601 with offset or Z ("2027-03-14T08:00:00-03:00"), or a Date. A string without offset would read in the device zone. */
  scheduled: Date | string;
  /** The time now, when it changed. Shown beside the original, which stays visible and crossed out. Same instant as `scheduled` means no change. */
  current?: Date | string;
  /** Which place's time zone to use. Default "from"; arrival times use "to". */
  place?: "from" | "to";
}

/** A short tag, such as the fare class or a special need. */
export interface TicketBadge {
  label: string;
  tone?: "success" | "info" | "warn" | "danger" | "neutral";
  /** Special need (wheelchair, assistance, travelling with a pet). Shown after the other badges, whatever the order given. */
  assistance?: boolean;
}

/** Kind of code to scan. "qr" is drawn by the refy QRCode; the others come as an image in `src`. */
export type TicketCodeType = "qr" | "aztec" | "pdf417" | "code128";

/** The code read at the gate or the door. */
export interface TicketCode {
  type: TicketCodeType;
  /** What the code holds. For "qr" it is encoded here; for the other types the image in `src` already holds it. */
  value: string;
  /** Text shown under the code, such as the booking reference, so a person can type it when the scanner fails. */
  alternateText?: string;
  /** Image of the code for types other than "qr". */
  src?: string;
  /** Accessible name of the code. Default "Ticket code". */
  label?: string;
}

/** State of the trip or the event, always shown with a word and a color. */
export type TicketStatus = "onTime" | "delayed" | "gateChanged" | "boarding" | "cancelled";

/** "full" is the whole ticket; "row" is one line for a list of trips (no fields, code or actions). */
export type TicketVariant = "full" | "row";

/** One action under the ticket. The first one is the main one. */
export interface TicketAction {
  label: string;
  onClick?: () => void;
  /** Link instead of a click handler. */
  href?: string;
}

/** Props for the Ticket component. */
export interface TicketCoreProps {
  /** Who issued the ticket. */
  header?: TicketHeader;
  /** Where it starts. Optional: an event ticket has no route. */
  from?: TicketPlace;
  /** Where it ends. */
  to?: TicketPlace;
  /** Main line, such as the flight number, the event name or the line of the bus. */
  title?: string;
  /** Labels and values. Empty values hide; a row left without fields closes. */
  fields?: TicketField[];
  /** Times with the original and the current one, in the zone of their place. */
  times?: TicketTime[];
  /** Tags; the ones marked `assistance` go last. */
  badges?: TicketBadge[];
  /** Code to scan. */
  code?: TicketCode;
  /** State of the trip, with a word and a color. Optional: an event ticket may have none. */
  status?: TicketStatus;
  /** Actions at the bottom (add to wallet, share, change seat). */
  actions?: TicketAction[];
  /** Default "full". */
  variant?: TicketVariant;
  /** Accessible name of the ticket. Default: the title, or the route. */
  label?: string;
  /** BCP 47 tag for the times. Default: the page language. */
  locale?: string;
  /** Time zone for times without a place zone, such as an event ticket. Default: the device zone. */
  timeZone?: string;
  /** `Intl.DateTimeFormat` options for each time. Default: hour and minute. */
  timeFormat?: Intl.DateTimeFormatOptions;
}
