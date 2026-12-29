// As peças de uma tela, por camada, cada uma com link para a ficha. A mesma lista serve à página do
// tema e à página do template: o nome vem de `composition` do blockRegistry. Peça que não é família
// (StatGroup, "D3Chart (geo)") leva à família que a documenta; peça sem ficha fica como texto.
import type { MouseEvent } from "react";
import { componentCatalog } from "../PlaygroundPage/catalog";
import { familySlug } from "./SiteCatalog";
import { localePath, tr, useSiteLocale } from "./i18n";
import { familyOfPiece } from "./templateIndex";
import styles from "./LinkedLayers.module.css";

const layerOrder = ["Organismos", "Moléculas", "Átomos"] as const;
const families = new Set(componentCatalog.map((entry) => entry.id));
const levelOf = new Map(componentCatalog.map((entry) => [entry.id, entry.level]));

interface Piece { name: string; family?: string; level?: string }
/** Peças da composição ("Card · Avatar · D3Chart (geo)"), sem repetição, com a família da ficha. */
function pieces(composition: string): Piece[] {
  const seen = new Set<string>();
  return composition.split("·").map((name) => name.trim()).filter(Boolean).flatMap((name) => {
    const family = familyOfPiece(name, families);
    const key = family ?? name;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ name: family ?? name.replace(/\s*\(.*\)$/, ""), family, level: family ? levelOf.get(family) : undefined }];
  });
}

export function LinkedLayers({ composition, onLink, title, className }: { composition: string; onLink: (href: string) => void; title?: string; className?: string }) {
  const { locale } = useSiteLocale();
  const parts = pieces(composition);
  const rows = layerOrder.map((level) => ({ level: tr(level), parts: parts.filter((part) => part.level === level) })).filter((row) => row.parts.length);
  const loose = parts.filter((part) => !part.level);
  if (loose.length) rows.push({ level: tr("Outras peças"), parts: loose });
  if (!rows.length) return null;
  const open = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onLink(href);
  };
  return (
    <section className={className ? `${styles.layers} ${className}` : styles.layers} aria-label={title ?? tr("Feito com")}>
      {title && <h2>{title}</h2>}
      <dl>
        {rows.map((row) => (
          <div key={row.level}>
            <dt>{row.level}</dt>
            <dd>
              <ul>
                {row.parts.map(({ name, family }) => {
                  if (!family) return <li key={name}><span className={`${styles.chip} ${styles.piece}`}>{name}</span></li>;
                  const href = `/componentes/${familySlug(family)}`;
                  return (
                    <li key={family}>
                      <a className={`${styles.chip} ${styles.link}`} href={localePath(locale, href)} onClick={open(href)}>{name}</a>
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
