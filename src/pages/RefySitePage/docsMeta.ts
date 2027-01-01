// Índice das Docs: rótulo, grupo e descrição de cada página, a ordem e os mapas do menu. Fica fora
// dos corpos (SiteDocs, SiteGuides, SiteProject) porque a home, a busca e o menu precisam dele na
// primeira carga, e o corpo de cada página só baixa quando ela abre. Até 31/12/2026 os corpos iam
// junto e ocupavam a folga inteira do orçamento de JS da home (256.000 B).
import type { ReactNode } from "react";
import type { Locale } from "./i18n";
import { packagePublished } from "./packageRelease";
import { motionDocsMeta } from "./motionDocsMeta";
import { projectDescription, projectLabel } from "./projectMeta";
import { foundationMeta, foundationTopics } from "./SiteFoundationsMeta";
import type { FoundationTopic } from "./SiteFoundationsMeta";
import { patternMeta, patternTopics } from "./SitePatternsMeta";
import type { PatternTopic } from "./SitePatternsMeta";

export type DocGroup = "start" | "base" | "pattern" | "guide" | "use" | "ref" | "ai";
export type BaseTopic = "primeiros-passos" | "instalacao" | "tema-por-arquivo" | "sem-bundler" | "icones" | "compatibilidade" | "versoes" | "a2ui" | "movimento";
export type GuideTopic = "quando-usar" | "como-funciona" | "tela-de-entrada" | "tema-da-marca" | "nextjs" | "expo" | "feito-com-refy" | "auditoria-de-conformidade";
export type DocTopic = BaseTopic | GuideTopic | FoundationTopic | PatternTopic;
export interface DocHead {
  label: string;
  group: DocGroup;
  description: string;
}
export interface DocPage extends DocHead {
  sections: Array<[string, string]>;
  /** Sumário quando a plataforma escolhida é Mobile (só na Instalação, que troca o conteúdo). */
  mobileSections?: Array<[string, string]>;
  body: ReactNode;
}
/** Corpo de uma página das Docs: o rótulo, o grupo e a descrição vêm deste índice. */
export type DocBody = Omit<DocPage, keyof DocHead>;
export interface GuideLink { href: string; label: string }

const groupLabels: Record<Locale, Record<DocGroup, string>> = {
  pt: { start: "Começar", base: "Fundamentos", pattern: "Padrões", guide: "Guias", use: "Usar", ref: "Referência", ai: "Para IAs" },
  en: { start: "Get started", base: "Foundations", pattern: "Patterns", guide: "Guides", use: "Use", ref: "Reference", ai: "For AI" },
  es: { start: "Empezar", base: "Fundamentos", pattern: "Patrones", guide: "Guías", use: "Usar", ref: "Referencia", ai: "Para IAs" },
};
export const docGroupLabel = (locale: Locale, group: DocGroup) => groupLabels[locale][group];

export const docsText = {
  pt: { title: "Documentação", pages: "Páginas da documentação", previous: "Anterior", next: "Próximo", pager: "Anterior e próximo", ai: "Usar com IA" },
  en: { title: "Documentation", pages: "Documentation pages", previous: "Previous", next: "Next", pager: "Previous and next", ai: "Use with AI" },
  es: { title: "Documentación", pages: "Páginas de la documentación", previous: "Anterior", next: "Siguiente", pager: "Anterior y siguiente", ai: "Usar con IA" },
};

const installDescription: Record<Locale, string> = packagePublished
  ? { pt: "Escolha Web ou Mobile, instale o pacote e aplique o tema.", en: "Pick Web or Mobile, install the package and apply the theme.", es: "Elige Web o Móvil, instala el paquete y aplica el tema." }
  : { pt: "O Refy ainda não foi publicado: hoje nenhum comando instala o pacote.", en: "Refy is not published yet: no command installs the package today.", es: "Refy todavía no se publicó: hoy ningún comando instala el paquete." };

type OwnTopic = Exclude<BaseTopic, "versoes" | "movimento"> | GuideTopic;
const heads: Record<Locale, Record<OwnTopic, DocHead>> = {
  pt: {
    "quando-usar": { label: "Quando usar", group: "start", description: "Para que o Refy serve, quando outra biblioteca resolve melhor e como ele se compara a shadcn/ui, MUI e ao catálogo básico do A2UI." },
    "como-funciona": { label: "Como funciona", group: "start", description: "Um pedido do começo ao fim: o tema num arquivo, o agente que consulta o catálogo, a tela conferida e a troca de tema." },
    "tela-de-entrada": { label: "Tela de entrada", group: "guide", description: "E-mail, senha, manter conectado e botão Entrar com estado de envio e erro, na web e no celular." },
    "tema-da-marca": { label: "Tema da marca", group: "guide", description: "Três caminhos para a sua marca virar um arquivo de tema: pedir ao agente, copiar de um site ou montar no Playground." },
    "nextjs": { label: "Next.js", group: "guide", description: "O Refy num app Next.js com App Router: estilos no layout, ThemeProvider envolvendo a árvore e componentes renderizando no servidor." },
    "expo": { label: "Expo", group: "guide", description: "O Refy num app Expo: instalar, envolver o app no RefyProvider, usar o tema da web e montar a primeira tela." },
    "feito-com-refy": { label: "Feito com Refy", group: "ref", description: "Sites que usam o Refy, conferidos no ar, e o selo opcional para o rodapé que põe um site na lista." },
    "auditoria-de-conformidade": { label: "Auditoria de conformidade", group: "ref", description: "Como o Refy dá nota a um site ou projeto: o que mede, como mede, quando não dá nota e como pôr o selo." },
    "primeiros-passos": { label: "Primeiros passos", group: "start", description: "Do projeto vazio à primeira tela com o Refy: cole um prompt no seu agente de código ou siga quatro passos." },
    "instalacao": { label: "Instalação", group: "start", description: installDescription.pt },
    "tema-por-arquivo": { label: "Tema por arquivo", group: "use", description: "Um JSON define cor, fonte, raio e densidade. Troque o arquivo e a interface toda muda." },
    "sem-bundler": { label: "Sem bundler", group: "use", description: "Uma página HTML solta, sem npm nem build: o Refy e o React vêm do jsDelivr." },
    "icones": { label: "Ícones", group: "use", description: "O Refy não traz conjunto de ícones. Use a Lucide: os mesmos nomes na web e no Mobile." },
    "compatibilidade": { label: "Compatibilidade", group: "ref", description: "O nível de compatibilidade do Refy com IA, como instalar em cada ferramenta e as versões que o pacote exige." },
    "a2ui": { label: "A2UI", group: "ai", description: "O agente manda mensagens A2UI e o app desenha a tela com os componentes e o tema do Refy, na web e no React Native." },
  },
  en: {
    "quando-usar": { label: "When to use", group: "start", description: "What Refy is for, when another library fits better, and how it compares with shadcn/ui, MUI and the A2UI basic catalog." },
    "como-funciona": { label: "How it works", group: "start", description: "One request from start to end: the theme in a file, the agent that looks up the catalog, the checked screen and the theme swap." },
    "tela-de-entrada": { label: "Sign-in screen", group: "guide", description: "Email, password, keep me signed in and a Sign in button with sending and error states, on the web and on mobile." },
    "tema-da-marca": { label: "Brand theme", group: "guide", description: "Three ways to turn your brand into a theme file: ask the agent, copy it from a website or build it in the Playground." },
    "nextjs": { label: "Next.js", group: "guide", description: "Refy in a Next.js App Router app: styles in the layout, ThemeProvider around the tree and components rendering on the server." },
    "expo": { label: "Expo", group: "guide", description: "Refy in an Expo app: install, wrap the app in RefyProvider, use the web theme and build the first screen." },
    "feito-com-refy": { label: "Built with Refy", group: "ref", description: "Sites that use Refy, checked live, and the optional footer badge that puts a site on the list." },
    "auditoria-de-conformidade": { label: "Conformance audit", group: "ref", description: "How Refy grades a site or project: what it measures, how, when there is no grade, and how to add the badge." },
    "primeiros-passos": { label: "Getting started", group: "start", description: "From an empty project to your first Refy screen: paste one prompt into your coding agent or follow four steps." },
    "instalacao": { label: "Installation", group: "start", description: installDescription.en },
    "tema-por-arquivo": { label: "Theming", group: "use", description: "One JSON sets color, font, radius and density. Swap the file and the whole interface changes." },
    "sem-bundler": { label: "No bundler", group: "use", description: "A standalone HTML page, no npm and no build: Refy and React come from jsDelivr." },
    "icones": { label: "Icons", group: "use", description: "Refy ships no icon set. Use Lucide: the same names on the web and on Mobile." },
    "compatibilidade": { label: "Compatibility", group: "ref", description: "Refy's compatibility level with AI, how to install it in each tool and the versions the package requires." },
    "a2ui": { label: "A2UI", group: "ai", description: "The agent sends A2UI messages and the app draws the screen with Refy's components and theme, on the web and in React Native." },
  },
  es: {
    "quando-usar": { label: "Cuándo usar", group: "start", description: "Para qué sirve Refy, cuándo otra biblioteca resuelve mejor y cómo se compara con shadcn/ui, MUI y el catálogo básico de A2UI." },
    "como-funciona": { label: "Cómo funciona", group: "start", description: "Un pedido de principio a fin: el tema en un archivo, el agente que consulta el catálogo, la pantalla revisada y el cambio de tema." },
    "tela-de-entrada": { label: "Pantalla de acceso", group: "guide", description: "Correo, contraseña, mantener la sesión y botón Entrar con estado de envío y error, en la web y en el móvil." },
    "tema-da-marca": { label: "Tema de marca", group: "guide", description: "Tres caminos para que tu marca sea un archivo de tema: pedírselo al agente, copiarlo de un sitio o armarlo en el Playground." },
    "nextjs": { label: "Next.js", group: "guide", description: "Refy en una app Next.js con App Router: estilos en el layout, ThemeProvider envolviendo el árbol y componentes que renderizan en el servidor." },
    "expo": { label: "Expo", group: "guide", description: "Refy en una app Expo: instalar, envolver la app en RefyProvider, usar el tema de la web y armar la primera pantalla." },
    "feito-com-refy": { label: "Hecho con Refy", group: "ref", description: "Sitios que usan Refy, comprobados en línea, y el sello opcional para el pie de página que pone un sitio en la lista." },
    "auditoria-de-conformidade": { label: "Auditoría de conformidad", group: "ref", description: "Cómo Refy le pone nota a un sitio o proyecto: qué mide, cómo, cuándo no hay nota y cómo poner el sello." },
    "primeiros-passos": { label: "Primeros pasos", group: "start", description: "Del proyecto vacío a la primera pantalla con Refy: pega un prompt en tu agente de código o sigue cuatro pasos." },
    "instalacao": { label: "Instalación", group: "start", description: installDescription.es },
    "tema-por-arquivo": { label: "Tema por archivo", group: "use", description: "Un JSON define color, fuente, radio y densidad. Cambia el archivo y cambia toda la interfaz." },
    "sem-bundler": { label: "Sin bundler", group: "use", description: "Una página HTML suelta, sin npm ni build: Refy y React vienen de jsDelivr." },
    "icones": { label: "Íconos", group: "use", description: "Refy no trae un conjunto de íconos. Usa Lucide: los mismos nombres en la web y en Móvil." },
    "compatibilidade": { label: "Compatibilidad", group: "ref", description: "El nivel de compatibilidad de Refy con IA, cómo instalarlo en cada herramienta y las versiones que exige el paquete." },
    "a2ui": { label: "A2UI", group: "ai", description: "El agente envía mensajes A2UI y la app dibuja la pantalla con los componentes y el tema de Refy, en la web y en React Native." },
  },
};

// Ordem da barra lateral e do anterior/próximo: começar, fundamentos, guias por tarefa, uso, referência, IA.
export const docTopics: DocTopic[] = [
  "primeiros-passos", "instalacao", "quando-usar", "como-funciona",
  "cor", "espaco", "densidade", "forma", "elevacao", "estados", "acessibilidade", "conteudo", "direcao", "movimento",
  "formularios", "carregamento", "avisos", "dados",
  "tela-de-entrada", "tema-da-marca", "nextjs", "expo",
  "tema-por-arquivo", "sem-bundler", "icones",
  "compatibilidade", "versoes", "feito-com-refy", "auditoria-de-conformidade",
  "a2ui",
];

const isFoundation = (topic: DocTopic): topic is FoundationTopic => (foundationTopics as string[]).includes(topic);
const isPattern = (topic: DocTopic): topic is PatternTopic => (patternTopics as string[]).includes(topic);
// Função, não tabela: o inglês e o espanhol de Fundamentos e Padrões vêm do dicionário do idioma,
// que baixa depois do primeiro import.
export function docHead(locale: Locale, topic: DocTopic): DocHead {
  if (isFoundation(topic)) return { label: foundationMeta[topic].label[locale], group: "base", description: foundationMeta[topic].description[locale] };
  if (isPattern(topic)) return { label: patternMeta[topic].label[locale], group: "pattern", description: patternMeta[topic].description[locale] };
  if (topic === "movimento") return { label: motionDocsMeta[locale].label, group: "base", description: motionDocsMeta[locale].description };
  if (topic === "versoes") return { label: projectLabel(locale, "releases"), group: "ref", description: projectDescription(locale, "releases") };
  return heads[locale][topic];
}

// Uma barra lateral só para Docs e Para IAs: quem chega por qualquer uma vê o mesmo mapa. As páginas
// de Para IAs moram em SiteAI, que baixa sob demanda; por isso entram por registro, não por import.
let aiNavFor: ((locale: Locale) => GuideLink[]) | null = null;
export const registerAiNav = (links: (locale: Locale) => GuideLink[]) => { aiNavFor = links; };
export const docHref = (topic: DocTopic) => `/docs/${topic}`;
export function siteNavGroups(locale: Locale): Array<{ title: string; items: GuideLink[] }> {
  const link = (id: DocTopic) => ({ href: docHref(id), label: docHead(locale, id).label });
  const inGroup = (group: DocGroup) => docTopics.filter((id) => docHead(locale, id).group === group);
  const aiDocs = inGroup("ai").map(link);
  const aiPages = aiNavFor?.(locale) ?? [{ href: "/para-ias", label: docsText[locale].ai }];
  // A2UI das Docs (instalar e usar) fica logo antes do Playground A2UI, que é a página de testar.
  const playground = aiPages.findIndex((item) => item.href === "/para-ias/playground-a2ui");
  const aiItems = playground < 0 ? [...aiPages, ...aiDocs] : [...aiPages.slice(0, playground), ...aiDocs, ...aiPages.slice(playground)];
  return [
    ...(["start", "base", "pattern", "guide", "use", "ref"] as const).map((group) => ({ title: docGroupLabel(locale, group), items: inGroup(group).map(link) })),
    { title: docGroupLabel(locale, "ai"), items: aiItems },
  ];
}
/**
 * A lateral e a gaveta de Para IAs: só o grupo de Para IAs e, no fim, um link para as Docs. Até a
 * rodada 2 da hierarquia (12/2026) elas mostravam as Docs inteiras sob o título Para IAs, com a seção
 * no fim, e "Cor" levava para fora dela sem aviso.
 */
export function aiNavGroups(locale: Locale): Array<{ title?: string; items: GuideLink[] }> {
  const groups = siteNavGroups(locale);
  const ai = groups[groups.length - 1];
  return [{ items: ai?.items ?? [] }, { items: [{ href: "/docs", label: "Docs" }] }];
}
/** O índice /docs: as páginas das Docs, pelos grupos da barra lateral, sem as páginas de Para IAs. */
export function docIndexGroups(locale: Locale): Array<{ title: string; items: GuideLink[] }> {
  return (["start", "base", "pattern", "guide", "use", "ref", "ai"] as const)
    .map((group) => ({ title: docGroupLabel(locale, group), items: docTopics.filter((id) => docHead(locale, id).group === group).map((id) => ({ href: docHref(id), label: docHead(locale, id).label })) }))
    .filter((group) => group.items.length);
}
