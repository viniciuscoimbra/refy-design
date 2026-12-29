// Índice leve dos templates (nome, famílias, versão de entrada), gerado por scripts/template-index.mjs
// a partir de ai/catalog.json e do CHANGELOG. A lista, as categorias, a ficha de componente e a home
// leem daqui: o registro (blockRegistry.tsx) leva o código de cada tela e não cabe nessas páginas.
import data from "./templateIndex.json";
import type { SlugLocale } from "./templateSlugs";
import { industries, isHiddenTemplate, templateIndustry } from "./templateIndustries";
import { freshTemplates } from "./templateRoutes";

export interface TemplateIndexEntry { title: Record<SlugLocale, string>; families: string[]; since?: string }
export const templateIndex: Record<string, TemplateIndexEntry> = data.templates;
/** Peça da composição que não é família (StatGroup, "D3Chart (geo)") → família que tem a ficha. */
const memberFamily: Record<string, string> = data.members;
/** Família com ficha para um nome da composição; undefined quando não há ficha. */
export const familyOfPiece = (piece: string, families: ReadonlySet<string>) => {
  const name = piece.replace(/\s*\(.*\)$/, "").trim();
  return families.has(name) ? name : memberFamily[name];
};
/** Ids na ordem do catálogo, sem os templates fora da vitrine (hidden em templateIndustries.json). */
export const templateIds = Object.keys(templateIndex).filter((id) => !isHiddenTemplate(id));
export const templateTitle = (locale: SlugLocale, id: string) => templateIndex[id]?.title[locale] ?? id;

/** Templates publicados de uma indústria, na ordem do catálogo. */
export const templatesOf = (industry: string) => templateIds.filter((id) => templateIndustry[id] === industry);
/** Indústrias com pelo menos um template publicado; as outras não têm página. */
export const publishedIndustries = () => industries.filter((industry) => templatesOf(industry.key).length > 0);

/** "Novos": a lista de templateRoutes.json (scripts/template-index.mjs), a mesma que a home mostra. */
export const newTemplates = () => (freshTemplates?.ids ?? []).filter((id) => templateIds.includes(id));
export const freshSince = freshTemplates?.from;

/** Templates que usam uma família, para "Aparece nas telas" na ficha. */
export const templatesUsing = (family: string) => templateIds.filter((id) => templateIndex[id].families.includes(family));
