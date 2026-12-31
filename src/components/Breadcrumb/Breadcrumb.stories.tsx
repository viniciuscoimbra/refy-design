import { BreadcrumbExample } from "../../_demo/MoleculeExamples";
import type { Meta, StoryObj } from "@storybook/react";
import { Breadcrumb } from "./Breadcrumb";

/**
 * `Breadcrumb` — trilha de navegação mono uppercase.
 */
const meta = {
  id: "components-molecules-breadcrumb",
  title: "Components/Molecules/Breadcrumb",
  component: Breadcrumb,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Trail with an icon root, truncated links and the middle collapsed into a navigable Menu. When the trail does not fit its width, the middle levels move into the Menu and the current page wraps instead of being cut. The last item uses `aria-current=\"page\"`; the separator is customizable.",
      },
    },
  },
  argTypes: {
    items: { control: false },
    separator: { control: "text" },
    fit: { control: "inline-radio", options: ["collapse", "wrap"] },
  },
} satisfies Meta<typeof Breadcrumb>;
export default meta;

type Story = StoryObj<typeof Breadcrumb>;

/** Three levels with links. */
export const Playground: Story = {
  args: {
    items: [
      { label: "Projects", href: "#projects" },
      { label: "refy.com.br", href: "#refy" },
      { label: "Documentation" },
    ],
  },
};

/** Custom separator. */
export const SeparadorSeta: Story = {
  name: "› separator",
  args: {
    separator: "›",
    items: [
      { label: "Dashboard", href: "#dash" },
      { label: "Analyses", href: "#analyses" },
      { label: "84 pages" },
    ],
  },
};

export const SeteNiveis: Story = {
  name: "7 levels · navigable collapse",
  args: {
    root: { label: "Home", href: "#home" },
    items: [
      { label: "Workspaces", href: "#workspaces" },
      { label: "Horizon team", href: "#team" },
      { label: "Clients", href: "#clients" },
      { label: "Ana Silva", href: "#client" },
      { label: "Searches", href: "#searches" },
      { label: "Suggested content", href: "#contents" },
      { label: "Identity guide" },
    ],
  },
};

export const TermoLongo: Story = {
  name: "Long label · truncation",
  args: {
    root: { label: "Home", href: "#home" },
    items: [
      { label: "Content", href: "#contents" },
      { label: "Complete visual identity guide with recommendations for publishing new content" },
    ],
  },
  render: (args) => <div style={{ width: "100%", maxWidth: 420 }}><Breadcrumb {...args} /></div>,
};

/** Narrow width: the middle levels move into the "…" menu and the current page wraps instead of being cut. */
export const Estreita: Story = {
  name: "Narrow width · middle levels in a menu",
  args: {
    root: { label: "Home", href: "#home" },
    items: [
      { label: "Projects", href: "#projects" },
      { label: "Content", href: "#contents" },
      { label: "Searches", href: "#searches" },
      { label: "Complete visual identity guide with recommendations for publishing new content" },
    ],
  },
  render: (args) => <div style={{ width: 320, maxWidth: "100%" }}><Breadcrumb {...args} /></div>,
};

/** Site navigation: with `fit="wrap"` no level goes into the menu; the trail wraps and the parent stays a link. */
export const EstreitaQuebra: Story = {
  name: "Narrow width · wrap",
  args: {
    fit: "wrap",
    items: [
      { label: "Templates", href: "#templates" },
      { label: "Food and delivery", href: "#food" },
      { label: "Delivery tracking" },
    ],
  },
  render: (args) => <div style={{ width: 240, maxWidth: "100%" }}><Breadcrumb {...args} /></div>,
};

export const Interativo: Story = { name: "Interactive", render: () => <BreadcrumbExample /> };
