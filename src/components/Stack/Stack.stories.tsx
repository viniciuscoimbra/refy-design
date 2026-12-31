import type { Meta, StoryObj } from "@storybook/react";
import { Stack } from "./Stack";
import type { StackProps } from "./Stack";
import { Button } from "../Button";
import { Badge } from "../Badge";
import { Input } from "../Input";

const meta = {
  id: "components-atoms-stack",
  title: "Components/Atoms/Stack",
  component: Stack,
  tags: ["autodocs"],
  argTypes: {
    direction: { control: "inline-radio", options: ["vertical", "horizontal"] },
    // O tipo junta nome e número (gap={4}); sem type explícito o Storybook recusa o gap vindo da URL.
    gap: { control: "select", options: ["none", "xs", "sm", "md", "lg", "xl"], type: { name: "string", required: false } },
    align: { control: "select", options: ["stretch", "start", "center", "end", "baseline"] },
    justify: { control: "select", options: ["start", "center", "end", "space-between"] },
    wrap: { control: "boolean" },
  },
  decorators: [(Story) => <div style={{ width: "100%", maxWidth: 480 }}><Story /></div>],
} satisfies Meta<typeof Stack>;
export default meta;
type Story = StoryObj<typeof Stack>;

// Formulário: campos um embaixo do outro, com o espaço do tema entre eles.
export const Padrao: Story = {
  name: "Default",
  args: {
    gap: "md",
    children: (
      <>
        <Input label="Name" defaultValue="Lia Moreno" />
        <Input label="Email" type="email" defaultValue="lia@example.com" />
        <Input label="Company" />
      </>
    ),
  },
};

const actionsArgs = {
  direction: "horizontal",
  gap: "sm",
  justify: "end",
  children: (
    <>
      <Button variant="ghost">Cancel</Button>
      <Button variant="primary">Save</Button>
    </>
  ),
} satisfies Partial<StackProps>;

// Ações no fim da linha, como no rodapé de um formulário.
export const Horizontal: Story = { name: "Horizontal", args: actionsArgs };

// Selos que não cabem na largura passam para a linha de baixo.
export const QuebraDeLinha: Story = {
  name: "Wrap",
  args: {
    direction: "horizontal",
    gap: "xs",
    wrap: true,
    children: (
      <>
        {["Design", "Research", "Accessibility", "Motion", "Tokens", "Mobile", "Documentation", "Testing"].map((tag) => (
          <Badge key={tag} tone="neutral">{tag}</Badge>
        ))}
      </>
    ),
  },
};

// Título num canto e ação no outro, alinhados pelo centro.
export const Distribuicao: Story = {
  name: "Space between",
  args: {
    direction: "horizontal",
    justify: "space-between",
    align: "center",
    children: (
      <>
        <strong>Team members</strong>
        <Button variant="secondary" size="sm">Invite</Button>
      </>
    ),
  },
};

// Um Stack dentro do outro: seções com espaço maior, itens com espaço menor.
export const Aninhado: Story = {
  name: "Nested",
  args: {
    gap: "lg",
    children: (
      <>
        <Stack gap="xs">
          <strong>Billing address</strong>
          <span>120 Flower Street</span>
          <span>Porto Claro</span>
        </Stack>
        <Stack {...actionsArgs} />
      </>
    ),
  },
};

// Com as="ul", o leitor de tela anuncia uma lista e conta os itens.
export const Lista: Story = {
  name: "As a list",
  args: {
    as: "ul",
    gap: "sm",
    "aria-label": "Recent files",
    children: (
      <>
        <li>Annual report.pdf</li>
        <li>Budget 2027.xlsx</li>
        <li>Roadmap.key</li>
      </>
    ),
  },
};
