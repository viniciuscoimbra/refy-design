import type { ReactNode } from "react";
import { Button, CodeBlock, EmptyState } from "../../index";
import contrast from "../../../docs/CONTRAST.json";
import styles from "./RefySitePage.module.css";
import sample from "./SiteFoundations.module.css";
import type { Locale } from "./i18n";
import { foundationHeadings } from "./SiteFoundationsMeta";
import type { FoundationTopic } from "./SiteFoundationsMeta";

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
      "Razão de contraste WCAG de cada par que os componentes usam, medida no tema padrão. Texto pede 4,5:1; borda e foco pedem 3:1. O mesmo cálculo roda no CI do refy a cada mudança de token.",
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
      "No modo escuro a sombra quase some. Por isso o refy separa camadas também pela superfície: --surface-container-high fica mais clara que --surface no escuro.",
      "In dark mode shadows almost disappear. That is why refy also separates layers by surface: --surface-container-high is lighter than --surface in dark mode.",
      "En modo oscuro la sombra casi desaparece. Por eso refy también separa capas por superficie: --surface-container-high es más clara que --surface en oscuro.",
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

function accessibilityPage(locale: Locale): ReactNode {
  const h = foundationHeadings("acessibilidade", locale);
  const t = {
    foco: l(
      "Todo controle mostra onde está o foco quando a pessoa navega pelo teclado: um anel na cor da marca. O padrão é um contorno de 2 px em --primary-ink, que passa de 3:1 sobre a superfície; o tema troca por --control-focus-outline. O clique do mouse não acende o contorno, porque o refy usa :focus-visible.",
      "Every control shows where focus is when people navigate by keyboard: a ring in the brand color. The default is a 2 px outline in --primary-ink, which passes 3:1 on the surface; the theme changes it through --control-focus-outline. A mouse click does not light the outline, because refy uses :focus-visible.",
      "Todo control muestra dónde está el foco cuando la persona navega con el teclado: un anillo en el color de la marca. Por defecto es un contorno de 2 px en --primary-ink, que supera 3:1 sobre la superficie; el tema lo cambia con --control-focus-outline. El clic del mouse no enciende el contorno, porque refy usa :focus-visible.",
    )[locale],
    contraste: l(
      "Com o alto contraste do Windows ligado, o navegador apaga sombras e troca as cores pelas do sistema. Foco desenhado com sombra some. No refy, todo controle desenha o foco com contorno na cor Highlight do sistema, e um teste de navegador percorre o catálogo com o Tab nesse modo a cada mudança.",
      "With Windows high contrast on, the browser removes shadows and swaps colors for system colors. Focus drawn with a shadow disappears. In refy every control draws focus with an outline in the system Highlight color, and a browser test tabs through the catalog in that mode on every change.",
      "Con el alto contraste de Windows activo, el navegador borra las sombras y cambia los colores por los del sistema. El foco dibujado con sombra desaparece. En refy todo control dibuja el foco con un contorno en el color Highlight del sistema, y una prueba de navegador recorre el catálogo con Tab en ese modo en cada cambio.",
    )[locale],
    cor: l(
      "Os pares de texto e fundo que os componentes usam passam de 4,5:1, e borda e foco de 3:1, nos modos claro e escuro. A tabela com cada razão medida está em Cor.",
      "The text and background pairs the components use pass 4.5:1, and borders and focus 3:1, in light and dark mode. The table with each measured ratio is on the Color page.",
      "Los pares de texto y fondo que usan los componentes superan 4,5:1, y borde y foco 3:1, en modo claro y oscuro. La tabla con cada relación medida está en Color.",
    )[locale],
    teclado: l(
      "Cada ficha de componente tem a seção Teclado e foco, com as teclas e o que cada uma faz. Grupos como Tabs, Segmented e RadioGroup ocupam uma parada só do Tab, e as setas andam por dentro.",
      "Every component page has a Keyboard and focus section, with the keys and what each one does. Groups such as Tabs, Segmented and RadioGroup take a single Tab stop, and the arrow keys move inside.",
      "Cada ficha de componente tiene la sección Teclado y foco, con las teclas y lo que hace cada una. Grupos como Tabs, Segmented y RadioGroup ocupan una sola parada de Tab, y las flechas se mueven por dentro.",
    )[locale],
    movimento: l(
      "Quando o sistema pede menos movimento (prefers-reduced-motion), as animações do refy viram troca instantânea. Para desligar o movimento num produto inteiro, independente do sistema, use --motion-reduced no tema.",
      "When the system asks for less motion (prefers-reduced-motion), refy animations become instant changes. To turn motion off for a whole product, regardless of the system, use --motion-reduced in the theme.",
      "Cuando el sistema pide menos movimiento (prefers-reduced-motion), las animaciones de refy pasan a ser cambios instantáneos. Para apagar el movimiento en todo un producto, sin importar el sistema, usa --motion-reduced en el tema.",
    )[locale],
    voce: [
      l("Dê nome a todo botão só com ícone: o aria-label do IconButton, obrigatório, vira o nome que o leitor de tela lê.", "Name every icon-only button: the IconButton aria-label, which is required, becomes the name the screen reader reads.", "Da nombre a todo botón con solo icono: el aria-label del IconButton, obligatorio, es el nombre que lee el lector de pantalla."),
      l("Escreva o texto alternativo das imagens que dizem algo; imagem só decorativa leva alt vazio.", "Write alt text for images that say something; a purely decorative image gets an empty alt.", "Escribe el texto alternativo de las imágenes que dicen algo; una imagen solo decorativa lleva alt vacío."),
      l("Mantenha um título de página (h1) e a ordem dos títulos sem pular nível.", "Keep one page heading (h1) and heading levels without skipping.", "Mantén un título de página (h1) y el orden de títulos sin saltar niveles."),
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
      "Todo controle do refy responde a quem usa: muda ao passar o mouse, marca o foco do teclado, afunda ao pressionar e avisa quando está desabilitado. Os estados vêm do próprio componente; a tela não precisa desenhar nenhum.",
      "Every refy control answers the person using it: it changes on hover, marks keyboard focus, sinks on press and shows when it is disabled. The states come from the component itself; the screen does not draw any.",
      "Todo control de refy responde a quien lo usa: cambia al pasar el mouse, marca el foco del teclado, se hunde al presionar y avisa cuando está deshabilitado. Los estados vienen del propio componente; la pantalla no dibuja ninguno.",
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
      "Densidade é quanto cabe na tela. O refy tem três níveis, e o tema escolhe um para o produto inteiro: botão, campo, chip, linha de tabela, de árvore e de lista mudam juntos, sem uma tela ficar apertada e a outra folgada.",
      "Density is how much fits on the screen. refy has three levels, and the theme picks one for the whole product: buttons, fields, chips, and table, tree and list rows change together, so no screen ends up cramped while another is loose.",
      "La densidad es cuánto cabe en la pantalla. refy tiene tres niveles, y el tema elige uno para todo el producto: botón, campo, chip y filas de tabla, árbol y lista cambian juntos, sin una pantalla apretada y otra holgada.",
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
const contentLocale = `import { LocaleProvider } from "@refy-design/web";

<LocaleProvider locale="pt-BR" messages={{ alertDialog: { confirm: "Continuar" } }}>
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
      l("Erro de campo fica no próprio campo, pela prop error do Input e dos outros controles de formulário: o refy marca o campo com aria-invalid e liga a mensagem a ele com aria-describedby. Mostre depois que a pessoa sai do campo, não a cada tecla.", "A field error stays on the field, through the error prop of Input and the other form controls: refy marks the field with aria-invalid and links the message to it with aria-describedby. Show it after the person leaves the field, not on every keystroke.", "El error de campo queda en el propio campo, con la prop error de Input y de los demás controles de formulario: refy marca el campo con aria-invalid y une el mensaje a él con aria-describedby. Muéstralo cuando la persona sale del campo, no a cada tecla."),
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
      "Os componentes trazem os próprios textos (Fechar, Carregando, Anterior, Próximo) em inglês, português e espanhol. O LocaleProvider escolhe o idioma e troca qualquer um deles por messages; para outro idioma, passe o objeto inteiro.",
      "Components bring their own text (Close, Loading, Previous, Next) in English, Portuguese and Spanish. LocaleProvider picks the language and swaps any of them through messages; for another language, pass the whole object.",
      "Los componentes traen sus propios textos (Cerrar, Cargando, Anterior, Siguiente) en inglés, portugués y español. LocaleProvider elige el idioma y cambia cualquiera de ellos con messages; para otro idioma, pasa el objeto completo.",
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

export const foundationTokens = [
  ...colorGroups.flatMap((g) => g.rows.map((r) => r.token)),
  ...spaceSteps.map((s) => `--space-${s}`),
  ...radiusRows.map((r) => r.token), "--control-radius", "--card-radius", "--field-height", "--card-padding", "--table-cell-padding",
  ...elevationRows.map((r) => r.token), ...layerRows.map(([token]) => token),
];

const pages: Record<FoundationTopic, (locale: Locale) => ReactNode> = {
  cor: colorPage, espaco: spacePage, densidade: densityPage, forma: shapePage, elevacao: elevationPage, estados: statesPage, acessibilidade: accessibilityPage, conteudo: contentPage,
};

/** Corpo de uma página dos Fundamentos. Rótulo, descrição e sumário ficam em SiteFoundationsMeta. */
export function FoundationBody({ topic, locale }: { topic: FoundationTopic; locale: Locale }) {
  return <>{pages[topic](locale)}</>;
}
