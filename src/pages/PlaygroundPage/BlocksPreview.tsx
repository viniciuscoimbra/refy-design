import { tr, currentLocale, localePath } from "../RefySitePage/i18n";
import { Icons } from "../../_demo/icons";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { viewTransition } from "../../motion/core";
import { Badge, Breadcrumb, Button, CodeBlock, IconButton, NavCard, Segmented, Input, Select } from "../../index";
import { LinkedLayers } from "../RefySitePage/LinkedLayers";
import { categoriesTitle, industryByKey, industryOf, industryPageTitle, isHiddenTemplate, templateIndustry } from "../RefySitePage/templateIndustries";
import { templateTitle } from "../RefySitePage/templateSeo";
import type { Industry } from "../RefySitePage/templateIndustries";
import { freshSince, newTemplates, publishedIndustries, templatesOf } from "../RefySitePage/templateIndex";
import { PackageInstall } from "../RefySitePage/PackageInstall";
import { TemplatePicture, longDay, phoneQuery } from "../RefySitePage/TemplatePicture";
import { templatePath } from "../RefySitePage/templateSlugs";
import type { RefyTheme, ThemeMode } from "../../lib/ThemeProvider";
import { BlockViewport } from "./BlockViewport";
import {
  blockRegistry,
  type BlockEntry,
} from "./blockRegistry";
import catalog from "./ComponentDocumentation.module.css";
import styles from "./BlocksPreview.module.css";

/** Templates da vitrine: o registro sem os que estão fora dela (hidden em templateIndustries.json). */
const shownBlocks = blockRegistry.filter((block) => !isHiddenTemplate(block.id));

function BlockExample({
  block,
  theme,
  mode,
  viewport: fixedViewport,
}: {
  block: BlockEntry;
  /** Set by the Playground's width control; without it each template has its own. */
  viewport?: string;
  theme: RefyTheme;
  mode: ThemeMode;
}) {
  // No celular a prévia abre na largura de celular; a de computador encolhida não se lê.
  const [view, setView] = useState("preview"),
    [ownViewport, setViewport] = useState(() => (isPhone() ? "mobile" : "desktop"));
  const viewport = fixedViewport ?? ownViewport;
  const files: Record<string, string> = block.files;
  // O código abre no arquivo da tela; page.tsx só importa o bloco e não mostra nada dele.
  const [file, setFile] = useState(() => Object.keys(files).find((name) => name.endsWith(".tsx") && name !== "page.tsx") ?? Object.keys(files)[0]),
    [revision, setRevision] = useState(0),
    [expanded, setExpanded] = useState(false);
  return (
    <section
      className={styles.example}
      aria-label={`${tr("Template")}: ${block.id}`}
      id={`block-${block.id}`}
    >
      <header className={styles.heading}>
        <h2 className={styles.exampleTitle}>{tr("Prévia e código")}</h2>
        <Segmented
          label={`${tr("Exibir")} ${block.id}`}
          value={view}
          onChange={setView}
          options={[
            { value: "preview", label: tr("Prévia"), icon: Icons.monitor },
            { value: "code", label: tr("Código"), icon: Icons.code },
          ]}
        />
      </header>
      <div className={styles.box}>
        {view === "preview" ? (
          <>
            <div className={styles.controls}>
              {!fixedViewport && <Segmented
                iconOnly
                label={`Viewport ${block.id}`}
                value={viewport}
                onChange={setViewport}
                options={[
                  { value: "desktop", label: tr("Desktop"), icon: Icons.desktop },
                  { value: "tablet", label: tr("Tablet"), icon: Icons.tablet },
                  { value: "mobile", label: tr("Celular"), icon: Icons.phone },
                ]}
              />}
              <div className={styles.actions}>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setRevision((value) => value + 1)}
                >
                  {tr("Reiniciar")}</Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? tr("Reduzir prévia") : tr("Expandir prévia")}
                </Button>
              </div>
            </div>
            <BlockViewport
              id={block.id}
              theme={theme}
              mode={mode}
              width={
                viewport === "mobile"
                  ? "375px"
                  : viewport === "tablet"
                    ? "768px"
                    : "100%"
              }
              expanded={expanded}
              revision={revision}
            />
          </>
        ) : (
          <div className={styles.source}>
            <nav aria-label={`${tr("Arquivos")} ${block.id}`}>
              <strong>{tr("Arquivos")}</strong>
              {Object.keys(files).map((name) => (
                <Button
                  key={name}
                  variant="ghost"
                  size="sm"
                  aria-current={file === name ? "true" : undefined}
                  onClick={() => setFile(name)}
                >
                  {name}
                </Button>
              ))}
            </nav>
            <div className={styles.code}>
              <CodeBlock
                label={file}
                language={
                  file.endsWith(".css")
                    ? "css"
                    : file.endsWith(".json")
                      ? "json"
                      : "tsx"
                }
                code={files[file]}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// Endereço interno de cada vista, no formato que o site guarda em `template`: "" é a lista,
// "categorias" a página de categorias, "categorias/<chave>" a de uma indústria e o id, a tela.
export const categoriesView = "categorias";
export const industryView = (key: string) => `categorias/${key}`;
const viewPath = (view: string) => (view === "" ? "/templates" : view.startsWith(categoriesView) ? `/templates/${view}` : templatePath(view));

// Largura em que a lista passa a uma coluna e a prévia passa à de celular (BlocksPreview.module.css).
const isPhone = () => typeof window !== "undefined" && window.matchMedia?.(phoneQuery).matches === true;

const TemplateImage = ({ id }: { id: string }) => <TemplatePicture id={id} className={styles.thumb} imageClassName={styles.thumbImage} />;

/**
 * Levar a tela: copiar os arquivos juntos, cada um com o caminho no topo, ou abrir a tela sozinha
 * numa aba. O código arquivo por arquivo continua na aba Código.
 */
function TemplateActions({ block }: { block: BlockEntry }) {
  const [copied, setCopied] = useState("");
  const files: Record<string, string> = block.files;
  const bundle = Object.entries(files).map(([file, code]) => `${file.endsWith(".css") ? `/* ${file} */` : `// ${file}`}\n${code.trimEnd()}\n`).join("\n");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bundle);
      setCopied(tr("Código copiado: {n} arquivos.").replace("{n}", String(Object.keys(files).length)));
    } catch {
      setCopied(tr("Não deu para copiar. Use a aba Código."));
    }
  };
  return (
    <div className={styles.headerActions}>
      <Button variant="primary" leadingIcon={Icons.code} onClick={copy}>{tr("Copiar código")}</Button>
      <Button variant="secondary" href={`/block-preview.html?refy-block=${block.id}&lang=${currentLocale()}`} target="_blank">{tr("Abrir em tela cheia")}</Button>
      <span className={styles.srOnly} role="status">{copied}</span>
      {copied && <span className={styles.copyNote} aria-hidden="true">{copied}</span>}
    </div>
  );
}

type Open = (view: string) => (event?: MouseEvent) => void;

/**
 * O cartão de template, igual em todas as listas: título, a tarefa que a tela resolve numa linha e a
 * indústria. "Novo" marca as telas da lista de novos; nome de componente fica na página do template.
 */
function TemplateCard({ block, open, fresh, heading = "h3", sameIndustry }: { block: BlockEntry; open: Open; fresh?: boolean; heading?: "h2" | "h3"; sameIndustry?: boolean }) {
  // Na página da indústria e em "Mais telas de", o nome dela já está no título da página.
  const industry = sameIndustry ? undefined : industryOf(block.id);
  const Heading = heading;
  return (
    <li className={styles.card}>
      <TemplateImage id={block.id} />
      <div className={styles.cardText}>
        <Heading className={styles.cardTitle}>
          <a className={styles.cardLink} data-block-target={block.id} href={localePath(currentLocale(), viewPath(block.id))} onClick={open(block.id)}>
            {block.title}
          </a>
        </Heading>
        <p className={styles.cardTask}>{block.description}</p>
        {(fresh || industry) && <p className={styles.cardMeta}>{fresh && <Badge tone="success">{tr("Novo")}</Badge>}{industry ? name(industry) : ""}</p>}
      </div>
    </li>
  );
}

/** Ordem da navegação: indústria por indústria, como na lista lateral. */
function orderedEntries(items: BlockEntry[]) {
  return publishedIndustries().map((industry) => ({ industry, entries: items.filter((item) => templateIndustry[item.id] === industry.key) })).filter((group) => group.entries.length);
}
const count = (n: number) => (n === 1 ? tr("1 tela") : tr("{n} telas").replace("{n}", String(n)));
const name = (industry: Industry) => industry.name[currentLocale()];
/** O nome para os cartões e a lista lateral: com hífen que não quebra, "E-commerce" não vira "E-" e "commerce" em duas linhas. */
const cardName = (industry: Industry) => name(industry).replace(/-/g, "\u2011");

function Trail({ items }: { items: Array<{ label: string; view?: string; open?: Open }> }) {
  return (
    <Breadcrumb
      className={styles.trail}
      items={items.map((item) => (item.view !== undefined && item.open
        ? { label: item.label, href: localePath(currentLocale(), viewPath(item.view)), onClick: item.open(item.view) }
        : { label: item.label }))}
    />
  );
}

/** As indústrias, nome e contagem, na ordem de templateIndustries.json: a mesma em todas as listas. */
function IndustryGrid({ list, open }: { list: Industry[]; open: Open }) {
  return (
    <ul className={styles.industryLinks}>
      {list.map((item) => (
        <li key={item.key}>
          <NavCard className={styles.industryCard} title={cardName(item)} description={count(templatesOf(item.key).length)} href={localePath(currentLocale(), viewPath(industryView(item.key)))} onClick={open(industryView(item.key))} />
        </li>
      ))}
    </ul>
  );
}

const arrow = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
);
/** Quantos novos a grade mostra no computador antes de "Ver os 15 novos". */
const recentCount = 6;

// /templates: logo depois do título, as indústrias (a entrada para quem procura a sua área) e os
// novos. No computador, os 6 mais recentes em grade e "Ver os 15 novos", que abre a lista inteira no
// mesmo lugar (/templates#novos, o endereço que a home usa). No celular, uma fileira com as 15 e as
// setas. A lista das 91 telas saiu: cada indústria tem a página dela, e a lista lateral e a home levam
// a cada tela (site-links-check confere o alcance).
function Showcase({ open }: { open: Open }) {
  const fresh = newTemplates().map((id) => shownBlocks.find((item) => item.id === id)).filter((item): item is BlockEntry => Boolean(item));
  const [all, setAll] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: false });
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const show = () => {
      if (window.location.hash !== "#novos") return;
      setAll(true);
      requestAnimationFrame(() => document.getElementById("novos")?.scrollIntoView());
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, []);
  const track = () => {
    const row = list.current;
    if (row) setEdge({ start: row.scrollLeft <= 4, end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 4 });
  };
  useEffect(track, []);
  const step = (direction: 1 | -1) => list.current?.scrollBy({ left: direction * list.current.clientWidth * 0.8, behavior: "smooth" });
  // O foco vai para o primeiro cartão que acabou de aparecer: o botão some e o foco não se perde.
  const more = (event: MouseEvent) => {
    event.preventDefault();
    flushSync(() => setAll(true));
    list.current?.querySelectorAll<HTMLAnchorElement>("a")[recentCount]?.focus();
  };
  return (
    <div className={styles.showcase}>
      <section className={styles.group} aria-labelledby="grupo-categorias">
        <div className={styles.groupHead}>
          <h2 id="grupo-categorias">{tr("Categorias")}</h2>
          <p>{tr("{telas} telas em {indústrias} indústrias. Abra a do seu produto para ver todas as telas dela.").replace("{telas}", String(shownBlocks.length)).replace("{indústrias}", String(publishedIndustries().length))}</p>
        </div>
        <IndustryGrid list={publishedIndustries()} open={open} />
      </section>
      {fresh.length > 0 && (
        <section id="novos" className={styles.group} aria-labelledby="grupo-novos">
          <div className={styles.freshHead}>
            <div className={styles.groupHead}>
              <h2 id="grupo-novos">{tr("Novos")}</h2>
              {freshSince && <p>{tr("{n} telas publicadas desde {data}.").replace("{n}", String(fresh.length)).replace("{data}", longDay(freshSince))}</p>}
            </div>
            <div className={styles.rowArrows}>
              <IconButton variant="outline" aria-label={tr("Novos anteriores")} icon={arrow("m15 18-6-6 6-6")} disabled={edge.start} onClick={() => step(-1)} />
              <IconButton variant="outline" aria-label={tr("Próximos novos")} icon={arrow("m9 18 6-6-6-6")} disabled={edge.end} onClick={() => step(1)} />
            </div>
          </div>
          <ul ref={list} className={`${styles.cards} ${styles.fresh}`} data-all={all || undefined} aria-label={tr("Novos")} onScroll={track}>
            {fresh.map((block) => <TemplateCard key={block.id} block={block} open={open} fresh />)}
          </ul>
          {!all && fresh.length > recentCount && (
            <Button className={styles.freshMore} variant="secondary" href="#novos" onClick={more}>
              {tr("Ver os {n} novos").replace("{n}", String(fresh.length))}
            </Button>
          )}
        </section>
      )}
    </div>
  );
}

function CategoriesPage({ open, title }: { open: Open; title: string }) {
  const list = publishedIndustries();
  return (
    <div className={catalog.document}>
      <header className={catalog.docHeader}>
        <Trail items={[{ label: title, view: "", open }, { label: tr("Categorias") }]} />
        <h1>{tr("Categorias")}</h1>
        <p>{tr("{telas} telas em {indústrias} indústrias. Escolha o tipo de produto que você está fazendo e veja todas as telas dele, prontas para trocar o tema e copiar o código.").replace("{telas}", String(shownBlocks.length)).replace("{indústrias}", String(list.length))}</p>
      </header>
      <ul className={`${styles.cards} ${styles.categoryCards}`}>
        {list.map((industry) => {
          const ids = templatesOf(industry.key);
          return (
            <li key={industry.key} className={styles.card}>
              <TemplateImage id={industry.cover && ids.includes(industry.cover) ? industry.cover : ids[0]} />
              <div className={styles.cardText}>
                <h2 className={styles.cardTitle}>
                  <a className={styles.cardLink} href={localePath(currentLocale(), viewPath(industryView(industry.key)))} onClick={open(industryView(industry.key))}>{cardName(industry)}</a>
                </h2>
                <p className={styles.cardMeta}>{count(ids.length)}</p>
                <p className={styles.cardSummary}>{industry.summary[currentLocale()]}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function IndustryPage({ industry, open, title }: { industry: Industry; open: Open; title: string }) {
  const entries = shownBlocks.filter((block) => templateIndustry[block.id] === industry.key);
  const others = publishedIndustries().filter((item) => item.key !== industry.key);
  return (
    <div className={catalog.document}>
      <header className={catalog.docHeader}>
        <Trail items={[{ label: title, view: "", open }, { label: tr("Categorias"), view: categoriesView, open }, { label: name(industry) }]} />
        <h1>{name(industry)}</h1>
        <p>{industry.summary[currentLocale()]}</p>
        <div className={styles.headerMeta}>{count(entries.length)}</div>
      </header>
      <ul className={`${styles.cards} ${styles.cardsLarge}`}>
        {entries.map((block) => <TemplateCard key={block.id} block={block} open={open} heading="h2" sameIndustry />)}
      </ul>
      <section className={styles.more} aria-labelledby="outras-industrias">
        <h2 id="outras-industrias">{tr("Outras categorias")}</h2>
        <IndustryGrid list={others} open={open} />
      </section>
    </div>
  );
}

export interface BlocksPreviewProps {
  theme: RefyTheme;
  mode: ThemeMode;
  /** "" abre a lista, "categorias" e "categorias/<indústria>" as páginas de categoria, o id abre a tela. */
  selectedId?: string;
  onSelect?: (id: string) => void;
  onCustomize?: (id: string) => void;
  /** Link interno fora dos templates (ficha de componente), com o caminho em português. */
  onLink?: (href: string) => void;
  label?: string;
  /** Width of every template preview, driven by the Playground toolbar. */
  viewport?: string;
}

export function BlocksPreview({
  theme,
  mode,
  selectedId,
  onSelect,
  onCustomize,
  onLink,
  label = "Blocks",
  viewport,
}: BlocksPreviewProps) {
  const [internalSelected, setInternalSelected] = useState(shownBlocks[0].id);
  const showcase = selectedId === "";
  const industryKey = selectedId?.startsWith(`${categoriesView}/`) ? selectedId.slice(categoriesView.length + 1) : undefined;
  const industry = industryKey ? industryByKey(industryKey) : undefined;
  const categories = selectedId === categoriesView;
  const controlled = shownBlocks.some((item) => item.id === selectedId);
  const selected = controlled ? selectedId! : internalSelected;
  const onTemplate = !showcase && !categories && !industry;
  const itemLabel = label === "Templates" ? "template" : "block";
  const title = itemLabel === "template" ? tr("Templates") : label;
  const nav = useRef<HTMLDivElement>(null);
  const selectBlock = (id: string) => {
    if (id !== "" && !id.startsWith(categoriesView) && !shownBlocks.some((item) => item.id === id)) return;
    if (id === "" || id.startsWith(categoriesView)) {
      onSelect?.(id);
      return;
    }
    // Troca de rota com View Transition: a vitrine sai rápido e o template entra logo depois, sem as
    // duas telas sobrepostas. Sem suporte ou com movimento reduzido, a troca é direta.
    const root = document.documentElement;
    root.dataset.refyTransition = "template";
    void viewTransition(() =>
      flushSync(() => {
        if (!controlled) setInternalSelected(id);
        onSelect?.(id);
      }),
    ).finally(() => {
      delete root.dataset.refyTransition;
    });
  };
  // Link com endereço de verdade (abre em outra aba com Ctrl ou ⌘); o clique simples troca a vista.
  const open: Open = (view) => (event) => {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)) return;
    event?.preventDefault();
    selectBlock(view);
  };
  const [query, setQuery] = useState("");
  const block = shownBlocks.find((item) => item.id === selected)!;
  const items = shownBlocks.filter((item) =>
    `${item.id} ${item.title} ${item.description} ${industryOf(item.id) ? name(industryOf(item.id)!) : ""}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );
  const groups = orderedEntries(items);
  // A tela aberta fica à vista na lista lateral, que rola sozinha até ela.
  useEffect(() => {
    if (!onTemplate) return;
    const list = nav.current;
    const item = list?.querySelector<HTMLElement>(`[data-block-target="${selected}"]`);
    if (!list || !item) return;
    const top = item.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    if (top < list.scrollTop || top + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = Math.max(0, top - list.clientHeight / 3);
  }, [selected, onTemplate]);
  // Título da aba nas páginas de categorias, indústria e tela (a lista fica com o do site).
  useEffect(() => {
    if (selectedId === undefined || showcase) return;
    const locale = currentLocale();
    document.title = categories || (industryKey && !industry) ? categoriesTitle[locale] : industry ? industryPageTitle(locale, industry) : templateTitle(locale, block.id, tr(block.title));
  }, [selectedId]);
  const own = industryOf(block.id);
  const sequence = publishedIndustries();
  const position = own ? sequence.findIndex((item) => item.key === own.key) : -1;
  const previous = position > 0 ? sequence[position - 1] : undefined;
  const next = position >= 0 && position < sequence.length - 1 ? sequence[position + 1] : undefined;
  const related = own ? shownBlocks.filter((item) => item.id !== block.id && templateIndustry[item.id] === own.key) : [];
  const href = (view: string) => localePath(currentLocale(), viewPath(view));
  return (
    // A lista lateral fica fora do <main>, num <nav> ao lado dele: "Ir para conteúdo" e o atalho de
    // landmark caem no conteúdo, sem passar pelas 90 telas da lista.
    <div className={`${catalog.layout} ${catalog.catalogLayout}`}>
      <nav className={catalog.sidebar} aria-label={tr(itemLabel === "template" ? "Escolher template" : "Escolher block")}>
        <div className={catalog.navigationHead}>
          <strong>{title}</strong>
          <span>{tr("{n} telas, em web e celular").replace("{n}", String(shownBlocks.length))}</span>
        </div>
        <Input
          label={tr(itemLabel === "template" ? "Buscar template" : "Buscar block")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={tr("Login, painel, conteúdo…")}
        />
        {/* Cada item é um link com endereço: abre em outra aba, o leitor de tela o anuncia como link e o
            robô o segue. O clique simples troca a vista sem recarregar (open). */}
        <div ref={nav} className={`${catalog.componentNav} ${styles.templateNav}`}>
          {selectedId !== undefined && (
            <ul className={`${styles.navList} ${styles.navTop}`}>
              <li><Button className={styles.navLink} block variant="ghost" size="sm" href={href("")} aria-current={showcase ? "page" : undefined} onClick={open("")}>
                {tr("Todos os templates")}</Button></li>
              <li><Button className={styles.navLink} block variant="ghost" size="sm" href={href(categoriesView)} aria-current={categories ? "page" : undefined} onClick={open(categoriesView)}>
                {tr("Categorias")}</Button></li>
            </ul>
          )}
          {groups.map(({ industry: group, entries }) => (
            <section key={group.key} aria-label={name(group)}>
              {selectedId !== undefined ? (
                /* A indústria aberta, e a da tela aberta, ficam marcadas como o item ativo; a contagem fica dentro do link. */
                <Button
                  className={`${styles.navLink} ${styles.navIndustry}`}
                  block
                  variant="ghost"
                  size="sm"
                  href={href(industryView(group.key))}
                  aria-current={industry?.key === group.key ? "page" : onTemplate && own?.key === group.key ? "true" : undefined}
                  onClick={open(industryView(group.key))}
                  trailingIcon={<span className={styles.navCount}><span aria-hidden="true">{entries.length}</span><span className={styles.srOnly}>{`, ${count(entries.length)}`}</span></span>}
                >
                  <strong>{cardName(group)}</strong>
                </Button>
              ) : (
                <p className={styles.navGroup}>
                  {name(group)}
                  <span><span aria-hidden="true">{entries.length}</span><span className={styles.srOnly}>{`, ${count(entries.length)}`}</span></span>
                </p>
              )}
              <ul className={styles.navList}>
                {entries.map((item) => (
                  <li key={item.id} data-block-target={item.id}>
                    <Button
                      className={styles.navLink}
                      block
                      variant="ghost"
                      size="sm"
                      href={href(item.id)}
                      aria-current={onTemplate && item.id === selected ? "page" : undefined}
                      onClick={open(item.id)}
                    >
                      {item.title}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!items.length && <p role="status">{tr(itemLabel === "template" ? "Nenhum template encontrado." : "Nenhum block encontrado.")}</p>}
        </div>
      </nav>
      <main id={selectedId !== undefined ? "site-content" : undefined} tabIndex={-1} className={`${catalog.document} ${styles.content}`} aria-label={`${title} ${tr("prontos")}`}>
      {/* No celular a lista lateral some; a trilha leva de volta nas páginas de categoria, indústria e
          tela, então o seletor fica só onde não há trilha. */}
      {(selectedId === undefined || showcase) && <div className={catalog.mobileNavigation}>
        <Select
          label={selectedId !== undefined ? tr("Ir para") : itemLabel === "template" ? tr("Template") : tr("Block")}
          value={onTemplate ? selected : selectedId ?? ""}
          onChange={(event) => selectBlock(event.target.value)}
        >
          {selectedId !== undefined && <option value="">{tr("Todos os templates")}</option>}
          {selectedId !== undefined && <option value={categoriesView}>{tr("Categorias")}</option>}
          {orderedEntries(shownBlocks).map(({ industry: group, entries }) => (
            <optgroup key={group.key} label={name(group)}>
              {entries.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      </div>}
      {showcase ? (
        <div className={catalog.document}>
          <header className={catalog.docHeader}>
            <h1>{title}</h1>
            <p>
              {tr("Telas inteiras, cada uma pronta para uma finalidade e montada só com componentes do refy. Abra uma para mexer nela, trocar o tema e copiar o código.")}</p>
          </header>
          <Showcase open={open} />
        </div>
      ) : categories ? (
        <CategoriesPage open={open} title={title} />
      ) : industry ? (
        <IndustryPage industry={industry} open={open} title={title} />
      ) : (
      <div className={catalog.document}>
        <header className={catalog.docHeader}>
          {selectedId !== undefined ? (
            <Trail items={[{ label: title, view: "", open }, ...(own ? [{ label: tr("Categorias"), view: categoriesView, open }, { label: name(own), view: industryView(own.key), open }] : []), { label: block.title }]} />
          ) : (
            <span className={catalog.eyebrow}>{title}{own ? ` / ${name(own)}` : ""}</span>
          )}
          <h1>{block.title}</h1>
          <p>{block.description}</p>
          <TemplateActions block={block} />
          {selectedId !== undefined && <div className={styles.installLine}><PackageInstall /></div>}
          {onLink && <LinkedLayers composition={block.composition} onLink={onLink} title={tr("Componentes desta tela")} className={styles.headerLayers} />}
          {onCustomize && (
            <Button onClick={() => onCustomize(block.id)}>
              {tr("Personalizar no Playground")}</Button>
          )}
        </header>
        <BlockExample key={block.id} block={block} theme={theme} mode={mode} viewport={viewport} />
        {selectedId !== undefined && (
          <>
            {related.length > 0 && own && (
              <section className={styles.more} aria-labelledby="telas-relacionadas">
                <h2 id="telas-relacionadas">{tr("Mais telas de {indústria}").replace("{indústria}", name(own))}</h2>
                <ul className={styles.cards}>
                  {related.map((item) => <TemplateCard key={item.id} block={item} open={open} sameIndustry />)}
                </ul>
              </section>
            )}
            {/* As telas da mesma indústria já estão acima; o par leva às indústrias vizinhas. */}
            <nav className={styles.pager} aria-label={tr("Categorias vizinhas")}>
              {previous && <NavCard eyebrow={tr("Categoria anterior")} title={name(previous)} description={count(templatesOf(previous.key).length)} href={href(industryView(previous.key))} onClick={open(industryView(previous.key))} showChevron={false} />}
              {next && <NavCard eyebrow={tr("Próxima categoria")} title={name(next)} description={count(templatesOf(next.key).length)} href={href(industryView(next.key))} onClick={open(industryView(next.key))} />}
            </nav>
          </>
        )}
      </div>
      )}
      </main>
    </div>
  );
}
