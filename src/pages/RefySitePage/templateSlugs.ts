// Endereço de cada template na língua de quem busca (09/11: cada idioma tem o endereço na sua
// língua). O id (feed-01) continua sendo o nome no pacote, no catálogo, no MCP e no registro; só o
// endereço muda. Este módulo entra na home pelo roteamento (i18n.tsx), então leva só strings: os
// títulos e descrições de SEO ficam em templateSeo.ts, que só as páginas de template carregam.
// O mapa aceita ids que ainda não existem no registro, para entradas de versões seguintes.
import slugs from "./templateSlugs.json";
import { templateIndustryKey } from "./templateRoutes";

export type SlugLocale = "pt" | "en" | "es";
export const templateSlugs: Record<string, Record<SlugLocale, string>> = slugs;

const byLocale = Object.fromEntries(
  (["pt", "en", "es"] as const).map((locale) => [locale, new Map(Object.entries(templateSlugs).map(([id, entry]) => [entry[locale], id]))]),
) as Record<SlugLocale, Map<string, string>>;

/** Slug do template no idioma; sem entrada no mapa, o id, para o template novo continuar abrindo. */
export function templateSlug(locale: SlugLocale, id: string): string {
  return templateSlugs[id]?.[locale] ?? id;
}

/**
 * Id do template a partir do último trecho do endereço. Aceita o slug do idioma, o id (endereço
 * antigo, até 12/2026) e, por último, o slug de outro idioma, para um link com o prefixo trocado.
 */
export function templateIdFromSlug(locale: SlugLocale, slug: string): string | undefined {
  const value = decodeURIComponent(slug).toLowerCase();
  if (byLocale[locale].has(value)) return byLocale[locale].get(value);
  if (templateSlugs[value]) return value;
  if (/^[a-z]+(?:-[a-z]+)*-\d\d$/.test(value)) return value;
  for (const other of ["pt", "en", "es"] as const) if (byLocale[other].has(value)) return byLocale[other].get(value);
  return undefined;
}

/**
 * Caminho em português (o canônico do roteador) da página de um template: /templates/<indústria>/<tela>.
 * O slug da indústria em português é a chave dela. Sem indústria (id novo ainda fora do mapa, que o
 * seo-check reprova), fica em /templates/<tela>.
 */
export function templatePath(id: string): string {
  const industry = templateIndustryKey(id);
  return industry ? `/templates/${industry}/${templateSlug("pt", id)}` : `/templates/${templateSlug("pt", id)}`;
}
