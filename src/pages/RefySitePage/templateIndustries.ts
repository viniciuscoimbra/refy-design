// Indústria de cada template: o segundo nível da arquitetura dos templates (Templates > Social >
// Feed de fotos), no endereço e na trilha. Até 12/2026 a lista agrupava por função ("Descoberta" juntava imóveis,
// viagem, saúde e transporte); quem procura uma tela procura pelo tipo de produto que está fazendo.
// Só as páginas de templates, a ficha e o build carregam este módulo; o endereço (industryPath) mora
// em templateRoutes.ts, que é leve e entra na home.
// O mapa aceita ids que ainda não existem no registro, para os templates de versões seguintes.
import data from "./templateIndustries.json";
import type { SlugLocale } from "./templateSlugs";
import { industryTitle } from "./templateRoutes";
export { industryFromSlug, industryPath, industryTitle, templatesPath } from "./templateRoutes";

export interface Industry {
  /** Chave estável, igual ao slug em português. */
  key: string;
  slug: Record<SlugLocale, string>;
  name: Record<SlugLocale, string>;
  /** Frase da página da indústria e da descrição de busca, de 120 a 160 caracteres. */
  description: Record<SlugLocale, string>;
  /** Frase do cartão na página de categorias: o que a pessoa encontra ali, até 90 caracteres. */
  summary: Record<SlugLocale, string>;
  /** Template da capa na página de categorias: a tela mais reconhecível e cheia da indústria. */
  cover?: string;
  /** O que entra no título da aba no lugar do nome, quando o nome não se lê depois de "Templates de" (Social). */
  titleName?: Partial<Record<SlugLocale, string>>;
}
export const industries: Industry[] = data.industries;
/** Título da aba e do build (site-seo.mjs) da página de uma indústria. */
// O título contém o nome igual ao H1: com titleName, o nome vem na frente ("Social: templates de rede social…").
export const industryPageTitle = (locale: SlugLocale, industry: Industry) => {
  const name = industry.name[locale], other = industry.titleName?.[locale];
  const title = industryTitle(locale, other ?? name);
  return other ? `${name}: ${title.charAt(0).toLowerCase()}${title.slice(1)}` : title;
};
export const templateIndustry: Record<string, string> = data.templates;
/**
 * Templates fora da vitrine, com o motivo (templateIndustries.json, "hidden"): saem das listas, da
 * home, do sitemap e do llms.txt, e o endereço leva à página da indústria com 302, porque a tela volta.
 * Para devolver um template à vitrine, basta tirar o id da lista.
 */
export const hiddenTemplates: Record<string, string> = data.hidden;
export const isHiddenTemplate = (id: string) => id in hiddenTemplates;

const byKey = new Map(industries.map((industry) => [industry.key, industry]));
export const industryByKey = (key: string) => byKey.get(key);
/** Indústria de um template; undefined só para template fora do mapa (o seo-check reprova). */
export const industryOf = (id: string) => byKey.get(templateIndustry[id] ?? "");
