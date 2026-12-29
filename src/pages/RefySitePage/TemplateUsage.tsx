// "Aparece nas telas": na ficha de um componente, os templates que o usam, com link para cada um. É o
// caminho inverso da composição da tela: quem lê a ficha vê o componente montado numa tela inteira.
// Lê o índice leve (templateIndex.json), gerado das famílias de cada template no catálogo.
import type { MouseEvent } from "react";
import { localePath, translate } from "./i18n";
import type { Locale } from "./i18n";
import { templateTitle, templatesUsing } from "./templateIndex";
import { industryOf } from "./templateIndustries";
import { templatePath } from "./templateSlugs";
import styles from "./TemplateUsage.module.css";

export function TemplateUsage({ family, locale, onLink }: { family: string; locale: Locale; onLink?: (href: string) => void }) {
  const ids = templatesUsing(family);
  if (!ids.length) return null;
  const open = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onLink || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onLink(href);
  };
  return (
    <section id="telas" className={styles.usage} aria-labelledby="telas-que-usam">
      <h2 id="telas-que-usam">{translate(locale, "Aparece nas telas")}</h2>
      <ul className={styles.usageList}>
        {ids.map((id) => {
          const href = templatePath(id);
          const industry = industryOf(id);
          return (
            <li key={id}>
              <a className={styles.link} href={localePath(locale, href)} onClick={open(href)}>{templateTitle(locale, id)}</a>
              {industry && <span className={styles.usageIndustry}>{industry.name[locale]}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
