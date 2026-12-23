import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../Button";
import { DeliveryTracker } from "./DeliveryTracker";
import type { DeliveryMapData, DeliveryStage } from "./DeliveryTracker";

// Times are fixed and shown in one zone, so the story reads the same on any machine.
const zone = "America/Sao_Paulo";
const at = (time: string) => `2027-03-12T${time}:00-03:00`;
const stages: DeliveryStage[] = [
  { id: "placed", time: at("19:02") },
  { id: "preparing", time: at("19:06") },
  { id: "out-for-delivery", time: at("19:24") },
  { id: "arriving" },
  { id: "delivered" },
];
const route: DeliveryMapData["route"] = [
  [-46.6588, -23.5614],
  [-46.6561, -23.5629],
  [-46.6532, -23.5611],
  [-46.6497, -23.5634],
  [-46.6468, -23.5652],
];
const map: DeliveryMapData = { route, courier: [-46.6532, -23.5611], destination: [-46.6468, -23.5652], courierLabel: "Sam", destinationLabel: "12 Garden Street" };
const eta = { from: at("19:40"), to: at("19:50") };

const meta = {
  id: "components-organisms-deliverytracker",
  title: "Components/Organisms/DeliveryTracker",
  component: DeliveryTracker,
  tags: ["autodocs"],
  args: { stages, current: "out-for-delivery", eta, map, timeZone: zone },
  decorators: [(Story) => <div style={{ width: "100%", maxWidth: 880 }}><Story /></div>],
} satisfies Meta<typeof DeliveryTracker>;
export default meta;
type Story = StoryObj<typeof DeliveryTracker>;

export const Padrao: Story = { name: "Default" };

const order = ["placed", "preparing", "out-for-delivery", "arriving", "delivered"];
const clock = ["19:02", "19:06", "19:24", "19:38", "19:47"];
const courierPath = [route[0], route[0], route[2], route[3], route[4]];

function LiveDemo() {
  const [step, setStep] = useState(2);
  const delivered = step === order.length - 1;
  const live = stages.map((stage, index) => ({ id: stage.id, time: index <= step ? at(clock[index]) : undefined }));
  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <DeliveryTracker
        stages={live}
        current={order[step]}
        status={delivered ? "delivered" : "active"}
        eta={eta}
        map={{ ...map, courier: courierPath[step] }}
        timeZone={zone}
      />
      <div style={{ display: "flex", gap: "var(--space-2)" }}>
        <Button variant="secondary" disabled={delivered} onClick={() => setStep((value) => Math.min(order.length - 1, value + 1))}>
          Next stage
        </Button>
        <Button variant="ghost" onClick={() => setStep(2)}>
          Start over
        </Button>
      </div>
    </div>
  );
}

export const AoVivo: Story = { name: "Live updates", render: () => <LiveDemo /> };

export const Atrasado: Story = {
  name: "Delayed",
  args: {
    status: "delayed",
    eta: { from: at("19:55"), to: at("20:10") },
    note: "Heavy traffic on the way. Sorry for the wait.",
  },
};

export const Cancelado: Story = {
  name: "Cancelled",
  args: {
    current: "preparing",
    status: "cancelled",
    stages: stages.map((stage, index) => (index > 1 ? { id: stage.id } : stage)),
    note: "The store could not prepare your order. You will get a full refund.",
  },
};

export const Entregue: Story = {
  name: "Delivered",
  args: {
    current: "delivered",
    status: "delivered",
    stages: stages.map((stage, index) => ({ id: stage.id, time: at(clock[index]) })),
  },
};

export const SemMapa: Story = {
  name: "Without map",
  args: {
    map: undefined,
    current: "preparing",
    stages: [
      { id: "placed", label: "Order confirmed", time: at("10:15") },
      { id: "preparing", label: "Packing your items", time: at("10:40") },
      { id: "shipped", label: "Handed to the carrier" },
      { id: "delivered" },
    ],
    eta: { from: at("15:00"), to: at("18:00") },
  },
};

/** A parcel over several days: each stage shows the day as well as the hour. */
export const VariosDias: Story = {
  name: "Over several days",
  args: {
    map: undefined,
    current: "shipped",
    stages: [
      { id: "placed", label: "Order confirmed", time: "2027-03-09T10:15:00-03:00" },
      { id: "preparing", label: "Packed", time: "2027-03-10T16:40:00-03:00" },
      { id: "shipped", label: "Handed to the carrier", time: "2027-03-11T08:05:00-03:00" },
      { id: "delivered" },
    ],
    stageTimeFormat: { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" },
  },
};
