import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Section } from "../Section";
import { SiteHeader } from "./SiteHeader";
import type { SiteHeaderLink } from "./SiteHeader";

/** Logo de exemplo em currentColor: segue a cor da barra sozinho. */
const Mark = () => (
  <svg viewBox="0 0 132 28" height="28" role="presentation" aria-hidden="true">
    <circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" strokeWidth="3" />
    <circle cx="14" cy="14" r="4" fill="currentColor" />
    <text x="34" y="20" fontSize="17" fontWeight="700" fill="currentColor" fontFamily="inherit">Casa Lume</text>
  </svg>
);
/** Logo de imagem em uma cor só (tinta escura), o caso que sumia no fundo escuro. */
const darkInk = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 28"><circle cx="14" cy="14" r="11" fill="none" stroke="#1a1a1a" stroke-width="3"/><circle cx="14" cy="14" r="4" fill="#1a1a1a"/><text x="34" y="20" font-size="17" font-weight="700" fill="#1a1a1a" font-family="sans-serif">Casa Lume</text></svg>')}`;
const lightInk = darkInk.replace(/%231a1a1a/g, "%23ffffff");

const links: SiteHeaderLink[] = [
  { id: "rooms", label: "Rooms", href: "#rooms" },
  { id: "experiences", label: "Experiences", entries: [
    { id: "spa", label: "Spa", href: "#spa" },
    { id: "tours", label: "Tours", href: "#tours" },
  ] },
  { id: "about", label: "About", href: "#about" },
  { id: "contact", label: "Contact", href: "#contact" },
];

/** `SiteHeader` — cabeçalho de site público sobre NavigationMenu e Drawer. */
const meta = {
  id: "components-organisms-siteheader",
  title: "Components/Organisms/SiteHeader",
  component: SiteHeader,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "`logo` leads home, `links` go in a NavigationMenu and `action` is the one call to action, visible at every width. On a narrow screen the links move to a Drawer behind the Menu button. `tone=\"brand\"` paints the bar in the brand color. The header measures its own background: when it is dark it shows `logoInverse`; without one, an image logo sits on a light plate, so the logo never disappears.",
          "",
          "**Where to use:** top of public sites, landing pages and documentation. **Where NOT to use:** inside an application (use Topbar or AppShell), or in a React Native app (navigation comes from the app router).",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    tone: { control: "inline-radio", options: ["surface", "brand"] },
    sticky: { control: "boolean" },
    logo: { control: false },
    logoInverse: { control: false },
    links: { control: false },
    action: { control: false },
  },
  args: {
    logo: <Mark />,
    homeLabel: "Casa Lume, home",
    links,
    activeId: "rooms",
    action: { label: "Book a stay", href: "#book" },
    tone: "surface",
  },
} satisfies Meta<typeof SiteHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { name: "Default" };
export const Marca: Story = { name: "Brand tone", args: { tone: "brand" } };
export const LogoDeImagem: Story = {
  name: "Image logo",
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <SiteHeader {...args} tone="surface" logo={<img src={darkInk} alt="" height={28} loading="eager" />} />
      <SiteHeader {...args} tone="brand" logo={<img src={darkInk} alt="" height={28} loading="eager" />} logoInverse={<img src={lightInk} alt="" height={28} loading="eager" />} />
      <SiteHeader {...args} tone="brand" logo={<img src={darkInk} alt="" height={28} loading="eager" />} />
      <SiteHeader {...args} tone="surface" logo={undefined} logoInverse={<img src={lightInk} alt="" height={28} loading="eager" />} />
    </div>
  ),
};
export const ComRoteador: Story = {
  name: "With router",
  render: function Render(args) {
    const [page, setPage] = useState("rooms");
    return (
      <div>
        <SiteHeader {...args} sticky activeId={page} onNavigate={setPage} />
        <Section layout="stacked" width="content">
          <p>Page: <output data-testid="pagina">{page}</output></p>
        </Section>
      </div>
    );
  },
};
