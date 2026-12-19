// Metadados do blog sem o corpo dos artigos: a casca do site (busca, título da aba, rotas)
// importa só isto, e o corpo de SiteBlog.tsx fica fora da primeira carga da home.
import type { Locale } from "./i18n";

export type BlogTopic =
  | "por-que-a-ia-erra-a-interface"
  | "design-system-no-claude-code-cursor-e-codex-com-mcp"
  | "interface-gerada-por-agente-com-a2ui-e-react"
  | "design-system-mcp-para-agentes-de-ia"
  | "como-criar-tema-de-design-system-com-ia"
  | "refy-x-shadcn-ui-para-quem-constroi-com-ia"
  | "refy-x-outros-design-systems-agenticos";
export const blogTopics: BlogTopic[] = [
  "por-que-a-ia-erra-a-interface",
  "design-system-no-claude-code-cursor-e-codex-com-mcp",
  "interface-gerada-por-agente-com-a2ui-e-react",
  "design-system-mcp-para-agentes-de-ia",
  "como-criar-tema-de-design-system-com-ia",
  "refy-x-shadcn-ui-para-quem-constroi-com-ia",
  "refy-x-outros-design-systems-agenticos",
];
export const blogHref = (topic?: BlogTopic) => (topic ? `/blog/${topic}` : "/blog");
export const blogPublished = "2026-12-18";
export const blogAuthor = "Vinícius Coimbra";

export interface BlogMeta {
  label: string;
  description: string;
}

export const blogText: Record<Locale, { title: string; description: string; all: string; pages: string; by: string; previous: string; next: string; pager: string; list: string }> = {
  pt: {
    title: "Blog",
    description: "Artigos sobre design system para IA: como agentes de código consultam, escrevem e conferem tela com o refy, por MCP e por A2UI.",
    all: "Todos os artigos", pages: "Artigos do blog", by: "Por", previous: "Anterior", next: "Próximo", pager: "Anterior e próximo", list: "Artigos",
  },
  en: {
    title: "Blog",
    description: "Articles on AI design systems: how coding agents look up, write and check screens with refy, over MCP and over A2UI.",
    all: "All articles", pages: "Blog articles", by: "By", previous: "Previous", next: "Next", pager: "Previous and next", list: "Articles",
  },
  es: {
    title: "Blog",
    description: "Artículos sobre design system para IA: cómo los agentes de código consultan, escriben y revisan pantallas con refy, por MCP y por A2UI.",
    all: "Todos los artículos", pages: "Artículos del blog", by: "Por", previous: "Anterior", next: "Siguiente", pager: "Anterior y siguiente", list: "Artículos",
  },
};

export const blogMeta: Record<Locale, Record<BlogTopic, BlogMeta>> = {
  pt: {
    "por-que-a-ia-erra-a-interface": {
      label: "Por que a IA erra a interface, e como um design system agêntico trava isso",
      description: "A IA erra a interface porque escreve componente de memória. Veja como um design system para IA, com catálogo, MCP e validador, faz o agente acertar.",
    },
    "design-system-no-claude-code-cursor-e-codex-com-mcp": {
      label: "Como fazer o Claude Code, o Cursor e o Codex usarem o seu design system com MCP",
      description: "Passo a passo para ligar o servidor MCP do refy no Claude Code, no Cursor e no Codex, com os comandos, a configuração e um pedido para testar.",
    },
    "interface-gerada-por-agente-com-a2ui-e-react": {
      label: "Interface gerada por agente com A2UI e React",
      description: "Como um agente gera interface com mensagens A2UI 1.0 e o app desenha em React com os componentes e o tema do refy, na web e no React Native.",
    },
    "design-system-mcp-para-agentes-de-ia": {
      label: "Design system MCP para agentes de IA: como conectar o refy ao Claude, ChatGPT e Cursor",
      description: "Guia de design system MCP para agentes de IA: conecte o refy ao Claude, ao ChatGPT e ao Cursor pelo servidor remoto ou pelo pacote, e teste com um pedido.",
    },
    "como-criar-tema-de-design-system-com-ia": {
      label: "Como criar um tema de design system com IA",
      description: "Crie o tema do seu design system com IA: refy_theme_generate parte de uma cor, refy_theme_extract lê um site e refy_theme_validate confere o contraste AA.",
    },
    "refy-x-shadcn-ui-para-quem-constroi-com-ia": {
      label: "refy x shadcn/ui: qual design system usar quando você constrói com IA",
      description: "refy x shadcn/ui para quem constrói com IA: código copiado ou pacote com versão, o que cada servidor MCP faz e quando escolher cada design system para IA.",
    },
    "refy-x-outros-design-systems-agenticos": {
      label: "Design system agêntico: refy, Once UI e Supernova comparados",
      description: "Comparativo de design system agêntico: o que refy, Once UI e Supernova oferecem a agentes de IA, com MCP, conferência de código e preço, e a fonte de cada fato.",
    },
  },
  en: {
    "por-que-a-ia-erra-a-interface": {
      label: "Why AI gets your UI wrong, and how an agentic design system stops it",
      description: "AI gets the UI wrong because it writes components from memory. See how an AI design system with a catalog, MCP and a validator keeps the agent on track.",
    },
    "design-system-no-claude-code-cursor-e-codex-com-mcp": {
      label: "How to make Claude Code, Cursor and Codex use your design system with MCP",
      description: "Step by step: connect the refy MCP server to Claude Code, Cursor and Codex, with the commands, the config files and a request to test it.",
    },
    "interface-gerada-por-agente-com-a2ui-e-react": {
      label: "Agent-generated UI with A2UI and React",
      description: "How an agent generates UI with A2UI 1.0 messages and your React app draws it with refy components and theme, on the web and in React Native.",
    },
    "design-system-mcp-para-agentes-de-ia": {
      label: "MCP design system for AI agents: how to connect refy to Claude, ChatGPT and Cursor",
      description: "A guide to an MCP design system for AI agents: connect refy to Claude, ChatGPT and Cursor with the remote server or the package, then test it with a request.",
    },
    "como-criar-tema-de-design-system-com-ia": {
      label: "How to create a design system theme with AI",
      description: "Create a design system theme with AI: refy_theme_generate starts from one color, refy_theme_extract reads a website and refy_theme_validate checks AA contrast.",
    },
    "refy-x-shadcn-ui-para-quem-constroi-com-ia": {
      label: "refy vs shadcn/ui: which design system to use when you build with AI",
      description: "refy vs shadcn/ui for building with AI: copied code or a versioned package, what each MCP server does and when to pick each AI design system.",
    },
    "refy-x-outros-design-systems-agenticos": {
      label: "Agentic design system: refy, Once UI and Supernova compared",
      description: "An agentic design system comparison: what refy, Once UI and Supernova offer AI agents, with MCP, code checks and pricing, and a source for every fact.",
    },
  },
  es: {
    "por-que-a-ia-erra-a-interface": {
      label: "Por qué la IA se equivoca con la interfaz, y cómo un design system agéntico lo frena",
      description: "La IA se equivoca con la interfaz porque escribe componentes de memoria. Mira cómo un design system para IA, con catálogo, MCP y validador, la corrige.",
    },
    "design-system-no-claude-code-cursor-e-codex-com-mcp": {
      label: "Cómo hacer que Claude Code, Cursor y Codex usen tu design system con MCP",
      description: "Paso a paso para conectar el servidor MCP de refy en Claude Code, Cursor y Codex, con los comandos, la configuración y un pedido para probarlo.",
    },
    "interface-gerada-por-agente-com-a2ui-e-react": {
      label: "Interfaz generada por agente con A2UI y React",
      description: "Cómo un agente genera interfaz con mensajes A2UI 1.0 y tu app la dibuja en React con los componentes y el tema de refy, en la web y en React Native.",
    },
    "design-system-mcp-para-agentes-de-ia": {
      label: "Design system MCP para agentes de IA: cómo conectar refy a Claude, ChatGPT y Cursor",
      description: "Guía de design system MCP para agentes de IA: conecta refy a Claude, ChatGPT y Cursor con el servidor remoto o con el paquete, y pruébalo con un pedido.",
    },
    "como-criar-tema-de-design-system-com-ia": {
      label: "Cómo crear un tema de design system con IA",
      description: "Crea el tema de tu design system con IA: refy_theme_generate parte de un color, refy_theme_extract lee un sitio y refy_theme_validate revisa el contraste AA.",
    },
    "refy-x-shadcn-ui-para-quem-constroi-com-ia": {
      label: "refy vs shadcn/ui: qué design system usar cuando construyes con IA",
      description: "refy vs shadcn/ui para construir con IA: código copiado o paquete con versión, qué hace cada servidor MCP y cuándo elegir cada design system para IA.",
    },
    "refy-x-outros-design-systems-agenticos": {
      label: "Design system agéntico: refy, Once UI y Supernova comparados",
      description: "Comparativa de design system agéntico: qué ofrecen refy, Once UI y Supernova a agentes de IA, con MCP, revisión de código y precio, y la fuente de cada dato.",
    },
  },
};
