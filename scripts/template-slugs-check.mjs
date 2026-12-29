// Regras do mapa de endereços dos templates (src/pages/RefySitePage/templateSlugs.json), usadas pelo
// seo-check no build e pelo teste tests/template-slugs.test.mjs. Até 12/2026 o endereço era o id
// (/templates/feed-01): 234 endereços do sitemap terminavam em código interno, e o português saía em inglês.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const SLUG_LOCALES = ["pt", "en", "es"];
// Termo igual nos três idiomas: quem busca em português e em espanhol usa a palavra inglesa.
export const SAME_AS_ENGLISH = new Set(["checkout", "dashboard"]);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NUMBERED = /-\d\d$/;

export function readTemplateIds(root = ".") {
  return readdirSync(join(root, "ai/templates")).filter((name) => name.endsWith(".json")).map((name) => name.replace(/\.json$/, "")).sort();
}
export function readTemplateSlugs(root = ".") {
  return JSON.parse(readFileSync(join(root, "src/pages/RefySitePage/templateSlugs.json"), "utf8"));
}
export function readTemplateSeo(root = ".") {
  return JSON.parse(readFileSync(join(root, "src/pages/RefySitePage/templateSeo.json"), "utf8"));
}

/**
 * Problemas do mapa para os templates que existem. Entrada de id que ainda não existe é aceita: as
 * versões seguintes acrescentam a entrada antes do template chegar.
 */
export function checkTemplateSlugs(slugs, ids, seo = null) {
  const errors = [];
  const ownerOf = Object.fromEntries(SLUG_LOCALES.map((locale) => [locale, new Map()]));
  for (const [id, entry] of Object.entries(slugs)) {
    for (const locale of SLUG_LOCALES) {
      const slug = entry?.[locale];
      if (!slug) { errors.push(`${id}: sem slug em ${locale}`); continue; }
      if (!SLUG.test(slug)) errors.push(`${id}: slug ${locale} "${slug}" fora do formato (minúsculas, hífen, sem acento)`);
      if (NUMBERED.test(slug)) errors.push(`${id}: slug ${locale} "${slug}" termina em número, como um id`);
      if (slugs[slug] && slug !== id) errors.push(`${id}: slug ${locale} "${slug}" é o id de outro template`);
      if (slug === id) errors.push(`${id}: slug ${locale} igual ao id`);
      const other = ownerOf[locale].get(slug);
      if (other) errors.push(`${id}: slug ${locale} "${slug}" já é de ${other}`);
      else ownerOf[locale].set(slug, id);
    }
    for (const locale of ["pt", "es"]) {
      if (entry?.[locale] && entry[locale] === entry.en && !SAME_AS_ENGLISH.has(entry.en)) errors.push(`${id}: slug ${locale} igual ao inglês ("${entry.en}") sem estar nas exceções`);
    }
  }
  for (const id of ids) {
    if (!slugs[id]) errors.push(`${id}: template sem slug (src/pages/RefySitePage/templateSlugs.json)`);
    if (seo) {
      for (const locale of SLUG_LOCALES) {
        if (!seo[id]?.term?.[locale]) errors.push(`${id}: sem termo de busca em ${locale} (templateSeo.json)`);
        const description = seo[id]?.description?.[locale];
        if (!description) errors.push(`${id}: sem descrição de busca em ${locale} (templateSeo.json)`);
        else if (description.length < 70 || description.length > 160) errors.push(`${id}: descrição ${locale} com ${description.length} caracteres (70 a 160)`);
      }
    }
  }
  return errors;
}

// Coleções: até 12/2026 o endereço era o id em inglês nos três idiomas (/componentes/colecoes/finance).
export function readCollectionIds(root = ".") {
  return JSON.parse(readFileSync(join(root, "src/catalog/collections.json"), "utf8")).collections.map((item) => item.id);
}
export function readCollectionSlugs(root = ".") {
  return JSON.parse(readFileSync(join(root, "src/pages/RefySitePage/collectionSlugs.json"), "utf8"));
}
/** Endereço de coleção que termina no id (o de antes) em vez do slug do idioma. */
export const collectionRouteWithId = (route, ids) => {
  const match = /^(?:\/(?:en|es))?\/(?:componentes|components)\/(?:colecoes|collections|colecciones)\/([^/]+)$/.exec(route);
  return Boolean(match && ids.includes(match[1]));
};
/** Problemas do mapa das coleções: toda coleção com slug nos três idiomas, no formato, sem colisão e sem ser o id. */
export function checkCollectionSlugs(slugs, ids) {
  const errors = [];
  const ownerOf = Object.fromEntries(SLUG_LOCALES.map((locale) => [locale, new Map()]));
  for (const id of ids) {
    const entry = slugs[id];
    if (!entry) { errors.push(`${id}: coleção sem slug (src/pages/RefySitePage/collectionSlugs.json)`); continue; }
    for (const locale of SLUG_LOCALES) {
      const slug = entry[locale];
      if (!slug) { errors.push(`${id}: sem slug de coleção em ${locale}`); continue; }
      if (!SLUG.test(slug)) errors.push(`${id}: slug ${locale} "${slug}" fora do formato (minúsculas, hífen, sem acento)`);
      if (ids.includes(slug)) errors.push(`${id}: slug ${locale} "${slug}" é o id de uma coleção`);
      const other = ownerOf[locale].get(slug);
      if (other) errors.push(`${id}: slug ${locale} "${slug}" já é de ${other}`);
      else ownerOf[locale].set(slug, id);
    }
    for (const locale of ["pt", "es"]) if (entry[locale] && entry[locale] === entry.en) errors.push(`${id}: slug ${locale} igual ao inglês ("${entry.en}")`);
  }
  for (const id of Object.keys(slugs)) if (!ids.includes(id)) errors.push(`${id}: slug de coleção que não existe no catálogo`);
  return errors;
}
