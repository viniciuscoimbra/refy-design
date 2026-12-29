// Endereço das páginas de categoria e de indústria, e as telas novas. Entra na home pelo
// roteamento (i18n.tsx) e pela vitrine da home: lê templateRoutes.json, gerado por
// scripts/template-index.mjs, com só os slugs e os nomes. Nome, descrição e mapa de cada template
// ficam em templateIndustries.ts, que só as páginas de templates carregam.
import data from "./templateRoutes.json";
import type { SlugLocale } from "./templateSlugs";

const slugs: Record<string, Record<SlugLocale, string>> = data.industries;
export const industryKeys = Object.keys(slugs);
export const hasIndustry = (key: string) => key in slugs;
/** Template fora da vitrine → indústria cuja página recebe o endereço dele (hidden em templateIndustries.json). */
const hidden: Record<string, string> = data.hidden;
export const hiddenTemplateIndustry = (id: string): string | undefined => hidden[id];
/** "Novos": os ids das telas das três últimas versões que trouxeram tela, a data da mais antiga e, para a home, as três primeiras com o nome. */
export const freshTemplates: { from: string; ids: string[]; first: Array<{ id: string; title: Record<SlugLocale, string> }> } | null = data.fresh;

/** Chave da indústria a partir do slug de qualquer idioma (o do idioma primeiro). */
export function industryFromSlug(locale: SlugLocale, slug: string): string | undefined {
  const value = decodeURIComponent(slug).toLowerCase();
  return industryKeys.find((key) => slugs[key][locale] === value) ?? industryKeys.find((key) => Object.values(slugs[key]).includes(value));
}
export const industrySlug = (locale: SlugLocale, key: string) => slugs[key]?.[locale];

/** Trecho "categorias" do endereço em cada idioma. */
export const categoriesSegment: Record<SlugLocale, string> = { pt: "categorias", en: "categories", es: "categorias" };
const templatesSegment: Record<SlugLocale, string> = { pt: "templates", en: "templates", es: "plantillas" };
const prefix = (locale: SlugLocale) => (locale === "pt" ? "" : `/${locale}`);

/** Página de categorias no idioma: /templates/categorias, /en/templates/categories, /es/plantillas/categorias. */
export const categoriesPath = (locale: SlugLocale) => `${prefix(locale)}/${templatesSegment[locale]}/${categoriesSegment[locale]}`;

/**
 * Página de uma indústria no idioma, com o prefixo: industryPath("en", "saude") é
 * /en/templates/categories/healthcare. Aceita a chave ou o slug de qualquer idioma.
 */
export function industryPath(locale: SlugLocale, slug: string): string {
  const key = hasIndustry(slug) ? slug : industryFromSlug(locale, slug);
  return `${categoriesPath(locale)}/${key ? slugs[key][locale] : slug}`;
}

// Título da página de categorias e de cada indústria: a aba do navegador e o build (site-seo.mjs).
export const categoriesTitle: Record<SlugLocale, string> = { pt: "Templates por categoria · refy", en: "Templates by category · refy", es: "Plantillas por categoría · refy" };
export const industryTitle = (locale: SlugLocale, name: string) =>
  ({ pt: `Templates de ${name} em React · refy`, en: `${name} templates in React · refy`, es: `Plantillas de ${name} en React · refy` })[locale];
