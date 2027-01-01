// Endereço das indústrias e das telas: /templates/<indústria> e /templates/<indústria>/<tela>, com o
// trecho de cada idioma (/en/templates/travel/seat-selection, /es/plantillas/viajes/...). O endereço
// repete a trilha Templates > Indústria > Tela; até 12/2026 a tela ficava solta em /templates/<tela> e
// a indústria em /templates/categorias/<indústria>, dois níveis que a trilha não contava igual.
// Entra na home pelo roteamento (i18n.tsx) e pela vitrine da home: lê templateRoutes.json, gerado por
// scripts/template-index.mjs, com só os slugs e as chaves. Nome, descrição e mapa de cada template
// ficam em templateIndustries.ts, que só as páginas de templates carregam.
import data from "./templateRoutes.json";
import type { SlugLocale } from "./templateSlugs";

const slugs: Record<string, Record<SlugLocale, string>> = data.industries;
export const industryKeys = Object.keys(slugs);
export const hasIndustry = (key: string) => key in slugs;
/** Template fora da vitrine → indústria cuja página recebe o endereço dele (hidden em templateIndustries.json). */
const hidden: Record<string, string> = data.hidden;
export const hiddenTemplateIndustry = (id: string): string | undefined => hidden[id];
/** Indústria principal de cada tela: o trecho do meio do endereço dela. */
const owner: Record<string, string> = data.templates;
export const templateIndustryKey = (id: string): string | undefined => owner[id];
/** "Novos": os ids das telas das três últimas versões que trouxeram tela, a data da mais antiga e, para a home, as três primeiras com o nome. */
export const freshTemplates: { from: string; ids: string[]; first: Array<{ id: string; title: Record<SlugLocale, string> }> } | null = data.fresh;

/** Chave da indústria a partir do slug de qualquer idioma (o do idioma primeiro). */
export function industryFromSlug(locale: SlugLocale, slug: string): string | undefined {
  const value = decodeURIComponent(slug).toLowerCase();
  return industryKeys.find((key) => slugs[key][locale] === value) ?? industryKeys.find((key) => Object.values(slugs[key]).includes(value));
}
export const industrySlug = (locale: SlugLocale, key: string) => slugs[key]?.[locale];

/** Trecho "templates" do endereço em cada idioma. */
export const templatesSegment: Record<SlugLocale, string> = { pt: "templates", en: "templates", es: "plantillas" };
/** Trecho da antiga página de categorias (até 12/2026), que o roteador ainda entende e o build leva com 301. */
export const legacyCategoriesSegments = ["categorias", "categories"];
const prefix = (locale: SlugLocale) => (locale === "pt" ? "" : `/${locale}`);

/** Página de templates no idioma: /templates, /en/templates, /es/plantillas. */
export const templatesPath = (locale: SlugLocale) => `${prefix(locale)}/${templatesSegment[locale]}`;

/**
 * Página de uma indústria no idioma, com o prefixo: industryPath("en", "saude") é
 * /en/templates/healthcare. Aceita a chave ou o slug de qualquer idioma.
 */
export function industryPath(locale: SlugLocale, slug: string): string {
  const key = hasIndustry(slug) ? slug : industryFromSlug(locale, slug);
  return `${templatesPath(locale)}/${key ? slugs[key][locale] : slug}`;
}

// Título da página de cada indústria: a aba do navegador e o build (site-seo.mjs).
export const industryTitle = (locale: SlugLocale, name: string) =>
  ({ pt: `Templates de ${name} em React · Refy`, en: `${name} templates in React · Refy`, es: `Plantillas de ${name} en React · Refy` })[locale];
