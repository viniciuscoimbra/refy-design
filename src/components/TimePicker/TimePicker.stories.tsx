import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { LocaleProvider } from "../../lib/localeProvider";
import { TimePicker } from "./TimePicker";

const meta = {
  id: "components-molecules-timepicker",
  title: "Components/Molecules/TimePicker",
  component: TimePicker,
  tags: ["autodocs"],
  args: { label: "Start time", defaultValue: "09:30" },
} satisfies Meta<typeof TimePicker>;
export default meta;
type Story = StoryObj<typeof TimePicker>;

export const Padrao: Story = { name: "Default" };

export const ComFuso: Story = {
  name: "With time zone",
  render: () => {
    const [time, setTime] = useState<string | null>("14:00");
    const [zone, setZone] = useState("Europe/Lisbon");
    return (
      <div style={{ display: "grid", gap: "var(--space-3)", justifyItems: "start" }}>
        <TimePicker
          label="Meeting time"
          value={time}
          onChange={setTime}
          timeZone={zone}
          onTimeZoneChange={setZone}
          timeZones={["America/Sao_Paulo", { value: "Europe/Lisbon", label: "Lisbon" }, { value: "Asia/Tokyo", label: "Tokyo" }, "America/New_York"]}
          showLocalTime
        />
        <code style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: "var(--ink-2)" }}>
          {time ?? "no time"} · {zone}
        </code>
      </div>
    );
  },
};

export const Idiomas: Story = {
  name: "12h and 24h",
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-5)", alignItems: "start" }}>
      <LocaleProvider locale="en">
        <TimePicker label="English" defaultValue="21:00" />
      </LocaleProvider>
      <LocaleProvider locale="pt-BR">
        <TimePicker label="Portuguese" defaultValue="21:00" />
      </LocaleProvider>
      <LocaleProvider locale="es">
        <TimePicker label="Spanish" defaultValue="21:00" />
      </LocaleProvider>
    </div>
  ),
};

export const Expediente: Story = {
  name: "Business hours",
  args: { label: "Pickup time", defaultValue: null, min: "08:00", max: "18:00", step: 30, hint: "Every 30 minutes, during business hours" },
};

export const Estados: Story = {
  name: "States",
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)", alignItems: "start" }}>
      <TimePicker label="Ends at" defaultValue="08:00" error="Must be after the start time" />
      <TimePicker label="Locked" defaultValue="10:00" disabled />
      <TimePicker label="Compact" defaultValue="16:45" size="sm" />
    </div>
  ),
};
