// Idioma do site refy.design. O endereço manda: /en/... é inglês, /es/... é espanhol e o resto é
// português. Sem prefixo e sem escolha guardada, a pessoa vai para o idioma do navegador; robô de
// busca fica no endereço que pediu, para cada idioma ser indexado no próprio endereço.
import { createContext, useContext, useEffect, useState } from "react";
import { LocaleScopeProvider } from "../../lib/locale";
import type { RefyMessages } from "../../lib/locale";
import type { ReactNode } from "react";
import styles from "./RefySitePage.module.css";
import { whenSettled } from "./whenSettled";
import { templateIdFromSlug, templateSlug } from "./templateSlugs";
import { industryFromSlug, industrySlug, legacyCategoriesSegments, templateIndustryKey, templatesPath } from "./templateRoutes";
import { collectionIdFromSlug, collectionSlug } from "./collectionSlugs";

export type Locale = "pt" | "en" | "es";
export const locales: Locale[] = ["pt", "en", "es"];
const storageKey = "refy.locale";
export const htmlLang: Record<Locale, string> = { pt: "pt-BR", en: "en", es: "es" };

/** Idiomas que levam prefixo no endereço; português fica na raiz. */
const prefixed = ["en", "es"] as const;
export function localeFromPath(pathname: string): Locale | null {
  const first = pathname.split("/")[1];
  return (prefixed as readonly string[]).includes(first) ? (first as Locale) : null;
}
/** Tira o prefixo de idioma: `/en/for-ai/mcp` vira `/for-ai/mcp` (o nome continua em inglês). */
export function stripLocale(pathname: string): string {
  return localeFromPath(pathname) ? pathname.slice(3) || "/" : pathname;
}
// Cada idioma tem o endereço na própria língua (pedido de 09/11: a busca em português é a prioridade).
// O caminho canônico, usado pelo roteador e pelo build, é o português; aqui ficam só os trechos que
// mudam. Nome de componente é nome de código e fica igual nos três idiomas; o template tem slug
// próprio em cada idioma (templateSlugs.ts).
const slugs: Record<Exclude<Locale, "pt">, Record<string, string>> = {
  en: {
    componentes: "components", colecoes: "collections", temas: "themes", "criar-tema": "create-a-theme", tipografia: "typography", "para-ias": "for-ai",
    "playground-a2ui": "a2ui-playground", contribuir: "contributing", "quem-mantem": "maintainers", "primeiros-passos": "getting-started", instalacao: "installation",
    "tema-por-arquivo": "theming", "sem-bundler": "no-bundler", icones: "icons", compatibilidade: "compatibility", versoes: "releases",
    "quando-usar": "when-to-use", "como-funciona": "how-it-works", "tela-de-entrada": "sign-in-screen", "tema-da-marca": "brand-theme",
    "feito-com-refy": "built-with-refy", "auditoria-de-conformidade": "conformance-audit", "design-system-agentico": "agentic-design-system",
    "por-que-a-ia-erra-a-interface": "why-ai-gets-your-ui-wrong",
    "design-system-no-claude-code-cursor-e-codex-com-mcp": "design-system-in-claude-code-cursor-and-codex-with-mcp",
    "interface-gerada-por-agente-com-a2ui-e-react": "agent-generated-ui-with-a2ui-and-react",
    "design-system-mcp-para-agentes-de-ia": "mcp-design-system-for-ai-agents",
    "como-criar-tema-de-design-system-com-ia": "how-to-create-a-design-system-theme-with-ai",
    "refy-x-shadcn-ui-para-quem-constroi-com-ia": "refy-vs-shadcn-ui-for-building-with-ai",
    "refy-x-outros-design-systems-agenticos": "refy-vs-other-agentic-design-systems",
  },
  es: {
    colecoes: "colecciones", "criar-tema": "crear-tema", templates: "plantillas", "quem-mantem": "quien-lo-mantiene", "primeiros-passos": "primeros-pasos", instalacao: "instalacion",
    "tema-por-arquivo": "tema-por-archivo", "sem-bundler": "sin-bundler", icones: "iconos", compatibilidade: "compatibilidad", versoes: "versiones",
    "quando-usar": "cuando-usar", "como-funciona": "como-funciona", "tela-de-entrada": "pantalla-de-acceso", "tema-da-marca": "tema-de-marca",
    "feito-com-refy": "hecho-con-refy", "auditoria-de-conformidade": "auditoria-de-conformidad",
    "por-que-a-ia-erra-a-interface": "por-que-la-ia-se-equivoca-con-la-interfaz",
    "design-system-no-claude-code-cursor-e-codex-com-mcp": "design-system-en-claude-code-cursor-y-codex-con-mcp",
    "interface-gerada-por-agente-com-a2ui-e-react": "interfaz-generada-por-agente-con-a2ui-y-react",
    "como-criar-tema-de-design-system-com-ia": "como-crear-un-tema-de-design-system-con-ia",
    "refy-x-shadcn-ui-para-quem-constroi-com-ia": "refy-vs-shadcn-ui-para-construir-con-ia",
    "refy-x-outros-design-systems-agenticos": "refy-vs-otros-design-systems-agenticos",
  },
};
// Fundamentos e Padrões das Docs: o trecho depois de /docs/ na língua de cada idioma. Fica fora do
// mapa geral para "cor" ou "dados" não trocarem um trecho de mesmo nome em outra seção.
const docSlugs: Record<Exclude<Locale, "pt">, Record<string, string>> = {
  en: {
    cor: "color", espaco: "space", densidade: "density", forma: "shape", elevacao: "elevation", estados: "states", acessibilidade: "accessibility",
    conteudo: "content", direcao: "writing-direction", movimento: "motion", formularios: "forms", carregamento: "loading", avisos: "notices", dados: "data",
  },
  es: {
    cor: "color", espaco: "espacio", densidade: "densidad", elevacao: "elevacion", acessibilidade: "accesibilidad",
    conteudo: "contenido", direcao: "direccion-de-escritura", movimento: "movimiento", carregamento: "carga", dados: "datos",
  },
};
const undocSlugs = Object.fromEntries(
  Object.entries(docSlugs).map(([locale, map]) => [locale, Object.fromEntries(Object.entries(map).map(([pt, other]) => [other, pt]))]),
) as Record<Exclude<Locale, "pt">, Record<string, string>>;
const docRoute = /^\/docs\/([^/]+)$/;
const unslugs = Object.fromEntries(
  Object.entries(slugs).map(([locale, map]) => [locale, Object.fromEntries(Object.entries(map).map(([pt, other]) => [other, pt]))]),
) as Record<Exclude<Locale, "pt">, Record<string, string>>;
const mapSegments = (path: string, map: Record<string, string>) => path.split("/").map((part) => map[part] ?? part).join("/");
// Templates: /templates, /templates/<indústria> e /templates/<indústria>/<tela>, com o trecho e os slugs
// de cada idioma (/en/templates/travel/seat-selection, /es/plantillas/viajes/seleccion-de-asientos).
// O roteador entende também as formas antigas, que o build leva com 301: /templates/<tela> (até 12/2026),
// /templates/<id> e /templates/categorias/<indústria>.
const templatesRoute = /^\/(?:templates|plantillas)(?:\/([^/]+))?(?:\/([^/]+))?$/;
// Coleção: /componentes/colecoes/financeiro-e-pagamentos, /en/components/collections/finance-and-payments.
const collectionRoute = /^\/(?:componentes|components)\/(?:colecoes|collections|colecciones)\/([^/]+)$/;
/** Caminho em português de um endereço de templates, ou undefined se não for de templates. */
function templatesCanonical(bare: string, from: Locale): string | undefined {
  const match = templatesRoute.exec(bare);
  if (!match) return undefined;
  const [, first, second] = match;
  if (!first) return "/templates";
  const screen = (slug: string) => {
    const id = templateIdFromSlug(from, slug);
    const industry = id && templateIndustryKey(id);
    return id && industry ? `/templates/${industry}/${templateSlug("pt", id)}` : undefined;
  };
  if (legacyCategoriesSegments.includes(first)) {
    if (!second) return "/templates";
    return `/templates/${industryFromSlug(from, second) ?? second}`;
  }
  const industry = industryFromSlug(from, first);
  if (!second) return industry ? `/templates/${industry}` : screen(first) ?? `/templates/${first}`;
  return screen(second) ?? `/templates/${industry ?? first}/${second}`;
}
/** Caminho em português de qualquer endereço do site: `/en/for-ai/mcp` vira `/para-ias/mcp`. */
export function canonicalPath(pathname: string): string {
  const from = localeFromPath(pathname);
  const bare = stripLocale(pathname).replace(/(.)\/+$/, "$1");
  const templates = templatesCanonical(bare, from ?? "pt");
  if (templates) return templates;
  const collection = collectionRoute.exec(bare);
  if (collection) {
    const id = collectionIdFromSlug(from ?? "pt", collection[1]);
    return `/componentes/colecoes/${id ? collectionSlug("pt", id) : collection[1]}`;
  }
  const doc = docRoute.exec(bare);
  if (doc && from && from !== "pt") return `/docs/${undocSlugs[from][doc[1]] ?? unslugs[from][doc[1]] ?? doc[1]}`;
  return from && from !== "pt" ? mapSegments(bare, unslugs[from]) : bare;
}
/** Endereço da mesma página em outro idioma: `localePath("en", "/para-ias/mcp")` é `/en/for-ai/mcp`. */
export function localePath(locale: Locale, path: string): string {
  const canonical = canonicalPath(path);
  if (locale === "pt") return canonical;
  const templates = templatesRoute.exec(canonical);
  if (templates) {
    const [, industry, screen] = templates;
    if (!industry) return templatesPath(locale);
    const id = screen && templateIdFromSlug("pt", screen);
    return `${templatesPath(locale)}/${industrySlug(locale, industry) ?? industry}${screen ? `/${id ? templateSlug(locale, id) : screen}` : ""}`;
  }
  const collection = collectionRoute.exec(canonical);
  if (collection) {
    const id = collectionIdFromSlug("pt", collection[1]);
    return `/${locale}${mapSegments("/componentes/colecoes", slugs[locale])}/${id ? collectionSlug(locale, id) : collection[1]}`;
  }
  const doc = docRoute.exec(canonical);
  if (doc) return `/${locale}/docs/${docSlugs[locale][doc[1]] ?? slugs[locale][doc[1]] ?? doc[1]}`;
  const local = mapSegments(canonical, slugs[locale]);
  return `/${locale}${local === "/" ? "" : local}`;
}
// Robô de busca e navegador de teste não são redirecionados: o Google renderiza sem idioma
// escolhido (navigator em inglês) e, antes, indexava o texto em inglês no endereço em português.
const robot = () => navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent);

function deviceFrameParentLocale(): Locale | null {
  try {
    if (window.self === window.top || !window.frameElement?.hasAttribute("data-refy-device-frame")) return null;
    return localeFromPath(window.parent.location.pathname) ?? "pt";
  } catch { return null; }
}

export function detectLocale(): Locale {
  if (typeof window === "undefined") return "pt";
  // ?lang= vale para a prévia de template no iframe, que tem endereço próprio.
  const asked = new URLSearchParams(window.location.search).get("lang");
  if (locales.includes(asked as Locale)) return asked as Locale;
  const fromPath = localeFromPath(window.location.pathname);
  if (fromPath) return fromPath;
  // Quadro de dispositivo (DeviceFrame) com a página na raiz: segue o idioma da página que o mostra,
  // para a ficha em inglês não mostrar a home em português dentro do quadro.
  const parentLocale = deviceFrameParentLocale();
  if (parentLocale && parentLocale !== "pt") {
    window.location.replace(localePath(parentLocale, window.location.pathname) + window.location.search + window.location.hash);
    return parentLocale;
  }
  if (window.self !== window.top || robot()) return "pt";
  let wanted: Locale | null = null;
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (locales.includes(saved as Locale)) wanted = saved as Locale;
  } catch { /* armazenamento bloqueado: segue pelo navegador */ }
  if (!wanted) {
    const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
    const base = preferred.map((tag) => tag?.toLowerCase().split("-")[0]).find((tag) => locales.includes(tag as Locale));
    wanted = (base as Locale | undefined) ?? "en";
  }
  if (wanted !== "pt") window.location.replace(localePath(wanted, window.location.pathname) + window.location.search + window.location.hash);
  return wanted;
}

interface LocaleState { locale: Locale; setLocale: (locale: Locale) => void }
const LocaleContext = createContext<LocaleState | null>(null);

// Textos prontos dos componentes no idioma da página. O inglês já vem com cada componente
// (useComponentMessages): em en não há dicionário, e a primeira carga não leva o texto inglês de
// componentes que a página não mostra. pt e es baixam com o texto do site (loadSiteText).
const componentMessages: Partial<Record<Locale, RefyMessages>> = {};
const messageLoaders: Record<Exclude<Locale, "en">, () => Promise<RefyMessages>> = {
  pt: () => import("../../lib/messages/pt").then((module) => module.pt),
  es: () => import("../../lib/messages/es").then((module) => module.es),
};
export async function loadComponentMessages(locale: Locale): Promise<RefyMessages | undefined> {
  if (locale === "en") return undefined;
  return (componentMessages[locale] ??= await messageLoaders[locale]());
}

export function SiteLocaleProvider({ initial, children }: { initial?: Locale; children: ReactNode }) {
  const [locale] = useState<Locale>(() => initial ?? activeLocale);
  activeLocale = locale;
  // O site espera os textos antes de montar (site/main.tsx); fora dele (Storybook, iframe de template)
  // eles chegam aqui e a árvore troca para o idioma certo.
  const [messages, setMessages] = useState(() => componentMessages[locale]);
  useEffect(() => {
    if (messages || locale === "en") return;
    let live = true;
    loadComponentMessages(locale).then((loaded) => { if (live) setMessages(loaded); });
    return () => { live = false; };
  }, [locale, messages]);
  useEffect(() => { document.documentElement.lang = htmlLang[locale]; }, [locale]);
  // Links internos escritos como /docs/... ganham o prefixo do idioma, para quem abre em nova aba
  // e para o robô seguir a versão certa. O clique continua no roteador da página.
  useEffect(() => {
    if (locale === "pt" || typeof MutationObserver === "undefined") return;
    const fix = (root: ParentNode) => root.querySelectorAll<HTMLAnchorElement>('a[href^="/"]').forEach((a) => {
      const href = a.getAttribute("href")!;
      if (href.startsWith("//") || localeFromPath(href) || /\.[a-z0-9]+(?:[?#]|$)/i.test(href)) return;
      a.setAttribute("href", localePath(locale, href));
    });
    fix(document);
    let queued = 0;
    const observer = new MutationObserver(() => {
      if (!queued) queued = requestAnimationFrame(() => { queued = 0; fix(document); });
    });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["href"] });
    return () => { observer.disconnect(); cancelAnimationFrame(queued); };
  }, [locale]);
  // Trocar de idioma recarrega a página: dados de módulo, templates em iframe e o título da aba
  // passam a nascer no idioma novo, sem nenhum texto preso no anterior.
  const setLocale = (next: Locale) => {
    if (next === locale) return;
    try { window.localStorage.setItem(storageKey, next); } catch { /* sem armazenamento: vale o parâmetro */ }
    const url = new URL(window.location.href);
    url.searchParams.delete("lang");
    url.pathname = localePath(next, url.pathname);
    window.location.replace(url.toString());
  };
  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      <LocaleScopeProvider locale={htmlLang[locale]} messages={messages}>{children}</LocaleScopeProvider>
    </LocaleContext.Provider>
  );
}

// Fora do SiteLocaleProvider (templates no iframe, Storybook) vale o idioma definido por initLocale.
export const useSiteLocale = (): LocaleState => useContext(LocaleContext) ?? { locale: activeLocale, setLocale: () => {} };

/** Escolhe o texto do idioma atual: `pick({ pt: "Buscar", en: "Search", es: "Buscar" })`. */
export type Text = Record<Locale, string>;
export function useText() {
  const { locale } = useSiteLocale();
  return <T,>(text: Record<Locale, T>): T => text[locale];
}

// Texto do próprio site é escrito em português e os dicionários en/es o levam para os outros
// idiomas. A ficha de cada componente (descrição, quando usar, propriedades, exemplos) vem da
// biblioteca e é escrita em inglês, como o código; docs.pt/docs.es a levam para português e
// espanhol. Frase sem tradução aparece como está na fonte.
// Cada visita baixa só os dicionários do próprio idioma: eram 1,3 MB dos três idiomas no primeiro
// carregamento, e quem lê em português nunca usa o espanhol. As entradas chamam loadLocaleText (ou
// o site, loadSiteText) antes de importar a página, porque há texto traduzido no nível de módulo.
type Dictionary = Record<string, string>;
type DemoDictionary = Record<string, Record<string, string | string[]>>;
const dictionaries: Partial<Record<Exclude<Locale, "pt">, Dictionary>> = {};
const docDictionaries: Partial<Record<Exclude<Locale, "en">, Dictionary>> = {};
/** Textos dos exemplos e templates por idioma, arquivo e frase (ver demoText.ts). */
export const demoDictionaries: Partial<Record<"pt" | "es", DemoDictionary>> = {};
/** Nomes de exemplo traduzidos, para a ficha (demoLabel): o valor que o primeiro arquivo dá. */
export const demoLabels: Partial<Record<"pt" | "es", Dictionary>> = {};
/** Registra dicionários já importados. O Storybook importa os do português antes das stories, que
 * traduzem texto no nível de módulo e rodariam antes de qualquer carga assíncrona. */
export function registerLocaleText(locale: Locale, text: { site?: Dictionary; docs?: Dictionary; demo?: DemoDictionary }) {
  if (locale !== "pt" && text.site) dictionaries[locale] ??= text.site;
  if (locale !== "en" && text.docs) docDictionaries[locale] ??= text.docs;
  if (locale !== "en" && text.demo) demoDictionaries[locale] ??= text.demo;
}
/** Textos de um arquivo de exemplo, registrados pelo próprio arquivo no build do site (vite-locale-split). */
export function registerDemoText(file: string, text: Partial<Record<"pt" | "es", Record<string, string | string[]>>>) {
  for (const locale of ["pt", "es"] as const) {
    const entries = text[locale];
    if (entries) (demoDictionaries[locale] ??= {})[file] ??= entries;
  }
}

// Como cada parte chega. Sem registro (Storybook, testes), valem os arquivos inteiros; o site
// registra as partes divididas no build (site/localeChunks.ts e scripts/vite-locale-split.mjs).
interface ReferenceText { docs?: Dictionary; site?: Dictionary; demo?: DemoDictionary; demoLabels?: Dictionary }
type FamilyLoader = () => Promise<{ default: Dictionary }>;
interface ReferenceModule { default: ReferenceText; families?: Record<string, FamilyLoader> }
interface LocaleLoaders {
  site: Partial<Record<Exclude<Locale, "pt">, () => Promise<{ default: Dictionary }>>>;
  reference: Partial<Record<Locale, () => Promise<ReferenceModule>>>;
}
const loaders: LocaleLoaders = {
  site: {
    en: () => import("./locales/en.json"),
    es: () => import("./locales/es.json"),
  },
  // A ficha dos componentes e os textos dos exemplos e templates somam 140 KB gzip em português e
  // a home não mostra nenhum deles: o site os baixa depois da home ou na primeira página que os usa.
  reference: {
    pt: () => Promise.all([import("./locales/docs.pt.json"), import("./locales/demo.pt.json")]).then(([docs, demo]) => ({ default: { docs: docs.default, demo: demo.default } })),
    es: () => Promise.all([import("./locales/docs.es.json"), import("./locales/demo.es.json")]).then(([docs, demo]) => ({ default: { docs: docs.default, demo: demo.default } })),
  },
};
/** O site troca os arquivos inteiros pelas partes divididas no build. */
export function registerLocaleLoaders(next: LocaleLoaders) {
  loaders.site = next.site;
  loaders.reference = next.reference;
}
const siteDone = new Set<Locale>();
/**
 * Texto do próprio site (menus, home, rodapé). Em português não há o que baixar. A parte de referência
 * também escreve em `dictionaries` e pode chegar antes (o HTML a pede junto): por isso o texto do site
 * tem a própria marca, em vez de valer "o dicionário existe".
 */
export async function loadSiteText(locale: Locale): Promise<void> {
  const [, site] = await Promise.all([loadComponentMessages(locale), siteDone.has(locale) ? undefined : loaders.site[locale as "en"]?.()]);
  if (!site) return;
  siteDone.add(locale);
  dictionaries[locale as "en"] = { ...site.default, ...dictionaries[locale as "en"] };
}
const referenceLoads = new Map<Locale, Promise<void>>();
const referenceDone = new Set<Locale>();
const familyLoaders: Partial<Record<Locale, Record<string, FamilyLoader>>> = {};
const hasReferenceText = (locale: Locale) =>
  referenceDone.has(locale) || !loaders.reference[locale] || (locale !== "en" && !!docDictionaries[locale] && !!demoDictionaries[locale]);
/** Ficha dos componentes, exemplos e templates traduzidos, e o texto do site que vem de dados. */
export function loadReferenceText(locale: Locale): Promise<void> {
  if (hasReferenceText(locale)) return Promise.resolve();
  let load = referenceLoads.get(locale);
  if (!load) {
    load = loaders.reference[locale]!().then(({ default: text, families }) => {
      if (locale !== "pt" && text.site) dictionaries[locale] = { ...dictionaries[locale], ...text.site };
      if (locale !== "en") {
        if (text.docs) docDictionaries[locale] = { ...text.docs, ...docDictionaries[locale] };
        if (text.demo) demoDictionaries[locale] ??= text.demo;
        if (text.demoLabels) demoLabels[locale] ??= text.demoLabels;
      }
      if (families) familyLoaders[locale] = families;
      referenceDone.add(locale);
    });
    // Uma falha de rede não fica guardada: a próxima tentativa baixa de novo.
    load.catch(() => referenceLoads.delete(locale));
    referenceLoads.set(locale, load);
  }
  return load;
}
const familyLoads = new Map<string, Promise<void>>();
/**
 * Frases da ficha que só a ficha desta família mostra. A ficha espera por elas; sem a divisão
 * (Storybook) ou com falha de rede, resolve e a frase aparece como está na fonte. Depois de uma
 * falha, a próxima chamada (outra visita à mesma ficha) baixa de novo.
 */
export function loadFamilyText(id: string): Promise<void> {
  const locale = activeLocale;
  if (locale === "en") return Promise.resolve();
  const key = `${locale}:${id}`;
  let load = familyLoads.get(key);
  if (!load) {
    load = loadReferenceText(locale)
      .then(async () => {
        const loader = familyLoaders[locale]?.[id];
        if (!loader) return;
        // Com o `vite:preloadError` cancelado (site/main.tsx), o import que falhou resolve vazio.
        const module = await loader();
        if (!module) throw new Error(`Sem as frases da família ${id}`);
        docDictionaries[locale] = { ...docDictionaries[locale], ...module.default };
      })
      .catch(() => { familyLoads.delete(key); });
    familyLoads.set(key, load);
  }
  return load;
}
export async function loadLocaleText(locale: Locale): Promise<void> {
  await Promise.all([loadSiteText(locale), loadReferenceText(locale)]);
}
// Quem pediu economia de dados, ou está em 2G, só baixa a ficha quando abre uma página que a usa.
const savingData = () => {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "");
};
/** Baixa a ficha e os exemplos no primeiro gesto ou com a página parada depois da carga; devolve o cancelamento. */
export function prefetchReferenceText(locale: Locale): () => void {
  if (typeof window === "undefined" || hasReferenceText(locale) || savingData()) return () => undefined;
  return whenSettled(() => { loadReferenceText(locale).catch(() => undefined); });
}
/**
 * Páginas que trazem o próprio texto nos três idiomas e não mostram ficha nem exemplo: aparecem sem
 * esperar a ficha (45 a 180 KB conforme o idioma). Para IAs e Blog, menos A2UI, que tem o playground
 * com exemplos. Conferido com a ficha bloqueada: o texto, os rótulos e o título saem iguais.
 * Recebe o caminho em português (canonicalPath).
 */
export function pageHasOwnText(canonical: string): boolean {
  const under = (base: string) => canonical === base || canonical.startsWith(`${base}/`);
  return under("/blog") || (under("/para-ias") && canonical !== "/para-ias/playground-a2ui");
}
/**
 * Pede a ficha e os exemplos quando `needed` e diz se a página já pode aparecer. Se o download
 * falhar, a página aparece com o texto da fonte, e a próxima `page` tenta baixar de novo.
 */
export function useReferenceText(needed: boolean, page: string): boolean {
  const { locale } = useSiteLocale();
  const [settledPage, setSettledPage] = useState<string | null>(null);
  const ready = hasReferenceText(locale) || settledPage === page;
  useEffect(() => {
    if (!needed || ready) return;
    let alive = true;
    const settle = () => { if (alive) setSettledPage(page); };
    loadReferenceText(locale).then(settle, settle);
    return () => { alive = false; };
  }, [needed, ready, locale, page]);
  return ready;
}
export function translate(locale: Locale, text: string): string {
  if (!text) return text;
  if (locale === "pt") return docDictionaries.pt?.[text] ?? text;
  return dictionaries[locale]?.[text] ?? (locale === "es" ? docDictionaries.es?.[text] : undefined) ?? text;
}
// Idioma em vigor para quem lê texto fora de hook (dados, templates). O SiteLocaleProvider o define
// antes de renderizar os filhos, e todo o site renderiza de novo quando ele muda.
let activeLocale: Locale = "pt";
/** Chamado pelas entradas do site antes de carregar dados: texto de nível de módulo já nasce no idioma certo. */
export function initLocale(locale: Locale = detectLocale()) {
  activeLocale = locale;
  if (typeof document !== "undefined") document.documentElement.lang = htmlLang[locale];
  return locale;
}
export const tr = (text: string) => translate(activeLocale, text);
export const currentLocale = () => activeLocale;
/** `tr("Buscar componente…")` devolve a frase no idioma atual. */
export function useTr() {
  const { locale } = useSiteLocale();
  return (text: string) => translate(locale, text);
}

const flag = (children: ReactNode) => (
  <svg viewBox="0 0 30 20" width="22" height="15" aria-hidden="true" className={styles.flag}>
    {children}
  </svg>
);
export const flags: Record<Locale, ReactNode> = {
  pt: flag(<>
    <rect width="30" height="20" fill="#009b3a" />
    <path d="M15 2.5 27 10 15 17.5 3 10z" fill="#fedf00" />
    <circle cx="15" cy="10" r="4.6" fill="#002776" />
  </>),
  en: flag(<>
    <rect width="30" height="20" fill="#fff" />
    {[0, 2, 4, 6, 8, 10, 12].map((row) => <rect key={row} y={(row * 20) / 13} width="30" height={20 / 13} fill="#b22234" />)}
    <rect width="13" height={(20 / 13) * 7} fill="#3c3b6e" />
  </>),
  es: flag(<>
    <rect width="30" height="20" fill="#aa151b" />
    <rect y="5" width="30" height="10" fill="#f1bf00" />
  </>),
};
export const localeNames: Record<Locale, string> = { pt: "Português", en: "English", es: "Español" };
