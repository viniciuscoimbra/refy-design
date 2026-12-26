import type { Meta, StoryObj } from "@storybook/react";
import { Ticket } from "./Ticket";
import type { TicketProps } from "./Ticket";

// Made-up airline, cities and people. Times carry their offset and each place has its own zone, so the
// story reads the same on any machine: Porto Claro is UTC-3, Vale Norte is UTC-4.
const logo = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 16l20-8-6 12-3-5-5 3z" />
  </svg>
);

const flight: TicketProps = {
  header: { name: "Vela Airways", logo },
  title: "Flight VL 482",
  from: { code: "PCL", city: "Porto Claro", timeZone: "America/Sao_Paulo" },
  to: { code: "VNT", city: "Vale Norte", timeZone: "America/Manaus" },
  times: [
    { label: "Boarding", scheduled: "2027-03-14T07:20:00-03:00" },
    { label: "Departure", scheduled: "2027-03-14T08:00:00-03:00" },
    { label: "Arrival", scheduled: "2027-03-14T11:30:00-03:00", place: "to" },
  ],
  fields: [
    { label: "Passenger", value: "Lia Moreno" },
    { label: "Terminal", value: "2" },
    { label: "Gate", value: "12", emphasis: true },
    { label: "Seat", value: "14C", emphasis: true },
    { label: "Group", value: "3" },
    { label: "Booking", value: "QX7P2M" },
  ],
  badges: [{ label: "Wheelchair at the gate", assistance: true }, { label: "Economy" }, { label: "Priority", tone: "success" }],
  code: { type: "qr", value: "M1MORENO/LIA QX7P2M PCLVNTVL 0482 073Y014C0003", alternateText: "QX7P2M", label: "Boarding pass code" },
  status: "onTime",
};

const meta = {
  id: "components-organisms-ticket",
  title: "Components/Organisms/Ticket",
  component: Ticket,
  tags: ["autodocs"],
  args: flight,
  decorators: [(Story) => <div style={{ width: "100%", maxWidth: 440 }}><Story /></div>],
} satisfies Meta<typeof Ticket>;
export default meta;
type Story = StoryObj<typeof Ticket>;

export const Padrao: Story = { name: "Default" };

const delayedArgs = {
  status: "delayed",
  times: [
    { label: "Boarding", scheduled: "2027-03-14T07:20:00-03:00", current: "2027-03-14T08:05:00-03:00" },
    { label: "Departure", scheduled: "2027-03-14T08:00:00-03:00", current: "2027-03-14T08:45:00-03:00" },
    { label: "Arrival", scheduled: "2027-03-14T11:30:00-03:00", current: "2027-03-14T11:30:00-03:00", place: "to" },
  ],
  fields: [
    { label: "Passenger", value: "Lia Moreno" },
    { label: "Terminal", value: "" },
    { label: "Gate", value: "15", emphasis: true },
    { label: "Seat", value: "14C", emphasis: true },
    { label: "Group", value: null },
    { label: "Booking", value: "QX7P2M" },
  ],
} satisfies Partial<TicketProps>;

export const Atrasado: Story = {
  name: "Delayed, new gate",
  args: delayedArgs,
};

export const Ingresso: Story = {
  name: "Event ticket",
  args: {
    header: { name: "Hall Nine" },
    title: "Summer Strings Night",
    from: undefined,
    to: undefined,
    timeZone: "America/Sao_Paulo",
    timeFormat: { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" },
    times: [
      { label: "Doors", scheduled: "2027-01-22T19:00:00-03:00" },
      { label: "Show", scheduled: "2027-01-22T20:30:00-03:00" },
    ],
    fields: [
      { label: "Section", value: "B" },
      { label: "Row", value: "7", emphasis: true },
      { label: "Seat", value: "21", emphasis: true },
      { label: "Entrance", value: "North side" },
    ],
    badges: [{ label: "Step-free access", assistance: true }, { label: "Half price" }],
    code: { type: "qr", value: "HN-2027-0122-B7-21", alternateText: "HN 0122 B7 21", label: "Entry code" },
    status: undefined,
  },
};

const busArgs = {
  header: { name: "Rota Sul Coaches" },
  title: "Line 220 · Executive",
  from: { code: "CAL", city: "Campo Alto bus station", timeZone: "America/Sao_Paulo" },
  to: { code: "RMS", city: "Rio Manso", timeZone: "America/Sao_Paulo" },
  times: [
    { label: "Departure", scheduled: "2027-02-05T22:40:00-03:00" },
    { label: "Arrival", scheduled: "2027-02-06T06:10:00-03:00", place: "to" },
  ],
  fields: [
    { label: "Passenger", value: "Caio Brandt" },
    { label: "Platform", value: "8", emphasis: true },
    { label: "Seat", value: "23", emphasis: true },
  ],
  badges: [],
  code: { type: "qr", value: "RSC-220-0205-23", alternateText: "RSC 220 0205 23", label: "Boarding code" },
  status: "boarding",
} satisfies Partial<TicketProps>;

export const Onibus: Story = {
  name: "Bus ticket",
  args: busArgs,
};

// A made-up barcode drawn as an SVG image: types other than "qr" come as an image from the issuer.
const widths = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 4, 2, 1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 2];
let x = 10;
const bars = widths.map((w, i) => { const bar = i % 2 === 0 ? `<rect x="${x}" y="0" width="${w * 2}" height="60"/>` : ""; x += w * 2; return bar; }).join("");
const barcode = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x + 10} 60">${bars}</svg>`)}`;

export const CodigoDeBarras: Story = {
  name: "Barcode image",
  args: {
    ...busArgs,
    code: { type: "code128", value: "RSC2200205023", src: barcode, alternateText: "RSC 220 0205 23", label: "Boarding barcode" },
  },
};

export const Cancelado: Story = {
  name: "Cancelled",
  args: { status: "cancelled", code: undefined, actions: [{ label: "Rebook" }, { label: "Ask for a refund" }] },
};

export const Linhas: Story = {
  name: "Row in a list of trips",
  render: (args) => (
    <ul style={{ display: "grid", gap: 8, margin: 0, padding: 0, listStyle: "none" }}>
      <li><Ticket {...args} variant="row" /></li>
      <li><Ticket {...args} {...delayedArgs} variant="row" /></li>
      <li><Ticket {...args} {...busArgs} variant="row" /></li>
    </ul>
  ),
};

export const SemDados: Story = {
  name: "Empty parts close",
  args: {
    title: undefined,
    times: [],
    fields: [{ label: "Gate", value: "" }, { label: "Seat", value: null }],
    badges: [],
    code: undefined,
    status: undefined,
  },
};
