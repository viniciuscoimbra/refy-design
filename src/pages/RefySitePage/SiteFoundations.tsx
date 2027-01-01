import type { ReactNode } from "react";
import { Button, CodeBlock, Direction, EmptyState, Input, Switch, Tabs } from "../../index";
import contrast from "../../../docs/CONTRAST.json";
import styles from "./RefySitePage.module.css";
import sample from "./SiteFoundations.module.css";
import type { Locale } from "./i18n";
import { foundationHeadings } from "./SiteFoundationsMeta";
import type { FoundationTopic } from "./SiteFoundationsMeta";
import { linkFamilies } from "./FamilyLinks";

// Fundamentos: a camada que Material, Carbon, Polaris, Fluent, Spectrum, Atlassian, Primer e Ant abrem
// antes dos componentes. Toda amostra desenha com var(--token), então a página segue o tema e o modo
// em uso: trocar o arquivo de tema muda a página inteira, como no resto do site. Os nomes de token
// listados aqui existem em src/tokens/tokens.css; o teste site-foundations confere um a um.


type L3 = Record<Locale, string>;
const l = (pt: string, en: string, es: string): L3 => ({ pt, en, es });

interface TokenRow { token: string; use: L3 }

function TokenTable({ locale, rows, sample, head }: { locale: Locale; rows: TokenRow[]; sample: (token: string) => ReactNode; head: L3[] }) {
  return (
    <div className={`${styles.compareTable} ${styles.foundationTable}`} role="region" aria-label={head[0][locale]} tabIndex={0}>
      <table>
        <thead><tr>{head.map((cell) => <th key={cell.en} scope="col">{cell[locale]}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.token}>
              <th scope="row"><code>{tokenName(row.token)}</code></th>
              <td>{sample(row.token)}</td>
              <td>{row.use[locale]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Quebra o nome do token só no hífen: no celular, "--elev-1" partido no meio da palavra não se lê.
const tokenName = (token: string) => token.split(/(?<=[a-z0-9])-/).flatMap((part, index) => (index ? [<wbr key={index} />, `-${part}`] : [part]));

const headToken = l("Token", "Token", "Token");
const headSample = l("Amostra", "Sample", "Muestra");
const headUse = l("Uso", "Use", "Uso");
const head = [headToken, headSample, headUse];

const swatch = (token: string) => <span className={`${styles.foundationSwatch} ${sample[`bg-${token.slice(2)}`]}`} aria-hidden="true" />;

// ---------- Cor ----------

const colorGroups: Array<{ id: string; intro: L3; rows: TokenRow[] }> = [
  {
    id: "superficies",
    intro: l(
      "O fundo de cada camada. Quanto mais alto o contêiner, mais ele se destaca do fundo, sem precisar de sombra.",
      "The background of each layer. The higher the container, the more it stands out from the page, without a shadow.",
      "El fondo de cada capa. Cuanto más alto el contenedor, más se separa del fondo, sin necesitar sombra.",
    ),
    rows: [
      { token: "--bg", use: l("Fundo da página.", "Page background.", "Fondo de la página.") },
      { token: "--surface", use: l("Cartão, diálogo e campo.", "Card, dialog and field.", "Tarjeta, diálogo y campo.") },
      { token: "--surface-2", use: l("Área recuada: barra lateral, bloco de código.", "Recessed area: sidebar, code block.", "Área hundida: barra lateral, bloque de código.") },
      { token: "--surface-container-high", use: l("Destaque dentro de um cartão.", "Emphasis inside a card.", "Énfasis dentro de una tarjeta.") },
      { token: "--surface-container-highest", use: l("Trilho de controle: Switch, Segmented, Slider.", "Control track: Switch, Segmented, Slider.", "Riel de control: Switch, Segmented, Slider.") },
    ],
  },
  {
    id: "texto",
    intro: l(
      "Quatro níveis de tinta, do título ao placeholder. Todos passam de 4,5:1 sobre a superfície nos três modos.",
      "Four ink levels, from heading to placeholder. All pass 4.5:1 on the surface in the three modes.",
      "Cuatro niveles de tinta, del título al placeholder. Todos superan 4,5:1 sobre la superficie en los tres modos.",
    ),
    rows: [
      { token: "--ink-1", use: l("Título e valor principal.", "Heading and main value.", "Título y valor principal.") },
      { token: "--ink-2", use: l("Texto corrido.", "Body text.", "Texto corrido.") },
      { token: "--ink-3", use: l("Rótulo, ajuda e metadado.", "Label, help and metadata.", "Etiqueta, ayuda y metadato.") },
      { token: "--ink-4", use: l("Placeholder. Nunca para informação que a pessoa precisa ler.", "Placeholder. Never for information people need to read.", "Placeholder. Nunca para información que la persona necesita leer.") },
    ],
  },
  {
    id: "marca",
    intro: l(
      "A cor da ação principal. Cada cor de fundo tem a sua cor de texto em on-*, que garante o contraste.",
      "The color of the main action. Each background color has its own text color in on-*, which keeps the contrast.",
      "El color de la acción principal. Cada color de fondo tiene su color de texto en on-*, que asegura el contraste.",
    ),
    rows: [
      { token: "--primary", use: l("Botão primário, item ativo, foco.", "Primary button, active item, focus.", "Botón primario, elemento activo, foco.") },
      { token: "--on-primary", use: l("Texto e ícone sobre --primary.", "Text and icon on --primary.", "Texto e icono sobre --primary.") },
      { token: "--primary-soft", use: l("Fundo de item selecionado.", "Selected item background.", "Fondo de elemento seleccionado.") },
      { token: "--primary-ink", use: l("Link e texto de marca sobre superfície clara.", "Link and brand text on a light surface.", "Enlace y texto de marca sobre superficie clara.") },
    ],
  },
  {
    id: "estado",
    intro: l(
      "Quatro tons com o mesmo trio: cor cheia, fundo suave e tinta para texto sobre o fundo suave. Cor nunca é o único sinal: junte ícone ou texto.",
      "Four tones with the same trio: solid color, soft background and ink for text on the soft background. Color is never the only signal: add an icon or text.",
      "Cuatro tonos con el mismo trío: color lleno, fondo suave y tinta para texto sobre el fondo suave. El color nunca es la única señal: suma icono o texto.",
    ),
    rows: [
      { token: "--good", use: l("Sucesso e concluído.", "Success and done.", "Éxito y completado.") },
      { token: "--weak", use: l("Atenção: algo pede cuidado, nada quebrou.", "Warning: something needs care, nothing broke.", "Atención: algo pide cuidado, nada se rompió.") },
      { token: "--critical", use: l("Erro e ação destrutiva.", "Error and destructive action.", "Error y acción destructiva.") },
      { token: "--info", use: l("Informação neutra.", "Neutral information.", "Información neutra.") },
      { token: "--critical-soft", use: l("Fundo de aviso de erro; texto em --critical-ink.", "Error notice background; text in --critical-ink.", "Fondo de aviso de error; texto en --critical-ink.") },
    ],
  },
  {
    id: "linhas",
    intro: l(
      "Divisória separa; contorno identifica. A borda de campo usa --outline, que passa de 3:1 para quem precisa achar o campo.",
      "A divider separates; an outline identifies. Field borders use --outline, which passes 3:1 so people can find the field.",
      "El divisor separa; el contorno identifica. El borde de campo usa --outline, que supera 3:1 para encontrar el campo.",
    ),
    rows: [
      { token: "--line", use: l("Divisória e borda de cartão.", "Divider and card border.", "Divisor y borde de tarjeta.") },
      { token: "--line-soft", use: l("Linha de tabela.", "Table row line.", "Línea de tabla.") },
      { token: "--outline", use: l("Borda de campo e de controle.", "Field and control border.", "Borde de campo y de control.") },
    ],
  },
];

const contrastContext: Record<string, L3> = {
  "título": l("título", "heading", "título"),
  "corpo": l("corpo", "body", "cuerpo"),
  "label/ajuda": l("rótulo e ajuda", "label and help", "etiqueta y ayuda"),
  "placeholder": l("placeholder", "placeholder", "placeholder"),
  "Button repouso": l("Button em repouso", "Button at rest", "Button en reposo"),
  "Button concluído": l("Button concluído", "Button done", "Button completado"),
  "Button hover": l("Button com hover", "Button hover", "Button con hover"),
  "Button active": l("Button pressionado", "Button pressed", "Button presionado"),
  "foco externo na superfície": l("anel de foco", "focus ring", "anillo de foco"),
  "borda identificadora de Input": l("borda de campo", "field border", "borde de campo"),
  "erro de campo": l("erro de campo", "field error", "error de campo"),
  "chip/aviso crítico": l("aviso de erro", "error notice", "aviso de error"),
  "chip/aviso de atenção": l("aviso de atenção", "warning notice", "aviso de atención"),
  "chip/aviso de sucesso": l("aviso de sucesso", "success notice", "aviso de éxito"),
  "chip/aviso informativo": l("aviso informativo", "info notice", "aviso informativo"),
  "trilho da timeline": l("trilho da linha do tempo", "timeline track", "riel de la línea de tiempo"),
};
interface ContrastRow { mode: string; context: string; fg: string; bg: string; ratio: number; minimum: number; pass: boolean }
export const contrastRows = (contrast.rows as ContrastRow[]).filter((row) => row.context in contrastContext);
const modes = ["light", "dark"] as const;
const modeLabel: Record<(typeof modes)[number], L3> = { light: l("Claro", "Light", "Claro"), dark: l("Escuro", "Dark", "Oscuro") };
const ratio = (value: number, locale: Locale) => `${value.toLocaleString(locale === "en" ? "en-US" : locale === "es" ? "es" : "pt-BR", { maximumFractionDigits: 1 })}:1`;

const colorTheme = `{
  "name": "minha-marca",
  "modes": {
    "light": { "--primary": "#2643d1", "--primary-ink": "#1d34a6" },
    "dark": { "--primary": "#8ea0ff", "--primary-ink": "#b9c4ff" }
  }
}`;

function colorPage(locale: Locale): ReactNode {
  const h = foundationHeadings("cor", locale);
  const t = {
    roles: l(
      "Componente nenhum usa cor solta. Cada um lê um papel, e o tema decide a cor de cada papel em cada modo. As amostras abaixo desenham com o tema que esta página está usando.",
      "No component uses a loose color. Each one reads a role, and the theme decides the color of each role in each mode. The samples below draw with the theme this page is using.",
      "Ningún componente usa un color suelto. Cada uno lee un rol, y el tema decide el color de cada rol en cada modo. Las muestras abajo usan el tema de esta página.",
    )[locale],
    contrastIntro: l(
      "Razão de contraste WCAG de cada par que os componentes usam, medida no tema padrão. Texto pede 4,5:1; borda e foco pedem 3:1. O mesmo cálculo roda no CI do Refy a cada mudança de token.",
      "WCAG contrast ratio of each pair the components use, measured on the default theme. Text needs 4.5:1; borders and focus need 3:1. The same check runs in CI on every token change.",
      "Relación de contraste WCAG de cada par que usan los componentes, medida en el tema por defecto. El texto pide 4,5:1; borde y foco piden 3:1. El mismo cálculo corre en CI en cada cambio de token.",
    )[locale],
    pair: l("Par", "Pair", "Par")[locale],
    minimum: l("Mínimo", "Minimum", "Mínimo")[locale],
    themeText: l(
      "Troque a cor por modo em modes. Depois peça ao agente o refy_theme_validate (MCP): ele mede os mesmos pares e recusa o que cair abaixo do mínimo.",
      "Change the color per mode in modes. Then have your agent run refy_theme_validate (MCP): it measures the same pairs and rejects what falls below the minimum.",
      "Cambia el color por modo en modes. Luego pide al agente refy_theme_validate (MCP): mide los mismos pares y rechaza lo que quede bajo el mínimo.",
    )[locale],
  };
  return (<>
      <section id="papeis"><h2>{h.papeis}</h2><p>{t.roles}</p></section>
      {colorGroups.map((group) => (
        <section id={group.id} key={group.id}>
          <h2>{h[group.id]}</h2>
          <p>{group.intro[locale]}</p>
          <TokenTable locale={locale} rows={group.rows} sample={swatch} head={head} />
        </section>
      ))}
      <section id="contraste">
        <h2>{h.contraste}</h2>
        <p>{t.contrastIntro}</p>
        <div className={`${styles.compareTable} ${styles.foundationTable}`} role="region" aria-label={h.contraste} tabIndex={0}>
          <table>
            <thead><tr><th scope="col">{t.pair}</th>{modes.map((mode) => <th key={mode} scope="col">{modeLabel[mode][locale]}</th>)}<th scope="col">{t.minimum}</th></tr></thead>
            <tbody>
              {Object.keys(contrastContext).map((context) => {
                const row = (mode: string) => contrastRows.find((item) => item.mode === mode && item.context === context);
                const first = row("light");
                if (!first) return null;
                return (
                  <tr key={context}>
                    <th scope="row">{contrastContext[context][locale]} <small><code>{first.fg}</code> / <code>{first.bg}</code></small></th>
                    {modes.map((mode) => <td key={mode}>{row(mode) ? ratio(row(mode)!.ratio, locale) : "–"}</td>)}
                    <td>{ratio(first.minimum, locale)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section id="tema"><h2>{h.tema}</h2><p>{t.themeText}</p><CodeBlock code={colorTheme} language="json" /></section>
  </>);
}

// ---------- Espaço ----------

const spaceSteps = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24];
const spaceRules: Array<[string, L3]> = [
  ["--space-1 · --space-2", l("Dentro do componente: ícone e texto, chip e chip.", "Inside a component: icon and text, chip and chip.", "Dentro del componente: icono y texto, chip y chip.")],
  ["--space-3 · --space-4", l("Entre campos de um formulário e itens de uma lista.", "Between form fields and list items.", "Entre campos de un formulario e ítems de una lista.")],
  ["--space-6 · --space-8", l("Entre blocos de uma tela: cartão e cartão, título e conteúdo.", "Between blocks on a screen: card and card, heading and content.", "Entre bloques de una pantalla: tarjeta y tarjeta, título y contenido.")],
  ["--space-12 · --space-24", l("Entre seções de página.", "Between page sections.", "Entre secciones de página.")],
];
const spaceTheme = `{
  "name": "minha-marca",
  "tokens": {
    "--field-height": "44px",
    "--card-padding": "20px 24px 24px",
    "--table-cell-padding": "12px 16px"
  }
}`;

function spacePage(locale: Locale): ReactNode {
  const h = foundationHeadings("espaco", locale);
  const t = {
    scaleText: l(
      "Doze passos, todos múltiplos de 4 px. O número do token vezes 4 dá o valor: --space-6 é 24 px.",
      "Twelve steps, all multiples of 4 px. The token number times 4 gives the value: --space-6 is 24 px.",
      "Doce pasos, todos múltiplos de 4 px. El número del token por 4 da el valor: --space-6 es 24 px.",
    )[locale],
    rulesText: l(
      "A distância diz o que está junto. Quanto mais relacionado, mais perto; o espaço cresce conforme sobe o nível.",
      "Distance tells what belongs together. The closer the relation, the closer the items; space grows as the level goes up.",
      "La distancia dice qué va junto. Cuanto más relacionado, más cerca; el espacio crece al subir de nivel.",
    )[locale],
    componentsText: l(
      "Altura de campo, recuo de cartão e de célula de tabela têm token próprio. Mude no arquivo de tema e todos os componentes que usam aquele token acompanham, sem CSS solto.",
      "Field height, card padding and table cell padding have their own tokens. Change them in the theme file and every component that reads that token follows, with no loose CSS.",
      "La altura de campo y el relleno de tarjeta y de celda tienen token propio. Cámbialos en el archivo de tema y todos los componentes que leen ese token cambian, sin CSS suelto.",
    )[locale],
  };
  return (<>
      <section id="escala">
        <h2>{h.escala}</h2>
        <p>{t.scaleText}</p>
        <ul className={styles.foundationScale}>
          {spaceSteps.map((step) => (
            <li key={step}>
              <code>--space-{step}</code>
              <span className={`${styles.foundationBar} ${sample[`w-space-${step}`]}`} aria-hidden="true" />
              <span>{step * 4} px</span>
            </li>
          ))}
        </ul>
      </section>
      <section id="regras">
        <h2>{h.regras}</h2>
        <p>{t.rulesText}</p>
        <ul>{spaceRules.map(([tokens, text]) => <li key={tokens}><code>{tokens}</code>: {text[locale]}</li>)}</ul>
      </section>
      <section id="componentes"><h2>{h.componentes}</h2><p>{t.componentsText}</p><CodeBlock code={spaceTheme} language="json" /></section>
  </>);
}

// ---------- Forma ----------

const radiusRows: TokenRow[] = [
  { token: "--radius-xs", use: l("Marcador, trilho do Range, legenda de gráfico.", "Marker, Range track, chart legend.", "Marcador, riel del Range, leyenda de gráfico.") },
  { token: "--radius-sm", use: l("Checkbox e peça pequena dentro de cartão.", "Checkbox and small piece inside a card.", "Checkbox y pieza pequeña dentro de tarjeta.") },
  { token: "--radius-default", use: l("Botão e campo, por meio de --control-radius.", "Button and field, through --control-radius.", "Botón y campo, a través de --control-radius.") },
  { token: "--radius-md", use: l("Callout e bloco médio.", "Callout and medium block.", "Callout y bloque mediano.") },
  { token: "--radius-lg", use: l("Cartão, paleta de comandos, balão de conversa.", "Card, command palette, chat bubble.", "Tarjeta, paleta de comandos, globo de conversación.") },
  { token: "--radius-xl", use: l("Diálogo e cartão de arrastar.", "Dialog and swipe card.", "Diálogo y tarjeta de deslizar.") },
  { token: "--radius-pill", use: l("Badge, Chip, avatar redondo.", "Badge, Chip, round avatar.", "Badge, Chip, avatar redondo.") },
];
const shapeTheme = `{
  "name": "arredondado",
  "tokens": {
    "--control-radius": "9999px",
    "--card-radius": "24px"
  }
}`;
const radiusSample = (token: string) => <span className={`${styles.foundationShape} ${sample[`r-${token.slice(2)}`]}`} aria-hidden="true" />;

function shapePage(locale: Locale): ReactNode {
  const h = foundationHeadings("forma", locale);
  const t = {
    scaleText: l(
      "Sete raios. Peça pequena leva raio pequeno; o raio cresce com o tamanho da superfície, para o canto parecer o mesmo de longe.",
      "Seven radii. A small piece takes a small radius; the radius grows with the surface, so corners look the same from a distance.",
      "Siete radios. Una pieza pequeña lleva radio pequeño; el radio crece con la superficie, para que la esquina se vea igual de lejos.",
    )[locale],
    nestedText: l(
      "Quando uma peça arredondada mora dentro de outra, o raio de dentro é o de fora menos o recuo. Cartão de 12 px com recuo de 8 px pede botão de 4 px; com o mesmo raio, o canto de dentro parece mais grosso.",
      "When a rounded piece sits inside another, the inner radius is the outer one minus the padding. A 12 px card with 8 px padding needs a 4 px button; with the same radius, the inner corner looks thicker.",
      "Cuando una pieza redondeada vive dentro de otra, el radio interior es el exterior menos el relleno. Una tarjeta de 12 px con relleno de 8 px pide un botón de 4 px; con el mismo radio, la esquina interior se ve más gruesa.",
    )[locale],
    themeText: l(
      "Botão, campo e controle leem --control-radius; cartão lê --card-radius. Dois tokens mudam o caráter da interface inteira.",
      "Button, field and control read --control-radius; card reads --card-radius. Two tokens change the character of the whole interface.",
      "Botón, campo y control leen --control-radius; la tarjeta lee --card-radius. Dos tokens cambian el carácter de toda la interfaz.",
    )[locale],
  };
  return (<>
      <section id="raios"><h2>{h.raios}</h2><p>{t.scaleText}</p><TokenTable locale={locale} rows={radiusRows} sample={radiusSample} head={head} /></section>
      <section id="aninhado"><h2>{h.aninhado}</h2><p>{t.nestedText}</p></section>
      <section id="tema"><h2>{h.tema}</h2><p>{t.themeText}</p><CodeBlock code={shapeTheme} language="json" /></section>
  </>);
}

// ---------- Elevação e camadas ----------

const elevationRows: TokenRow[] = [
  { token: "--elev-1", use: l("Peça que se destaca do trilho: aba ativa, botão do Switch.", "A piece lifted from its track: active tab, Switch thumb.", "Pieza que se separa del riel: pestaña activa, botón del Switch.") },
  { token: "--elev-2", use: l("Cartão que se arrasta ou flutua sobre a página.", "Card that is dragged or floats over the page.", "Tarjeta que se arrastra o flota sobre la página.") },
  { token: "--elev-3", use: l("Menu, popover, sugestões.", "Menu, popover, suggestions.", "Menú, popover, sugerencias.") },
  { token: "--elev-4", use: l("Toast e botão flutuante.", "Toast and floating button.", "Toast y botón flotante.") },
  { token: "--elev-5", use: l("Diálogo, gaveta, paleta de comandos.", "Dialog, drawer, command palette.", "Diálogo, cajón, paleta de comandos.") },
];
const shadowSample = (token: string) => <span className={`${styles.foundationShadow} ${sample[`sh-${token.slice(2)}`]}`} aria-hidden="true" />;
const layerRows: Array<[string, L3]> = [
  ["--z-dropdown", l("Lista de Select e Combobox.", "Select and Combobox list.", "Lista de Select y Combobox.")],
  ["--z-sticky", l("Cabeçalho e rodapé fixos.", "Sticky header and footer.", "Cabecera y pie fijos.")],
  ["--z-overlay", l("Véu atrás do diálogo.", "Scrim behind the dialog.", "Velo detrás del diálogo.")],
  ["--z-modal", l("Diálogo e gaveta.", "Dialog and drawer.", "Diálogo y cajón.")],
  ["--z-popover", l("Popover e menu abertos de dentro do diálogo.", "Popover and menu opened from inside the dialog.", "Popover y menú abiertos desde dentro del diálogo.")],
  ["--z-toast", l("Toast, acima de tudo que a pessoa usa.", "Toast, above everything people use.", "Toast, encima de todo lo que la persona usa.")],
  ["--z-tooltip", l("Tooltip, a camada mais alta.", "Tooltip, the top layer.", "Tooltip, la capa más alta.")],
];

function elevationPage(locale: Locale): ReactNode {
  const h = foundationHeadings("elevacao", locale);
  const t = {
    shadowText: l(
      "Sombra diz que a peça está acima da página e pode sair dali. Cartão parado pede borda --line ou um contêiner de superfície mais alto; sombra fica para o que se destaca de propósito. Quanto maior o número, mais longe a peça está.",
      "A shadow says the piece sits above the page and can leave. A resting card asks for a --line border or a higher surface container; shadow is for what stands out on purpose. The higher the number, the farther the piece is.",
      "La sombra dice que la pieza está sobre la página y puede salir de ahí. Una tarjeta quieta pide borde --line o un contenedor de superficie más alto; la sombra queda para lo que se destaca a propósito. Cuanto mayor el número, más lejos está la pieza.",
    )[locale],
    dark: l(
      "No modo escuro a sombra quase some. Por isso o Refy separa camadas também pela superfície: --surface-container-high fica mais clara que --surface no escuro.",
      "In dark mode shadows almost disappear. That is why Refy also separates layers by surface: --surface-container-high is lighter than --surface in dark mode.",
      "En modo oscuro la sombra casi desaparece. Por eso Refy también separa capas por superficie: --surface-container-high es más clara que --surface en oscuro.",
    )[locale],
    layersText: l(
      "Ordem fixa, de baixo para cima. Componente que abre por cima usa o token da sua camada, nunca um z-index inventado: assim um menu aberto dentro de um diálogo fica sempre visível.",
      "Fixed order, bottom to top. A component that opens on top uses the token of its layer, never a made-up z-index: that way a menu opened inside a dialog always stays visible.",
      "Orden fijo, de abajo hacia arriba. Un componente que abre encima usa el token de su capa, nunca un z-index inventado: así un menú abierto dentro de un diálogo siempre queda visible.",
    )[locale],
    order: l("Ordem", "Order", "Orden")[locale],
  };
  return (<>
      <section id="sombras">
        <h2>{h.sombras}</h2>
        <p>{t.shadowText}</p>
        <TokenTable locale={locale} rows={elevationRows} sample={shadowSample} head={head} />
        <p>{t.dark}</p>
      </section>
      <section id="camadas">
        <h2>{h.camadas}</h2>
        <p>{t.layersText}</p>
        <ol>{layerRows.map(([token, text]) => <li key={token}><code>{token}</code>: {text[locale]}</li>)}</ol>
      </section>
  </>);
}

// ---------- Acessibilidade ----------

const motionTheme = `{
  "name": "sem-movimento",
  "tokens": { "--motion-reduced": "1" }
}`;

/** Texto com `nome` entre crases vira <code>nome</code>. */
function inlineCode(text: string): ReactNode {
  return text.split(/`([^`]+)`/).map((part, index) => (index % 2 ? <code key={index}>{part}</code> : part));
}

// Critério da WCAG 2.2 (nível A e AA), o que o Refy já faz e o que fica com quem constrói o site.
// O teste de site-foundations confere que todo componente citado existe.
const wcagRows: Array<[string, L3, L3, L3]> = [
  ["1.1.1", l("Conteúdo não textual", "Non-text content", "Contenido no textual"),
    l("`IconButton` exige aria-label, que vira o nome lido pelo leitor de tela.", "`IconButton` requires aria-label, which becomes the name the screen reader reads.", "`IconButton` exige aria-label, que es el nombre que lee el lector de pantalla."),
    l("Texto alternativo de cada imagem que diz algo; alt vazio na decorativa.", "Alt text for every image that says something; empty alt on decorative ones.", "Texto alternativo en cada imagen que dice algo; alt vacío en las decorativas.")],
  ["1.2.2", l("Legendas (pré-gravado)", "Captions (prerecorded)", "Subtítulos (grabado)"),
    l("`Video` aceita faixas de legenda (captions) no arquivo de vídeo.", "`Video` takes caption tracks (captions) for video files.", "`Video` acepta pistas de subtítulos (captions) en archivos de video."),
    l("Escrever as legendas de cada vídeo com fala.", "Write captions for every video with speech.", "Escribir los subtítulos de cada video con habla.")],
  ["1.3.1", l("Informações e relações", "Info and relationships", "Información y relaciones"),
    l("`Label` é o label nativo; `Table` usa cabeçalhos de verdade; `Tabs` e `Menu` têm os papéis ARIA.", "`Label` is the native label; `Table` uses real headers; `Tabs` and `Menu` carry their ARIA roles.", "`Label` es el label nativo; `Table` usa encabezados reales; `Tabs` y `Menu` tienen sus roles ARIA."),
    l("Ligar cada `Label` ao campo (htmlFor e id, ou envolvendo o campo); títulos em ordem; listas como listas; no detalhe de um registro, `Breadcrumb` de volta à lista e os dados em `KeyValueList`.", "Tie each `Label` to its field (htmlFor and id, or wrapping the field); headings in order; lists as lists; on a record detail page, `Breadcrumb` back to the list and the data in `KeyValueList`.", "Unir cada `Label` a su campo (htmlFor e id, o envolviendo el campo); títulos en orden; listas como listas; en el detalle de un registro, `Breadcrumb` de vuelta a la lista y los datos en `KeyValueList`.")],
  ["1.4.1", l("Uso de cor", "Use of color", "Uso del color"),
    l("`Badge` e `Callout` mostram o texto que você escreve; o tom muda só a cor, sem palavra de estado automática.", "`Badge` and `Callout` show the text you write; the tone changes only the color, with no automatic status word.", "`Badge` y `Callout` muestran el texto que escribes; el tono cambia solo el color, sin palabra de estado automática."),
    l("Escrever o estado no texto do `Badge` e do `Callout` (Erro, Pronto) e não passar informação só por cor nas suas telas e gráficos.", "Write the status in the `Badge` and `Callout` text (Error, Done) and do not convey information by color alone in your screens and charts.", "Escribir el estado en el texto de `Badge` y `Callout` (Error, Listo) y no transmitir información solo con color en tus pantallas y gráficos.")],
  ["1.4.3", l("Contraste mínimo", "Contrast (minimum)", "Contraste mínimo"),
    l("Os pares de texto e fundo da fundação que o check de contraste mede passam de 4,5:1 a cada mudança (tabela em Cor).", "The foundation text and background pairs the contrast check measures pass 4.5:1 on every change (table on the Color page).", "Los pares de texto y fondo de la fundación que mide el check de contraste superan 4,5:1 en cada cambio (tabla en Color)."),
    l("Validar as cores da sua marca (refy_theme_validate) e o texto sobre imagem.", "Validate your brand colors (refy_theme_validate) and text over images.", "Validar los colores de tu marca (refy_theme_validate) y el texto sobre imagen.")],
  ["1.4.4", l("Redimensionar texto", "Resize text", "Cambiar el tamaño del texto"),
    l("Os tamanhos de texto vêm de tokens, e o `AccessibilityPanel` os aumenta até 150%.", "Text sizes come from tokens, and `AccessibilityPanel` enlarges them up to 150%.", "Los tamaños de texto vienen de tokens, y `AccessibilityPanel` los agranda hasta 150%."),
    l("Testar o zoom de 200% do navegador nas suas páginas.", "Test the browser's 200% zoom on your pages.", "Probar el zoom de 200% del navegador en tus páginas.")],
  ["1.4.10", l("Reflow", "Reflow", "Reajuste"),
    l("Cada família é testada em 390 px de largura; `AppShell` com `responsiveSidebar` leva a barra lateral para uma gaveta.", "Every family is tested at 390 px wide; `AppShell` with `responsiveSidebar` moves the sidebar into a drawer.", "Cada familia se prueba a 390 px de ancho; `AppShell` con `responsiveSidebar` lleva la barra lateral a un cajón."),
    l("Testar a 320 px, ligar `responsiveSidebar` e evitar larguras fixas no seu conteúdo.", "Test at 320 px, turn on `responsiveSidebar` and avoid fixed widths in your content.", "Probar a 320 px, activar `responsiveSidebar` y evitar anchos fijos en tu contenido.")],
  ["1.4.11", l("Contraste não textual", "Non-text contrast", "Contraste no textual"),
    l("Em andamento: o anel de foco passa de 3:1, e a borda de campo sem tema (`--outline`) também, 4,5:1 no claro e 5,2:1 no escuro. O tema Refy do site troca essa borda por `--line`, perto de 1,3:1 no claro e 1,6:1 no escuro, e o `refy_theme_validate` ainda não mede a `--field-border`.", "In progress: the focus ring passes 3:1, and so does the unthemed field border (`--outline`), 4.5:1 in light and 5.2:1 in dark. The site's Refy theme swaps that border for `--line`, about 1.3:1 in light and 1.6:1 in dark, and `refy_theme_validate` does not measure `--field-border` yet.", "En curso: el anillo de foco supera 3:1, y también el borde de campo sin tema (`--outline`), 4,5:1 en claro y 5,2:1 en oscuro. El tema Refy del sitio cambia ese borde por `--line`, cerca de 1,3:1 en claro y 1,6:1 en oscuro, y `refy_theme_validate` todavía no mide `--field-border`."),
    l("Se o campo só se reconhece pela borda, medir a `--field-border` do seu tema contra o fundo (3:1). Conferir também ícones e gráficos.", "If a field is recognizable only by its border, measure your theme's `--field-border` against the background (3:1). Also check icons and charts.", "Si el campo solo se reconoce por su borde, medir la `--field-border` de tu tema contra el fondo (3:1). Comprobar también iconos y gráficos.")],
  ["1.4.12", l("Espaçamento do texto", "Text spacing", "Espaciado del texto"),
    l("`AccessibilityPanel` aplica os valores do critério na página inteira.", "`AccessibilityPanel` applies the criterion's values to the whole page.", "`AccessibilityPanel` aplica los valores del criterio en toda la página."),
    l("Não cortar texto com altura fixa no seu CSS.", "Do not clip text with fixed heights in your CSS.", "No cortar texto con alturas fijas en tu CSS.")],
  ["1.4.13", l("Conteúdo em hover ou foco", "Content on hover or focus", "Contenido en hover o foco"),
    l("`HoverCard` fica aberto com o ponteiro em cima; `Tooltip` e `HoverCard` fecham com Esc, mesmo com o foco em outro lugar.", "`HoverCard` stays open while the pointer is over it; `Tooltip` and `HoverCard` close with Esc, even with focus elsewhere.", "`HoverCard` queda abierto con el puntero encima; `Tooltip` y `HoverCard` se cierran con Esc, aunque el foco esté en otro lugar."),
    l("Não pôr informação essencial só no hover.", "Do not put essential information in hover only.", "No poner información esencial solo en el hover.")],
  ["2.1.1", l("Teclado", "Keyboard", "Teclado"),
    l("Toda família funciona pelo teclado e a ficha de cada uma lista as teclas; no `Rating`, Delete volta a zero, como o clique na estrela escolhida.", "Every family works by keyboard and each component page lists the keys; in `Rating`, Delete goes back to zero, like a click on the chosen star.", "Toda familia funciona con el teclado y la ficha de cada una enumera las teclas; en `Rating`, Supr vuelve a cero, como el clic en la estrella elegida."),
    l("Controles próprios com elemento nativo ou teclas equivalentes.", "Your own controls with a native element or equivalent keys.", "Controles propios con elemento nativo o teclas equivalentes.")],
  ["2.1.2", l("Sem armadilha de teclado", "No keyboard trap", "Sin trampa de teclado"),
    l("`Modal` e `Drawer` prendem o foco só enquanto abertos, fecham com Esc e devolvem o foco.", "`Modal` and `Drawer` hold focus only while open, close with Esc and give focus back.", "`Modal` y `Drawer` retienen el foco solo mientras están abiertos, se cierran con Esc y devuelven el foco."),
    l("Conferir embeds de terceiros (mapas, vídeos).", "Check third-party embeds (maps, videos).", "Revisar embeds de terceros (mapas, videos).")],
  ["2.2.2", l("Pausar, parar, ocultar", "Pause, stop, hide", "Pausar, detener, ocultar"),
    l("O autoplay do `Coverflow` tem botão visível de pausa e não roda com movimento reduzido.", "`Coverflow` autoplay has a visible pause button and does not run with reduced motion.", "El autoplay de `Coverflow` tiene un botón visible de pausa y no corre con movimiento reducido."),
    l("Todo movimento seu de mais de 5 segundos com pausa.", "Every motion of yours longer than 5 seconds with a pause.", "Todo movimiento tuyo de más de 5 segundos con pausa.")],
  ["2.4.1", l("Ignorar blocos", "Bypass blocks", "Evitar bloques"),
    l("`AppShell` e `SiteHeader` trazem o link Pular para o conteúdo como primeira parada do Tab; no `SiteHeader`, `skipLink={false}` desliga.", "`AppShell` and `SiteHeader` have a Skip to content link as the first Tab stop; on `SiteHeader`, `skipLink={false}` turns it off.", "`AppShell` y `SiteHeader` traen el enlace Saltar al contenido como primera parada de Tab; en `SiteHeader`, `skipLink={false}` lo desactiva."),
    l("Pôr o conteúdo dentro de main e não escrever outro link desses: o feito à mão fica por cima da marca.", "Put the content inside main and do not write another such link: a hand-made one sits over the logo.", "Poner el contenido dentro de main y no escribir otro enlace así: el hecho a mano queda encima de la marca.")],
  ["2.4.3", l("Ordem do foco", "Focus order", "Orden del foco"),
    l("Camadas devolvem o foco a quem abriu e a ordem segue o DOM. O `GuidedTour` termina com o foco no alvo do último passo, não em quem o abriu.", "Layers give focus back to whoever opened them and order follows the DOM. `GuidedTour` ends with focus on the last step's target, not on whoever opened it.", "Las capas devuelven el foco a quien las abrió y el orden sigue el DOM. `GuidedTour` termina con el foco en el objetivo del último paso, no en quien lo abrió."),
    l("Não usar tabIndex positivo nem reordenar só com CSS.", "Do not use positive tabIndex or reorder with CSS alone.", "No usar tabIndex positivo ni reordenar solo con CSS.")],
  ["2.4.7", l("Foco visível", "Focus visible", "Foco visible"),
    l("Todo controle mostra o foco do teclado, também no alto contraste do Windows; um teste percorre o catálogo com Tab a cada mudança.", "Every control shows keyboard focus, also in Windows high contrast; a test tabs through the catalog on every change.", "Todo control muestra el foco del teclado, también en el alto contraste de Windows; una prueba recorre el catálogo con Tab en cada cambio."),
    l("Não apagar o outline no seu CSS.", "Do not remove the outline in your CSS.", "No borrar el outline en tu CSS.")],
  ["2.4.11", l("Foco não encoberto", "Focus not obscured (minimum)", "Foco no oculto"),
    l("`AppShell` reserva a altura da barra fixa ao rolar até o foco.", "`AppShell` keeps the sticky bar's height clear when scrolling to focus.", "`AppShell` reserva la altura de la barra fija al desplazarse hasta el foco."),
    l("Banners e barras fixas suas não podem cobrir o foco.", "Your own banners and sticky bars must not cover focus.", "Tus banners y barras fijas no pueden tapar el foco.")],
  ["2.5.3", l("Rótulo no nome", "Label in name", "Etiqueta en el nombre"),
    l("`Button` usa o texto visível como nome; em `UserMenu`, `WorkspaceSwitcher`, `Coverflow` e na busca do `Topbar` o nome contém o nome ou rótulo que aparece. Iniciais de avatar contam como foto da pessoa: o nome é o nome inteiro.", "`Button` uses its visible text as its name; in `UserMenu`, `WorkspaceSwitcher`, `Coverflow` and the `Topbar` search the name contains the visible name or label. Avatar initials count as a picture of the person: the name is the full name.", "`Button` usa el texto visible como nombre; en `UserMenu`, `WorkspaceSwitcher`, `Coverflow` y la búsqueda del `Topbar` el nombre contiene el nombre o la etiqueta visible. Las iniciales del avatar cuentan como foto de la persona: el nombre es el nombre completo."),
    l("Um aria-label seu começa pelo texto que aparece.", "An aria-label of yours starts with the visible text.", "Un aria-label tuyo empieza por el texto visible.")],
  ["2.5.7", l("Movimentos de arrastar", "Dragging movements", "Movimientos de arrastre"),
    l("`Slider`, `Range` e `CompareSlider` mudam com um toque na trilha; `KanbanBoard` move pelo menu do cartão; `SortableList` pega com um toque na alça e solta com um toque em outra; um toque no divisor do `Resizable` o pega e o toque seguinte o leva até ali.", "`Slider`, `Range` and `CompareSlider` change with a tap on the track; `KanbanBoard` moves through the card menu; `SortableList` picks up with a tap on the handle and drops with a tap on another; a tap on the `Resizable` divider picks it up and the next tap moves it there.", "`Slider`, `Range` y `CompareSlider` cambian con un toque en la pista; `KanbanBoard` mueve con el menú de la tarjeta; `SortableList` toma con un toque en el asa y suelta con un toque en otra; un toque en el divisor de `Resizable` lo toma y el siguiente lo lleva hasta allí."),
    l("Todo arraste seu com alternativa de clique ou toque.", "Every drag of yours with a click or tap alternative.", "Todo arrastre tuyo con alternativa de clic o toque.")],
  ["2.5.8", l("Tamanho do alvo", "Target size (minimum)", "Tamaño del objetivo"),
    l("Botões e controles têm pelo menos 24 × 24 px, inclusive o fechar do `Toast`, o limpar do `Combobox`, os pontos de foto do `PropertyMedia` e as estrelas do `Rating` pequeno; o separador do `Resizable` é mais fino e conta com o espaço em volta.", "Buttons and controls are at least 24 × 24 px, including the `Toast` close, the `Combobox` clear button, the `PropertyMedia` photo dots and the small `Rating` stars; the `Resizable` handle is thinner and relies on the space around it.", "Botones y controles tienen al menos 24 × 24 px, incluidos el cerrar del `Toast`, el limpiar del `Combobox`, los puntos de foto de `PropertyMedia` y las estrellas del `Rating` pequeño; el separador de `Resizable` es más fino y cuenta con el espacio alrededor."),
    l("Controles seus com 24 × 24 px ou espaço em volta.", "Your own controls at 24 × 24 px or with space around them.", "Controles propios de 24 × 24 px o con espacio alrededor.")],
  ["3.1.1", l("Idioma da página", "Language of page", "Idioma de la página"),
    l("Os textos dos componentes vêm em pt, en e es pelo idioma que o app escolhe.", "Component texts come in pt, en and es from the language the app picks.", "Los textos de los componentes vienen en pt, en y es según el idioma que elige la app."),
    l("Pôr lang no html com o idioma da página e montar o LocaleProvider desse idioma; sem ele, o refy check recusa a página (locale-missing).", "Set lang on html to the page language and mount the LocaleProvider for it; without it, refy check refuses the page (locale-missing).", "Poner lang en el html con el idioma de la página y montar el LocaleProvider de ese idioma; sin él, refy check rechaza la página (locale-missing).")],
  ["3.2.6", l("Ajuda consistente", "Consistent help", "Ayuda consistente"),
    l("`HelpMenu` reúne os caminhos de ajuda num lugar.", "`HelpMenu` gathers the help options in one place.", "`HelpMenu` reúne los caminos de ayuda en un lugar."),
    l("Manter a ajuda no mesmo lugar em todas as páginas.", "Keep help in the same place on every page.", "Mantener la ayuda en el mismo lugar en todas las páginas.")],
  ["3.3.1", l("Identificação do erro", "Error identification", "Identificación del error"),
    l("O erro sai em texto, ligado ao campo pela descrição acessível, em `Input`, `Combobox` e `Otp`.", "Errors in text, tied to the field through its accessible description, in `Input`, `Combobox` and `Otp`.", "Error en texto, unido al campo por la descripción accesible, en `Input`, `Combobox` y `Otp`."),
    l("Escrever o que deu errado e como corrigir.", "Write what went wrong and how to fix it.", "Escribir qué salió mal y cómo corregirlo.")],
  ["3.3.2", l("Rótulos ou instruções", "Labels or instructions", "Etiquetas o instrucciones"),
    l("`Input` mostra rótulo e dica, e passa `required` ao campo.", "`Input` shows label and hint, and passes `required` to the field.", "`Input` muestra etiqueta y pista, y pasa `required` al campo."),
    l("Marcar no rótulo o que é obrigatório e dizer o formato esperado antes do envio.", "Mark required fields in the label and say the expected format before submitting.", "Marcar en la etiqueta lo obligatorio y decir el formato esperado antes del envío.")],
  ["3.3.7", l("Entrada redundante", "Redundant entry", "Entrada redundante"),
    l("Nada específico: depende do fluxo do seu produto.", "Nothing specific: it depends on your product's flow.", "Nada específico: depende del flujo de tu producto."),
    l("Mostrar ou preencher o que a pessoa já informou no mesmo processo, em vez de pedir de novo.", "Show or prefill what the person already gave in the same process instead of asking again.", "Mostrar o rellenar lo que la persona ya dio en el mismo proceso, en vez de pedirlo de nuevo.")],
  ["3.3.8", l("Autenticação acessível", "Accessible authentication (minimum)", "Autenticación accesible"),
    l("`Otp` aceita o código que o sistema preenche; `PasswordInput` mostra a senha e não bloqueia colar.", "`Otp` takes the code the system fills in; `PasswordInput` shows the password and does not block paste.", "`Otp` acepta el código que rellena el sistema; `PasswordInput` muestra la contraseña y no bloquea pegar."),
    l("Não usar teste cognitivo (quebra-cabeça, conta) como única forma de entrar.", "Do not use a cognitive test (puzzle, sum) as the only way to sign in.", "No usar una prueba cognitiva (rompecabezas, cuenta) como única forma de entrar.")],
  ["4.1.2", l("Nome, função, valor", "Name, role, value", "Nombre, función, valor"),
    l("`Switch`, `Tabs`, `Menu` e os demais anunciam papel e estado; o nome vem do rótulo que você passa.", "`Switch`, `Tabs`, `Menu` and the rest announce role and state; the name comes from the label you pass.", "`Switch`, `Tabs`, `Menu` y los demás anuncian rol y estado; el nombre viene de la etiqueta que pasas."),
    l("Dar nome a cada controle (label ou aria-label) e usar elemento nativo ou os atributos ARIA certos nos seus.", "Name every control (label or aria-label) and use a native element or the right ARIA attributes in your own.", "Dar nombre a cada control (label o aria-label) y usar elemento nativo o los atributos ARIA correctos en los tuyos.")],
  ["4.1.3", l("Mensagens de status", "Status messages", "Mensajes de estado"),
    l("`Toast` anuncia pela região ao vivo, sem tirar o foco.", "`Toast` announces through a live region, without moving focus.", "`Toast` anuncia por la región en vivo, sin mover el foco."),
    l("Avisos seus de sucesso ou carregamento numa região ao vivo.", "Your own success or loading notices in a live region.", "Tus avisos de éxito o carga en una región en vivo.")],
];

const statement: L3 = l(
`# Declaração de acessibilidade

[Nome do site] quer ser usado por todas as pessoas, inclusive com deficiência. A Lei Brasileira de Inclusão (Lei 13.146/2015) pede isso.

## Referência e avaliação
Avaliamos o site em [data] contra as Diretrizes de Acessibilidade para Conteúdo Web (WCAG) 2.2, nível AA, e a ABNT NBR 17225. Quem avaliou e como: [equipe ou empresa; ferramentas automáticas, teclado, leitor de tela, pessoas com deficiência].

## Resultado
[Conforme | Parcialmente conforme | Não conforme] com a WCAG 2.2 nível AA, segundo essa avaliação. Partes que ainda não atendem:
- [O que não atende, por que e até quando será corrigido]

## Recursos
- Navegação por teclado e link para pular ao conteúdo.
- Painel de acessibilidade: tamanho do texto, espaçamento, contraste e leitura em voz alta.
- [Libras pelo VLibras, se estiver ligado]

## Contato
Achou uma barreira? Escreva para [e-mail] ou ligue para [telefone]. Respondemos em até [prazo] dias úteis.`,
`# Accessibility statement

[Site name] aims to be usable by everyone, including people with disabilities.

## Reference and assessment
We assessed the site on [date] against the Web Content Accessibility Guidelines (WCAG) 2.2, level AA [and, for Brazil, ABNT NBR 17225 and the Brazilian Inclusion Law, Lei 13.146/2015]. Who assessed it and how: [team or company; automated tools, keyboard, screen reader, people with disabilities].

## Result
[Conformant | Partially conformant | Not conformant] with WCAG 2.2 level AA, according to that assessment. Parts that do not meet it yet:
- [What does not meet it, why, and when it will be fixed]

## Features
- Keyboard navigation and a skip to content link.
- Accessibility panel: text size, spacing, contrast and read aloud.
- [Libras through VLibras, if turned on]

## Contact
Found a barrier? Write to [email] or call [phone]. We reply within [time] business days.`,
`# Declaración de accesibilidad

[Nombre del sitio] quiere que todas las personas puedan usarlo, incluidas las personas con discapacidad.

## Referencia y evaluación
Evaluamos el sitio el [fecha] según las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA [y, para Brasil, la ABNT NBR 17225 y la Ley Brasileña de Inclusión, Lei 13.146/2015]. Quién evaluó y cómo: [equipo o empresa; herramientas automáticas, teclado, lector de pantalla, personas con discapacidad].

## Resultado
[Conforme | Parcialmente conforme | No conforme] con la WCAG 2.2 nivel AA, según esa evaluación. Partes que aún no cumplen:
- [Qué no cumple, por qué y cuándo se corregirá]

## Recursos
- Navegación por teclado y enlace para saltar al contenido.
- Panel de accesibilidad: tamaño del texto, espaciado, contraste y lectura en voz alta.
- [Libras con VLibras, si está activado]

## Contacto
¿Encontraste una barrera? Escribe a [correo] o llama al [teléfono]. Respondemos en hasta [plazo] días hábiles.`,
);

function accessibilityPage(locale: Locale): ReactNode {
  const h = foundationHeadings("acessibilidade", locale);
  const t = {
    foco: l(
      "Todo controle mostra onde está o foco quando a pessoa navega pelo teclado: um anel na cor da marca. O padrão é um contorno de 2 px em --primary-ink, que passa de 3:1 sobre a superfície; o tema troca por --control-focus-outline. O clique do mouse não acende o contorno, porque o Refy usa :focus-visible.",
      "Every control shows where focus is when people navigate by keyboard: a ring in the brand color. The default is a 2 px outline in --primary-ink, which passes 3:1 on the surface; the theme changes it through --control-focus-outline. A mouse click does not light the outline, because Refy uses :focus-visible.",
      "Todo control muestra dónde está el foco cuando la persona navega con el teclado: un anillo en el color de la marca. Por defecto es un contorno de 2 px en --primary-ink, que supera 3:1 sobre la superficie; el tema lo cambia con --control-focus-outline. El clic del mouse no enciende el contorno, porque Refy usa :focus-visible.",
    )[locale],
    contraste: l(
      "Com o alto contraste do Windows ligado, o navegador apaga sombras e troca as cores pelas do sistema. Foco desenhado com sombra some. No Refy, todo controle desenha o foco com contorno na cor Highlight do sistema, e um teste de navegador percorre o catálogo com o Tab nesse modo a cada mudança.",
      "With Windows high contrast on, the browser removes shadows and swaps colors for system colors. Focus drawn with a shadow disappears. In Refy every control draws focus with an outline in the system Highlight color, and a browser test tabs through the catalog in that mode on every change.",
      "Con el alto contraste de Windows activo, el navegador borra las sombras y cambia los colores por los del sistema. El foco dibujado con sombra desaparece. En Refy todo control dibuja el foco con un contorno en el color Highlight del sistema, y una prueba de navegador recorre el catálogo con Tab en ese modo en cada cambio.",
    )[locale],
    cor: l(
      "Os pares de texto e fundo da fundação passam de 4,5:1, e a borda do campo e o foco de 3:1, nos modos claro e escuro. A tabela com cada razão medida está em Cor.",
      "The foundation text and background pairs pass 4.5:1, and the field border and focus 3:1, in light and dark mode. The table with each measured ratio is on the Color page.",
      "Los pares de texto y fondo de la fundación superan 4,5:1, y el borde del campo y el foco 3:1, en modo claro y oscuro. La tabla con cada relación medida está en Color.",
    )[locale],
    teclado: l(
      "Cada ficha de componente tem a seção Teclado e foco, com as teclas e o que cada uma faz. Grupos como Tabs, Segmented e RadioGroup ocupam uma parada só do Tab, e as setas andam por dentro.",
      "Every component page has a Keyboard and focus section, with the keys and what each one does. Groups such as Tabs, Segmented and RadioGroup take a single Tab stop, and the arrow keys move inside.",
      "Cada ficha de componente tiene la sección Teclado y foco, con las teclas y lo que hace cada una. Grupos como Tabs, Segmented y RadioGroup ocupan una sola parada de Tab, y las flechas se mueven por dentro.",
    )[locale],
    movimento: l(
      "Quando o sistema pede menos movimento (prefers-reduced-motion), as animações do Refy viram troca instantânea. Para desligar o movimento num produto inteiro, independente do sistema, use --motion-reduced no tema.",
      "When the system asks for less motion (prefers-reduced-motion), Refy animations become instant changes. To turn motion off for a whole product, regardless of the system, use --motion-reduced in the theme.",
      "Cuando el sistema pide menos movimiento (prefers-reduced-motion), las animaciones de Refy pasan a ser cambios instantáneos. Para apagar el movimiento en todo un producto, sin importar el sistema, usa --motion-reduced en el tema.",
    )[locale],
    conforto: l(
      "Além do piso WCAG, o AccessibilityPanel deixa a pessoa ajustar a leitura na página inteira: tamanho do texto, espaçamento do WCAG 1.4.12, fonte legível, alinhamento à esquerda, alto contraste, tons de cinza, saturação, inversão de cores, modo leitura, menos movimento e leitura em voz alta, com perfis prontos para baixa visão, daltonismo, TDAH e leitura confortável. A escolha fica salva no navegador, e o script comfortBootScript, no <head>, aplica antes da primeira pintura. Tudo começa desligado e sai no tema do produto.",
      "On top of the WCAG floor, AccessibilityPanel lets people adjust reading on the whole page: text size, WCAG 1.4.12 spacing, a readable font, left alignment, high contrast, grayscale, saturation, inverted colors, reading mode, less motion and read aloud, with ready profiles for low vision, color blindness, ADHD and comfortable reading. The choice is saved in the browser, and the comfortBootScript script, in <head>, applies it before the first paint. Everything starts off and follows the product theme.",
      "Además del mínimo WCAG, AccessibilityPanel permite ajustar la lectura en toda la página: tamaño del texto, espaciado del WCAG 1.4.12, fuente legible, alineación a la izquierda, alto contraste, escala de grises, saturación, colores invertidos, modo lectura, menos movimiento y lectura en voz alta, con perfiles listos para baja visión, daltonismo, TDAH y lectura cómoda. La elección queda guardada en el navegador, y el script comfortBootScript, en el <head>, la aplica antes del primer pintado. Todo empieza desactivado y sigue el tema del producto.",
    )[locale],
    libras: l(
      "Com vlibras ligado, o AccessibilityPanel mostra a opção Libras, que abre o VLibras: o tradutor de português para Libras do governo federal. O script vem do servidor do VLibras, e só quando a pessoa escolhe Libras; antes disso a página não faz nenhum pedido a ele. Diga isso na política de privacidade do seu site.",
      "With vlibras on, AccessibilityPanel shows the Libras option, which opens VLibras: the Brazilian federal government's Portuguese to Brazilian Sign Language translator. The script comes from the VLibras server, and only when the person picks Libras; before that the page makes no request to it. Say so in your site's privacy policy.",
      "Con vlibras activado, AccessibilityPanel muestra la opción Libras, que abre VLibras: el traductor de portugués a la lengua de señas brasileña del gobierno federal. El script viene del servidor de VLibras, y solo cuando la persona elige Libras; antes la página no le hace ningún pedido. Dilo en la política de privacidad de tu sitio.",
    )[locale],
    checklist: l(
      "Os critérios da WCAG 2.2 nível A e AA em que os componentes têm parte, o que o Refy já faz e o que fica com você. A ABNT NBR 17225 segue a mesma base. O Refy ajuda o seu site a ficar conforme; quem declara a conformidade é você, depois de avaliar as suas páginas.",
      "The WCAG 2.2 level A and AA criteria where components play a part, what Refy already does and what stays with you. ABNT NBR 17225 builds on the same base. Refy helps your site conform; you declare conformance, after assessing your own pages.",
      "Los criterios de la WCAG 2.2 nivel A y AA en los que los componentes tienen parte, lo que Refy ya hace y lo que queda contigo. La ABNT NBR 17225 sigue la misma base. Refy ayuda a que tu sitio sea conforme; quien declara la conformidad eres tú, después de evaluar tus páginas.",
    )[locale],
    declaracao: l(
      "Um modelo para a página de acessibilidade do seu site. Troque o que está entre colchetes, escolha o resultado que a sua avaliação deu e apague o que não se aplica.",
      "A template for your site's accessibility page. Replace what is in brackets, pick the result your assessment gave and delete what does not apply.",
      "Un modelo para la página de accesibilidad de tu sitio. Cambia lo que está entre corchetes, elige el resultado que dio tu evaluación y borra lo que no aplica.",
    )[locale],
    voce: [
      l("Dê nome a todo botão só com ícone: o aria-label do IconButton, obrigatório, vira o nome que o leitor de tela lê.", "Name every icon-only button: the IconButton aria-label, which is required, becomes the name the screen reader reads.", "Da nombre a todo botón con solo icono: el aria-label del IconButton, obligatorio, es el nombre que lee el lector de pantalla."),
      l("Escreva o texto alternativo das imagens que dizem algo; imagem só decorativa leva alt vazio.", "Write alt text for images that say something; a purely decorative image gets an empty alt.", "Escribe el texto alternativo de las imágenes que dicen algo; una imagen solo decorativa lleva alt vacío."),
      l("Mantenha um título de página (h1) e a ordem dos títulos sem pular nível. `CardHeader` e `EmptyState` usam h2 por padrão; dentro de uma seção que já tem h2, passe `titleAs=\"h3\"`.", "Keep one page heading (h1) and heading levels without skipping. `CardHeader` and `EmptyState` use h2 by default; inside a section that already has an h2, pass `titleAs=\"h3\"`.", "Mantén un título de página (h1) y el orden de títulos sin saltar niveles. `CardHeader` y `EmptyState` usan h2 por defecto; dentro de una sección que ya tiene h2, pasa `titleAs=\"h3\"`."),
      l("Não passe informação só por cor: Badge e Callout já trazem texto e ícone; numa cor sua, faça o mesmo.", "Do not convey information by color alone: Badge and Callout already bring text and icon; with a color of your own, do the same.", "No transmitas información solo con color: Badge y Callout ya traen texto e icono; con un color tuyo, haz lo mismo."),
      l("Em controle próprio, deixe a área de toque com pelo menos 24 × 24 px (WCAG 2.2, 2.5.8).", "In a control of your own, keep the touch area at least 24 × 24 px (WCAG 2.2, 2.5.8).", "En un control propio, deja el área táctil de al menos 24 × 24 px (WCAG 2.2, 2.5.8)."),
    ],
  };
  return (<>
      <section id="foco"><h2>{h.foco}</h2><p>{t.foco}</p></section>
      <section id="alto-contraste"><h2>{h["alto-contraste"]}</h2><p>{t.contraste}</p></section>
      <section id="contraste"><h2>{h.contraste}</h2><p>{t.cor} <a href="/docs/cor#contraste">{l("Ver a tabela", "See the table", "Ver la tabla")[locale]}</a>.</p></section>
      <section id="teclado"><h2>{h.teclado}</h2><p>{t.teclado}</p></section>
      <section id="movimento"><h2>{h.movimento}</h2><p>{t.movimento}</p><CodeBlock code={motionTheme} language="json" /></section>
      <section id="conforto"><h2>{h.conforto}</h2><p>{t.conforto} <a href="/componentes/accessibility-panel">{l("Ver o componente", "See the component", "Ver el componente")[locale]}</a>.</p></section>
      <section id="libras"><h2>{h.libras}</h2><p>{t.libras}</p></section>
      <section id="checklist"><h2>{h.checklist}</h2><p>{t.checklist}</p>
        <div className={`${styles.compareTable} ${styles.foundationTable}`} role="region" aria-label={h.checklist} tabIndex={0}><table>
          <thead><tr><th scope="col">{l("Critério", "Criterion", "Criterio")[locale]}</th><th scope="col">{l("O Refy faz", "Refy does", "Refy hace")[locale]}</th><th scope="col">{l("Fica com você", "Stays with you", "Queda contigo")[locale]}</th></tr></thead>
          <tbody>{wcagRows.map(([id, name, ours, you]) => (
            <tr key={id}><th scope="row">{id} {name[locale]}</th><td>{inlineCode(ours[locale])}</td><td>{you[locale]}</td></tr>
          ))}</tbody>
        </table></div>
      </section>
      <section id="declaracao"><h2>{h.declaracao}</h2><p>{t.declaracao}</p><CodeBlock code={statement[locale]} language="markdown" /></section>
      <section id="voce"><h2>{h.voce}</h2><ul>{t.voce.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></section>
  </>);
}

const pressedCss = `/* Desligar a camada do pressionado num produto */
[data-refy-scope] { --state-pressed-layer: none; }`;

const stateRows: Array<[L3, L3]> = [
  [l("Passar o mouse", "Hover", "Pasar el mouse"), l(
    "Fundo, borda ou cor do texto mudam um passo. O Button lê --button-*-background-hover do tema.",
    "Background, border or text color move one step. Button reads --button-*-background-hover from the theme.",
    "Fondo, borde o color del texto cambian un paso. Button lee --button-*-background-hover del tema.",
  )],
  [l("Foco do teclado", "Keyboard focus", "Foco del teclado"), l(
    "Anel de 2 px fora do controle, só no teclado (:focus-visible). Detalhes em Acessibilidade.",
    "A 2 px ring outside the control, keyboard only (:focus-visible). Details on Accessibility.",
    "Anillo de 2 px fuera del control, solo con teclado (:focus-visible). Detalles en Accesibilidad.",
  )],
  [l("Pressionado", "Pressed", "Presionado"), l(
    "Camada da cor do conteúdo a 10% por cima do fundo (--state-pressed-layer). Button, IconButton e ChoiceCard também encolhem para --motion-pressed-scale (0,97).",
    "A layer of the content color at 10% over the background (--state-pressed-layer). Button, IconButton and ChoiceCard also shrink to --motion-pressed-scale (0.97).",
    "Capa del color del contenido al 10% sobre el fondo (--state-pressed-layer). Button, IconButton y ChoiceCard también se reducen a --motion-pressed-scale (0,97).",
  )],
  [l("Selecionado", "Selected", "Seleccionado"), l(
    "Vem do atributo ARIA do controle: aria-selected na aba, aria-checked no Segmented e no Chip de escolha, aria-current na página atual do Breadcrumb e da Pagination.",
    "Comes from the control's ARIA attribute: aria-selected on a tab, aria-checked on Segmented and choice Chip, aria-current on the current page in Breadcrumb and Pagination.",
    "Viene del atributo ARIA del control: aria-selected en la pestaña, aria-checked en Segmented y en el Chip de elección, aria-current en la página actual de Breadcrumb y Pagination.",
  )],
  [l("Desabilitado", "Disabled", "Deshabilitado"), l(
    "Opacidade --control-disabled-opacity (0,55 no Button) e cursor de proibido. O controle sai da ordem do Tab e não responde a passar o mouse nem a pressionar.",
    "Opacity --control-disabled-opacity (0.55 on Button) and a not-allowed cursor. The control leaves the Tab order and does not respond to hover or press.",
    "Opacidad --control-disabled-opacity (0,55 en Button) y cursor de prohibido. El control sale del orden de Tab y no responde a pasar el mouse ni a presionar.",
  )],
  [l("Arrastando", "Dragging", "Arrastrando"), l(
    "No SortableList o item pego sobe com sombra e borda da marca, segue o ponteiro, e uma linha marca onde ele vai cair.",
    "In SortableList the picked item rises with a shadow and brand border, follows the pointer, and a line marks where it will land.",
    "En SortableList el ítem tomado sube con sombra y borde de la marca, sigue al puntero, y una línea marca dónde va a caer.",
  )],
];

function statesPage(locale: Locale): ReactNode {
  const h = foundationHeadings("estados", locale);
  const t = {
    intro: l(
      "Todo controle do Refy responde a quem usa: muda ao passar o mouse, marca o foco do teclado, afunda ao pressionar e avisa quando está desabilitado. Os estados vêm do próprio componente; a tela não precisa desenhar nenhum.",
      "Every Refy control answers the person using it: it changes on hover, marks keyboard focus, sinks on press and shows when it is disabled. The states come from the component itself; the screen does not draw any.",
      "Todo control de Refy responde a quien lo usa: cambia al pasar el mouse, marca el foco del teclado, se hunde al presionar y avisa cuando está deshabilitado. Los estados vienen del propio componente; la pantalla no dibuja ninguno.",
    )[locale],
    state: l("Estado", "State", "Estado")[locale],
    how: l("Como aparece", "How it shows", "Cómo se ve")[locale],
    demo: l("O mesmo Button em repouso, com o mouse em cima, pressionado e desabilitado.", "The same Button at rest, hovered, pressed and disabled.", "El mismo Button en reposo, con el mouse encima, presionado y deshabilitado.")[locale],
    layer: l(
      "Como na state layer do Material 3, o pressionado não troca a cor do controle: soma por cima uma camada da cor do conteúdo a 10%. Num botão verde com texto branco, a camada é branca; numa aba de texto cinza, cinza. Assim o mesmo estado funciona em qualquer cor de tema, no claro e no escuro. Para desligar num produto:",
      "As in the Material 3 state layer, pressing does not swap the control's color: it adds a layer of the content color at 10% on top. On a green button with white text the layer is white; on a gray text tab, gray. So the same state works in any theme color, light and dark. To turn it off in a product:",
      "Como en la state layer de Material 3, presionar no cambia el color del control: suma encima una capa del color del contenido al 10%. En un botón verde con texto blanco la capa es blanca; en una pestaña de texto gris, gris. Así el mismo estado funciona con cualquier color de tema, en claro y oscuro. Para apagarla en un producto:",
    )[locale],
    measured: l(
      "Um teste de navegador força o pressionado em cada botão, aba, opção e link de componente das fichas e mede se algo muda. Em 21/12/2026, 193 de 374 controles não davam retorno nenhum ao pressionar; depois da camada, sobraram 53. Desses, 24 são capas de foto, vídeo e avatar que respondem abrindo algo; o resto entra na próxima rodada.",
      "A browser test forces the pressed state on every component button, tab, option and link in the docs and checks whether anything changes. On 21 Dec 2026, 193 of 374 controls gave no feedback on press; after the layer, 53 remain. Of those, 24 are photo, video and avatar covers that respond by opening something; the rest goes into the next round.",
      "Una prueba de navegador fuerza el estado presionado en cada botón, pestaña, opción y enlace de componente de las fichas y mide si algo cambia. El 21/12/2026, 193 de 374 controles no daban ninguna respuesta al presionar; tras la capa quedan 53. De esos, 24 son portadas de foto, video y avatar que responden abriendo algo; el resto entra en la próxima ronda.",
    )[locale],
  };
  const label = l("Salvar", "Save", "Guardar")[locale];
  return (<>
    <section id="estados"><h2>{h.estados}</h2><p>{t.intro}</p>
      <div className={`${styles.foundationTable} ${styles.foundationStatesTable}`}><table>
        <thead><tr><th scope="col">{t.state}</th><th scope="col">{t.how}</th></tr></thead>
        <tbody>{stateRows.map(([name, how]) => <tr key={name.en}><th scope="row">{name[locale]}</th><td>{how[locale]}</td></tr>)}</tbody>
      </table></div>
      <p>{t.demo}</p>
      <div className={styles.foundationStates}>
        <Button>{label}</Button>
        <Button interactionState="hover">{label}</Button>
        <Button interactionState="pressed">{label}</Button>
        <Button disabled>{label}</Button>
      </div>
    </section>
    <section id="pressionado"><h2>{h.pressionado}</h2><p>{t.layer}</p><CodeBlock code={pressedCss} language="css" /></section>
    <section id="medido"><h2>{h.medido}</h2><p>{t.measured}</p></section>
  </>);
}

// ---------- Densidade ----------

/** Os mesmos valores de DENSITY em tools/refy-agent/theme.mjs; tests/site-foundations.test.mjs confere. */
const densityRows: Array<[string, string, string, string]> = [
  ["--button-height-md", "32px", "34px", "42px"],
  ["--button-height-sm", "26px", "28px", "34px"],
  ["--field-height", "32px", "38px", "42px"],
  ["--icon-button-md", "28px", "32px", "38px"],
  ["--chip-height", "26px", "30px", "34px"],
  ["--selection-chip-height", "22px", "26px", "30px"],
  ["--tree-row-height", "26px", "30px", "36px"],
  ["--overflow-list-item-height", "28px", "32px", "40px"],
  ["--table-cell-padding", "8px 10px", "14px", "16px 18px"],
  ["--card-padding", "14px", "20px", "24px"],
];
const densityTheme = `refy_theme_generate({
  "name": "painel-de-dados",
  "primary": "#0f766e",
  "density": "compact"
})`;

function densityPage(locale: Locale): ReactNode {
  const h = foundationHeadings("densidade", locale);
  const t = {
    intro: l(
      "Densidade é quanto cabe na tela. O Refy tem três níveis, e o tema escolhe um para o produto inteiro: botão, campo, chip, linha de tabela, de árvore e de lista mudam juntos, sem uma tela ficar apertada e a outra folgada.",
      "Density is how much fits on the screen. Refy has three levels, and the theme picks one for the whole product: buttons, fields, chips, and table, tree and list rows change together, so no screen ends up cramped while another is loose.",
      "La densidad es cuánto cabe en la pantalla. Refy tiene tres niveles, y el tema elige uno para todo el producto: botón, campo, chip y filas de tabla, árbol y lista cambian juntos, sin una pantalla apretada y otra holgada.",
    )[locale],
    token: l("Token", "Token", "Token")[locale],
    compact: l("Compacto", "Compact", "Compacto")[locale],
    standard: l("Padrão", "Default", "Por defecto")[locale],
    comfortable: l("Confortável", "Comfortable", "Cómodo")[locale],
    when: [
      l("Compacto: painel de dados, tabela longa, ferramenta interna usada o dia todo com mouse.", "Compact: data dashboards, long tables, internal tools used all day with a mouse.", "Compacto: panel de datos, tabla larga, herramienta interna usada todo el día con mouse."),
      l("Padrão: a maior parte dos produtos.", "Default: most products.", "Por defecto: la mayoría de los productos."),
      l("Confortável: tela de toque, formulário público, quem usa o produto poucas vezes.", "Comfortable: touch screens, public forms, people who use the product now and then.", "Cómodo: pantalla táctil, formulario público, quien usa el producto pocas veces."),
    ],
    touch: l(
      "No compacto o botão de ícone fica com 28 px, ainda acima dos 24 px que a WCAG 2.2 pede para a área de toque. Para celular, prefira o padrão ou o confortável.",
      "In compact the icon button is 28 px, still above the 24 px WCAG 2.2 asks for the touch area. On phones, prefer default or comfortable.",
      "En compacto el botón de icono queda en 28 px, aún por encima de los 24 px que pide WCAG 2.2 para el área táctil. En celular, prefiere por defecto o cómodo.",
    )[locale],
    theme: l(
      "Peça ao agente o refy_theme_generate (MCP) com density compact ou comfortable: ele escreve todos os tokens da tabela no tema. Para ajustar um só, troque o token no tema.",
      "Ask your agent for refy_theme_generate (MCP) with density compact or comfortable: it writes every token in the table into the theme. To tune just one, change that token in the theme.",
      "Pide al agente refy_theme_generate (MCP) con density compact o comfortable: escribe todos los tokens de la tabla en el tema. Para ajustar uno solo, cambia ese token en el tema.",
    )[locale],
  };
  return (<>
    <section id="niveis"><h2>{h.niveis}</h2><p>{t.intro}</p>
      <div className={`${styles.foundationTable} ${styles.foundationDensityTable}`}><table>
        <thead><tr><th scope="col">{t.token}</th><th scope="col">{t.compact}</th><th scope="col">{t.standard}</th><th scope="col">{t.comfortable}</th></tr></thead>
        <tbody>{densityRows.map(([token, ...values]) => <tr key={token}><th scope="row"><code>{tokenName(token)}</code></th>{values.map((value, index) => <td key={index}>{value}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
    <section id="quando"><h2>{h.quando}</h2><ul>{t.when.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul><p>{t.touch}</p></section>
    <section id="tema"><h2>{h.tema}</h2><p>{t.theme}</p><CodeBlock code={densityTheme} language="js" /></section>
  </>);
}


// ---------- Conteúdo ----------

/** Pares "em vez de / escreva". As mesmas regras vão para ai/instructions.md (Texto de interface). */
const contentRows: Array<[L3, L3]> = [
  [l("OK", "OK", "OK"), l("Salvar rascunho", "Save draft", "Guardar borrador")],
  [l("Clique aqui para saber mais", "Click here to learn more", "Haz clic aquí para saber más"), l("Ver os planos", "See plans", "Ver los planes")],
  [l("Erro: valor inválido", "Error: invalid value", "Error: valor no válido"), l("Digite um e-mail com @, como ana@exemplo.com.", "Enter an email with @, like ana@example.com.", "Escribe un correo con @, como ana@ejemplo.com.")],
  [l("Ops! Algo deu errado :(", "Oops! Something went wrong :(", "¡Ups! Algo salió mal :("), l("Não deu para salvar. Confira a conexão e tente de novo.", "Could not save. Check your connection and try again.", "No se pudo guardar. Revisa la conexión e inténtalo de nuevo.")],
  [l("Nenhum dado", "No data", "Sin datos"), l("Nenhum pedido ainda. Os pedidos aparecem aqui assim que alguém comprar.", "No orders yet. Orders show up here as soon as someone buys.", "Aún no hay pedidos. Los pedidos aparecen aquí en cuanto alguien compre.")],
  [l("Tem certeza? Sim / Não", "Are you sure? Yes / No", "¿Seguro? Sí / No"), l("Excluir o projeto Site novo? · Excluir projeto / Cancelar", "Delete the project New site? · Delete project / Cancel", "¿Eliminar el proyecto Sitio nuevo? · Eliminar proyecto / Cancelar")],
];
const contentAlert = `<AlertDialog
  open={open}
  onOpenChange={setOpen}
  title="Excluir o projeto Site novo?"
  confirmLabel="Excluir projeto"
  destructive
  onConfirm={excluir}
>
  As 12 páginas e o histórico saem junto. Não dá para desfazer.
</AlertDialog>`;
const contentLocale = `import { LocaleProvider } from "@refy-design/web/locales/pt";

<LocaleProvider messages={{ alertDialog: { confirm: "Continuar" } }}>
  <App />
</LocaleProvider>`;

function contentPage(locale: Locale): ReactNode {
  const h = foundationHeadings("conteudo", locale);
  const t = {
    voz: l(
      "Fale com a pessoa, de você, na palavra que ela usa. Frase curta, o fato primeiro, sem jargão de sistema (nada de tenant, payload, null) e sem ponto de exclamação. O texto da interface diz o que acontece e o que fazer, não como o sistema se sente.",
      "Talk to the person, as you, in the words they use. Short sentences, the fact first, no system jargon (no tenant, payload, null) and no exclamation marks. Interface text says what is happening and what to do, not how the system feels.",
      "Habla con la persona, de tú, con las palabras que ella usa. Frase corta, el hecho primero, sin jerga de sistema (nada de tenant, payload, null) y sin signos de exclamación. El texto de la interfaz dice qué pasa y qué hacer, no cómo se siente el sistema.",
    )[locale],
    insteadOf: l("Em vez de", "Instead of", "En vez de")[locale],
    write: l("Escreva", "Write", "Escribe")[locale],
    botoes: [
      l("Verbo e objeto: Salvar rascunho, Enviar convite, Excluir projeto. O rótulo diz o que acontece ao clicar; OK, Sim e Enviar sozinhos não dizem.", "Verb and object: Save draft, Send invite, Delete project. The label says what happens on click; OK, Yes and a bare Submit do not.", "Verbo y objeto: Guardar borrador, Enviar invitación, Eliminar proyecto. La etiqueta dice qué pasa al hacer clic; OK, Sí y Enviar a secas no lo dicen."),
      l("Só a primeira letra maiúscula, sem ponto final, até três palavras.", "Sentence case, no period, up to three words.", "Solo la primera letra en mayúscula, sin punto final, hasta tres palabras."),
      l("Link diz para onde vai: Ver os planos, não Clique aqui. O leitor de tela lista os links fora do texto, e Clique aqui fica sem sentido nessa lista.", "A link says where it goes: See plans, not Click here. Screen readers list links out of context, and Click here means nothing in that list.", "El enlace dice adónde va: Ver los planes, no Haz clic aquí. El lector de pantalla lista los enlaces fuera del texto, y Haz clic aquí no tiene sentido en esa lista."),
      l("Um botão primário por área. O resto é secundário ou link.", "One primary button per area. The rest are secondary or links.", "Un botón primario por área. El resto es secundario o enlace."),
    ],
    erros: [
      l("O que aconteceu e o que fazer, nessa ordem, em uma ou duas frases.", "What happened and what to do, in that order, in one or two sentences.", "Qué pasó y qué hacer, en ese orden, en una o dos frases."),
      l("Erro de campo fica no próprio campo, pela prop error do Input e dos outros controles de formulário: o Refy marca o campo com aria-invalid e liga a mensagem a ele com aria-describedby. Mostre depois que a pessoa sai do campo, não a cada tecla.", "A field error stays on the field, through the error prop of Input and the other form controls: Refy marks the field with aria-invalid and links the message to it with aria-describedby. Show it after the person leaves the field, not on every keystroke.", "El error de campo queda en el propio campo, con la prop error de Input y de los demás controles de formulario: Refy marca el campo con aria-invalid y une el mensaje a él con aria-describedby. Muéstralo cuando la persona sale del campo, no a cada tecla."),
      l("Não culpe a pessoa (você digitou errado) nem mostre código (Erro 422). Diga o formato certo com um exemplo.", "Do not blame the person (you typed it wrong) or show codes (Error 422). Give the right format with an example.", "No culpes a la persona (escribiste mal) ni muestres códigos (Error 422). Di el formato correcto con un ejemplo."),
      l("Falha da página inteira vai num Callout de perigo no topo, com o que tentar a seguir.", "A failure of the whole page goes in a danger Callout at the top, with what to try next.", "Una falla de toda la página va en un Callout de peligro arriba, con qué intentar después."),
    ],
    vazio: l(
      "O EmptyState responde três perguntas: o que vai aparecer aqui (title), por que está vazio ou como encher (message) e o próximo passo (action). Vazio por filtro pede outra ação, limpar os filtros, e outro texto.",
      "EmptyState answers three questions: what will show up here (title), why it is empty or how to fill it (message) and the next step (action). Empty because of a filter needs another action, clearing filters, and other text.",
      "EmptyState responde tres preguntas: qué va a aparecer aquí (title), por qué está vacío o cómo llenarlo (message) y el próximo paso (action). Vacío por filtro pide otra acción, limpiar los filtros, y otro texto.",
    )[locale],
    emptyTitle: l("Nenhum pedido ainda", "No orders yet", "Aún no hay pedidos")[locale],
    emptyMessage: l("Os pedidos aparecem aqui assim que alguém comprar.", "Orders show up here as soon as someone buys.", "Los pedidos aparecen aquí en cuanto alguien compre.")[locale],
    emptyAction: l("Compartilhar a loja", "Share the store", "Compartir la tienda")[locale],
    confirmacao: l(
      "Peça confirmação só para o que não se desfaz. No AlertDialog, o título é a pergunta com o nome da coisa, o corpo diz o que se perde, e o confirmLabel repete o verbo do título. O padrão Confirmar existe para não ficar vazio; passe o seu. Com destructive, o botão fica na cor de perigo.",
      "Ask for confirmation only for what cannot be undone. In AlertDialog, the title is the question with the name of the thing, the body says what is lost, and confirmLabel repeats the title's verb. The default Confirm exists so the button is never empty; pass your own. With destructive, the button takes the danger color.",
      "Pide confirmación solo para lo que no se deshace. En AlertDialog, el título es la pregunta con el nombre de la cosa, el cuerpo dice qué se pierde, y confirmLabel repite el verbo del título. El Confirmar por defecto existe para que no quede vacío; pasa el tuyo. Con destructive, el botón toma el color de peligro.",
    )[locale],
    numeros: l(
      "Data, hora, número e moeda saem do Intl no idioma da pessoa, nunca montados à mão: 21/12/2026 no Brasil, 12/21/2026 nos Estados Unidos. Calendar, NumberInput, Countdown, Rating e Reactions já formatam pelo idioma do LocaleProvider. Em tabela, número fica alinhado à direita e com algarismos de largura igual (tabular-nums), para as casas se alinharem.",
      "Dates, times, numbers and currency come from Intl in the person's language, never assembled by hand: 21/12/2026 in Brazil, 12/21/2026 in the United States. Calendar, NumberInput, Countdown, Rating and Reactions already format by the LocaleProvider language. In a table, numbers are right-aligned with equal-width digits (tabular-nums), so the places line up.",
      "Fecha, hora, número y moneda salen de Intl en el idioma de la persona, nunca armados a mano: 21/12/2026 en Brasil, 12/21/2026 en Estados Unidos. Calendar, NumberInput, Countdown, Rating y Reactions ya formatean según el idioma del LocaleProvider. En una tabla, el número va alineado a la derecha y con dígitos del mismo ancho (tabular-nums), para que las cifras se alineen.",
    )[locale],
    prontos: l(
      "Os componentes trazem os próprios textos (Fechar, Carregando, Anterior, Próximo) em inglês, português e espanhol. O LocaleProvider escolhe o idioma e troca qualquer um deles por messages; para outro idioma, passe o objeto inteiro. Site de um idioma só importa o LocaleProvider de @refy-design/web/locales/pt ou /locales/es e leva um dicionário; o de @refy-design/web traz os três, para quem troca de idioma na tela.",
      "Components bring their own text (Close, Loading, Previous, Next) in English, Portuguese and Spanish. LocaleProvider picks the language and swaps any of them through messages; for another language, pass the whole object. A site in one language imports LocaleProvider from @refy-design/web/locales/pt or /locales/es and ships one dictionary; the one from @refy-design/web brings all three, for switching languages on screen.",
      "Los componentes traen sus propios textos (Cerrar, Cargando, Anterior, Siguiente) en inglés, portugués y español. LocaleProvider elige el idioma y cambia cualquiera de ellos con messages; para otro idioma, pasa el objeto completo. Un sitio en un solo idioma importa LocaleProvider de @refy-design/web/locales/pt o /locales/es y lleva un diccionario; el de @refy-design/web trae los tres, para quien cambia de idioma en pantalla.",
    )[locale],
  };
  return (<>
    <section id="voz"><h2>{h.voz}</h2><p>{t.voz}</p>
      <div className={`${styles.foundationTable} ${styles.foundationStatesTable}`}><table>
        <thead><tr><th scope="col">{t.insteadOf}</th><th scope="col">{t.write}</th></tr></thead>
        <tbody>{contentRows.map(([before, after]) => <tr key={before.en}><td>{before[locale]}</td><td>{after[locale]}</td></tr>)}</tbody>
      </table></div>
    </section>
    <section id="botoes"><h2>{h.botoes}</h2><ul>{t.botoes.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></section>
    <section id="erros"><h2>{h.erros}</h2><ul>{t.erros.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></section>
    <section id="vazio"><h2>{h.vazio}</h2><p>{t.vazio}</p>
      <EmptyState title={t.emptyTitle} message={t.emptyMessage} action={<Button>{t.emptyAction}</Button>} />
    </section>
    <section id="confirmacao"><h2>{h.confirmacao}</h2><p>{t.confirmacao}</p><CodeBlock code={contentAlert} language="tsx" /></section>
    <section id="numeros"><h2>{h.numeros}</h2><p>{t.numeros}</p></section>
    <section id="prontos"><h2>{h.prontos}</h2><p>{t.prontos}</p><CodeBlock code={contentLocale} language="tsx" /></section>
  </>);
}

const directionOn = `<html lang="ar" dir="rtl">

// ou só uma parte da tela
import { Direction } from "@refy-design/web";

<Direction dir="rtl">
  <Form />
</Direction>`;

const directionRows: Array<[string, string]> = [
  ["margin-left", "margin-inline-start"],
  ["padding-right", "padding-inline-end"],
  ["border-left", "border-inline-start"],
  ["left: 0", "inset-inline-start: 0"],
  ["text-align: left", "text-align: start"],
  ["border-top-left-radius", "border-start-start-radius"],
];

function DirectionSample({ dir, locale }: { dir: "ltr" | "rtl"; locale: Locale }) {
  const rtl = dir === "rtl";
  const text = rtl
    ? { caption: "RTL", tabs: ["نظرة عامة", "المهام", "السجل"], label: "رابط المساحة", value: "التحرير", toggle: "إشعارات" }
    : { caption: "LTR", tabs: l("Resumo|Tarefas|Histórico", "Overview|Tasks|History", "Resumen|Tareas|Historial")[locale].split("|"), label: l("Endereço do espaço", "Workspace URL", "Dirección del espacio")[locale], value: l("editorial", "editorial", "editorial")[locale], toggle: l("Avisos", "Notifications", "Avisos")[locale] };
  return (
    <figure className={sample.directionSample}>
      <figcaption>{text.caption}</figcaption>
      <Direction dir={dir} lang={rtl ? "ar" : undefined}>
        <Tabs variant="underline" items={text.tabs.map((label, i) => ({ id: `${dir}-${i}`, label, content: null }))} />
        <Input label={text.label} prefix="example.com/" defaultValue={text.value} />
        <Switch label={text.toggle} defaultChecked />
      </Direction>
    </figure>
  );
}

function directionPage(locale: Locale): ReactNode {
  const h = foundationHeadings("direcao", locale);
  const t = {
    ligar: l(
      "Ponha dir=\"rtl\" no html da página, junto do lang do idioma. Para só uma parte da tela, use o Direction, que embrulha o conteúdo num div com dir. Os componentes leem a direção herdada; não há prop de direção em cada um.",
      "Put dir=\"rtl\" on the page html, next to the language lang. For only part of the screen, use Direction, which wraps the content in a div with dir. Components read the inherited direction; there is no direction prop on each one.",
      "Pon dir=\"rtl\" en el html de la página, junto al lang del idioma. Para solo una parte de la pantalla, usa Direction, que envuelve el contenido en un div con dir. Los componentes leen la dirección heredada; no hay prop de dirección en cada uno.",
    )[locale],
    exemplo: l(
      "Os mesmos três componentes nas duas direções. Em RTL, a primeira aba fica à direita, o prefixo do campo troca de lado e a alça do Switch ligado vai para a esquerda.",
      "The same three components in both directions. In RTL, the first tab sits on the right, the field prefix switches sides and the thumb of the on Switch moves to the left.",
      "Los mismos tres componentes en las dos direcciones. En RTL, la primera pestaña queda a la derecha, el prefijo del campo cambia de lado y la manija del Switch encendido va a la izquierda.",
    )[locale],
    espelha: [
      l("Layout: o CSS dos componentes usa propriedades lógicas (início e fim da linha), então margem, recuo, borda, canto arredondado, alinhamento de texto e posição viram sozinhos. Um teste do repositório reprova qualquer esquerda ou direita nova sem motivo escrito.", "Layout: component CSS uses logical properties (start and end of the line), so margin, padding, border, rounded corner, text alignment and position flip on their own. A repository check fails any new left or right without a written reason.", "Layout: el CSS de los componentes usa propiedades lógicas (inicio y fin de la línea), así que margen, relleno, borde, esquina redondeada, alineación de texto y posición se invierten solos. Una prueba del repositorio reprueba cualquier izquierda o derecha nueva sin motivo escrito."),
      l("Teclado: em Tabs, Segmented, Menubar, Calendar, grupo de Chip, ChoiceCard, Rating, TreeView, WizardStepper e DataGrid, a seta para a esquerda avança e a seta para a direita volta, como pede o guia de teclado do W3C (APG). Na TreeView, a seta para a esquerda abre a pasta.", "Keyboard: in Tabs, Segmented, Menubar, Calendar, Chip group, ChoiceCard, Rating, TreeView, WizardStepper and DataGrid, the left arrow moves forward and the right arrow moves back, as the W3C keyboard guide (APG) asks. In TreeView, the left arrow opens the folder.", "Teclado: en Tabs, Segmented, Menubar, Calendar, grupo de Chip, ChoiceCard, Rating, TreeView, WizardStepper y DataGrid, la flecha izquierda avanza y la derecha retrocede, como pide la guía de teclado del W3C (APG). En TreeView, la flecha izquierda abre la carpeta."),
      l("Switch: ligado, a alça fica no fim da leitura, à esquerda.", "Switch: when on, the thumb sits at the end of the reading order, on the left.", "Switch: encendido, la manija queda al final de la lectura, a la izquierda."),
      l("Reactions, EmojiPicker, StoryViewer, Coverflow e SortableList já liam a direção antes desta página.", "Reactions, EmojiPicker, StoryViewer, Coverflow and SortableList already read the direction before this page.", "Reactions, EmojiPicker, StoryViewer, Coverflow y SortableList ya leían la dirección antes de esta página."),
    ],
    naoEspelha: [
      l("Gráficos, Gantt, WeekCalendar e Matrix2x2 desenham o eixo da esquerda para a direita em qualquer direção.", "Charts, Gantt, WeekCalendar and Matrix2x2 draw the axis from left to right in any direction.", "Los gráficos, Gantt, WeekCalendar y Matrix2x2 dibujan el eje de izquierda a derecha en cualquier dirección."),
      l("Drawer, Popover e Tooltip com side=\"left\" ou side=\"right\", e Toast com position=\"bottom-right\", ficam no lado físico que o nome diz.", "Drawer, Popover and Tooltip with side=\"left\" or side=\"right\", and Toast with position=\"bottom-right\", stay on the physical side the name says.", "Drawer, Popover y Tooltip con side=\"left\" o side=\"right\", y Toast con position=\"bottom-right\", quedan en el lado físico que dice el nombre."),
      l("Ainda falta: Slider e Range enchem da esquerda para a direita, e o Switch do Material vidro ainda não espelha.", "Still missing: Slider and Range fill from left to right, and the Liquid Glass Switch does not mirror yet.", "Aún falta: Slider y Range se llenan de izquierda a derecha, y el Switch del Material vidrio todavía no se refleja."),
    ],
    seuCss: l(
      "No CSS da sua tela, troque esquerda e direita por início e fim. A propriedade lógica vira junto com a direção, sem regra extra para RTL.",
      "In your screen CSS, swap left and right for start and end. The logical property flips with the direction, with no extra RTL rule.",
      "En el CSS de tu pantalla, cambia izquierda y derecha por inicio y fin. La propiedad lógica se invierte con la dirección, sin regla extra para RTL.",
    )[locale],
    insteadOf: l("Em vez de", "Instead of", "En vez de")[locale],
    write: l("Escreva", "Write", "Escribe")[locale],
  };
  return (<>
    <section id="ligar"><h2>{h.ligar}</h2><p>{t.ligar}</p><CodeBlock code={directionOn} language="tsx" /></section>
    <section id="exemplo"><h2>{h.exemplo}</h2><p>{t.exemplo}</p>
      <div className={sample.directionPair}><DirectionSample dir="ltr" locale={locale} /><DirectionSample dir="rtl" locale={locale} /></div>
    </section>
    <section id="espelha"><h2>{h.espelha}</h2><ul>{t.espelha.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></section>
    <section id="nao-espelha"><h2>{h["nao-espelha"]}</h2><ul>{t.naoEspelha.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></section>
    <section id="seu-css"><h2>{h["seu-css"]}</h2><p>{t.seuCss}</p>
      <div className={`${styles.foundationTable} ${styles.foundationStatesTable}`}><table>
        <thead><tr><th scope="col">{t.insteadOf}</th><th scope="col">{t.write}</th></tr></thead>
        <tbody>{directionRows.map(([before, after]) => <tr key={before}><td><code>{before}</code></td><td><code>{after}</code></td></tr>)}</tbody>
      </table></div>
    </section>
  </>);
}

export const foundationTokens = [
  ...colorGroups.flatMap((g) => g.rows.map((r) => r.token)),
  ...spaceSteps.map((s) => `--space-${s}`),
  ...radiusRows.map((r) => r.token), "--control-radius", "--card-radius", "--field-height", "--card-padding", "--table-cell-padding",
  ...elevationRows.map((r) => r.token), ...layerRows.map(([token]) => token),
];

const pages: Record<FoundationTopic, (locale: Locale) => ReactNode> = {
  cor: colorPage, espaco: spacePage, densidade: densityPage, forma: shapePage, elevacao: elevationPage, estados: statesPage, acessibilidade: accessibilityPage, conteudo: contentPage, direcao: directionPage,
};

/** Corpo de uma página dos Fundamentos. Rótulo, descrição e sumário ficam em SiteFoundationsMeta. */
export function FoundationBody({ topic, locale }: { topic: FoundationTopic; locale: Locale }) {
  return <>{linkFamilies(pages[topic](locale))}</>;
}
