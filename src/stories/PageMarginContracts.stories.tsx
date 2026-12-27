import type { StoryObj } from "@storybook/react";
import { SiteHeader } from "../components/SiteHeader";
import { Hero } from "../components/Hero";
import { Section } from "../components/Section";
import { SectionHeader } from "../components/SectionHeader";
import { Card } from "../components/Card";
// Página montada como as instruções mandam, sem contêiner nem CSS de página: a margem lateral vem
// do refy. Mede tests/page-margins.spec.ts.
const meta = { id: "verification-page-margins", title: "Verificação/Margem de página", parameters: { layout: "fullscreen" } };
export default meta;
const text = "Reform of 68 m² with furniture designed for the house and indirect light in every room.";
export const SemContainer: StoryObj = { render: () => (
  <>
    <SiteHeader homeLabel="Clara Menezes" links={[{ id: "work", label: "Work", href: "#work" }, { id: "about", label: "About", href: "#about" }]} action={{ label: "Contact", href: "#contact" }} />
    <main>
      <Hero data-testid="hero" title="Objects and spaces made to be used." lead="Product designer in São Paulo, working with craftspeople since 2019." />
      <Section data-testid="split" layout="split" aside={<div data-testid="split-aside">Photo</div>}><SectionHeader title="Spaces" /><p data-testid="split-text">{text}</p></Section>
      <Section data-testid="stacked" layout="stacked"><SectionHeader title="About" /><p>{text}</p></Section>
      <Section data-testid="columns" layout="columns"><p>One</p><p>Two</p><p>Three</p></Section>
      <Section data-testid="full" layout="stacked" width="full"><p>{text}</p></Section>
      <Section data-testid="wide" layout="stacked" width="wide"><p>{text}</p><Section data-testid="nested" layout="split" aside={<p>Aside</p>}><p>{text}</p></Section></Section>
      <Card data-testid="card"><Section data-testid="in-card" layout="stacked"><p>{text}</p></Section></Card>
    </main>
  </>
) };
// Página com SiteHeader: Hero e Section em width="content" alinham o texto com o cabeçalho. Mede
// tests/page-margins.spec.ts.
export const ComCabecalho: StoryObj = { render: () => (
  <>
    <SiteHeader homeLabel="Clara Menezes" links={[{ id: "work", label: "Work", href: "#work" }, { id: "about", label: "About", href: "#about" }]} action={{ label: "Contact", href: "#contact" }} />
    <main>
      <Hero data-testid="hero" width="content" title="Objects and spaces made to be used." lead="Product designer in São Paulo, working with craftspeople since 2019." />
      <Section data-testid="workshop" layout="stacked" width="content"><SectionHeader title="From the workshop" /><p>{text}</p></Section>
      <Section data-testid="spaces" layout="split" width="content" aside={<div>Photo</div>}><SectionHeader title="Spaces" /><p>{text}</p></Section>
    </main>
  </>
) };
