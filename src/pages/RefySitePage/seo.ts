// Título e descrição da home nos três idiomas. A aba (RefySitePage) e o HTML pré-renderizado
// (scripts/site-seo.mjs) leem daqui: o Google usa o título renderizado, e antes a aba trocava o
// título da home por só "refy".
import type { Locale } from "./i18n";

export const homeSeo: Record<Locale, { title: string; description: string }> = {
  pt: {
    title: "refy: design system agêntico para IA, web e mobile",
    description: "Design system open source e agêntico para web e mobile: o agente de IA lê o catálogo, monta a tela e tem o código conferido pelo MCP.",
  },
  en: {
    title: "refy: the agentic design system for AI, web and mobile",
    description: "Open source agentic design system for web and mobile: your AI agent reads the catalog, builds the screen and gets its code checked through MCP.",
  },
  es: {
    title: "refy: design system agéntico para IA, web y móvil",
    description: "Design system agéntico y de código abierto para web y móvil: tu agente de IA lee el catálogo, arma la pantalla y el MCP revisa el código.",
  },
};
