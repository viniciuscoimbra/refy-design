import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { SeatMap } from "./SeatMap";
import type { SeatCategory, SeatRow } from "./SeatMap";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const planeCategories: SeatCategory[] = [
  { id: "standard", label: "Standard", price: 12, tone: "neutral" },
  { id: "comfort", label: "Comfort", price: 45, tone: "primary" },
  { id: "exit", label: "Emergency exit", price: 30, tone: "info" },
];
const planeTaken = new Set(["1A", "1B", "2F", "3C", "4D", "5A", "5B", "6E", "8C", "8D", "9F", "11A", "12B", "12C"]);
const planeBlocked = new Set(["10A", "10F"]);
const plane: SeatRow[] = Array.from({ length: 12 }, (_, i) => {
  const row = String(i + 1);
  const category = i < 3 ? "comfort" : i === 9 || i === 10 ? "exit" : "standard";
  return {
    label: row,
    seats: ["A", "B", "C", null, "D", "E", "F"].map((letter) => {
      if (letter === null) return null;
      const id = `${row}${letter}`;
      return { id, label: id, category, status: planeTaken.has(id) ? "occupied" : planeBlocked.has(id) ? "blocked" : "available" };
    }),
  };
});

const cinemaCategories: SeatCategory[] = [
  { id: "standard", label: "Standard", price: 14, tone: "neutral" },
  { id: "vip", label: "Recliner", price: 22, tone: "primary" },
];
function cinemaRows(letters: string[], seats: number, aisles: number[]): SeatRow[] {
  return letters.map((row, r) => ({
    label: row,
    seats: Array.from({ length: seats + aisles.length }, (_, i) => i).map((i) => {
      if (aisles.includes(i)) return null;
      const n = i + 1 - aisles.filter((a) => a < i).length;
      const id = `${row}${n}`;
      return { id, label: id, category: r >= letters.length - 2 ? "vip" : "standard", status: (r * 7 + n) % 5 === 0 ? "occupied" : "available" };
    }),
  }));
}
const cinema = cinemaRows(["A", "B", "C", "D", "E", "F", "G", "H"], 12, [2, 11]);

const meta = {
  id: "components-organisms-seatmap",
  title: "Components/Organisms/SeatMap",
  component: SeatMap,
  tags: ["autodocs"],
  args: { rows: plane, categories: planeCategories, formatPrice: usd, max: 2, label: "Choose your seats" },
} satisfies Meta<typeof SeatMap>;
export default meta;
type Story = StoryObj<typeof SeatMap>;

export const Padrao: Story = { name: "Default" };

export const Cinema: Story = {
  name: "Cinema",
  args: { variant: "cinema", rows: cinema, categories: cinemaCategories, max: 4, label: "Choose your seats" },
};

export const UmAssento: Story = {
  name: "One seat",
  args: { max: 1, defaultValue: ["7C"] },
};

function CheckoutDemo() {
  const [seats, setSeats] = useState<string[]>([]);
  const prices = new Map(plane.flatMap((row) => row.seats.flatMap((seat) => (seat ? [[seat.id, planeCategories.find((c) => c.id === seat.category)?.price ?? 0] as const] : []))));
  const total = seats.reduce((sum, id) => sum + (prices.get(id) ?? 0), 0);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", maxWidth: 420 }}>
      <SeatMap rows={plane} categories={planeCategories} formatPrice={usd} max={3} value={seats} onChange={setSeats} label="Seats for 3 travelers" />
      <p style={{ margin: 0 }}>
        <strong>Total:</strong> {usd(total)}
      </p>
    </div>
  );
}
export const Controlado: Story = { name: "Controlled", render: () => <CheckoutDemo /> };

export const Celular: Story = {
  name: "Phone",
  render: () => (
    <div style={{ maxWidth: 375 }}>
      <SeatMap variant="cinema" rows={cinemaRows(["A", "B", "C", "D", "E", "F"], 18, [3, 16])} categories={cinemaCategories} formatPrice={usd} max={2} label="Choose your seats" />
    </div>
  ),
};

export const DoisPassageiros: Story = {
  name: "Two travelers",
  args: {
    max: undefined,
    label: "Seats for 2 travelers",
    passengers: [
      { id: "ana", name: "Ana" },
      { id: "leo", name: "Leo" },
    ],
  },
};

/** Seats for a group that sits together: a seat away from the block starts the choice again. */
export const LadoALado: Story = {
  name: "Side by side",
  args: { variant: "cinema", rows: cinema, categories: cinemaCategories, max: 4, adjacent: true, label: "Choose 4 seats together" },
};
