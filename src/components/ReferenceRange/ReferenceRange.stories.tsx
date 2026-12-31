import type { Meta, StoryObj } from "@storybook/react";
import { ReferenceRange } from "./ReferenceRange";
import { LocaleProvider } from "../../locales/pt";
import { PageHeader } from "../PageHeader";
import { Stack } from "../Stack";

const meta = {
  id: "components-molecules-referencerange",
  title: "Components/Molecules/ReferenceRange",
  component: ReferenceRange,
  tags: ["autodocs"],
  args: { label: "Fasting glucose", value: 92, unit: "mg/dL", low: 70, high: 99, criticalLow: 40, criticalHigh: 400 },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
  parameters: {
    docs: {
      description: {
        component:
          "Lab result against its reference range, as in patient portals: a bar with the normal range marked, a dot for the value, a status badge with a word (Critical low, Low, Normal, High, Critical high) and the range written out (\"Normal: 70 to 99 mg/dL\"), with numbers in the page language. The status comes from the limits or is forced with `status`. A value past `min`/`max` sits at the end of the bar with an arrow. Screen readers hear one meter with the name, value, unit, status and range.\n\n" +
          "**Where to use:** lab and exam results, vital signs with a known normal range, any measurement read against low and high limits.\n\n" +
          "**Where NOT to use:** a 0–100 score with quality bands (that is `ScoreGauge`); usage against a quota (that is `UsageMeter`); task progress (that is `ProgressBar`).",
      },
    },
  },
  argTypes: {
    value: { control: { type: "number" } },
    status: { control: "select", options: [undefined, "criticalLow", "low", "normal", "high", "criticalHigh"] },
  },
} satisfies Meta<typeof ReferenceRange>;
export default meta;
type Story = StoryObj<typeof ReferenceRange>;

export const Padrao: Story = { name: "Default" };

export const Estados: Story = {
  name: "Every status",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <ReferenceRange label="Glucose, critical low" value={35} unit="mg/dL" low={70} high={99} criticalLow={40} criticalHigh={400} />
      <ReferenceRange label="Glucose, low" value={62} unit="mg/dL" low={70} high={99} criticalLow={40} criticalHigh={400} />
      <ReferenceRange label="Glucose, normal" value={70} unit="mg/dL" low={70} high={99} criticalLow={40} criticalHigh={400} />
      <ReferenceRange label="Glucose, high" value={126} unit="mg/dL" low={70} high={99} criticalLow={40} criticalHigh={400} />
      <ReferenceRange label="Glucose, critical high" value={400} unit="mg/dL" low={70} high={99} criticalLow={40} criticalHigh={400} min={0} max={450} />
    </div>
  ),
};

/** Past the ends of the bar the value sits at the end with an arrow; the number stays exact. */
export const ForaDaEscala: Story = {
  name: "Past the scale",
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <ReferenceRange label="Platelets" value={12} unit="×10³/µL" low={150} high={450} min={100} max={500} criticalLow={50} />
      <ReferenceRange label="Triglycerides" value={920} unit="mg/dL" low={0} high={150} max={400} />
    </div>
  ),
};

/** When the lab already flagged the result, `status` wins over the limits. */
export const StatusForcado: Story = {
  name: "Forced status",
  args: { label: "Hemoglobin A1c", value: 5.9, unit: "%", low: 4, high: 5.6, status: "normal", formatOptions: { minimumFractionDigits: 1 } },
};

/** Numbers follow the language: decimal comma in Portuguese, and `formatOptions` picks the decimals. */
export const Decimais: Story = {
  name: "Decimals and language",
  render: () => (
    <LocaleProvider>
      <ReferenceRange label="Potassium" value={5.85} unit="mmol/L" low={3.5} high={5.1} criticalHigh={6.5} formatOptions={{ minimumFractionDigits: 1, maximumFractionDigits: 2 }} />
    </LocaleProvider>
  ),
};

/** A list of readings on a whole page: one `ReferenceRange` per reading, so each row shows its bar and the status in words (Low, Normal, High). The page title goes in `PageHeader`. Keep `referenceStatus` for a column inside a `Table`, where the bar does not fit. */
export const ListaDeResultados: Story = {
  name: "List of readings",
  render: () => {
    const readings = [
      { label: "pH", value: 7.9, low: 7.2, high: 7.8 },
      { label: "Free chlorine", value: 1.4, unit: "mg/L", low: 1, high: 3 },
      { label: "Water temperature", value: 26, unit: "°C", low: 26, high: 30 },
      { label: "Alkalinity", value: 70, unit: "mg/L", low: 80, high: 120 },
    ];
    return (
      <Stack as="section" gap="lg">
        <PageHeader title="Pool water" lead="Measured this morning" />
        <Stack gap="md">
          {readings.map((reading) => (
            <ReferenceRange key={reading.label} {...reading} formatOptions={{ maximumFractionDigits: 1 }} />
          ))}
        </Stack>
      </Stack>
    );
  },
};
