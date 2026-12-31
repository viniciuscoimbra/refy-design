// Para IAs, parte leve: o que a primeira carga do site lê (rotas, menu, busca, título e descrição).
// Os corpos das páginas ficam em SiteAI, que só baixa quando alguém abre /para-ias/<tópico>: antes
// eles iam na primeira carga da home (orçamento de JS em tests/site-home-budget.spec.ts).
import { Button } from "../../index";
import styles from "./RefySitePage.module.css";
import type { Locale } from "./i18n";
import { registerAiNav } from "./SiteDocs";
import type { GuideLink } from "./SiteDocs";

export type AiTopic = "design-system-agentico" | "mcp" | "plugin" | "cli" | "playground-a2ui";
export const aiTopics: AiTopic[] = ["design-system-agentico", "mcp", "plugin", "cli", "playground-a2ui"];
export const aiHref = (topic?: AiTopic) => (topic ? `/para-ias/${topic}` : "/para-ias");

export interface AiPageMeta {
  label: string;
  description: string;
}
const meta: Record<Locale, Record<AiTopic, AiPageMeta>> = {
  "pt": {
    "design-system-agentico": {
      "label": "Design system agêntico",
      "description": "Design system agêntico é o design system para IA: o agente consegue ler, seguir e ter o código conferido. O refy faz isso na web e no mobile com um catálogo, um servidor MCP e um contrato de tema."
    },
    "mcp": {
      "label": "MCP",
      "description": "O pacote web traz um servidor MCP. Com ele, o agente acha o componente pela necessidade, lê a API, confere o código e gera tema sem sair da conversa."
    },
    "plugin": {
      "label": "Plugin",
      "description": "Liga o servidor MCP remoto do refy e seus atalhos ao Claude, ao ChatGPT e ao Codex, pelas lojas oficiais ou pelo repositório público."
    },
    "cli": {
      "label": "CLI",
      "description": "refy-agent vem junto com o pacote web e faz no terminal as mesmas consultas do MCP, para agente sem MCP e para a CI."
    },
    "playground-a2ui": {
      "label": "Playground A2UI",
      "description": "Um agente manda mensagens A2UI 1.0 e o app desenha com os componentes e o tema do refy. Toque um cenário gravado, edite as mensagens ou peça uma tela à sua IA."
    }
  },
  "en": {
    "design-system-agentico": {
      "label": "Agentic design system",
      "description": "An agentic design system is a design system for AI agents: one they can read, follow and have their code checked against. refy does it on web and mobile with a catalog, an MCP server and a theme contract."
    },
    "mcp": {
      "label": "MCP",
      "description": "The web package ships an MCP server. With it, your agent finds the component by need, reads the API, checks the code and generates themes without leaving the chat."
    },
    "plugin": {
      "label": "Plugin",
      "description": "Connects the remote refy MCP server and its shortcuts to Claude, ChatGPT and Codex, from the official stores or the public repository."
    },
    "cli": {
      "label": "CLI",
      "description": "refy-agent ships with the web package and runs the same lookups as the MCP server in the terminal, for agents without MCP and for CI."
    },
    "playground-a2ui": {
      "label": "A2UI playground",
      "description": "An agent sends A2UI 1.0 messages and the app draws them with refy's components and theme. Play a recorded scenario, edit the messages or ask your AI for a screen."
    }
  },
  "es": {
    "design-system-agentico": {
      "label": "Design system agéntico",
      "description": "Un design system agéntico es el design system para IA: el agente lo lee, lo sigue y su código se revisa contra él. refy lo hace en la web y en móvil con un catálogo, un servidor MCP y un contrato de tema."
    },
    "mcp": {
      "label": "MCP",
      "description": "El paquete web trae un servidor MCP. Con él, tu agente encuentra el componente por necesidad, lee la API, revisa el código y genera temas sin salir de la conversación."
    },
    "plugin": {
      "label": "Plugin",
      "description": "Conecta el servidor MCP remoto de refy y sus atajos a Claude, ChatGPT y Codex, desde las tiendas oficiales o el repositorio público."
    },
    "cli": {
      "label": "CLI",
      "description": "refy-agent viene con el paquete web y hace en la terminal las mismas consultas que el MCP, para agentes sin MCP y para la CI."
    },
    "playground-a2ui": {
      "label": "Playground A2UI",
      "description": "Un agente manda mensajes A2UI 1.0 y la app los dibuja con los componentes y el tema de refy. Reproduce un escenario grabado, edita los mensajes o pide una pantalla a tu IA."
    }
  }
};
/** Rótulo e descrição de cada página de Para IAs, por idioma. */
export const aiPageMeta = meta;

// Endereços públicos do refy nas lojas oficiais (diretório de conectores do Claude e plugins do ChatGPT).
export const storeLinks = {
  claude: "https://claude.ai/directory/refy-design",
  chatgpt: "https://chatgpt.com/plugins/plugin_asdk_app_6af4e5a94ea481919e41373eec640825",
} as const;

export function StoreButtons({ claude, chatgpt }: { claude: string; chatgpt: string }) {
  return (
    <div className={styles.storeButtons}>
      <Button href={storeLinks.claude} target="_blank" variant="secondary">{claude}</Button>
      <Button href={storeLinks.chatgpt} target="_blank" variant="secondary">{chatgpt}</Button>
    </div>
  );
}

export const agenticSeo: Record<Locale, { title: string; description: string }> = {
  pt: { title: "Design system agêntico: o design system para IA · refy", description: "O que é um design system agêntico e como o refy faz: catálogo que o agente de IA lê, servidor MCP e validação do código, na web e no mobile." },
  en: { title: "Agentic design system: an AI design system for agents · refy", description: "What an agentic design system is and how refy does it: a catalog AI agents read, an MCP server and code validation, on web and mobile." },
  es: { title: "Design system agéntico: el design system para IA · refy", description: "Qué es un design system agéntico y cómo lo hace refy: catálogo que el agente de IA lee, servidor MCP y validación del código, en web y móvil." },
};

const aiText = {
  pt: { overview: "Visão geral", pages: "Páginas para IAs" },
  en: { overview: "Overview", pages: "Pages for AI" },
  es: { overview: "Visión general", pages: "Páginas para IAs" },
};
/** Menu das páginas de Para IAs, o mesmo na visão geral e nas páginas próprias. */
export const aiNavLinks = (locale: Locale): GuideLink[] => [
  { href: aiHref(), label: aiText[locale].overview },
  ...aiTopics.map((topic) => ({ href: aiHref(topic), label: aiPageMeta[locale][topic].label })),
];
export const aiPagesLabel = (locale: Locale) => aiText[locale].pages;
registerAiNav(aiNavLinks);
