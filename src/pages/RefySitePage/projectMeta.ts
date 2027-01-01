// Nome e descrição das páginas do projeto. Ficam fora de SiteProject.tsx porque o menu, o rodapé e a
// busca precisam deles na primeira carga, e o corpo das páginas (bios, regras, changelog) só baixa
// ao abrir uma delas.
import type { Locale } from "./i18n";

export type ProjectTopic = "releases" | "contribuir" | "quem-mantem";
// Releases virou a página Versões das Docs (/docs/versoes); Contribuir e Quem mantém são páginas próprias do projeto.
export const projectTopics: ProjectTopic[] = ["contribuir", "quem-mantem"];
export const projectHref = (topic: ProjectTopic) => (topic === "releases" ? "/docs/versoes" : `/${topic}`);

type Head = { label: string; description: string };
const heads: Record<Locale, { group: string; pages: string } & Record<ProjectTopic, Head>> = {
  pt: {
    group: "Projeto",
    pages: "Páginas do projeto",
    releases: { label: "Versões", description: "Cada versão publicada do Refy e o que mudou nela." },
    "quem-mantem": { label: "Quem mantém", description: "Quem mantém o Refy, como entrar em contato e onde ver a lista de quem contribuiu." },
    contribuir: { label: "Contribuir", description: "O que resolve no seu tema, o que fica no seu projeto e o que vira pull request no Refy." },
  },
  en: {
    group: "Project",
    pages: "Project pages",
    releases: { label: "Releases", description: "Every published Refy version and what changed in it." },
    "quem-mantem": { label: "Maintainers", description: "Who maintains Refy, how to get in touch and where to see the list of contributors." },
    contribuir: { label: "Contributing", description: "What your theme solves, what stays in your project and what becomes a pull request to Refy." },
  },
  es: {
    group: "Proyecto",
    pages: "Páginas del proyecto",
    releases: { label: "Versiones", description: "Cada versión publicada de Refy y lo que cambió en ella." },
    "quem-mantem": { label: "Quién lo mantiene", description: "Quién mantiene Refy, cómo ponerse en contacto y dónde ver la lista de quienes contribuyeron." },
    contribuir: { label: "Contribuir", description: "Qué resuelve tu tema, qué queda en tu proyecto y qué se convierte en pull request a Refy." },
  },
};

export const projectLabel = (locale: Locale, topic: ProjectTopic) => heads[locale][topic].label;
export const projectDescription = (locale: Locale, topic: ProjectTopic) => heads[locale][topic].description;
export const projectGroupLabel = (locale: Locale) => heads[locale].group;
export const projectPagesLabel = (locale: Locale) => heads[locale].pages;
