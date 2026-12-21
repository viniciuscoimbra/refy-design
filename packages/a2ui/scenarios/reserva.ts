// Reserva de uma estadia com as famílias da curadoria: Calendar com preço por noite, NumberInput de
// hóspedes e VariantPicker do quarto. O agente confere, fecha a reserva com um resumo e um QRCode
// de check-in, e "Mudar" devolve o formulário.
import { REFY_CATALOG_ID } from "../src/ids.js";
import { button, text, v } from "./types.js";
import type { Message, ScenarioFactory } from "./types.js";

const MONTH = "2027-03";
const BUSY = [6, 7, 13, 14, 20];
const price = (day: number) => (day % 7 === 5 || day % 7 === 6 ? 420 : 320);
const day = (n: number) => `${MONTH}-${String(n).padStart(2, "0")}`;

const copy = {
  pt: {
    title: "Reservar uma estadia", summary: "Calendário com preço por noite, hóspedes e quarto. O agente confere e fecha a reserva.",
    ask: "Quero uma noite na pousada em março.", intro: "Os preços já estão em cada dia. Escolhe a noite, quantas pessoas e o quarto:",
    name: "## Pousada Mar Aberto", meta: "Café da manhã incluso · cancelamento grátis até 48 h antes",
    guests: "Hóspedes", room: "Quarto", rooms: [["Standard", "standard"], ["Vista mar", "vista"], ["Suíte", "suite"]],
    book: "Reservar", edit: "Mudar", noDay: "Escolha uma noite no calendário.", noRoom: "Escolha o quarto.",
    done: "### Reserva confirmada", qr: "Código de check-in", qrCaption: "Mostre na recepção",
    lines: (d: string, g: number, r: string, n: number) => [`Noite de ${d.split("-").reverse().join("/")}`, `${g} ${g === 1 ? "hóspede" : "hóspedes"} · quarto ${r}`, `R$ ${n.toLocaleString("pt-BR")}`],
    thanks: "Reserva feita. O código de check-in já está na tela.",
  },
  en: {
    title: "Book a stay", summary: "Calendar with a price per night, guests and room. The agent checks and confirms the booking.",
    ask: "I want one night at the inn in March.", intro: "Prices are on each day. Pick the night, how many people and the room:",
    name: "## Open Sea Inn", meta: "Breakfast included · free cancellation up to 48 h before",
    guests: "Guests", room: "Room", rooms: [["Standard", "standard"], ["Sea view", "vista"], ["Suite", "suite"]],
    book: "Book", edit: "Change", noDay: "Pick a night on the calendar.", noRoom: "Pick the room.",
    done: "### Booking confirmed", qr: "Check-in code", qrCaption: "Show it at the front desk",
    lines: (d: string, g: number, r: string, n: number) => [`Night of ${d}`, `${g} ${g === 1 ? "guest" : "guests"} · ${r} room`, `R$ ${n.toLocaleString("en-US")}`],
    thanks: "Booked. The check-in code is on the screen.",
  },
  es: {
    title: "Reservar una estadía", summary: "Calendario con precio por noche, huéspedes y habitación. El agente revisa y confirma la reserva.",
    ask: "Quiero una noche en la posada en marzo.", intro: "Los precios ya están en cada día. Elige la noche, cuántas personas y la habitación:",
    name: "## Posada Mar Abierto", meta: "Desayuno incluido · cancelación gratis hasta 48 h antes",
    guests: "Huéspedes", room: "Habitación", rooms: [["Estándar", "standard"], ["Vista al mar", "vista"], ["Suite", "suite"]],
    book: "Reservar", edit: "Cambiar", noDay: "Elige una noche en el calendario.", noRoom: "Elige la habitación.",
    done: "### Reserva confirmada", qr: "Código de check-in", qrCaption: "Muéstralo en la recepción",
    lines: (d: string, g: number, r: string, n: number) => [`Noche del ${d.split("-").reverse().join("/")}`, `${g} ${g === 1 ? "huésped" : "huéspedes"} · habitación ${r}`, `R$ ${n.toLocaleString("es-ES")}`],
    thanks: "Reserva hecha. El código de check-in ya está en la pantalla.",
  },
};

const EXTRA: Record<string, number> = { standard: 0, vista: 80, suite: 180 };

export const reserva: ScenarioFactory = (locale) => {
  const t = copy[locale];
  const S = "reserva";
  const FORM = ["nome", "meta", "dia", "hospedes", "quarto", "aviso", "acoes"];
  const ctx = { dia: { "@path": "/dia" }, hospedes: { "@path": "/hospedes" }, quarto: { "@path": "/quarto" } };
  const days: Record<string, { text: string; tone?: "positive" }> = {};
  for (let n = 1; n <= 31; n++) if (!BUSY.includes(n)) days[day(n)] = { text: `R$ ${price(n)}`, ...(price(n) === 320 ? { tone: "positive" as const } : {}) };
  const components: Message[] = [
    { id: "root", component: "Card", child: "col" },
    { id: "col", component: "Column", children: FORM },
    text("nome", t.name),
    text("meta", t.meta, "caption"),
    { id: "dia", component: "Calendar", value: { "@path": "/dia" }, month: day(1), min: day(1), max: day(31), days, disabledDates: BUSY.map(day) },
    { id: "hospedes", component: "NumberInput", label: t.guests, value: { "@path": "/hospedes" }, min: 1, max: 4 },
    { id: "quarto", component: "VariantPicker", label: t.room, type: "text", options: t.rooms.map(([label, value]) => ({ label, value, ...(value === "suite" ? { hint: "+ R$ 180" } : value === "vista" ? { hint: "+ R$ 80" } : {}) })), value: { "@path": "/quarto" } },
    text("aviso", { "@path": "/aviso" }),
    { id: "acoes", component: "Row", justify: "end", children: ["reservar"] },
    ...button("reservar", "primary", t.book, { name: "reservar", context: ctx }),
  ];
  const warn = (value: string) => [{ from: "agent" as const, wait: 300, messages: [v({ updateDataModel: { surfaceId: S, path: "/aviso", value } })] }];
  return {
    id: "reserva",
    title: t.title,
    summary: t.summary,
    surfaceId: S,
    steps: [
      { from: "user", text: t.ask },
      { from: "agent", text: t.intro, wait: 900, messages: [v({ createSurface: { surfaceId: S, catalogId: REFY_CATALOG_ID, dataModel: { dia: "", hospedes: 2, quarto: "", aviso: "" }, components } })] },
    ],
    reply(name, context) {
      if (name === "mudar") {
        return [{ from: "agent", wait: 300, messages: [v({ updateComponents: { surfaceId: S, components } }), v({ updateDataModel: { surfaceId: S, path: "/aviso", value: "" } })] }];
      }
      if (name !== "reservar") return [];
      const dia = String(context.dia ?? "");
      const quarto = String(context.quarto ?? "");
      const hospedes = Math.min(4, Math.max(1, Math.round(Number(context.hospedes ?? 1))));
      const n = Number(dia.slice(8));
      if (!dia.startsWith(MONTH) || !n || BUSY.includes(n)) return warn(t.noDay);
      if (!(quarto in EXTRA)) return warn(t.noRoom);
      const room = t.rooms.find(([, value]) => value === quarto)?.[0] ?? quarto;
      const lines = t.lines(dia, hospedes, room.toLowerCase(), price(n) + EXTRA[quarto]);
      return [{
        from: "agent", wait: 700, text: t.thanks,
        messages: [v({ updateComponents: { surfaceId: S, components: [
          { id: "col", component: "Column", children: ["nome", "feito", "resumo", "checkin", "acoes"] },
          text("feito", t.done),
          { id: "resumo", component: "List", children: lines.map((_, index) => `linha${index}`) },
          ...lines.map((line, index) => text(`linha${index}`, line)),
          { id: "checkin", component: "QRCode", value: `https://refy.design/demo/reserva/${dia}-${quarto}`, label: t.qr, caption: t.qrCaption, size: 160 },
          { id: "acoes", component: "Row", justify: "end", children: ["mudar"] },
          ...button("mudar", "borderless", t.edit, { name: "mudar" }),
        ] } })],
      }];
    },
  };
};
