// Título e descrição de busca de cada template, nos três idiomas. O termo é o que a pessoa digita
// no buscador ("página de login", "kanban board"); a descrição diz para que a tela serve, em 120 a
// 160 caracteres, a partir da descrição do registro. O build (scripts/site-seo.mjs) e o título da
// aba no site leem daqui; a home não importa este módulo.
import seo from "./templateSeo.json";
import type { SlugLocale } from "./templateSlugs";

interface TemplateSeo { term: Record<SlugLocale, string>; description: Record<SlugLocale, string> }
export const templateSeo: Record<string, TemplateSeo> = seo;

/** "Feed de fotos | template de rede social em React · refy"; sem termo, só o nome e a palavra template. */
export function templateTitle(locale: SlugLocale, id: string, name: string): string {
  const term = templateSeo[id]?.term[locale];
  if (!term) return { pt: `${name} | template em React · refy`, en: `${name} | React template · refy`, es: `${name} | plantilla en React · refy` }[locale];
  return { pt: `${name} | template de ${term} em React · refy`, en: `${name} | React ${term} template · refy`, es: `${name} | plantilla de ${term} en React · refy` }[locale];
}

/** Descrição de busca; sem entrada, a do registro (o seo-check reprova se passar de 160). */
export function templateDescription(locale: SlugLocale, id: string, fallback: string): string {
  return templateSeo[id]?.description[locale] ?? fallback;
}
