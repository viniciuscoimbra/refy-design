// Endereço de cada coleção na língua de quem busca. Até 12/2026 o endereço era o id em inglês nos três
// idiomas (/componentes/colecoes/finance); o id continua sendo o nome no catálogo e no MCP. Entra na
// home pelo roteamento (i18n.tsx), então leva só strings.
import slugs from "./collectionSlugs.json";
import type { SlugLocale } from "./templateSlugs";

export const collectionSlugs: Record<string, Record<SlugLocale, string>> = slugs;

/** Slug da coleção no idioma; sem entrada no mapa, o id. */
export const collectionSlug = (locale: SlugLocale, id: string) => collectionSlugs[id]?.[locale] ?? id;

/** Id da coleção a partir do slug de qualquer idioma (o do idioma primeiro) ou do id antigo. */
export function collectionIdFromSlug(locale: SlugLocale, slug: string): string | undefined {
  const value = decodeURIComponent(slug).toLowerCase();
  const ids = Object.keys(collectionSlugs);
  return ids.find((id) => collectionSlugs[id][locale] === value) ?? (value in collectionSlugs ? value : undefined) ?? ids.find((id) => Object.values(collectionSlugs[id]).includes(value));
}

/** Caminho em português (o canônico do roteador) da página de uma coleção. */
export const collectionPath = (id: string) => `/componentes/colecoes/${collectionSlug("pt", id)}`;
