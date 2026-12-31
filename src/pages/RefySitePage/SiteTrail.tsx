import { Breadcrumb } from "../../index";
import { localePath, useSiteLocale } from "./i18n";
import type { SiteTrailProps } from "./siteTrailLazy";

/** Trilha com os caminhos em português do roteador: o idioma entra no href e o clique não recarrega.
 *  fit="wrap": no celular a trilha quebra linha e o nível do meio (a indústria, Coleções) segue à vista. */
export function SiteTrail({ items, onLink }: SiteTrailProps) {
  const { locale } = useSiteLocale();
  return (
    <Breadcrumb
      fit="wrap"
      items={items.map((item) => (item.href
        ? { label: item.label, href: localePath(locale, item.href), onClick: (event?: { preventDefault: () => void }) => { event?.preventDefault(); onLink(item.href!); } }
        : { label: item.label }))}
    />
  );
}
