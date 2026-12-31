// Segunda parte da gaveta do celular: a lista lateral da seção em que a pessoa está, com o item atual
// aceso, como a 1440. Até a rodada 2 da hierarquia (12/2026) a gaveta mostrava sempre a lista de
// Componentes, e as telas da indústria e as páginas das Docs não apareciam em lugar nenhum no celular.
// Carrega à parte: o índice dos templates e a lista de temas não entram no JS da home.
import { useEffect, useRef } from "react";
import { SettingsSubnav } from "../../index";
import type { SettingsSubnavGroup, SettingsSubnavLinkProps } from "../../index";
import { scrollWithin } from "../../lib/scrollWithin";
import type { ComponentAreaId } from "../PlaygroundPage/catalog";
import { collectionDefinitions } from "../PlaygroundPage/collections";
import { collectionPath } from "./collectionSlugs";
import { localePath, useSiteLocale, useTr } from "./i18n";
import { SideNav, areaIcons, purposeLabels } from "./SiteCatalog";
import { aiNavGroups, docGroupLabel, siteNavGroups } from "./docsMeta";
import { aiHref } from "./SiteAiMeta";
import type { AiTopic } from "./SiteAiMeta";
import { blogHref, blogMeta, blogText, blogTopics } from "./SiteBlogMeta";
import type { BlogTopic } from "./SiteBlogMeta";
import { publishedIndustries, templateTitle, templatesOf } from "./templateIndex";
import { templateIndustry } from "./templateIndustries";
import { templatePath } from "./templateSlugs";
import { entries, themeName, themeSlug } from "./themeEntries";

export type MobileSection = "components" | "templates" | "docs" | "ai" | "themes" | "blog";

export interface MobileSectionProps {
  section: MobileSection;
  /** Tela aberta (id) ou indústria aberta ("industria/<chave>"); vazio na lista de templates. */
  template?: string;
  doc?: string;
  ai?: AiTopic;
  /** Slug do tema aberto; "criar-tema" e "tipografia" para o editor e a tipografia. */
  theme?: string;
  post?: BlogTopic;
  /**
   * Em Componentes: "catalog" na lista (/componentes), "collections" na página das coleções, o id da
   * coleção aberta, ou "family" numa ficha. Só a rota acende item: a família fica com a lista por camada.
   */
  components?: string;
  /** Navega pelo endereço do idioma, sem recarregar. */
  go: (href: string) => void;
}

const titles = {
  templates: { pt: "Templates", en: "Templates", es: "Plantillas" },
  allTemplates: { pt: "Todos os templates", en: "All templates", es: "Todas las plantillas" },
  docs: { pt: "Docs", en: "Docs", es: "Docs" },
  overview: { pt: "Visão geral", en: "Overview", es: "Visión general" },
  industries: { pt: "Indústrias", en: "Industries", es: "Industrias" },
  screens: { pt: "{n} telas", en: "{n} screens", es: "{n} pantallas" },
  screen: { pt: "1 tela", en: "1 screen", es: "1 pantalla" },
  components: { pt: "Componentes", en: "Components", es: "Componentes" },
  themes: { pt: "Temas", en: "Themes", es: "Temas" },
  allThemes: { pt: "Todos os temas", en: "All themes", es: "Todos los temas" },
  create: { pt: "Criar tema", en: "Create a theme", es: "Crear tema" },
  typography: { pt: "Tipografia", en: "Typography", es: "Tipografía" },
  pages: { pt: "Páginas da seção", en: "Section pages", es: "Páginas de la sección" },
};

export function SiteMobileSection({ section, template = "", doc, ai, theme, post, components = "catalog", go }: MobileSectionProps) {
  const { locale } = useSiteLocale();
  const tr = useTr();
  const root = useRef<HTMLDivElement>(null);
  // Os endereços da lista ficam em português, como no roteador; o link leva o do idioma. O filtro da
  // lista de componentes (#area=...) vai no fim do endereço, e o catálogo o lê ao abrir e quando muda.
  const link = (item: { href: string }, props: SettingsSubnavLinkProps) => {
    const [path, hash] = item.href.split("#");
    const href = localePath(locale, path) + (hash ? `#${hash}` : "");
    return (
      <a {...props} href={href} onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        go(localePath(locale, path));
        if (path === "/componentes") window.location.hash = hash ?? "";
      }} />
    );
  };
  let title: string = titles.pages[locale];
  let groups: SettingsSubnavGroup[] = [];
  let active = "";
  if (section === "components") {
    // Os grupos da lateral de 1440 (Explorar, Por finalidade, Coleções). A finalidade filtra a lista
    // pelo fim do endereço; o título Coleções leva à página das coleções.
    title = titles.components[locale];
    const area = components === "catalog" && typeof window !== "undefined" ? /^#area=([a-z-]+)$/.exec(window.location.hash)?.[1] : undefined;
    const level = components === "catalog" && typeof window !== "undefined" && window.location.hash.startsWith("#level=");
    active = components === "catalog" ? (area ? `/componentes#area=${area}` : level ? "" : "/componentes") : components === "collections" ? "/componentes/colecoes" : components === "family" ? "" : collectionPath(components);
    groups = [
      { title: tr("Explorar"), items: [{ href: "/componentes", label: tr("Todos os componentes") }] },
      { title: tr("Por finalidade"), items: (Object.keys(purposeLabels) as ComponentAreaId[]).map((id) => ({ href: `/componentes#area=${id}`, label: tr(purposeLabels[id]), icon: areaIcons[id] })) },
      { title: tr("Coleções"), href: "/componentes/colecoes", items: collectionDefinitions.map((item) => ({ href: collectionPath(item.id), label: tr(item.label) })) },
    ];
  } else if (section === "templates") {
    title = titles.templates[locale];
    const industry = template.startsWith("industria/") ? template.slice("industria/".length) : templateIndustry[template] ?? "";
    active = !template ? "/templates" : template.startsWith("industria/") ? `/templates/${industry}` : templatePath(template);
    const count = (n: number) => (n === 1 ? titles.screen[locale] : titles.screens[locale].replace("{n}", String(n)));
    const open = publishedIndustries().find((item) => item.key === industry);
    // Cada indústria é um item com a contagem de telas, como na lateral de 1440; as telas da indústria
    // aberta vêm logo abaixo de Todos os templates, com o nome dela no título.
    groups = [
      { items: [{ href: "/templates", label: titles.allTemplates[locale] }] },
      ...(open ? [{ title: open.name[locale], items: templatesOf(open.key).map((id) => ({ href: templatePath(id), label: templateTitle(locale, id) })) }] : []),
      { title: titles.industries[locale], items: publishedIndustries().map((item) => ({ href: `/templates/${item.key}`, label: item.name[locale], description: count(templatesOf(item.key).length) })) },
    ];
  } else if (section === "docs") {
    title = titles.docs[locale];
    groups = [{ items: [{ href: "/docs", label: titles.overview[locale] }] }, ...siteNavGroups(locale)];
    active = doc ? `/docs/${doc}` : "/docs";
  } else if (section === "ai") {
    // Só as páginas de Para IAs, e um link para as Docs no fim: a lista inteira das Docs, com o título
    // Para IAs, enterrava o item atual e levava para fora da seção sem aviso.
    groups = aiNavGroups(locale);
    title = docGroupLabel(locale, "ai");
    active = aiHref(ai);
  } else if (section === "themes") {
    title = titles.themes[locale];
    groups = [
      { items: [{ href: "/temas", label: titles.allThemes[locale] }, ...entries.map((entry) => ({ href: `/temas/${themeSlug(entry.id)}`, label: themeName(entry.id) }))] },
      { items: [{ href: "/temas/criar-tema", label: titles.create[locale] }, { href: "/temas/tipografia", label: titles.typography[locale] }] },
    ];
    active = theme ? `/temas/${theme}` : "/temas";
  } else {
    title = blogText[locale].title;
    groups = [{ items: [{ href: "/blog", label: blogText[locale].all }, ...blogTopics.map((id) => ({ href: blogHref(id), label: blogMeta[locale][id].label }))] }];
    active = blogHref(post);
  }
  // A gaveta abre no topo e a lista pode passar de 2.000 px: rola só a gaveta até o item aceso.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const current = root.current?.querySelector<HTMLElement>('[aria-current="page"]');
      scrollWithin(current, root.current?.closest<HTMLElement>('[role="dialog"]'));
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return (
    <div ref={root}>
      <SideNav title={title}>
        <SettingsSubnav label={title} activeHref={active} groups={groups} renderLink={link} />
      </SideNav>
    </div>
  );
}
