// Galeria de temas (/temas): cada tema aparece na tela onde ele se mostra melhor, rodando de verdade
// numa prévia ao vivo. Os nomes dos temas são próprios e iguais nos três idiomas.
import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import { Badge, Breadcrumb, Button, Chip, ChipGroup, Segmented } from "../../index";
import type { RefyTheme } from "../../index";
import { skins } from "../../stories/skins";
import "../../stories/allSkins";
import { LiveTemplate } from "./SiteHome";
import { templatePath } from "./templateSlugs";
import { localePath, useSiteLocale, useText } from "./i18n";
import styles from "./SiteThemes.module.css";
import { LinkedLayers } from "./LinkedLayers";
import { hiddenTemplateIndustry } from "./templateRoutes";
import type { BlockEntry } from "../PlaygroundPage/blockRegistry";
import fontsCss from "../../styles/fonts.css?raw";

import { entries, entryBySlug, industryHref, themeName, themeSlug } from "./themeEntries";
import type { Entry, Mode } from "./themeEntries";

const themeOf = (id: string) => skins[id]?.theme as RefyTheme;
// O cartão diz a fonte que aparece na tela: a primeira da pilha que o fonts.css do pacote traz.
// "Geist" no Glass, por exemplo, só vale onde a pessoa tem a fonte instalada; aqui cai em DM Sans.
const shipped = new Set([...fontsCss.matchAll(/font-family:\s*'([^']+)'/g)].map((m) => m[1]));
const headingFont = (theme: RefyTheme) => {
  const stack = String((theme as any).tokens?.["--font-heading"] ?? "").split(",").map((f) => f.trim().replace(/"/g, ""));
  return stack.find((f) => shipped.has(f)) ?? "";
};

// "Usar tema" entrega o arquivo do tema, o mesmo objeto que o ThemeProvider recebe em `theme`.
function download(id: string) {
  const blob = new Blob([`${JSON.stringify(themeOf(id), null, 2)}\n`], { type: "application/json" });
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${themeSlug(id)}.json` });
  link.click();
  URL.revokeObjectURL(link.href);
}

type OnLink = (href: string) => void;

/** Link interno: endereço no idioma de quem lê, abre sem recarregar a página. */
function useLink(onLink: OnLink) {
  const { locale } = useSiteLocale();
  return (href: string) => ({
    href: localePath(locale, href),
    onClick: (event?: MouseEvent) => { event?.preventDefault(); onLink(href); },
  });
}

function ThemeCard({ entry, mode, onLink }: { entry: Entry; mode: Mode; onLink: OnLink }) {
  const t = useText();
  const link = useLink(onLink);
  const theme = themeOf(entry.id);
  const name = skins[entry.id].label;
  const font = headingFont(theme);
  const page = `/temas/${themeSlug(entry.id)}`;
  return (
    <li className={styles.card}>
      <div className={styles.frame}><LiveTemplate id={entry.block} theme={theme} mode={mode} title={name} width={1440} height={900} phone={{ width: 390, height: 844, cut: entry.cut, below: 380 }} /></div>
      <div className={styles.body}>
        <div className={styles.title}>
          <h2 className={styles[`font-${entry.id}`]}><a className={styles.nameLink} {...link(page)}>{name}</a></h2>
          <Badge className={styles.segment}>{t(entry.segment)}</Badge>
        </div>
        <p>{t(entry.text)}</p>
        <div className={styles.foot}>
          {font && <span className={styles.font}>{font}</span>}
          <span className={styles.more} aria-hidden="true">{t({ pt: "Ver o tema", en: "See the theme", es: "Ver el tema" })}</span>
        </div>
      </div>
    </li>
  );
}

/** As telas do mesmo ramo que a entrada escolhe, na ordem dela; id fora do registro ou da vitrine fica de fora. */
const otherScreens = (blocks: BlockEntry[], entry: Entry) =>
  entry.screens.filter((id) => !hiddenTemplateIndustry(id)).map((id) => blocks.find((block) => block.id === id)).filter((block): block is BlockEntry => !!block);

/** A página de um tema: o nome, a tela inteira em computador e celular, e o que fazer com ele. */
export function ThemePage({ slug, onLink }: { slug: string; onLink: OnLink }) {
  const t = useText();
  const { locale } = useSiteLocale();
  const link = useLink(onLink);
  const entry = entryBySlug(slug) ?? entries[0];
  const [choice, setChoice] = useState<Mode>(entry.mode);
  const theme = themeOf(entry.id);
  const name = skins[entry.id].label;
  const font = headingFont(theme);
  const gallery = link("/temas");
  // A lista de templates baixa só nesta página: o mesmo pedaço que o título dos templates já usa.
  const [blocks, setBlocks] = useState<BlockEntry[]>([]);
  useEffect(() => {
    let current = true;
    import("../PlaygroundPage/blockRegistry").then(({ blockRegistry }) => { if (current) setBlocks(blockRegistry); });
    return () => { current = false; };
  }, []);
  const own = blocks.find((block) => block.id === entry.block);
  const others = otherScreens(blocks, entry);
  const index = entries.indexOf(entry);
  const previous = entries[(index - 1 + entries.length) % entries.length];
  const next = entries[(index + 1) % entries.length];
  return (
    <main id="site-content" className={styles.page}>
      <Breadcrumb
        className={styles.trail}
        items={[
          { label: t({ pt: "Temas", en: "Themes", es: "Temas" }), href: gallery.href, onClick: gallery.onClick as () => void },
          { label: name },
        ]}
      />
      <div className={styles.intro}>
        <div>
          <div className={styles.heading}>
            <h1 className={styles[`font-${entry.id}`]}>{name}</h1>
            <Badge className={styles.segment}>{t(entry.segment)}</Badge>
          </div>
          <p>{t(entry.text)}</p>
          {font && <p className={styles.font}>{t({ pt: "Fonte dos títulos", en: "Heading font", es: "Fuente de los títulos" })}: {font}</p>}
        </div>
        <div className={styles.actions}>
          <Segmented
            label={t({ pt: "Modo da tela", en: "Screen mode", es: "Modo de la pantalla" })}
            value={choice}
            onChange={(value) => setChoice(value as Mode)}
            options={[
              { value: "light", label: t({ pt: "Claro", en: "Light", es: "Claro" }) },
              { value: "dark", label: t({ pt: "Escuro", en: "Dark", es: "Oscuro" }) },
            ]}
          />
          <Button variant="primary" className={styles.tap} onClick={() => download(entry.id)}>{t({ pt: "Baixar tema", en: "Download theme", es: "Descargar tema" })}</Button>
          <a className={`${styles.more} ${styles.tap}`} {...link(`/temas/criar?tema=${slug}`)}>{t({ pt: "Abrir no editor", en: "Open in the editor", es: "Abrir en el editor" })}</a>
        </div>
      </div>
      <div className={styles.screens}>
        <figure className={styles.desktop}>
          <LiveTemplate key={`d-${choice}`} interactive id={entry.block} theme={theme} mode={choice} title={`${name}, ${t({ pt: "computador", en: "computer", es: "computadora" })}`} width={1440} height={900} phone={{ width: 390, height: 844, below: 640 }} />
          <figcaption>{t({ pt: "Computador", en: "Computer", es: "Computadora" })}</figcaption>
        </figure>
        <figure className={styles.phone}>
          <LiveTemplate key={`p-${choice}`} interactive id={entry.block} theme={theme} mode={choice} title={`${name}, ${t({ pt: "celular", en: "phone", es: "celular" })}`} width={390} height={844} />
          <figcaption>{t({ pt: "Celular", en: "Phone", es: "Celular" })}</figcaption>
        </figure>
      </div>
      <p className={styles.template}>
        <a className={`${styles.more} ${styles.tap}`} {...link(templatePath(entry.block))}>{t({ pt: "Ver esta tela nos templates", en: "See this screen in templates", es: "Ver esta pantalla en las plantillas" })}</a>
        {/* A página da indústria é outra rota do site, por isso o link é comum. */}
        <a className={`${styles.more} ${styles.tap}`} href={industryHref(entry, locale)}>{t({ pt: `Mais telas de ${t(entry.segment).toLowerCase()}`, en: `More ${t(entry.segment).toLowerCase()} screens`, es: `Más pantallas de ${t(entry.segment).toLowerCase()}` })}</a>
      </p>
      {own && (
        <div className={styles.block}>
          <LinkedLayers composition={own.composition} onLink={onLink} title={t({ pt: "Componentes desta tela", en: "Components on this screen", es: "Componentes de esta pantalla" })} />
        </div>
      )}
      {others.length > 0 && (
        <section className={styles.block} aria-labelledby="theme-others">
          <h2 id="theme-others" className={styles.blockTitle}>{t({ pt: `Outras telas com o ${name}`, en: `More screens in ${name}`, es: `Otras pantallas con ${name}` })}</h2>
          <ul className={styles.others}>
            {others.map((block) => (
              <li key={block.id} className={styles.card}>
                <div className={styles.frame}><div className={styles.shot}><LiveTemplate id={block.id} theme={theme} mode={choice} title={block.title} width={1280} height={800} phone={{ width: 390, height: 844, cut: [330, 250], below: 640 }} /></div></div>
                <div className={styles.body}>
                  <h3><a className={styles.nameLink} {...link(templatePath(block.id))}>{block.title}</a></h3>
                  <p>{block.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <nav className={styles.pager} aria-label={t({ pt: "Outros temas", en: "Other themes", es: "Otros temas" })}>
        <a className={styles.pagerLink} {...link(`/temas/${themeSlug(previous.id)}`)} rel="prev">
          <span>{t({ pt: "Tema anterior", en: "Previous theme", es: "Tema anterior" })}</span>
          <strong className={styles[`font-${previous.id}`]}>{skins[previous.id].label}</strong>
        </a>
        <a className={`${styles.pagerLink} ${styles.pagerNext}`} {...link(`/temas/${themeSlug(next.id)}`)} rel="next">
          <span>{t({ pt: "Próximo tema", en: "Next theme", es: "Siguiente tema" })}</span>
          <strong className={styles[`font-${next.id}`]}>{skins[next.id].label}</strong>
        </a>
      </nav>
    </main>
  );
}

// A mesma tela com todos os temas: sem isso, cada tema aparece numa tela diferente e não dá para
// separar o que é do tema (cor, fonte, cantos) do que é da tela.
// O Início da conta: saldo grande, ações, cartão colorido e lista em cartão, sem foto dominante.
// Medido na tela de celular, cada tema claro muda pelo menos 31% dos pixels em relação ao Refy;
// na página de produto, com duas fotos iguais em todos os temas, alguns ficavam em 16%.
const COMPARE_BLOCK = "account-home-01";


// O que vem no arquivo, lido do próprio arquivo no modo mostrado: fonte dos títulos e três cores.
// Nada aqui descreve a tela; o que o tema não define vem do Refy, como acontece de verdade.
const colorOf = (theme: RefyTheme, mode: Mode, keys: string[]) => {
  const pick = (source: RefyTheme, key: string) => (source as any).modes?.[mode]?.[key] ?? (source as any).tokens?.[key];
  for (const key of keys) {
    const value = String(pick(theme, key) ?? pick(themeOf("refy-site"), key) ?? "");
    if (/^#[\da-f]{6}$/i.test(value) || /^rgba?\(/.test(value)) return value.toLowerCase();
  }
  return "";
};

// Cor translúcida sobre o fundo do tema, como o cartão aparece no quadro: "rgb(19 20 22 / 0.6)" sobre "#08090a".
const over = (value: string, bg: string) => {
  const parts = value.match(/[\d.]+%?/g)?.map((part) => (part.endsWith("%") ? parseFloat(part) / 100 : Number(part))) ?? [];
  if (!/^#[\da-f]{6}$/i.test(bg) || parts.length < 4) return "";
  const [r, g, b, a] = parts;
  const base = [1, 3, 5].map((at) => parseInt(bg.slice(at, at + 2), 16));
  return `#${[r, g, b].map((channel, at) => Math.round(channel * a + base[at] * (1 - a)).toString(16).padStart(2, "0")).join("")}`;
};

function CompareThemes({ choice, onLink }: { choice: "original" | Mode; onLink: OnLink }) {
  const t = useText();
  const link = useLink(onLink);
  const [id, setId] = useState(entries[0].id);
  const entry = entries.find((item) => item.id === id) ?? entries[0];
  const name = skins[entry.id].label;
  const page = link(`/temas/${themeSlug(entry.id)}`);
  const mode = choice === "original" ? entry.mode : choice;
  const theme = themeOf(entry.id);
  const font = headingFont(theme);
  const colors = [
    { keys: ["--primary"], label: t({ pt: "ação", en: "action", es: "acción" }) },
    { keys: ["--bg"], label: t({ pt: "fundo", en: "background", es: "fondo" }) },
    // Os cartões pintam com --card-background e só caem na superfície quando o tema não o define.
    { keys: ["--card-background", "--surface"], label: t({ pt: "cartão", en: "card", es: "tarjeta" }) },
  ].map((item) => ({ ...item, value: colorOf(theme, mode, item.keys) })).filter((item) => item.value);
  const bg = colorOf(theme, mode, ["--bg"]);
  return (
    <section className={styles.compare} aria-labelledby="themes-compare">
      <div className={styles.compareHead}>
        <h2 id="themes-compare">{t({ pt: "A mesma tela em cada tema", en: "One screen, every theme", es: "La misma pantalla en cada tema" })}</h2>
        <p>{t({
          pt: "Mesmos componentes e mesmo texto. Escolha um tema: só o arquivo muda.",
          en: "Same components, same text. Pick a theme: only the file changes.",
          es: "Mismos componentes y mismo texto. Elige un tema: solo cambia el archivo.",
        })}</p>
      </div>
      <ChipGroup
        label={t({ pt: "Tema da tela", en: "Screen theme", es: "Tema de la pantalla" })}
        hideLabel
        mode="single"
        value={id}
        onChange={(value) => setId(String(value))}
      >
        {entries.map((item) => <Chip key={item.id} value={item.id}>{skins[item.id].label}</Chip>)}
      </ChipGroup>
      <div className={styles.frame}>
        <LiveTemplate id={COMPARE_BLOCK} theme={themeOf(entry.id)} mode={choice === "original" ? entry.mode : choice} title={`${name}, ${t({ pt: "mesma tela", en: "same screen", es: "misma pantalla" })}`} width={1440} height={900} phone={{ width: 390, height: 844, cut: [700, 640], below: 640 }} />
      </div>
      <p className={styles.compareFacts} aria-live="polite" aria-atomic="true">
        <strong>{name}</strong>
        {font ? <span><span className={styles.sr}>, </span>{t({ pt: `títulos em ${font}`, en: `headings in ${font}`, es: `títulos en ${font}` })}</span> : null}
        {colors.map((item) => (
          <span key={item.label} className={styles.swatch}>
            <span className={styles.sr}>, </span>
            {/* O translúcido vai por cima do fundo do tema, não do fundo do site: assim a amostra tem a cor do cartão no quadro. */}
            <svg className={styles.swatchColor} viewBox="0 0 18 18" aria-hidden="true">{item.value.startsWith("#") ? null : <circle cx="9" cy="9" r="8.5" fill={bg} />}<circle cx="9" cy="9" r="8.5" fill={item.value} /></svg>
            {item.label} {item.value.startsWith("#") ? <code>{item.value}</code> : <>{over(item.value, bg) ? <code>{over(item.value, bg)}</code> : null} <span className={styles.swatchNote}>{t({ pt: "translúcido", en: "translucent", es: "translúcido" })}</span></>}
          </span>
        ))}
      </p>
      <div className={styles.compareMore}>
        <Button variant="secondary" size="sm" className={styles.tap} onClick={() => download(entry.id)}>{t({ pt: `Baixar o ${name}`, en: `Download ${name}`, es: `Descargar ${name}` })}</Button>
        <a className={styles.compareLink} {...page}>{t({ pt: `Ver o ${name} em outras telas`, en: `See ${name} on more screens`, es: `Ver ${name} en otras pantallas` })}</a>
      </div>
    </section>
  );
}

export function ThemesGallery({ onLink }: { onLink: OnLink }) {
  const t = useText();
  const link = useLink(onLink);
  const create = link("/temas/criar");
  const [choice, setChoice] = useState<"original" | Mode>("original");
  return (
    <main id="site-content" className={styles.page}>
      <div className={styles.intro}>
        <div>
          <h1>{t({ pt: "Temas", en: "Themes", es: "Temas" })}</h1>
          <p>{t({
            pt: "Cada tema é um arquivo. Troque o arquivo e todas as telas mudam juntas: cor, fonte, cantos e sombra. Primeiro a mesma tela com cada tema, depois cada um na tela onde se mostra melhor.",
            en: "Each theme is one file. Swap the file and every screen changes together: color, font, corners and shadow. First one screen in every theme, then each one on the screen where it looks its best.",
            es: "Cada tema es un archivo. Cambia el archivo y todas las pantallas cambian juntas: color, fuente, esquinas y sombra. Primero la misma pantalla con cada tema, después cada uno en la pantalla donde mejor se ve.",
          })}</p>
        </div>
        <Segmented
          label={t({ pt: "Modo das prévias", en: "Preview mode", es: "Modo de las vistas previas" })}
          value={choice}
          onChange={(value) => setChoice(value as "original" | Mode)}
          options={[
            { value: "original", label: t({ pt: "Do tema", en: "Theme default", es: "Del tema" }) },
            { value: "light", label: t({ pt: "Claro", en: "Light", es: "Claro" }) },
            { value: "dark", label: t({ pt: "Escuro", en: "Dark", es: "Oscuro" }) },
          ]}
        />
      </div>
      <CompareThemes choice={choice} onLink={onLink} />
      <h2 className={styles.gridTitle}>{t({ pt: "Cada tema na tela dele", en: "Each theme on its own screen", es: "Cada tema en su pantalla" })}</h2>
      <ul className={styles.grid}>
        {entries.map((entry) => <ThemeCard key={entry.id} entry={entry} mode={choice === "original" ? entry.mode : choice} onLink={onLink} />)}
        <li className={`${styles.card} ${styles.create}`}>
          <div className={styles.body}>
            <h2>{t({ pt: "Seu tema", en: "Your theme", es: "Tu tema" })}</h2>
            <p>{t({
              pt: "Comece de uma cor no editor de tema ou peça à sua IA pelo MCP do refy, que também lê as cores e a fonte do seu site. Sai um arquivo só, com claro e escuro e contraste conferido.",
              en: "Start from a color in the theme editor or ask your AI through the refy MCP, which also reads your site's colors and font. You get a single file, with light and dark and checked contrast.",
              es: "Empieza con un color en el editor de temas o pídele a tu IA por el MCP de refy, que también lee los colores y la fuente de tu sitio. Sale un solo archivo, con claro y oscuro y contraste verificado.",
            })}</p>
            <div><Button variant="primary" size="sm" onClick={() => create.onClick()}>{t({ pt: "Criar tema", en: "Create theme", es: "Crear tema" })}</Button></div>
          </div>
        </li>
      </ul>
    </main>
  );
}

/** No editor, a trilha diz de onde se chegou (a galeria ou a página de um tema) e leva de volta. */
export function EditorTrail({ from, onLink }: { from?: string; onLink: (href: string) => void }) {
  const t = useText();
  const { locale } = useSiteLocale();
  const item = (label: string, href: string) => ({
    label, href: localePath(locale, href),
    onClick: ((event?: MouseEvent) => { event?.preventDefault(); onLink(href); }) as () => void,
  });
  const entry = entryBySlug(from);
  return (
    <div className={styles.editorTrail}>
      <Breadcrumb items={[
        item(t({ pt: "Temas", en: "Themes", es: "Temas" }), "/temas"),
        ...(entry && from ? [item(themeName(entry.id), `/temas/${from}`), { label: t({ pt: "Editor", en: "Editor", es: "Editor" }) }] : [{ label: t({ pt: "Criar tema", en: "Create theme", es: "Crear tema" }) }]),
      ]} />
      <p>{entry
        ? t({ pt: `Você está editando uma cópia do ${themeName(entry.id)}. O tema original não muda; exporte o seu quando terminar.`, en: `You are editing a copy of ${themeName(entry.id)}. The original theme does not change; export yours when you are done.`, es: `Estás editando una copia de ${themeName(entry.id)}. El tema original no cambia; exporta el tuyo cuando termines.` })
        : t({ pt: "Comece de um tema pronto na lista abaixo ou de uma cor. Exporte o arquivo quando terminar.", en: "Start from a ready theme in the list below or from a color. Export the file when you are done.", es: "Empieza con un tema listo de la lista de abajo o con un color. Exporta el archivo cuando termines." })}</p>
    </div>
  );
}
