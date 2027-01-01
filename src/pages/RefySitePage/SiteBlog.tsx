import type { ReactNode } from "react";
import { CodeBlock, NavCard, Prose, SettingsSubnav } from "../../index";
import type { SettingsSubnavLinkProps } from "../../index";
import { Heading, SideNav, Toc } from "./SiteCatalog";
import { SiteTrail } from "./siteTrailLazy";
import { linkFamilies } from "./FamilyLinks";
import styles from "./RefySitePage.module.css";
import { htmlLang, localePath, useSiteLocale } from "./i18n";
import type { Locale } from "./i18n";
import { blogAuthor, blogHref, blogMeta, blogPublished, blogText, blogTopics } from "./SiteBlogMeta";
import type { BlogMeta, BlogTopic } from "./SiteBlogMeta";

export { blogAuthor, blogHref, blogMeta, blogPublished, blogText, blogTopics };
export type { BlogMeta, BlogTopic };
import { installCommands, packageName, packageVersion } from "./packageRelease";
import { cliCode, mcpSetup, mcpTools, storeLinks } from "./SiteAI";
import { a2uiCatalogId, a2uiInstallNative, a2uiInstallWeb, a2uiPieces, a2uiServerCode, a2uiWebCode } from "./SiteDocs";

// Blog (pedido de 18/12): artigos que respondem quem busca "design system para IA", "design system
// MCP" e "A2UI React". Os fatos vêm do código: descrições das ferramentas em
// tools/refy-agent/mcp-server.mjs, README, ai/instructions.md e packages/a2ui. Comandos e números
// são lidos de SiteAI e SiteDocs, para o artigo não desmentir a página de referência.


export interface BlogPost {
  label: string;
  description: string;
  /** Data de publicação (AAAA-MM-DD), que vai para a linha de autor e para o BlogPosting. */
  published: string;
  sections: Array<[string, string]>;
  body: ReactNode;
}


const code = (label: string, value: string, language?: string) => <CodeBlock label={label} language={language} code={value} wrap />;
const toolTable = (locale: Locale) => {
  const { head, tools } = mcpTools(locale);
  return (
    <table>
      <thead><tr><th>{head[0]}</th><th>{head[1]}</th></tr></thead>
      <tbody>{tools.map(([name, what]) => <tr key={name}><td className={styles.toolName}><code>{name}</code></td><td>{what}</td></tr>)}</tbody>
    </table>
  );
};
const section = (id: string, title: string, children: ReactNode) => <section id={id} key={id}><h2>{title}</h2>{children}</section>;
const post = ({ label, description }: BlogMeta, parts: Array<[string, string, ReactNode]>, published = blogPublished): BlogPost => ({
  label, description, published,
  sections: parts.map(([id, title]) => [id, title]),
  body: <>{parts.map(([id, title, children]) => section(id, title, children))}</>,
});

// Artigo 1: por que a IA erra a interface. Termos: "AI design system", "design system para IA".
const whyAi: Record<Locale, BlogPost> = {
  pt: post(blogMeta.pt["por-que-a-ia-erra-a-interface"],
    [
      ["onde-erra", "Onde a IA erra a interface", <>
        <p>Peça a mesma tela duas vezes a um agente de código e compare. O botão muda de tamanho, a cor da marca vira um hex parecido e o campo de data aparece com outro componente. O código compila e a tela abre. Quem acha o erro é quem olha a tela depois, às vezes o cliente.</p>
        <p>Os erros se repetem, e dá para dar nome a eles:</p>
        <ul>
          <li>prop que o componente não tem, ou prop obrigatória esquecida;</li>
          <li>valor que a prop não aceita;</li>
          <li><code>button</code>, <code>input</code> ou <code>select</code> crus onde o design system já tem componente;</li>
          <li>cor e fonte escritas à mão no CSS, fora do tema;</li>
          <li>import de um caminho interno do pacote, que quebra na próxima versão.</li>
        </ul>
        <p>Todos vêm do mesmo lugar: o agente não tinha onde conferir.</p>
      </>],
      ["memoria", "O agente escreve de memória", <>
        <p>O modelo aprendeu React lendo muito código. Ele sabe o formato de um botão em geral. Ele não sabe a API do seu botão, na versão instalada no seu projeto. Sem uma fonte para consultar, ele preenche o buraco com o que é provável. O provável compila e passa no lint, por isso o erro chega longe.</p>
        <p>Documentação escrita para pessoas ajuda pouco aqui. Ela mora em páginas com exemplos soltos, e o agente teria de achar a página certa, ler inteira e acertar a versão. Uma regra como "use sempre o token de cor" fica num texto que ninguém cobra.</p>
      </>],
      ["design-system-para-ia", "O que um design system para IA muda", <>
        <p>Um design system para IA guarda as mesmas regras num formato que o agente consulta, e tem uma ferramenta que diz não quando o código quebra uma delas. O Refy chama isso de <a href="/para-ias/design-system-agentico">design system agêntico</a>.</p>
        <p>No Refy, o pacote <code>{packageName}</code> traz o catálogo em JSON, <code>ai/catalog.json</code>, gerado das mesmas fontes da documentação. Cada família de componentes aparece lá com a descrição, como usar, as alternativas (a situação em que outra família serve melhor) e o estado de maturidade. Junto vêm um servidor MCP com onze ferramentas e uma CLI, a <code>refy-agent</code>, que faz as mesmas consultas no terminal.</p>
        <p>O catálogo acompanha a versão instalada. A ferramenta <code>refy_component</code> aceita a versão do pacote como parâmetro e, sem ela, lê a API da versão que o servidor traz. O agente lê a API do pacote que o projeto usa, e deixa de lado o exemplo antigo que viu em algum lugar.</p>
      </>],
      ["ciclo", "Consultar, escrever, conferir", <>
        <p>O ciclo que o Refy propõe ao agente tem quatro passos:</p>
        <ol>
          <li><code>refy_search</code>: o agente descreve a necessidade em português, inglês ou espanhol, por exemplo "confirmar antes de apagar", e recebe as famílias que servem, cada uma com o motivo, como usar, quando escolher outra e a linha de import.</li>
          <li><code>refy_component</code>: lê a API real da família escolhida, com props, tipos, obrigatórias, exemplos, teclado, maturidade e suporte a React Native.</li>
          <li>O agente escreve a tela.</li>
          <li><code>refy_validate</code>: confere o código contra a API e as regras da biblioteca. Volta uma lista de achados, cada um com linha, regra e correção. Lista vazia quer dizer que passou. O agente corrige e confere de novo antes de mostrar o resultado.</li>
        </ol>
        <p>O quarto passo é o que trava a lista do começo. Prop inexistente, valor fora da união, controle HTML cru, cor ou fonte literal e import interno viram achado com número de linha. O agente para de depender de lembrar a regra: a ferramenta mostra onde ela foi quebrada.</p>
        <p>A mesma conferência roda fora do agente. <code>refy-agent check</code> lê os arquivos que você passa e sai com erro quando acha problema, então entra no CI como qualquer teste. Exceção existe, mas é declarada em <code>refy-agent.config.json</code>, por arquivo e por regra, com motivo escrito, e continua aparecendo no relatório.</p>
      </>],
      ["tema", "Cor e fonte saem do tema", <>
        <p>O erro mais visível é a cor. O agente vê o azul da marca e escreve um hex parecido no CSS. Funciona até a marca mudar, ou até alguém ligar o modo escuro.</p>
        <p>No Refy, cor, fonte, raio, espaço e movimento moram num arquivo de tema. As telas usam os tokens desse arquivo, e o <code>refy_validate</code> aponta valor literal no lugar de token. Para criar o tema, o agente tem <code>refy_theme_generate</code>, que monta tema claro e escuro a partir de uma cor da marca, e <code>refy_theme_extract</code>, que lê cores, fontes e raios de um site público. O <code>refy_theme_validate</code> confere qualquer tema: token desconhecido, referência quebrada e contraste WCAG AA nos dois modos.</p>
        <p>Trocou o arquivo, todas as telas mudam, inclusive as que o agente escreveu. O passo a passo está em <a href="/docs/tema-por-arquivo">Tema por arquivo</a>.</p>
      </>],
      ["limites", "O que a conferência não pega", <>
        <p>A validação lê o código que recebe. Valor que vem de variável, spread ou expressão fica de fora, e a lista de arquivos que você passa é a cobertura. Ela também não testa fluxo: teclado, estados de erro e de vazio, texto longo e tela estreita continuam pedindo teste no navegador e alguém que conheça o produto.</p>
        <p>O Refy escreve esses limites no próprio pacote, em <code>ai/instructions.md</code>, para o agente dizer o que não conferiu. Família com maturidade <code>nao-avaliado</code> pode ser usada, mas o agente não deve apresentá-la como estável.</p>
      </>],
      ["comecar", "Por onde começar", <>
        <p>Conecte o servidor MCP do Refy ao seu agente. No Claude, no ChatGPT e no Gemini, o servidor remoto <code>{mcpSetup.remote}</code> funciona sem instalar nada. No Claude Code, no Codex e no Cursor, o servidor local vem no pacote. O passo a passo está no artigo <a href={blogHref("design-system-no-claude-code-cursor-e-codex-com-mcp")}>Como fazer o Claude Code, o Cursor e o Codex usarem o seu design system com MCP</a> e na página <a href="/para-ias/mcp">MCP</a>. Depois peça uma tela e confira se o agente chamou <code>refy_validate</code> no fim.</p>
        <p>Se o agente vai responder com interface em vez de código, o caminho é o A2UI: leia <a href={blogHref("interface-gerada-por-agente-com-a2ui-e-react")}>Interface gerada por agente com A2UI e React</a> ou abra o <a href="/para-ias/playground-a2ui">Playground A2UI</a>. Para instalar o pacote à mão, comece por <a href="/docs/primeiros-passos">Primeiros passos</a>.</p>
      </>],
    ],
  ),
  en: post(blogMeta.en["por-que-a-ia-erra-a-interface"],
    [
      ["onde-erra", "Where AI gets the UI wrong", <>
        <p>Ask a coding agent for the same screen twice and compare. The button changes size, the brand color turns into a hex that looks close, and the date field shows up as a different component. The code compiles and the screen loads. Whoever looks at the screen later finds the mistake, and sometimes that is a customer.</p>
        <p>The mistakes repeat, and they can be named:</p>
        <ul>
          <li>a prop the component does not have, or a required prop left out;</li>
          <li>a value the prop does not accept;</li>
          <li>raw <code>button</code>, <code>input</code> or <code>select</code> where the design system already has a component;</li>
          <li>color and font written by hand in CSS, outside the theme;</li>
          <li>an import from an internal package path, which breaks on the next release.</li>
        </ul>
        <p>They all come from the same place: the agent had nothing to check against.</p>
      </>],
      ["memoria", "The agent writes from memory", <>
        <p>The model learned React by reading a lot of code. It knows what a button looks like in general. It does not know the API of your button, in the version installed in your project. With nothing to look up, it fills the gap with what is likely. Likely code compiles and passes lint, so the mistake travels far.</p>
        <p>Documentation written for people helps little here. It lives in pages with scattered examples, and the agent would have to find the right page, read all of it and match the version. A rule like "always use the color token" sits in a paragraph nobody enforces.</p>
      </>],
      ["design-system-para-ia", "What an AI design system changes", <>
        <p>An AI design system keeps the same rules in a form the agent can query, plus a tool that says no when the code breaks one of them. Refy calls this an <a href="/para-ias/design-system-agentico">agentic design system</a>.</p>
        <p>In Refy, the <code>{packageName}</code> package ships a JSON catalog, <code>ai/catalog.json</code>, generated from the same sources as the docs. Every component family is in it with its description, how to use it, its alternatives (the situation where another family fits better) and its maturity state. Next to it come an MCP server with eleven tools and a CLI, <code>refy-agent</code>, that runs the same lookups in the terminal.</p>
        <p>The catalog follows the installed version. The <code>refy_component</code> tool takes the package version as a parameter and, without it, reads the API of the version the server ships. The agent reads the API of the package your project uses, and leaves aside the old example it saw somewhere.</p>
      </>],
      ["ciclo", "Look up, write, check", <>
        <p>The loop Refy gives the agent has four steps:</p>
        <ol>
          <li><code>refy_search</code>: the agent describes the need in English, Portuguese or Spanish, for example "confirm before deleting", and gets the families that fit, each with the reason, how to use it, when to pick another and the import line.</li>
          <li><code>refy_component</code>: reads the real API of the chosen family, with props, types, required ones, examples, keyboard behavior, maturity and React Native support.</li>
          <li>The agent writes the screen.</li>
          <li><code>refy_validate</code>: checks the code against the API and the library rules. It returns a list of findings, each with line, rule and fix. An empty list means it passed. The agent fixes and checks again before showing the result.</li>
        </ol>
        <p>The fourth step is what stops the list at the top. A prop that does not exist, a value outside the union, a raw HTML control, a literal color or font and an internal import each become a finding with a line number. The agent no longer depends on remembering the rule: the tool shows where it broke.</p>
        <p>The same check runs outside the agent. <code>refy-agent check</code> reads the files you pass and exits with an error when it finds a problem, so it goes into CI like any other test. Exceptions exist, but they are declared in <code>refy-agent.config.json</code>, per file and per rule, with a written reason, and they still show up in the report.</p>
      </>],
      ["tema", "Color and font come from the theme", <>
        <p>The most visible mistake is color. The agent sees the brand blue and writes a similar hex in CSS. It works until the brand changes, or until someone turns on dark mode.</p>
        <p>In Refy, color, font, radius, spacing and motion live in one theme file. Screens use that file's tokens, and <code>refy_validate</code> flags a literal value where a token belongs. To create the theme, the agent has <code>refy_theme_generate</code>, which builds light and dark themes from one brand color, and <code>refy_theme_extract</code>, which reads colors, fonts and radii from a public website. <code>refy_theme_validate</code> checks any theme for unknown tokens, broken references and WCAG AA contrast in both modes.</p>
        <p>Change the file and every screen changes, including the ones the agent wrote. The walkthrough is in <a href="/docs/tema-por-arquivo">Theming</a>.</p>
      </>],
      ["limites", "What the check does not catch", <>
        <p>Validation reads the code it gets. Values that come from a variable, a spread or an expression stay out, and the list of files you pass is the coverage. It does not test flows either: keyboard, error and empty states, long text and narrow screens still need a browser test and someone who knows the product.</p>
        <p>Refy writes these limits into the package itself, in <code>ai/instructions.md</code>, so the agent says what it did not check. A family with maturity <code>nao-avaliado</code> (not assessed) can be used, but the agent should not present it as stable.</p>
      </>],
      ["comecar", "Where to start", <>
        <p>Connect the Refy MCP server to your agent. In Claude, ChatGPT and Gemini, the remote server at <code>{mcpSetup.remote}</code> works with nothing to install. In Claude Code, Codex and Cursor, the local server ships in the package. The steps are in <a href={blogHref("design-system-no-claude-code-cursor-e-codex-com-mcp")}>How to make Claude Code, Cursor and Codex use your design system with MCP</a> and on the <a href="/para-ias/mcp">MCP</a> page. Then ask for a screen and check that the agent called <code>refy_validate</code> at the end.</p>
        <p>If the agent should answer with interface instead of code, the path is A2UI: read <a href={blogHref("interface-gerada-por-agente-com-a2ui-e-react")}>Agent-generated UI with A2UI and React</a> or open the <a href="/para-ias/playground-a2ui">A2UI Playground</a>. To install the package by hand, start with <a href="/docs/primeiros-passos">Getting started</a>.</p>
      </>],
    ],
  ),
  es: post(blogMeta.es["por-que-a-ia-erra-a-interface"],
    [
      ["onde-erra", "Dónde la IA se equivoca con la interfaz", <>
        <p>Pide la misma pantalla dos veces a un agente de código y compara. El botón cambia de tamaño, el color de la marca se vuelve un hex parecido y el campo de fecha aparece con otro componente. El código compila y la pantalla abre. Quien encuentra el error es quien mira la pantalla después, a veces el cliente.</p>
        <p>Los errores se repiten, y se les puede poner nombre:</p>
        <ul>
          <li>una prop que el componente no tiene, o una prop obligatoria olvidada;</li>
          <li>un valor que la prop no acepta;</li>
          <li><code>button</code>, <code>input</code> o <code>select</code> crudos donde el design system ya tiene componente;</li>
          <li>color y fuente escritos a mano en el CSS, fuera del tema;</li>
          <li>un import de una ruta interna del paquete, que se rompe en la próxima versión.</li>
        </ul>
        <p>Todos vienen del mismo lugar: el agente no tenía dónde revisar.</p>
      </>],
      ["memoria", "El agente escribe de memoria", <>
        <p>El modelo aprendió React leyendo mucho código. Sabe cómo es un botón en general. No sabe la API de tu botón, en la versión instalada en tu proyecto. Sin una fuente que consultar, llena el hueco con lo probable. Lo probable compila y pasa el lint, por eso el error llega lejos.</p>
        <p>La documentación escrita para personas ayuda poco aquí. Vive en páginas con ejemplos sueltos, y el agente tendría que encontrar la página correcta, leerla entera y acertar la versión. Una regla como "usa siempre el token de color" queda en un texto que nadie hace cumplir.</p>
      </>],
      ["design-system-para-ia", "Qué cambia un design system para IA", <>
        <p>Un design system para IA guarda las mismas reglas en un formato que el agente consulta, y tiene una herramienta que dice no cuando el código rompe alguna. Refy lo llama <a href="/para-ias/design-system-agentico">design system agéntico</a>.</p>
        <p>En Refy, el paquete <code>{packageName}</code> trae el catálogo en JSON, <code>ai/catalog.json</code>, generado de las mismas fuentes que la documentación. Cada familia de componentes aparece ahí con su descripción, cómo usarla, sus alternativas (la situación en la que otra familia sirve mejor) y su estado de madurez. Junto vienen un servidor MCP con once herramientas y una CLI, <code>refy-agent</code>, que hace las mismas consultas en la terminal.</p>
        <p>El catálogo sigue la versión instalada. La herramienta <code>refy_component</code> acepta la versión del paquete como parámetro y, sin ella, lee la API de la versión que trae el servidor. El agente lee la API del paquete que usa tu proyecto, y deja de lado el ejemplo viejo que vio en algún lugar.</p>
      </>],
      ["ciclo", "Consultar, escribir, revisar", <>
        <p>El ciclo que Refy le propone al agente tiene cuatro pasos:</p>
        <ol>
          <li><code>refy_search</code>: el agente describe la necesidad en español, inglés o portugués, por ejemplo "confirmar antes de borrar", y recibe las familias que sirven, cada una con el motivo, cómo usarla, cuándo elegir otra y la línea de import.</li>
          <li><code>refy_component</code>: lee la API real de la familia elegida, con props, tipos, obligatorias, ejemplos, teclado, madurez y soporte para React Native.</li>
          <li>El agente escribe la pantalla.</li>
          <li><code>refy_validate</code>: revisa el código contra la API y las reglas de la biblioteca. Devuelve una lista de hallazgos, cada uno con línea, regla y corrección. Lista vacía quiere decir que pasó. El agente corrige y revisa de nuevo antes de mostrar el resultado.</li>
        </ol>
        <p>El cuarto paso es el que frena la lista del principio. Una prop que no existe, un valor fuera de la unión, un control HTML crudo, un color o fuente literal y un import interno se vuelven hallazgos con número de línea. El agente deja de depender de acordarse de la regla: la herramienta muestra dónde se rompió.</p>
        <p>La misma revisión corre fuera del agente. <code>refy-agent check</code> lee los archivos que le pasas y sale con error cuando encuentra un problema, así que entra en el CI como cualquier prueba. Hay excepciones, pero se declaran en <code>refy-agent.config.json</code>, por archivo y por regla, con el motivo escrito, y siguen apareciendo en el informe.</p>
      </>],
      ["tema", "El color y la fuente salen del tema", <>
        <p>El error más visible es el color. El agente ve el azul de la marca y escribe un hex parecido en el CSS. Funciona hasta que la marca cambia, o hasta que alguien activa el modo oscuro.</p>
        <p>En Refy, color, fuente, radio, espacio y movimiento viven en un archivo de tema. Las pantallas usan los tokens de ese archivo, y <code>refy_validate</code> señala un valor literal donde va un token. Para crear el tema, el agente tiene <code>refy_theme_generate</code>, que arma tema claro y oscuro desde un color de la marca, y <code>refy_theme_extract</code>, que lee colores, fuentes y radios de un sitio público. <code>refy_theme_validate</code> revisa cualquier tema: token desconocido, referencia rota y contraste WCAG AA en los dos modos.</p>
        <p>Cambias el archivo y cambian todas las pantallas, también las que escribió el agente. El paso a paso está en <a href="/docs/tema-por-arquivo">Tema por archivo</a>.</p>
      </>],
      ["limites", "Lo que la revisión no atrapa", <>
        <p>La validación lee el código que recibe. Un valor que viene de una variable, un spread o una expresión queda fuera, y la lista de archivos que pasas es la cobertura. Tampoco prueba flujos: teclado, estados de error y vacío, texto largo y pantalla angosta siguen pidiendo una prueba en el navegador y alguien que conozca el producto.</p>
        <p>Refy escribe estos límites en el propio paquete, en <code>ai/instructions.md</code>, para que el agente diga lo que no revisó. Una familia con madurez <code>nao-avaliado</code> (sin evaluar) se puede usar, pero el agente no debe presentarla como estable.</p>
      </>],
      ["comecar", "Por dónde empezar", <>
        <p>Conecta el servidor MCP de Refy a tu agente. En Claude, ChatGPT y Gemini, el servidor remoto <code>{mcpSetup.remote}</code> funciona sin instalar nada. En Claude Code, Codex y Cursor, el servidor local viene en el paquete. El paso a paso está en <a href={blogHref("design-system-no-claude-code-cursor-e-codex-com-mcp")}>Cómo hacer que Claude Code, Cursor y Codex usen tu design system con MCP</a> y en la página <a href="/para-ias/mcp">MCP</a>. Después pide una pantalla y revisa que el agente haya llamado a <code>refy_validate</code> al final.</p>
        <p>Si el agente va a responder con interfaz en lugar de código, el camino es A2UI: lee <a href={blogHref("interface-gerada-por-agente-com-a2ui-e-react")}>Interfaz generada por agente con A2UI y React</a> o abre el <a href="/para-ias/playground-a2ui">Playground A2UI</a>. Para instalar el paquete a mano, empieza por <a href="/docs/primeiros-passos">Primeros pasos</a>.</p>
      </>],
    ],
  ),
};

// Artigo 2: MCP no Claude Code, no Cursor e no Codex. Termos: "design system MCP server",
// "design system for AI agents". Os comandos são os da página MCP (mcpSetup), com a versão do pacote.
const mcpHowTo: Record<Locale, BlogPost> = {
  pt: post(blogMeta.pt["design-system-no-claude-code-cursor-e-codex-com-mcp"],
    [
      ["por-que", "Por que ligar o design system ao agente por MCP", <>
        <p>MCP (Model Context Protocol) é o jeito padrão de um agente chamar ferramentas de fora. Com o servidor MCP do design system ligado, o agente para de escrever componente de memória. Ele pergunta qual componente serve, lê a API e manda o código para conferência antes de mostrar a tela.</p>
        <p>O pacote <code>{packageName}</code> já traz esse servidor, o <code>refy-mcp</code>. Ele lê o catálogo e os tokens que vêm no pacote instalado, então a resposta bate com a versão do seu projeto. Se o seu design system é o Refy com o seu arquivo de tema, o agente passa a usar os seus componentes e as suas cores. A ideia por trás disso está em <a href="/para-ias/design-system-agentico">O que é um design system agêntico</a>.</p>
      </>],
      ["antes", "Antes de começar", <>
        <p>Você precisa do Node e do <code>{packageName}</code> {packageVersion} ou mais. A validação usa o TypeScript do projeto:</p>
        {code("Terminal", "npm install --save-dev typescript", "bash")}
        <p>Com o pacote instalado, o servidor roda da pasta do projeto. Sem o pacote, o npx baixa a versão indicada no comando. Use a mesma versão do projeto, para o catálogo e a validação baterem. Se ainda não instalou, o caminho está em <a href="/docs/primeiros-passos">Primeiros passos</a>.</p>
      </>],
      ["claude-code", "Claude Code", <>
        <p>Na pasta do projeto, com o pacote instalado:</p>
        {code("Terminal", mcpSetup.add, "bash")}
        <p>Sem o pacote no projeto, fixe a versão:</p>
        {code("Terminal", mcpSetup.addPinned, "bash")}
        <p>Para ter também os atalhos do Refy, instale o plugin. Ele liga o servidor remoto e traz o atalho <code>refy-tela</code>, que acha o componente pela necessidade, escreve a tela com a API documentada e roda a conferência no fim:</p>
        {code("Claude Code", mcpSetup.pluginClaude)}
      </>],
      ["cursor", "Cursor", <>
        <p>O Cursor lê <code>mcpServers</code> em <code>.cursor/mcp.json</code>, na pasta do projeto. Crie o arquivo com:</p>
        {code(".cursor/mcp.json", mcpSetup.json, "json")}
        <p>O mesmo bloco serve para o Windsurf e para outros clientes que leem <code>mcpServers</code>. No Kiro, ele vai em <code>.kiro/settings/mcp.json</code>.</p>
      </>],
      ["codex", "Codex", <>
        <p>No terminal, com o Codex instalado:</p>
        {code("Terminal", mcpSetup.codexAdd, "bash")}
        <p>Ou direto no arquivo de configuração do Codex:</p>
        {code("~/.codex/config.toml", mcpSetup.codexToml, "toml")}
        <p>O plugin também existe para o Codex:</p>
        {code("Terminal", mcpSetup.pluginCodex, "bash")}
      </>],
      ["vscode", "VS Code", <>
        <p>O VS Code usa a chave <code>servers</code>, em <code>.vscode/mcp.json</code>:</p>
        {code(".vscode/mcp.json", mcpSetup.vscodeJson, "json")}
        <p>Em todos os clientes, o servidor fala por stdio. A variável <code>REFY_MCP_PROJECT</code> muda a pasta que o <code>refy_validate</code> lê; sem ela, vale a pasta onde o cliente abriu o servidor.</p>
      </>],
      ["testar", "Testar com um pedido", <>
        <p>Abra o agente na pasta do projeto e peça uma tela:</p>
        <blockquote><p>{mcpTools("pt").prompt}</p></blockquote>
        <p>O agente chama <code>refy_search</code> e <code>refy_component</code> antes de escrever e <code>refy_validate</code> depois. Se ele escrever direto, sem consultar, peça de novo citando as ferramentas pelo nome. Lista de achados vazia no fim quer dizer que o código passou pelas regras da biblioteca.</p>
      </>],
      ["ferramentas", "As onze ferramentas do servidor MCP do design system", <>
        <p>Cada ferramenta tem uma tarefa e diz, na própria descrição, quando chamar outra:</p>
        {toolTable("pt")}
        <p>O servidor remoto, em <code>{mcpSetup.remote}</code>, tem todas menos <code>refy_compare</code>, que só existe no servidor local, porque lê capturas de tela da sua máquina.</p>
      </>],
      ["sem-mcp", "Sem MCP e no CI", <>
        <p>As mesmas consultas rodam no terminal com a <code>refy-agent</code>, que vem no pacote. Serve para agente sem MCP e para o CI:</p>
        {code("Terminal", cliCode.pt, "bash")}
        <p><code>check</code> sai com erro quando acha problema. Sem argumento, ele lê os arquivos de <code>include</code> em <code>refy-agent.config.json</code>. Mais na página <a href="/para-ias/cli">CLI</a>.</p>
      </>],
      ["limites", "Limites", <>
        <p>O servidor lê só o que vem no pacote instalado e o que o agente manda. Ele não escreve no projeto e não chama modelo de IA. Só <code>refy_theme_extract</code>, <code>refy_translate</code> e <code>refy_audit</code> com <code>url</code> acessam a rede, e só o endereço público que você passou. A validação não confere valor vindo de variável, spread ou expressão, e teste de fluxo e revisão visual continuam com você.</p>
        <p>Para entender por que esse ciclo evita os erros mais comuns, leia <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por que a IA erra a interface</a>. Para o agente mandar a tela pronta em vez de código, veja <a href={blogHref("interface-gerada-por-agente-com-a2ui-e-react")}>Interface gerada por agente com A2UI e React</a> e o <a href="/para-ias/playground-a2ui">Playground A2UI</a>. Todos os clientes, inclusive Claude, ChatGPT e Gemini na web, estão em <a href="/para-ias/mcp">MCP</a>.</p>
      </>],
    ],
  ),
  en: post(blogMeta.en["design-system-no-claude-code-cursor-e-codex-com-mcp"],
    [
      ["por-que", "Why connect your design system to the agent over MCP", <>
        <p>MCP (Model Context Protocol) is the standard way for an agent to call outside tools. With a design system MCP server connected, the agent stops writing components from memory. It asks which component fits, reads the API and sends the code to be checked before it shows you the screen.</p>
        <p>The <code>{packageName}</code> package already ships that server, <code>refy-mcp</code>. It reads the catalog and tokens from the installed package, so its answers match the version in your project. If your design system is Refy with your own theme file, the agent starts using your components and your colors. The idea behind it is in <a href="/para-ias/design-system-agentico">What an agentic design system is</a>.</p>
      </>],
      ["antes", "Before you start", <>
        <p>You need Node and <code>{packageName}</code> {packageVersion} or later. Validation uses the project's TypeScript:</p>
        {code("Terminal", "npm install --save-dev typescript", "bash")}
        <p>With the package installed, the server runs from the project folder. Without it, npx downloads the version named in the command. Use your project's version, so the catalog and the validation match it. If you have not installed it yet, see <a href="/docs/primeiros-passos">Getting started</a>.</p>
      </>],
      ["claude-code", "Claude Code", <>
        <p>From the project folder, with the package installed:</p>
        {code("Terminal", mcpSetup.add, "bash")}
        <p>Without the package in the project, pin the version:</p>
        {code("Terminal", mcpSetup.addPinned, "bash")}
        <p>For the Refy shortcuts too, install the plugin. It connects the remote server and adds the <code>refy-tela</code> shortcut, which finds the component by need, writes the screen with the documented API and runs the check at the end:</p>
        {code("Claude Code", mcpSetup.pluginClaude)}
      </>],
      ["cursor", "Cursor", <>
        <p>Cursor reads <code>mcpServers</code> from <code>.cursor/mcp.json</code> in the project folder. Create the file with:</p>
        {code(".cursor/mcp.json", mcpSetup.json, "json")}
        <p>The same block works in Windsurf and other clients that read <code>mcpServers</code>. In Kiro it goes in <code>.kiro/settings/mcp.json</code>.</p>
      </>],
      ["codex", "Codex", <>
        <p>In the terminal, with Codex installed:</p>
        {code("Terminal", mcpSetup.codexAdd, "bash")}
        <p>Or straight in the Codex config file:</p>
        {code("~/.codex/config.toml", mcpSetup.codexToml, "toml")}
        <p>The plugin exists for Codex as well:</p>
        {code("Terminal", mcpSetup.pluginCodex, "bash")}
      </>],
      ["vscode", "VS Code", <>
        <p>VS Code uses the <code>servers</code> key, in <code>.vscode/mcp.json</code>:</p>
        {code(".vscode/mcp.json", mcpSetup.vscodeJson, "json")}
        <p>In every client the server talks over stdio. The <code>REFY_MCP_PROJECT</code> variable changes the folder <code>refy_validate</code> reads; without it, the folder where the client started the server is used.</p>
      </>],
      ["testar", "Test it with a request", <>
        <p>Open the agent in the project folder and ask for a screen:</p>
        <blockquote><p>{mcpTools("en").prompt}</p></blockquote>
        <p>The agent calls <code>refy_search</code> and <code>refy_component</code> before writing and <code>refy_validate</code> after. If it writes straight away, without looking anything up, ask again and name the tools. An empty list of findings at the end means the code passed the library rules.</p>
      </>],
      ["ferramentas", "The eleven tools of the design system MCP server", <>
        <p>Each tool has one job, and its own description says when to call another one:</p>
        {toolTable("en")}
        <p>The remote server, at <code>{mcpSetup.remote}</code>, has all but <code>refy_compare</code>, which exists only in the local server, because it reads screenshots from your machine.</p>
      </>],
      ["sem-mcp", "Without MCP, and in CI", <>
        <p>The same lookups run in the terminal with <code>refy-agent</code>, which ships in the package. Use it for agents without MCP and for CI:</p>
        {code("Terminal", cliCode.en, "bash")}
        <p><code>check</code> exits with an error when it finds a problem. With no arguments it reads the files listed in <code>include</code> in <code>refy-agent.config.json</code>. More on the <a href="/para-ias/cli">CLI</a> page.</p>
      </>],
      ["limites", "Limits", <>
        <p>The server reads only what ships in the installed package and what the agent sends. It does not write to the project and does not call an AI model. Only <code>refy_theme_extract</code>, <code>refy_translate</code> and <code>refy_audit</code> with <code>url</code> use the network, and only for the public address you gave them. Validation does not check values that come from a variable, a spread or an expression, and flow tests and visual review are still on you.</p>
        <p>To see why this loop prevents the usual mistakes, read <a href={blogHref("por-que-a-ia-erra-a-interface")}>Why AI gets your UI wrong</a>. To have the agent send a finished screen instead of code, see <a href={blogHref("interface-gerada-por-agente-com-a2ui-e-react")}>Agent-generated UI with A2UI and React</a> and the <a href="/para-ias/playground-a2ui">A2UI Playground</a>. Every client, including Claude, ChatGPT and Gemini on the web, is on the <a href="/para-ias/mcp">MCP</a> page.</p>
      </>],
    ],
  ),
  es: post(blogMeta.es["design-system-no-claude-code-cursor-e-codex-com-mcp"],
    [
      ["por-que", "Por qué conectar el design system al agente por MCP", <>
        <p>MCP (Model Context Protocol) es la forma estándar de que un agente llame herramientas externas. Con el servidor MCP del design system conectado, el agente deja de escribir componentes de memoria. Pregunta qué componente sirve, lee la API y manda el código a revisar antes de mostrarte la pantalla.</p>
        <p>El paquete <code>{packageName}</code> ya trae ese servidor, <code>refy-mcp</code>. Lee el catálogo y los tokens del paquete instalado, así que la respuesta coincide con la versión de tu proyecto. Si tu design system es Refy con tu archivo de tema, el agente pasa a usar tus componentes y tus colores. La idea detrás está en <a href="/para-ias/design-system-agentico">Qué es un design system agéntico</a>.</p>
      </>],
      ["antes", "Antes de empezar", <>
        <p>Necesitas Node y <code>{packageName}</code> {packageVersion} o superior. La validación usa el TypeScript del proyecto:</p>
        {code("Terminal", "npm install --save-dev typescript", "bash")}
        <p>Con el paquete instalado, el servidor corre desde la carpeta del proyecto. Sin el paquete, npx descarga la versión indicada en el comando. Usa la misma versión del proyecto, para que el catálogo y la validación coincidan. Si todavía no lo instalaste, mira <a href="/docs/primeiros-passos">Primeros pasos</a>.</p>
      </>],
      ["claude-code", "Claude Code", <>
        <p>En la carpeta del proyecto, con el paquete instalado:</p>
        {code("Terminal", mcpSetup.add, "bash")}
        <p>Sin el paquete en el proyecto, fija la versión:</p>
        {code("Terminal", mcpSetup.addPinned, "bash")}
        <p>Para tener también los atajos de Refy, instala el plugin. Conecta el servidor remoto y trae el atajo <code>refy-tela</code>, que encuentra el componente por necesidad, escribe la pantalla con la API documentada y ejecuta la revisión al final:</p>
        {code("Claude Code", mcpSetup.pluginClaude)}
      </>],
      ["cursor", "Cursor", <>
        <p>Cursor lee <code>mcpServers</code> en <code>.cursor/mcp.json</code>, en la carpeta del proyecto. Crea el archivo con:</p>
        {code(".cursor/mcp.json", mcpSetup.json, "json")}
        <p>El mismo bloque sirve para Windsurf y otros clientes que leen <code>mcpServers</code>. En Kiro va en <code>.kiro/settings/mcp.json</code>.</p>
      </>],
      ["codex", "Codex", <>
        <p>En la terminal, con Codex instalado:</p>
        {code("Terminal", mcpSetup.codexAdd, "bash")}
        <p>O directo en el archivo de configuración de Codex:</p>
        {code("~/.codex/config.toml", mcpSetup.codexToml, "toml")}
        <p>El plugin también existe para Codex:</p>
        {code("Terminal", mcpSetup.pluginCodex, "bash")}
      </>],
      ["vscode", "VS Code", <>
        <p>VS Code usa la clave <code>servers</code>, en <code>.vscode/mcp.json</code>:</p>
        {code(".vscode/mcp.json", mcpSetup.vscodeJson, "json")}
        <p>En todos los clientes el servidor habla por stdio. La variable <code>REFY_MCP_PROJECT</code> cambia la carpeta que lee <code>refy_validate</code>; sin ella, vale la carpeta donde el cliente abrió el servidor.</p>
      </>],
      ["testar", "Probar con un pedido", <>
        <p>Abre el agente en la carpeta del proyecto y pide una pantalla:</p>
        <blockquote><p>{mcpTools("es").prompt}</p></blockquote>
        <p>El agente llama a <code>refy_search</code> y <code>refy_component</code> antes de escribir y a <code>refy_validate</code> después. Si escribe directo, sin consultar, pídelo de nuevo nombrando las herramientas. Una lista de hallazgos vacía al final quiere decir que el código pasó las reglas de la biblioteca.</p>
      </>],
      ["ferramentas", "Las once herramientas del servidor MCP del design system", <>
        <p>Cada herramienta tiene una tarea, y su propia descripción dice cuándo llamar a otra:</p>
        {toolTable("es")}
        <p>El servidor remoto, en <code>{mcpSetup.remote}</code>, tiene todas menos <code>refy_compare</code>, que existe solo en el servidor local, porque lee capturas de pantalla de tu máquina.</p>
      </>],
      ["sem-mcp", "Sin MCP y en el CI", <>
        <p>Las mismas consultas corren en la terminal con <code>refy-agent</code>, que viene en el paquete. Sirve para agentes sin MCP y para el CI:</p>
        {code("Terminal", cliCode.es, "bash")}
        <p><code>check</code> sale con error cuando encuentra un problema. Sin argumentos, lee los archivos de <code>include</code> en <code>refy-agent.config.json</code>. Más en la página <a href="/para-ias/cli">CLI</a>.</p>
      </>],
      ["limites", "Límites", <>
        <p>El servidor lee solo lo que viene en el paquete instalado y lo que manda el agente. No escribe en el proyecto y no llama a un modelo de IA. Solo <code>refy_theme_extract</code>, <code>refy_translate</code> y <code>refy_audit</code> con <code>url</code> usan la red, y solo con la dirección pública que les diste. La validación no revisa valores que vienen de una variable, un spread o una expresión, y las pruebas de flujo y la revisión visual siguen a tu cargo.</p>
        <p>Para ver por qué este ciclo evita los errores de siempre, lee <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por qué la IA se equivoca con la interfaz</a>. Para que el agente mande la pantalla lista en lugar de código, mira <a href={blogHref("interface-gerada-por-agente-com-a2ui-e-react")}>Interfaz generada por agente con A2UI y React</a> y el <a href="/para-ias/playground-a2ui">Playground A2UI</a>. Todos los clientes, también Claude, ChatGPT y Gemini en la web, están en <a href="/para-ias/mcp">MCP</a>.</p>
      </>],
    ],
  ),
};

// Artigo 3: A2UI e React. Termos: "A2UI React", "agent generated UI". A mensagem de exemplo passa
// pelo createRefyValidator de packages/a2ui (conferido em 18/12).
const a2uiExample = (ids: { surface: string; title: string; name: string; book: string }, text: { title: string; name: string; book: string; event: string }) => `{
  "version": "1.0",
  "createSurface": {
    "surfaceId": "${ids.surface}",
    "catalogId": "${a2uiCatalogId}",
    "dataModel": { "${ids.name}": "" },
    "components": [
      { "id": "root", "component": "Card", "child": "col" },
      { "id": "col", "component": "Column", "children": ["${ids.title}", "${ids.name}", "${ids.book}"] },
      { "id": "${ids.title}", "component": "Text", "text": "## ${text.title}" },
      { "id": "${ids.name}", "component": "TextField", "label": "${text.name}", "value": { "@path": "/${ids.name}" } },
      { "id": "${ids.book}", "component": "Button", "variant": "primary", "child": "${ids.book}_label",
        "action": { "event": { "name": "${text.event}", "context": { "${ids.name}": { "@path": "/${ids.name}" } } } } },
      { "id": "${ids.book}_label", "component": "Text", "text": "${text.book}" }
    ]
  }
}`;
const examples: Record<Locale, string> = {
  pt: a2uiExample({ surface: "visita", title: "titulo", name: "nome", book: "agendar" }, { title: "Agendar visita", name: "Seu nome", book: "Agendar", event: "agendar_visita" }),
  en: a2uiExample({ surface: "visit", title: "title", name: "name", book: "book" }, { title: "Book a visit", name: "Your name", book: "Book", event: "book_visit" }),
  es: a2uiExample({ surface: "visita", title: "titulo", name: "nombre", book: "agendar" }, { title: "Agendar visita", name: "Tu nombre", book: "Agendar", event: "agendar_visita" }),
};
const pieces = a2uiPieces.join(", ");
const a2uiArticle: Record<Locale, BlogPost> = {
  pt: post(blogMeta.pt["interface-gerada-por-agente-com-a2ui-e-react"],
    [
      ["quando", "Quando o agente responde com interface", <>
        <p>Na maior parte do tempo, o agente escreve o código da tela e alguém revisa antes de publicar. Há casos em que a tela nasce no meio da conversa: o assistente de uma loja monta o formulário do pedido, o de uma imobiliária mostra os horários livres para visita. Esse código ninguém revisa antes, porque ele nem existe. O agente manda a descrição da tela, e o app desenha na hora.</p>
        <p>O risco muda de lugar. Se o agente mandasse HTML e CSS, cada resposta traria uma aparência própria, e o app rodaria o que o modelo escreveu. A interface gerada por agente precisa de um limite: o agente escolhe peças de uma lista que o app conhece, e o app decide como cada peça aparece.</p>
      </>],
      ["a2ui", "O que é o A2UI", <>
        <p>A2UI é um protocolo aberto (<a href="https://a2ui.org">a2ui.org</a>) para o agente descrever interface em mensagens JSON. O app tem um catálogo de peças, e o agente só usa as peças desse catálogo, com as props que cada uma declara.</p>
        <p>O <code>@refy-design/a2ui</code> é um catálogo A2UI 1.0 feito com os componentes do Refy. O id do catálogo é <code>{a2uiCatalogId}</code>. São {a2uiPieces.length} peças, com os esquemas do catálogo básico v1 do A2UI: {pieces}. O pacote é experimental (0.x): as bibliotecas do A2UI estão fixas na 0.15.0, e a API pode mudar entre versões menores.</p>
      </>],
      ["mensagens", "As mensagens que o agente manda", <>
        <p>A tela inteira sai de poucas mensagens:</p>
        <ul>
          <li><code>createSurface</code> cria a tela, com o id do catálogo, o modelo de dados e a lista de peças;</li>
          <li><code>updateComponents</code> troca peças pelo id;</li>
          <li><code>updateDataModel</code> muda um dado sem redesenhar a tela.</li>
        </ul>
        <p>Um formulário de visita com um campo e um botão fica assim:</p>
        {code("A2UI", examples.pt, "json")}
        <p>O campo lê e escreve <code>/nome</code> no modelo de dados. Quando a pessoa toca no botão, o app devolve ao agente a ação <code>agendar_visita</code> com o nome preenchido. O agente responde com outra mensagem, por exemplo um <code>updateComponents</code> que troca o formulário pela confirmação.</p>
      </>],
      ["react", "Desenhar a interface gerada por agente em React", <>
        <p>Na web, instale o pacote com o renderizador React do A2UI:</p>
        {code("Terminal", a2uiInstallWeb, "bash")}
        <p>Depois crie o processador, entregue a ele as mensagens do agente e desenhe a superfície dentro do <code>ThemeProvider</code>:</p>
        {code("Screen.tsx", a2uiWebCode("Mande a ação (nome, surfaceId, contexto resolvido) de volta ao agente."), "tsx")}
        <p>O callback do processador recebe cada ação da tela. É ali que o app conversa com o agente: manda a ação, recebe novas mensagens e passa de novo para <code>processMessages</code>.</p>
      </>],
      ["tema", "O tema fica com o app", <>
        <p>O A2UI 1.0 não manda tema no <code>createSurface</code>. A aparência vem do <code>ThemeProvider</code> em volta da superfície. As mesmas mensagens seguem qualquer tema do Refy e o modo claro ou escuro, e o agente não tem como mandar uma cor fora da marca. Para trocar a aparência, troque o arquivo de tema, como em <a href="/docs/tema-por-arquivo">Tema por arquivo</a>.</p>
      </>],
      ["react-native", "O mesmo no React Native", <>
        <p>No app, o processador e a superfície vêm de <code>@refy-design/a2ui/native</code>, dentro do <code>RefyProvider</code>, com o mesmo JSON de tema da web:</p>
        {code("Terminal", a2uiInstallNative, "bash")}
        <p>Cada plataforma instala só o próprio renderizador: <code>@a2ui/react</code> e <code>react-dom</code> são dependências opcionais, e o app React Native não as recebe. As mesmas mensagens desenham as mesmas peças na web e no celular.</p>
      </>],
      ["servidor", "Conferir as mensagens no servidor", <>
        <p><code>@refy-design/a2ui/definition</code> tem o catálogo sem React e sem DOM. Use no servidor do app para conferir as mensagens do agente antes de elas chegarem à tela, com as mesmas regras do renderizador:</p>
        {code("server.ts", a2uiServerCode("lança A2uiValidationError em mensagem inválida"), "ts")}
        <p>Peça fora do catálogo, como <code>AudioPlayer</code>, é recusada com <code>A2uiValidationError</code>, e nada é desenhado. Peças que um <code>updateComponents</code> tira da árvore ficam guardadas, porque o A2UI 1.0 não tem mensagem para apagar peça.</p>
      </>],
      ["testar", "Testar sem escrever código", <>
        <p>O <a href="/para-ias/playground-a2ui">Playground A2UI</a> mostra o catálogo em uso. A aba Cenários toca conversas gravadas (buscar apartamentos, fazer um pedido, agendar visita), com as mensagens entre o agente e o app ao lado. A aba Editor redesenha a tela a cada mensagem que você muda. A aba Com a sua IA copia uma instrução com o catálogo do Refy e as regras do A2UI 1.0: você cola no Claude, no ChatGPT ou no Gemini, escreve o pedido e cola a resposta de volta. A tela aparece, ou o erro diz o que a IA errou.</p>
        <p>Instalação completa e requisitos estão em <a href="/docs/a2ui">A2UI nas Docs</a>. Se o agente vai escrever código de tela em vez de mandar mensagens, o caminho é o servidor MCP: veja <a href={blogHref("design-system-no-claude-code-cursor-e-codex-com-mcp")}>Como fazer o Claude Code, o Cursor e o Codex usarem o seu design system com MCP</a>. O conceito por trás dos dois caminhos está em <a href="/para-ias/design-system-agentico">O que é um design system agêntico</a> e em <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por que a IA erra a interface</a>. Para começar pelo pacote web, veja <a href="/docs/primeiros-passos">Primeiros passos</a>.</p>
      </>],
    ],
  ),
  en: post(blogMeta.en["interface-gerada-por-agente-com-a2ui-e-react"],
    [
      ["quando", "When the agent answers with interface", <>
        <p>Most of the time, the agent writes the screen's code and someone reviews it before it ships. In some cases the screen is born mid-conversation: a store's assistant builds the order form, a real estate assistant shows the free slots for a visit. Nobody reviews that code first, because it does not exist. The agent sends a description of the screen, and the app draws it on the spot.</p>
        <p>The risk moves. If the agent sent HTML and CSS, every answer would bring its own look, and the app would run whatever the model wrote. Agent-generated UI needs a boundary: the agent picks pieces from a list the app knows, and the app decides how each piece looks.</p>
      </>],
      ["a2ui", "What A2UI is", <>
        <p>A2UI is an open protocol (<a href="https://a2ui.org">a2ui.org</a>) for an agent to describe interface in JSON messages. The app has a catalog of pieces, and the agent uses only the pieces in that catalog, with the props each one declares.</p>
        <p><code>@refy-design/a2ui</code> is an A2UI 1.0 catalog built from Refy components. Its catalog id is <code>{a2uiCatalogId}</code>. It has {a2uiPieces.length} pieces, using the A2UI basic catalog v1 schemas: {pieces}. The package is experimental (0.x): the A2UI libraries are pinned at 0.15.0, and the API may change between minor versions.</p>
      </>],
      ["mensagens", "The messages the agent sends", <>
        <p>A whole screen comes from a few messages:</p>
        <ul>
          <li><code>createSurface</code> creates the screen, with the catalog id, the data model and the list of pieces;</li>
          <li><code>updateComponents</code> replaces pieces by id;</li>
          <li><code>updateDataModel</code> changes data without redrawing the screen.</li>
        </ul>
        <p>A visit form with one field and one button looks like this:</p>
        {code("A2UI", examples.en, "json")}
        <p>The field reads and writes <code>/name</code> in the data model. When the person taps the button, the app sends the agent the <code>book_visit</code> action with the name filled in. The agent answers with another message, for example an <code>updateComponents</code> that swaps the form for a confirmation.</p>
      </>],
      ["react", "Render agent-generated UI in React", <>
        <p>On the web, install the package with the A2UI React renderer:</p>
        {code("Terminal", a2uiInstallWeb, "bash")}
        <p>Then create the processor, hand it the agent's messages and draw the surface inside <code>ThemeProvider</code>:</p>
        {code("Screen.tsx", a2uiWebCode("Send the action (name, surfaceId, resolved context) back to your agent."), "tsx")}
        <p>The processor callback gets every action from the screen. That is where the app talks to the agent: it sends the action, gets new messages and passes them to <code>processMessages</code> again.</p>
      </>],
      ["tema", "The theme stays with the app", <>
        <p>A2UI 1.0 does not carry a theme in <code>createSurface</code>. The look comes from the <code>ThemeProvider</code> around the surface. The same messages follow any Refy theme and light or dark mode, and the agent has no way to send a color outside the brand. To change the look, change the theme file, as in <a href="/docs/tema-por-arquivo">Theming</a>.</p>
      </>],
      ["react-native", "The same in React Native", <>
        <p>In the app, the processor and the surface come from <code>@refy-design/a2ui/native</code>, inside <code>RefyProvider</code>, with the same theme JSON as the web:</p>
        {code("Terminal", a2uiInstallNative, "bash")}
        <p>Each platform installs only its own renderer: <code>@a2ui/react</code> and <code>react-dom</code> are optional peers, so a React Native app does not get them. The same messages draw the same pieces on the web and on the phone.</p>
      </>],
      ["servidor", "Check the messages on the server", <>
        <p><code>@refy-design/a2ui/definition</code> holds the catalog without React or the DOM. Use it on your app's server to check the agent's messages before they reach the screen, with the same rules as the renderer:</p>
        {code("server.ts", a2uiServerCode("throws A2uiValidationError on a bad message"), "ts")}
        <p>A piece outside the catalog, such as <code>AudioPlayer</code>, is rejected with <code>A2uiValidationError</code>, and nothing is drawn. Pieces that an <code>updateComponents</code> removes from the tree are kept, because A2UI 1.0 has no message to delete a piece.</p>
      </>],
      ["testar", "Try it without writing code", <>
        <p>The <a href="/para-ias/playground-a2ui">A2UI Playground</a> shows the catalog at work. The Scenarios tab plays recorded conversations (find apartments, place an order, book a visit), with the messages between agent and app on the side. The Editor tab redraws the screen on every message you change. The With your AI tab copies an instruction with the Refy catalog and the A2UI 1.0 rules: paste it into Claude, ChatGPT or Gemini, write your request and paste the answer back. The screen shows up, or the error says what the AI got wrong.</p>
        <p>Full install steps and requirements are in <a href="/docs/a2ui">A2UI in the Docs</a>. If the agent should write screen code instead of sending messages, the path is the MCP server: see <a href={blogHref("design-system-no-claude-code-cursor-e-codex-com-mcp")}>How to make Claude Code, Cursor and Codex use your design system with MCP</a>. The idea behind both paths is in <a href="/para-ias/design-system-agentico">What an agentic design system is</a> and in <a href={blogHref("por-que-a-ia-erra-a-interface")}>Why AI gets your UI wrong</a>. To start with the web package, see <a href="/docs/primeiros-passos">Getting started</a>.</p>
      </>],
    ],
  ),
  es: post(blogMeta.es["interface-gerada-por-agente-com-a2ui-e-react"],
    [
      ["quando", "Cuando el agente responde con interfaz", <>
        <p>La mayor parte del tiempo, el agente escribe el código de la pantalla y alguien lo revisa antes de publicar. Hay casos en los que la pantalla nace en medio de la conversación: el asistente de una tienda arma el formulario del pedido, el de una inmobiliaria muestra los horarios libres para una visita. Ese código nadie lo revisa antes, porque ni existe. El agente manda la descripción de la pantalla, y la app la dibuja en el momento.</p>
        <p>El riesgo cambia de lugar. Si el agente mandara HTML y CSS, cada respuesta traería un aspecto propio, y la app ejecutaría lo que escribió el modelo. La interfaz generada por agente necesita un límite: el agente elige piezas de una lista que la app conoce, y la app decide cómo se ve cada pieza.</p>
      </>],
      ["a2ui", "Qué es A2UI", <>
        <p>A2UI es un protocolo abierto (<a href="https://a2ui.org">a2ui.org</a>) para que el agente describa interfaz en mensajes JSON. La app tiene un catálogo de piezas, y el agente solo usa las piezas de ese catálogo, con las props que declara cada una.</p>
        <p><code>@refy-design/a2ui</code> es un catálogo A2UI 1.0 hecho con los componentes de Refy. El id del catálogo es <code>{a2uiCatalogId}</code>. Son {a2uiPieces.length} piezas, con los esquemas del catálogo básico v1 de A2UI: {pieces}. El paquete es experimental (0.x): las bibliotecas de A2UI están fijas en la 0.15.0, y la API puede cambiar entre versiones menores.</p>
      </>],
      ["mensagens", "Los mensajes que manda el agente", <>
        <p>Una pantalla entera sale de pocos mensajes:</p>
        <ul>
          <li><code>createSurface</code> crea la pantalla, con el id del catálogo, el modelo de datos y la lista de piezas;</li>
          <li><code>updateComponents</code> cambia piezas por id;</li>
          <li><code>updateDataModel</code> cambia un dato sin redibujar la pantalla.</li>
        </ul>
        <p>Un formulario de visita con un campo y un botón queda así:</p>
        {code("A2UI", examples.es, "json")}
        <p>El campo lee y escribe <code>/nombre</code> en el modelo de datos. Cuando la persona toca el botón, la app le devuelve al agente la acción <code>agendar_visita</code> con el nombre completado. El agente responde con otro mensaje, por ejemplo un <code>updateComponents</code> que cambia el formulario por la confirmación.</p>
      </>],
      ["react", "Dibujar la interfaz generada por agente en React", <>
        <p>En la web, instala el paquete con el renderizador React de A2UI:</p>
        {code("Terminal", a2uiInstallWeb, "bash")}
        <p>Después crea el procesador, entrégale los mensajes del agente y dibuja la superficie dentro del <code>ThemeProvider</code>:</p>
        {code("Screen.tsx", a2uiWebCode("Manda la acción (nombre, surfaceId, contexto resuelto) de vuelta al agente."), "tsx")}
        <p>El callback del procesador recibe cada acción de la pantalla. Ahí la app conversa con el agente: manda la acción, recibe mensajes nuevos y los pasa otra vez a <code>processMessages</code>.</p>
      </>],
      ["tema", "El tema queda en la app", <>
        <p>A2UI 1.0 no manda tema en <code>createSurface</code>. El aspecto viene del <code>ThemeProvider</code> alrededor de la superficie. Los mismos mensajes siguen cualquier tema de Refy y el modo claro u oscuro, y el agente no tiene cómo mandar un color fuera de la marca. Para cambiar el aspecto, cambia el archivo de tema, como en <a href="/docs/tema-por-arquivo">Tema por archivo</a>.</p>
      </>],
      ["react-native", "Lo mismo en React Native", <>
        <p>En la app, el procesador y la superficie vienen de <code>@refy-design/a2ui/native</code>, dentro del <code>RefyProvider</code>, con el mismo JSON de tema de la web:</p>
        {code("Terminal", a2uiInstallNative, "bash")}
        <p>Cada plataforma instala solo su propio renderizador: <code>@a2ui/react</code> y <code>react-dom</code> son dependencias opcionales, y la app React Native no las recibe. Los mismos mensajes dibujan las mismas piezas en la web y en el celular.</p>
      </>],
      ["servidor", "Revisar los mensajes en el servidor", <>
        <p><code>@refy-design/a2ui/definition</code> tiene el catálogo sin React y sin DOM. Úsalo en el servidor de la app para revisar los mensajes del agente antes de que lleguen a la pantalla, con las mismas reglas del renderizador:</p>
        {code("server.ts", a2uiServerCode("lanza A2uiValidationError con un mensaje inválido"), "ts")}
        <p>Una pieza fuera del catálogo, como <code>AudioPlayer</code>, se rechaza con <code>A2uiValidationError</code>, y no se dibuja nada. Las piezas que un <code>updateComponents</code> saca del árbol se guardan, porque A2UI 1.0 no tiene mensaje para borrar una pieza.</p>
      </>],
      ["testar", "Probar sin escribir código", <>
        <p>El <a href="/para-ias/playground-a2ui">Playground A2UI</a> muestra el catálogo en uso. La pestaña Escenarios reproduce conversaciones grabadas (buscar departamentos, hacer un pedido, agendar una visita), con los mensajes entre el agente y la app al lado. La pestaña Editor redibuja la pantalla con cada mensaje que cambias. La pestaña Con tu IA copia una instrucción con el catálogo de Refy y las reglas de A2UI 1.0: la pegas en Claude, ChatGPT o Gemini, escribes el pedido y pegas la respuesta de vuelta. La pantalla aparece, o el error dice en qué se equivocó la IA.</p>
        <p>La instalación completa y los requisitos están en <a href="/docs/a2ui">A2UI en las Docs</a>. Si el agente va a escribir código de pantalla en lugar de mandar mensajes, el camino es el servidor MCP: mira <a href={blogHref("design-system-no-claude-code-cursor-e-codex-com-mcp")}>Cómo hacer que Claude Code, Cursor y Codex usen tu design system con MCP</a>. La idea detrás de los dos caminos está en <a href="/para-ias/design-system-agentico">Qué es un design system agéntico</a> y en <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por qué la IA se equivoca con la interfaz</a>. Para empezar por el paquete web, mira <a href="/docs/primeiros-passos">Primeros pasos</a>.</p>
      </>],
    ],
  ),
};

// Artigos de 19/12: dois guias e dois comparativos para "design system agêntico", "design system para
// IA" e "design system MCP para agentes de IA". Os números do tema (#c2410c, 5,17:1, 30 pares, o erro
// de token) vieram de chamadas ao servidor remoto em 19/12. Os fatos de shadcn/ui, Once UI e Supernova
// vêm das páginas citadas com link, lidas em 19/12; o que a página não diz, o artigo não afirma.
const guidesPublished = "2026-12-19";
const ext = (href: string, label: ReactNode) => <a href={href}>{label}</a>;
const themeUsage = (name: string) =>
  `import '${packageName}/tokens.css';\nimport { ThemeProvider } from '${packageName}';\nimport theme from './${name}.theme.json';\n\n<ThemeProvider theme={theme} mode="system">{/* app */}</ThemeProvider>`;
const themeErrors = "Token não reconhecido: --cor-da-marca.\nlight: contraste --on-primary/--primary = 1.66 < 4.5.";
const shadcnDocs = "https://ui.shadcn.com/docs";
const shadcnMcp = "https://ui.shadcn.com/docs/mcp";
const shadcnInit = "pnpm dlx shadcn@latest mcp init --client claude";
const onceUi = "https://once-ui.com/agentic-design-system";
const onceInit = "npx -p @once-ui-system/core once-ui-init-agent";
const supernovaAi = "https://www.supernova.io/for-ai";
const supernovaMcp = "https://www.supernova.io/blog/introducing-supernova-editor-mcp";
const T = {
  mcp: blogHref("design-system-mcp-para-agentes-de-ia"),
  theme: blogHref("como-criar-tema-de-design-system-com-ia"),
  shadcn: blogHref("refy-x-shadcn-ui-para-quem-constroi-com-ia"),
  agentic: blogHref("refy-x-outros-design-systems-agenticos"),
};

// Guia 1: design system MCP para agentes de IA no Claude, no ChatGPT e no Cursor.
const mcpGuide: Record<Locale, BlogPost> = {
  pt: post(blogMeta.pt["design-system-mcp-para-agentes-de-ia"],
    [
      ["o-que-e", "O que é um design system MCP", <>
        <p>Um agente de IA, como o Claude, o ChatGPT ou o Cursor, escreve código de tela. Sem ajuda, ele escreve de memória. Inventa a prop do botão, escolhe uma cor parecida com a da marca e usa um campo diferente a cada pedido. O código roda, mas a tela não segue o seu padrão.</p>
        <p>MCP (Model Context Protocol) é o protocolo aberto que deixa o agente chamar ferramentas de fora durante a conversa. Um design system MCP é um servidor desses que responde sobre o design system: qual componente serve para a necessidade, qual é a API dele e se o código escrito segue as regras. Em vez de lembrar, o agente consulta.</p>
        <p>O Refy é um design system para web e React Native que já vem com esse servidor. A ideia completa está em <a href="/para-ias/design-system-agentico">O que é um design system agêntico</a>. Este guia liga o servidor em três lugares: no Claude, no ChatGPT e no Cursor.</p>
      </>],
      ["dois-caminhos", "Servidor remoto ou pacote", <>
        <p>O Refy fala MCP de dois jeitos:</p>
        <ul>
          <li>Servidor remoto, em <code>{mcpSetup.remote}</code>. Funciona no chat do navegador e do celular, sem instalar nada, sem conta e sem chave. É o caminho para o Claude e o ChatGPT.</li>
          <li>Servidor local, o <code>refy-mcp</code>, que vem dentro do pacote <code>{packageName}</code>. Roda na sua máquina e lê os arquivos do projeto. É o caminho para o Cursor, o Claude Code, o Codex e o VS Code.</li>
        </ul>
        <p>Os dois respondem com o mesmo catálogo. O remoto tem dez ferramentas. O local tem onze, porque só ele compara capturas de tela da sua máquina, com <code>refy_compare</code>.</p>
      </>],
      ["claude", "No Claude", <>
        <p>O caminho mais curto é a loja. Abra o {ext(storeLinks.claude, "Refy no diretório de conectores do Claude")} e clique em Conectar. Não precisa de conta no Refy.</p>
        <p>Sem a loja, adicione um conector personalizado nas configurações do Claude, com este endereço e sem autenticação:</p>
        {code("URL", mcpSetup.remote)}
        <p>No plano gratuito do Claude cabe um conector personalizado.</p>
        <p>No Claude Code, o plugin liga o mesmo servidor remoto e traz o atalho <code>refy-tela</code>, que acha o componente, escreve a tela e roda a conferência no fim:</p>
        {code("Claude Code", mcpSetup.pluginClaude)}
      </>],
      ["chatgpt", "No ChatGPT", <>
        <p>Abra o {ext(storeLinks.chatgpt, "Refy nos plugins do ChatGPT")} e adicione. Na conversa, ligue o Refy pelo botão +.</p>
        <p>Sem a loja, ative o modo de desenvolvedor nas configurações do ChatGPT. Ele existe nos planos Plus, Pro, Business, Enterprise e Edu, no site. Crie um app com o endereço <code>{mcpSetup.remote}</code> e autenticação nenhuma.</p>
        <p>O Codex usa a mesma lista de plugins do ChatGPT, então o Refy aparece lá também.</p>
      </>],
      ["cursor", "No Cursor", <>
        <p>No Cursor, o servidor roda no seu computador, e você precisa do Node instalado. Primeiro instale o pacote no projeto e o TypeScript, que a conferência usa:</p>
        {code("Terminal", `${installCommands.npm}\nnpm install --save-dev typescript`, "bash")}
        <p>Depois crie o arquivo <code>.cursor/mcp.json</code> na pasta do projeto:</p>
        {code(".cursor/mcp.json", mcpSetup.json, "json")}
        <p>O bloco fixa a versão {packageVersion}. Use a mesma versão que o projeto instala, para o catálogo e a conferência baterem com o seu código. Reabra o projeto no Cursor para ele ler o arquivo.</p>
        <p>O mesmo bloco serve para o Windsurf e para o Kiro. Claude Code, Codex e VS Code têm comando próprio, no artigo <a href={blogHref("design-system-no-claude-code-cursor-e-codex-com-mcp")}>Como fazer o Claude Code, o Cursor e o Codex usarem o seu design system com MCP</a>.</p>
      </>],
      ["testar", "Teste com um pedido", <>
        <p>Com o servidor ligado, peça uma tela ao agente:</p>
        <blockquote><p>{mcpTools("pt").prompt}</p></blockquote>
        <p>Um agente que usa o design system MCP segue quatro passos:</p>
        <ol>
          <li><code>refy_search</code>: descreve a necessidade, como "entrar com e-mail e senha", e recebe as famílias que servem, com o motivo e a linha de import.</li>
          <li><code>refy_component</code>: lê a API da família escolhida, com props, tipos, exemplos e teclado.</li>
          <li>Escreve a tela.</li>
          <li><code>refy_validate</code>: confere o código e devolve achados com linha, regra e correção. Lista vazia quer dizer que passou.</li>
        </ol>
        <p>Se o agente escrever direto, sem consultar, peça de novo citando as ferramentas pelo nome. No chat, o <code>refy_validate</code> recebe o código na própria conversa, porque o servidor remoto não lê arquivos da sua máquina.</p>
      </>],
      ["o-que-confere", "O que a conferência pega", <>
        <p>O <code>refy_validate</code> aponta o que mais aparece em código de agente: prop obrigatória ausente, prop que o componente não tem, valor fora da lista aceita, <code>button</code> ou <code>input</code> crus onde o Refy já tem componente, cor ou fonte escrita à mão fora do tema e import de caminho interno do pacote.</p>
        <p>Ele não confere valor que vem de variável, spread ou expressão, e não testa fluxo. Teclado, estado de erro, texto longo e tela estreita continuam pedindo teste no navegador. Por que esses erros aparecem está em <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por que a IA erra a interface</a>.</p>
      </>],
      ["versao", "A versão que o agente lê", <>
        <p>Toda resposta do servidor traz <code>packageVersion</code>, a versão do catálogo que respondeu. No servidor local, é a versão instalada no projeto. O remoto carrega a versão atual e a anterior. Se o projeto ainda usa a anterior, peça ao agente para passar <code>version</code> com o número do seu <code>package.json</code>, e ele lê a API que o projeto instala. Versão que o servidor não tem volta como erro, com a lista das disponíveis.</p>
      </>],
      ["tema", "O tema vem junto", <>
        <p>O mesmo servidor cria a identidade visual. <code>refy_theme_generate</code> monta tema claro e escuro a partir de uma cor, <code>refy_theme_extract</code> lê cores, fontes e raios de um site público e <code>refy_theme_validate</code> confere o contraste. O passo a passo está em <a href={T.theme}>Como criar um tema de design system com IA</a>.</p>
      </>],
      ["proximos", "Próximos passos", <>
        <p>Se você ainda escolhe entre bibliotecas, leia <a href={T.shadcn}>Refy x shadcn/ui para quem constrói com IA</a> e <a href={T.agentic}>Design system agêntico: Refy, Once UI e Supernova</a>. Para outros apps de IA, inclusive o Gemini, veja a página <a href="/para-ias/mcp">MCP</a>. O conceito de design system para IA está em <a href="/para-ias/design-system-agentico">Design system agêntico</a>.</p>
      </>],
    ],
    guidesPublished,
  ),
  en: post(blogMeta.en["design-system-mcp-para-agentes-de-ia"],
    [
      ["o-que-e", "What an MCP design system is", <>
        <p>An AI agent such as Claude, ChatGPT or Cursor writes screen code. Left alone, it writes from memory. It invents a button prop, picks a color close to the brand color and uses a different field on every request. The code runs, but the screen does not follow your standard.</p>
        <p>MCP (Model Context Protocol) is the open protocol that lets an agent call outside tools during a conversation. An MCP design system is one of those servers, and it answers questions about the design system: which component fits the need, what its API is and whether the code follows the rules. The agent looks things up instead of remembering them.</p>
        <p>Refy is a design system for web and React Native that ships with this server. The full idea is in <a href="/para-ias/design-system-agentico">What an agentic design system is</a>. This guide connects the server in three places: Claude, ChatGPT and Cursor.</p>
      </>],
      ["dois-caminhos", "Remote server or package", <>
        <p>Refy speaks MCP in two ways:</p>
        <ul>
          <li>The remote server, at <code>{mcpSetup.remote}</code>. It works in the browser and phone chat, with nothing to install, no account and no key. This is the path for Claude and ChatGPT.</li>
          <li>The local server, <code>refy-mcp</code>, which ships inside the <code>{packageName}</code> package. It runs on your machine and reads the project files. This is the path for Cursor, Claude Code, Codex and VS Code.</li>
        </ul>
        <p>Both answer from the same catalog. The remote one has ten tools. The local one has eleven, because only it compares screenshots from your machine, with <code>refy_compare</code>.</p>
      </>],
      ["claude", "In Claude", <>
        <p>The shortest path is the store. Open {ext(storeLinks.claude, "Refy in the Claude connector directory")} and click Connect. You do not need a Refy account.</p>
        <p>Without the store, add a custom connector in Claude settings, with this address and no authentication:</p>
        {code("URL", mcpSetup.remote)}
        <p>The free Claude plan has room for one custom connector.</p>
        <p>In Claude Code, the plugin connects the same remote server and adds the <code>refy-tela</code> shortcut, which finds the component, writes the screen and runs the check at the end:</p>
        {code("Claude Code", mcpSetup.pluginClaude)}
      </>],
      ["chatgpt", "In ChatGPT", <>
        <p>Open {ext(storeLinks.chatgpt, "Refy in the ChatGPT plugins")} and add it. In the conversation, turn Refy on with the + button.</p>
        <p>Without the store, turn on developer mode in ChatGPT settings. It is available on the Plus, Pro, Business, Enterprise and Edu plans, on the website. Create an app with the address <code>{mcpSetup.remote}</code> and no authentication.</p>
        <p>Codex uses the same plugin list as ChatGPT, so Refy shows up there too.</p>
      </>],
      ["cursor", "In Cursor", <>
        <p>In Cursor, the server runs on your computer, and you need Node installed. First install the package in the project, plus TypeScript, which the check uses:</p>
        {code("Terminal", `${installCommands.npm}\nnpm install --save-dev typescript`, "bash")}
        <p>Then create <code>.cursor/mcp.json</code> in the project folder:</p>
        {code(".cursor/mcp.json", mcpSetup.json, "json")}
        <p>The block pins version {packageVersion}. Use the version your project installs, so the catalog and the check match your code. Reopen the project in Cursor so it reads the file.</p>
        <p>The same block works in Windsurf and Kiro. Claude Code, Codex and VS Code have their own commands, in <a href={blogHref("design-system-no-claude-code-cursor-e-codex-com-mcp")}>How to make Claude Code, Cursor and Codex use your design system with MCP</a>.</p>
      </>],
      ["testar", "Test it with a request", <>
        <p>With the server connected, ask the agent for a screen:</p>
        <blockquote><p>{mcpTools("en").prompt}</p></blockquote>
        <p>An agent using the MCP design system follows four steps:</p>
        <ol>
          <li><code>refy_search</code>: it describes the need, such as "sign in with email and password", and gets the families that fit, with the reason and the import line.</li>
          <li><code>refy_component</code>: it reads the API of the chosen family, with props, types, examples and keyboard behavior.</li>
          <li>It writes the screen.</li>
          <li><code>refy_validate</code>: it checks the code and gets findings with line, rule and fix. An empty list means it passed.</li>
        </ol>
        <p>If the agent writes straight away, without looking anything up, ask again and name the tools. In chat, <code>refy_validate</code> receives the code in the conversation itself, because the remote server does not read files from your machine.</p>
      </>],
      ["o-que-confere", "What the check catches", <>
        <p><code>refy_validate</code> flags what shows up most in agent code: a missing required prop, a prop the component does not have, a value outside the accepted list, a raw <code>button</code> or <code>input</code> where Refy already has a component, a color or font written by hand outside the theme, and an import from an internal package path.</p>
        <p>It does not check values that come from a variable, a spread or an expression, and it does not test flows. Keyboard, error states, long text and narrow screens still need a browser test. Why these mistakes happen is in <a href={blogHref("por-que-a-ia-erra-a-interface")}>Why AI gets your UI wrong</a>.</p>
      </>],
      ["versao", "The version the agent reads", <>
        <p>Every server answer carries <code>packageVersion</code>, the catalog version that answered. On the local server, it is the version installed in the project. The remote server loads the current version and the previous one. If your project still uses the previous one, ask the agent to pass <code>version</code> with the number from your <code>package.json</code>, and it reads the API your project installs. A version the server does not have comes back as an error, with the list of available ones.</p>
      </>],
      ["tema", "The theme comes with it", <>
        <p>The same server builds the visual identity. <code>refy_theme_generate</code> builds light and dark themes from one color, <code>refy_theme_extract</code> reads colors, fonts and radii from a public website and <code>refy_theme_validate</code> checks contrast. The walkthrough is in <a href={T.theme}>How to create a design system theme with AI</a>.</p>
      </>],
      ["proximos", "Next steps", <>
        <p>If you are still choosing a library, read <a href={T.shadcn}>Refy vs shadcn/ui for building with AI</a> and <a href={T.agentic}>Agentic design system: Refy, Once UI and Supernova</a>. For other AI apps, including Gemini, see the <a href="/para-ias/mcp">MCP</a> page. The idea of an AI design system is in <a href="/para-ias/design-system-agentico">Agentic design system</a>.</p>
      </>],
    ],
    guidesPublished,
  ),
  es: post(blogMeta.es["design-system-mcp-para-agentes-de-ia"],
    [
      ["o-que-e", "Qué es un design system MCP", <>
        <p>Un agente de IA, como Claude, ChatGPT o Cursor, escribe código de pantalla. Sin ayuda, escribe de memoria. Inventa la prop del botón, elige un color parecido al de la marca y usa un campo distinto en cada pedido. El código corre, pero la pantalla no sigue tu estándar.</p>
        <p>MCP (Model Context Protocol) es el protocolo abierto que deja al agente llamar herramientas externas durante la conversación. Un design system MCP es uno de esos servidores, y responde sobre el design system: qué componente sirve para la necesidad, cuál es su API y si el código escrito sigue las reglas. En lugar de recordar, el agente consulta.</p>
        <p>Refy es un design system para web y React Native que ya trae ese servidor. La idea completa está en <a href="/para-ias/design-system-agentico">Qué es un design system agéntico</a>. Esta guía conecta el servidor en tres lugares: Claude, ChatGPT y Cursor.</p>
      </>],
      ["dois-caminhos", "Servidor remoto o paquete", <>
        <p>Refy habla MCP de dos formas:</p>
        <ul>
          <li>El servidor remoto, en <code>{mcpSetup.remote}</code>. Funciona en el chat del navegador y del celular, sin instalar nada, sin cuenta y sin clave. Es el camino para Claude y ChatGPT.</li>
          <li>El servidor local, <code>refy-mcp</code>, que viene dentro del paquete <code>{packageName}</code>. Corre en tu máquina y lee los archivos del proyecto. Es el camino para Cursor, Claude Code, Codex y VS Code.</li>
        </ul>
        <p>Los dos responden con el mismo catálogo. El remoto tiene diez herramientas. El local tiene once, porque solo él compara capturas de pantalla de tu máquina, con <code>refy_compare</code>.</p>
      </>],
      ["claude", "En Claude", <>
        <p>El camino más corto es la tienda. Abre {ext(storeLinks.claude, "Refy en el directorio de conectores de Claude")} y haz clic en Conectar. No necesitas cuenta en Refy.</p>
        <p>Sin la tienda, agrega un conector personalizado en la configuración de Claude, con esta dirección y sin autenticación:</p>
        {code("URL", mcpSetup.remote)}
        <p>En el plan gratuito de Claude cabe un conector personalizado.</p>
        <p>En Claude Code, el plugin conecta el mismo servidor remoto y trae el atajo <code>refy-tela</code>, que encuentra el componente, escribe la pantalla y ejecuta la revisión al final:</p>
        {code("Claude Code", mcpSetup.pluginClaude)}
      </>],
      ["chatgpt", "En ChatGPT", <>
        <p>Abre {ext(storeLinks.chatgpt, "Refy en los plugins de ChatGPT")} y agrégalo. En la conversación, activa Refy con el botón +.</p>
        <p>Sin la tienda, activa el modo de desarrollador en la configuración de ChatGPT. Existe en los planes Plus, Pro, Business, Enterprise y Edu, en el sitio web. Crea una app con la dirección <code>{mcpSetup.remote}</code> y ninguna autenticación.</p>
        <p>Codex usa la misma lista de plugins que ChatGPT, así que Refy aparece ahí también.</p>
      </>],
      ["cursor", "En Cursor", <>
        <p>En Cursor, el servidor corre en tu computadora, y necesitas Node instalado. Primero instala el paquete en el proyecto y TypeScript, que usa la revisión:</p>
        {code("Terminal", `${installCommands.npm}\nnpm install --save-dev typescript`, "bash")}
        <p>Después crea el archivo <code>.cursor/mcp.json</code> en la carpeta del proyecto:</p>
        {code(".cursor/mcp.json", mcpSetup.json, "json")}
        <p>El bloque fija la versión {packageVersion}. Usa la misma versión que instala tu proyecto, para que el catálogo y la revisión coincidan con tu código. Vuelve a abrir el proyecto en Cursor para que lea el archivo.</p>
        <p>El mismo bloque sirve para Windsurf y Kiro. Claude Code, Codex y VS Code tienen su propio comando, en <a href={blogHref("design-system-no-claude-code-cursor-e-codex-com-mcp")}>Cómo hacer que Claude Code, Cursor y Codex usen tu design system con MCP</a>.</p>
      </>],
      ["testar", "Prueba con un pedido", <>
        <p>Con el servidor conectado, pide una pantalla al agente:</p>
        <blockquote><p>{mcpTools("es").prompt}</p></blockquote>
        <p>Un agente que usa el design system MCP sigue cuatro pasos:</p>
        <ol>
          <li><code>refy_search</code>: describe la necesidad, como "entrar con correo y contraseña", y recibe las familias que sirven, con el motivo y la línea de import.</li>
          <li><code>refy_component</code>: lee la API de la familia elegida, con props, tipos, ejemplos y teclado.</li>
          <li>Escribe la pantalla.</li>
          <li><code>refy_validate</code>: revisa el código y devuelve hallazgos con línea, regla y corrección. Lista vacía quiere decir que pasó.</li>
        </ol>
        <p>Si el agente escribe directo, sin consultar, pídelo de nuevo nombrando las herramientas. En el chat, <code>refy_validate</code> recibe el código en la propia conversación, porque el servidor remoto no lee archivos de tu máquina.</p>
      </>],
      ["o-que-confere", "Lo que atrapa la revisión", <>
        <p><code>refy_validate</code> señala lo que más aparece en código de agente: prop obligatoria ausente, prop que el componente no tiene, valor fuera de la lista aceptada, <code>button</code> o <code>input</code> crudos donde Refy ya tiene componente, color o fuente escritos a mano fuera del tema e import de una ruta interna del paquete.</p>
        <p>No revisa valores que vienen de una variable, un spread o una expresión, y no prueba flujos. Teclado, estados de error, texto largo y pantalla angosta siguen pidiendo una prueba en el navegador. Por qué aparecen estos errores está en <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por qué la IA se equivoca con la interfaz</a>.</p>
      </>],
      ["versao", "La versión que lee el agente", <>
        <p>Cada respuesta del servidor trae <code>packageVersion</code>, la versión del catálogo que respondió. En el servidor local, es la versión instalada en el proyecto. El remoto carga la versión actual y la anterior. Si tu proyecto todavía usa la anterior, pide al agente que pase <code>version</code> con el número de tu <code>package.json</code>, y lee la API que instala tu proyecto. Una versión que el servidor no tiene vuelve como error, con la lista de las disponibles.</p>
      </>],
      ["tema", "El tema viene incluido", <>
        <p>El mismo servidor crea la identidad visual. <code>refy_theme_generate</code> arma tema claro y oscuro desde un color, <code>refy_theme_extract</code> lee colores, fuentes y radios de un sitio público y <code>refy_theme_validate</code> revisa el contraste. El paso a paso está en <a href={T.theme}>Cómo crear un tema de design system con IA</a>.</p>
      </>],
      ["proximos", "Próximos pasos", <>
        <p>Si todavía eliges entre bibliotecas, lee <a href={T.shadcn}>Refy vs shadcn/ui para construir con IA</a> y <a href={T.agentic}>Design system agéntico: Refy, Once UI y Supernova</a>. Para otras apps de IA, también Gemini, mira la página <a href="/para-ias/mcp">MCP</a>. La idea de design system para IA está en <a href="/para-ias/design-system-agentico">Design system agéntico</a>.</p>
      </>],
    ],
    guidesPublished,
  ),
};

// Guia 2: tema de design system com IA, com refy_theme_generate, refy_theme_extract e refy_theme_validate.
const themeGuide: Record<Locale, BlogPost> = {
  pt: post(blogMeta.pt["como-criar-tema-de-design-system-com-ia"],
    [
      ["tema", "O que é um tema", <>
        <p>Tema é o arquivo que guarda a aparência do produto: a cor da marca, as cores de fundo e de texto, as fontes, o arredondamento dos cantos e o espaçamento. Os componentes não guardam cor. Eles leem o tema.</p>
        <p>No Refy, o tema é um JSON passado ao <code>ThemeProvider</code>. Ele tem dois modos, claro e escuro, e cada modo tem os seus tokens, como <code>--primary</code> para a cor principal e <code>--on-primary</code> para o texto em cima dela. Trocou o arquivo, todas as telas mudam, inclusive as que o agente escreveu.</p>
        <p>Montar esse arquivo à mão dá trabalho. São dezenas de tokens, e cada par de texto e fundo precisa de contraste para ser lido. O servidor MCP do Refy deixa o agente de IA fazer isso com você, em três passos: gerar, extrair e conferir.</p>
      </>],
      ["ferramentas", "As ferramentas de tema", <>
        <ul>
          <li><code>refy_theme_generate</code> cria o tema a partir de uma cor da marca.</li>
          <li><code>refy_theme_extract</code> cria o tema a partir de um site público.</li>
          <li><code>refy_theme_validate</code> confere um tema que alguém escreveu ou editou.</li>
        </ul>
        <p>As três só leem e devolvem o resultado. Nenhuma grava arquivo no seu projeto. Para ligar o servidor no Claude, no ChatGPT ou no Cursor, siga <a href={T.mcp}>Design system MCP para agentes de IA</a>.</p>
      </>],
      ["gerar", "Gerar a partir de uma cor", <>
        <p>O <code>refy_theme_generate</code> pede dois dados: <code>name</code>, o id do tema em letras minúsculas, números e hífen, e <code>primary</code>, a cor da marca em hexadecimal. Os outros são opcionais: <code>radius</code> (sharp, default ou round), <code>density</code> (compact, default ou comfortable) e as fontes <code>fontBody</code>, <code>fontHeading</code> e <code>fontMono</code>.</p>
        <p>Um pedido em linguagem comum basta:</p>
        <blockquote><p>Crie um tema do Refy chamado padaria com a cor #c2410c e cantos arredondados.</p></blockquote>
        <p>Fizemos esse pedido ao servidor remoto. A resposta trouxe o tema completo e a conferência de 30 pares de cor, todos aprovados. Alguns números:</p>
        <ul>
          <li>no modo claro, a cor principal ficou <code>#c2410c</code>, com texto branco em cima e contraste de 5,17 para 1 (o mínimo AA para texto é 4,5);</li>
          <li>no modo escuro, a cor principal clareou para <code>#fe8a65</code>, com texto quase preto, <code>#250f08</code>, e contraste de 7,85 para 1;</li>
          <li>com <code>radius</code> round, os controles ganharam canto de 12px e os cartões, de 16px.</li>
        </ul>
        <p>Quando a cor não alcança 4,5 para 1 com texto branco, a ferramenta tenta texto escuro. Se nenhum dos dois alcança, ela escurece a cor principal até passar e escreve isso em <code>notes</code>, com o valor novo. Você fica sabendo o que mudou.</p>
      </>],
      ["extrair", "Extrair de um site", <>
        <p>O <code>refy_theme_extract</code> lê cores, fontes e raios de um site público e monta tema claro e escuro, com contraste AA conferido e a evidência de cada escolha. Ele aceita três entradas:</p>
        <ul>
          <li><code>url</code>, o endereço do site;</li>
          <li><code>html</code> e <code>css</code>, o código da página;</li>
          <li><code>observations</code>, o resultado da sonda <code>refy://theme-probe</code> rodada no navegador do agente, a leitura mais fiel para site montado por JavaScript.</li>
        </ul>
        <p>No servidor local, com <code>url</code>, ele tenta abrir o site com o Playwright do projeto e, se não der, lê o HTML e o CSS servidos. O servidor remoto lê o HTML e o CSS servidos. Se a leitura falha, o erro sugere rodar a sonda e passar <code>observations</code>.</p>
        <p>As cores e as fontes pertencem a quem fez o site. A própria resposta lembra isso: use o tema como ponto de partida no seu projeto, não como marca de outra pessoa.</p>
        <p>No Claude Code e no Codex, o plugin do Refy traz o atalho <code>refy-tema-de-site</code>, que faz esse caminho e explica a razão de cada escolha.</p>
      </>],
      ["validar", "Conferir um tema editado", <>
        <p>Depois de mexer no tema à mão, peça ao agente para rodar o <code>refy_theme_validate</code>. Ele confere se cada token existe no Refy, se o tema tem nome de exibição, se as referências resolvem e se texto, estado e marca têm contraste AA nos dois modos.</p>
        <p>Num teste, passamos um tema com dois erros: um token inventado, <code>--cor-da-marca</code>, e um amarelo <code>#fbbf24</code> com texto branco. A resposta veio com <code>passed: false</code> e estes erros:</p>
        {code("refy_theme_validate", themeErrors)}
        <p>O primeiro erro diz que o token não existe. O segundo diz que o texto branco sobre o amarelo tem contraste de 1,66 para 1, longe dos 4,5. Os temas que saem do <code>refy_theme_generate</code> e do <code>refy_theme_extract</code> já vêm conferidos.</p>
      </>],
      ["usar", "Usar o tema no app", <>
        <p>A resposta traz o trecho para colar. Grave o tema em <code>padaria.theme.json</code> e envolva o app no <code>ThemeProvider</code>:</p>
        {code("App.tsx", themeUsage("padaria"), "tsx")}
        <p>O mesmo JSON serve para o <code>@refy-design/mobile</code>, no React Native. Mais detalhes em <a href="/docs/tema-por-arquivo">Tema por arquivo</a>.</p>
      </>],
      ["limites", "O que as ferramentas não fazem", <>
        <p>O contraste é conferido para pares com cor hexadecimal. <code>color-mix</code> e gradientes precisam do navegador. As cores de estado, como sucesso, erro e informação, vêm da base do Refy e não mudam com a cor da marca.</p>
        <p>As ferramentas também não escolhem a marca por você. Elas pegam a cor que você deu, ou a que o site usa, e montam o resto com contraste conferido. Decidir se ficou bonito continua com você.</p>
        <p>Para entender por que o agente precisa de tema em vez de cor solta, leia <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por que a IA erra a interface</a> e <a href="/para-ias/design-system-agentico">O que é um design system agêntico</a>. Para comparar com outras bibliotecas, veja <a href={T.shadcn}>Refy x shadcn/ui</a> e <a href={T.agentic}>Refy, Once UI e Supernova</a>.</p>
      </>],
    ],
    guidesPublished,
  ),
  en: post(blogMeta.en["como-criar-tema-de-design-system-com-ia"],
    [
      ["tema", "What a theme is", <>
        <p>A theme is the file that holds how the product looks: the brand color, background and text colors, fonts, corner rounding and spacing. Components do not hold color. They read the theme.</p>
        <p>In Refy, the theme is a JSON object passed to <code>ThemeProvider</code>. It has two modes, light and dark, and each mode has its tokens, such as <code>--primary</code> for the main color and <code>--on-primary</code> for the text on top of it. Change the file and every screen changes, including the ones the agent wrote.</p>
        <p>Building that file by hand takes work. There are dozens of tokens, and every text and background pair needs enough contrast to be read. The Refy MCP server lets an AI agent do this with you, in three steps: generate, extract and check.</p>
      </>],
      ["ferramentas", "The theme tools", <>
        <ul>
          <li><code>refy_theme_generate</code> builds the theme from one brand color.</li>
          <li><code>refy_theme_extract</code> builds the theme from a public website.</li>
          <li><code>refy_theme_validate</code> checks a theme someone wrote or edited.</li>
        </ul>
        <p>All three only read and return a result. None of them writes a file to your project. To connect the server in Claude, ChatGPT or Cursor, follow <a href={T.mcp}>MCP design system for AI agents</a>.</p>
      </>],
      ["gerar", "Generate from one color", <>
        <p><code>refy_theme_generate</code> needs two inputs: <code>name</code>, the theme id in lowercase letters, digits and hyphens, and <code>primary</code>, the brand color in hex. The rest are optional: <code>radius</code> (sharp, default or round), <code>density</code> (compact, default or comfortable) and the fonts <code>fontBody</code>, <code>fontHeading</code> and <code>fontMono</code>.</p>
        <p>A plain request is enough:</p>
        <blockquote><p>Create a Refy theme called bakery with the color #c2410c and rounded corners.</p></blockquote>
        <p>We sent that request to the remote server. The answer brought the full theme and a check of 30 color pairs, all passing. Some numbers:</p>
        <ul>
          <li>in light mode, the main color stayed <code>#c2410c</code>, with white text on top and a contrast of 5.17 to 1 (the AA minimum for text is 4.5);</li>
          <li>in dark mode, the main color got lighter, <code>#fe8a65</code>, with near-black text, <code>#250f08</code>, and a contrast of 7.85 to 1;</li>
          <li>with <code>radius</code> round, controls got 12px corners and cards got 16px.</li>
        </ul>
        <p>When the color does not reach 4.5 to 1 with white text, the tool tries dark text. If neither works, it darkens the main color until it passes and writes that in <code>notes</code>, with the new value. You know what changed.</p>
      </>],
      ["extrair", "Extract from a website", <>
        <p><code>refy_theme_extract</code> reads colors, fonts and radii from a public website and builds light and dark themes, with AA contrast checked and the evidence behind each choice. It takes three kinds of input:</p>
        <ul>
          <li><code>url</code>, the site address;</li>
          <li><code>html</code> and <code>css</code>, the page code;</li>
          <li><code>observations</code>, the output of the <code>refy://theme-probe</code> script run in the agent's browser, the most faithful reading for sites built with JavaScript.</li>
        </ul>
        <p>On the local server, with <code>url</code>, it tries to open the site with the project's Playwright and, if that fails, reads the served HTML and CSS. The remote server reads the served HTML and CSS. If the reading fails, the error suggests running the probe and passing <code>observations</code>.</p>
        <p>The colors and fonts belong to whoever made the site. The answer itself says so: use the theme as a starting point in your project, not as someone else's brand.</p>
        <p>In Claude Code and Codex, the Refy plugin adds the <code>refy-tema-de-site</code> shortcut, which follows this path and explains the reason for each choice.</p>
      </>],
      ["validar", "Check an edited theme", <>
        <p>After editing the theme by hand, ask the agent to run <code>refy_theme_validate</code>. It checks that every token exists in Refy, that the theme has a display name, that references resolve and that text, state and brand colors meet AA contrast in both modes.</p>
        <p>In a test, we passed a theme with two mistakes: a made-up token, <code>--cor-da-marca</code>, and a yellow <code>#fbbf24</code> with white text. The answer came back with <code>passed: false</code> and these errors, written in Portuguese by the server:</p>
        {code("refy_theme_validate", themeErrors)}
        <p>The first error says the token does not exist. The second says white text on that yellow has a contrast of 1.66 to 1, far from 4.5. Themes that come out of <code>refy_theme_generate</code> and <code>refy_theme_extract</code> are already checked.</p>
      </>],
      ["usar", "Use the theme in the app", <>
        <p>The answer includes the code to paste. Save the theme as <code>bakery.theme.json</code> and wrap the app in <code>ThemeProvider</code>:</p>
        {code("App.tsx", themeUsage("bakery"), "tsx")}
        <p>The same JSON works with <code>@refy-design/mobile</code>, in React Native. More in <a href="/docs/tema-por-arquivo">Theming</a>.</p>
      </>],
      ["limites", "What the tools do not do", <>
        <p>Contrast is checked for pairs with hex colors. <code>color-mix</code> and gradients need the browser. State colors, such as success, error and info, come from the Refy base and do not change with the brand color.</p>
        <p>The tools do not pick the brand for you either. They take the color you gave, or the one the site uses, and build the rest with contrast checked. Deciding whether it looks good is still up to you.</p>
        <p>To see why the agent needs a theme instead of loose colors, read <a href={blogHref("por-que-a-ia-erra-a-interface")}>Why AI gets your UI wrong</a> and <a href="/para-ias/design-system-agentico">What an agentic design system is</a>. To compare with other libraries, see <a href={T.shadcn}>Refy vs shadcn/ui</a> and <a href={T.agentic}>Refy, Once UI and Supernova</a>.</p>
      </>],
    ],
    guidesPublished,
  ),
  es: post(blogMeta.es["como-criar-tema-de-design-system-com-ia"],
    [
      ["tema", "Qué es un tema", <>
        <p>Un tema es el archivo que guarda el aspecto del producto: el color de la marca, los colores de fondo y de texto, las fuentes, el redondeo de las esquinas y el espaciado. Los componentes no guardan color. Leen el tema.</p>
        <p>En Refy, el tema es un JSON que se pasa al <code>ThemeProvider</code>. Tiene dos modos, claro y oscuro, y cada modo tiene sus tokens, como <code>--primary</code> para el color principal y <code>--on-primary</code> para el texto encima de él. Cambias el archivo y cambian todas las pantallas, también las que escribió el agente.</p>
        <p>Armar ese archivo a mano da trabajo. Son decenas de tokens, y cada par de texto y fondo necesita contraste para leerse. El servidor MCP de Refy deja que el agente de IA lo haga contigo, en tres pasos: generar, extraer y revisar.</p>
      </>],
      ["ferramentas", "Las herramientas de tema", <>
        <ul>
          <li><code>refy_theme_generate</code> crea el tema a partir de un color de la marca.</li>
          <li><code>refy_theme_extract</code> crea el tema a partir de un sitio público.</li>
          <li><code>refy_theme_validate</code> revisa un tema que alguien escribió o editó.</li>
        </ul>
        <p>Las tres solo leen y devuelven el resultado. Ninguna escribe archivos en tu proyecto. Para conectar el servidor en Claude, ChatGPT o Cursor, sigue <a href={T.mcp}>Design system MCP para agentes de IA</a>.</p>
      </>],
      ["gerar", "Generar desde un color", <>
        <p><code>refy_theme_generate</code> pide dos datos: <code>name</code>, el id del tema en minúsculas, números y guion, y <code>primary</code>, el color de la marca en hexadecimal. Los demás son opcionales: <code>radius</code> (sharp, default o round), <code>density</code> (compact, default o comfortable) y las fuentes <code>fontBody</code>, <code>fontHeading</code> y <code>fontMono</code>.</p>
        <p>Basta un pedido en lenguaje común:</p>
        <blockquote><p>Crea un tema de Refy llamado panaderia con el color #c2410c y esquinas redondeadas.</p></blockquote>
        <p>Hicimos ese pedido al servidor remoto. La respuesta trajo el tema completo y la revisión de 30 pares de color, todos aprobados. Algunos números:</p>
        <ul>
          <li>en modo claro, el color principal quedó en <code>#c2410c</code>, con texto blanco encima y contraste de 5,17 a 1 (el mínimo AA para texto es 4,5);</li>
          <li>en modo oscuro, el color principal se aclaró a <code>#fe8a65</code>, con texto casi negro, <code>#250f08</code>, y contraste de 7,85 a 1;</li>
          <li>con <code>radius</code> round, los controles tienen esquinas de 12px y las tarjetas, de 16px.</li>
        </ul>
        <p>Cuando el color no llega a 4,5 a 1 con texto blanco, la herramienta prueba texto oscuro. Si ninguno llega, oscurece el color principal hasta pasar y lo escribe en <code>notes</code>, con el valor nuevo. Sabes qué cambió.</p>
      </>],
      ["extrair", "Extraer de un sitio", <>
        <p><code>refy_theme_extract</code> lee colores, fuentes y radios de un sitio público y arma tema claro y oscuro, con contraste AA revisado y la evidencia de cada elección. Acepta tres entradas:</p>
        <ul>
          <li><code>url</code>, la dirección del sitio;</li>
          <li><code>html</code> y <code>css</code>, el código de la página;</li>
          <li><code>observations</code>, el resultado de la sonda <code>refy://theme-probe</code> ejecutada en el navegador del agente, la lectura más fiel para sitios armados con JavaScript.</li>
        </ul>
        <p>En el servidor local, con <code>url</code>, intenta abrir el sitio con el Playwright del proyecto y, si no puede, lee el HTML y el CSS servidos. El servidor remoto lee el HTML y el CSS servidos. Si la lectura falla, el error sugiere ejecutar la sonda y pasar <code>observations</code>.</p>
        <p>Los colores y las fuentes pertenecen a quien hizo el sitio. La propia respuesta lo recuerda: usa el tema como punto de partida en tu proyecto, no como la marca de otra persona.</p>
        <p>En Claude Code y Codex, el plugin de Refy trae el atajo <code>refy-tema-de-site</code>, que hace este camino y explica el motivo de cada elección.</p>
      </>],
      ["validar", "Revisar un tema editado", <>
        <p>Después de tocar el tema a mano, pide al agente que ejecute <code>refy_theme_validate</code>. Revisa que cada token exista en Refy, que el tema tenga nombre visible, que las referencias resuelvan y que texto, estado y marca tengan contraste AA en los dos modos.</p>
        <p>En una prueba, pasamos un tema con dos errores: un token inventado, <code>--cor-da-marca</code>, y un amarillo <code>#fbbf24</code> con texto blanco. La respuesta llegó con <code>passed: false</code> y estos errores, que el servidor escribe en portugués:</p>
        {code("refy_theme_validate", themeErrors)}
        <p>El primer error dice que el token no existe. El segundo dice que el texto blanco sobre ese amarillo tiene contraste de 1,66 a 1, lejos de 4,5. Los temas que salen de <code>refy_theme_generate</code> y <code>refy_theme_extract</code> ya vienen revisados.</p>
      </>],
      ["usar", "Usar el tema en la app", <>
        <p>La respuesta trae el código para pegar. Guarda el tema en <code>panaderia.theme.json</code> y envuelve la app en el <code>ThemeProvider</code>:</p>
        {code("App.tsx", themeUsage("panaderia"), "tsx")}
        <p>El mismo JSON sirve para <code>@refy-design/mobile</code>, en React Native. Más detalles en <a href="/docs/tema-por-arquivo">Tema por archivo</a>.</p>
      </>],
      ["limites", "Lo que las herramientas no hacen", <>
        <p>El contraste se revisa en pares con color hexadecimal. <code>color-mix</code> y los degradados necesitan el navegador. Los colores de estado, como éxito, error e información, vienen de la base de Refy y no cambian con el color de la marca.</p>
        <p>Las herramientas tampoco eligen la marca por ti. Toman el color que diste, o el que usa el sitio, y arman el resto con contraste revisado. Decidir si quedó bonito sigue siendo cosa tuya.</p>
        <p>Para entender por qué el agente necesita un tema en lugar de colores sueltos, lee <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por qué la IA se equivoca con la interfaz</a> y <a href="/para-ias/design-system-agentico">Qué es un design system agéntico</a>. Para comparar con otras bibliotecas, mira <a href={T.shadcn}>Refy vs shadcn/ui</a> y <a href={T.agentic}>Refy, Once UI y Supernova</a>.</p>
      </>],
    ],
    guidesPublished,
  ),
};

// Comparativo 1: Refy x shadcn/ui. Fatos do shadcn/ui só de ui.shadcn.com/docs e /docs/mcp.
const shadcnCompare: Record<Locale, BlogPost> = {
  pt: post(blogMeta.pt["refy-x-shadcn-ui-para-quem-constroi-com-ia"],
    [
      ["resposta-curta", "A resposta curta", <>
        <p>Os dois servem para montar tela em React, e os dois têm servidor MCP para agentes de IA. A diferença está no que acontece depois que o agente escreve o código.</p>
        <p>O shadcn/ui entrega o código do componente para o seu projeto, e você ou o agente editam esse código. O Refy é um pacote com versão: o agente consulta a API, escreve a tela e manda o código para uma conferência que diz o que está fora do padrão.</p>
        <p>Se você quer ser dono de cada linha do componente, o shadcn/ui foi feito para isso. Se você quer que o agente siga um padrão e que uma ferramenta cobre esse padrão, o Refy foi feito para isso. O resto do artigo mostra os fatos por trás dessa resposta, com link para a fonte.</p>
      </>],
      ["modelo", "Código copiado ou pacote com versão", <>
        <p>A {ext(shadcnDocs, "documentação do shadcn/ui")} começa assim: "This is not a component library. It is how you build your component library." Em português: não é uma biblioteca de componentes, é o jeito de construir a sua. Segundo a mesma página, o shadcn/ui entrega o código real do componente, e para mudar um botão você edita o código dele direto.</p>
        <p>Entre os princípios da página está "AI-Ready": código aberto para o modelo ler, entender e melhorar. A lógica é que o agente lê o código que está no projeto e mexe nele.</p>
        <p>O Refy segue outro modelo. Os componentes vêm no pacote <code>{packageName}</code>, e você atualiza trocando a versão. A aparência não mora no código do componente: cor, fonte, raio e espaço ficam num arquivo de tema. O agente não edita o botão. Ele usa o botão com as props que a API aceita.</p>
      </>],
      ["mcp", "O que o MCP de cada um faz", <>
        <p>Os dois têm servidor MCP, mas as ferramentas respondem perguntas diferentes.</p>
        <p>Segundo a {ext(shadcnMcp, "página do MCP do shadcn/ui")}, o servidor deixa o assistente navegar, buscar e instalar itens de registros: listar componentes, blocos e templates, achar componente por nome ou função e adicionar com um pedido como "add a login form". A página cita Claude Code, Cursor, VS Code, Codex e OpenCode. A instalação começa com:</p>
        {code("Terminal", shadcnInit, "bash")}
        <p>O servidor MCP do Refy tem onze ferramentas. Três ajudam a escolher e usar: <code>refy_search</code> acha a família pela necessidade, <code>refy_component</code> lê a API e <code>refy_collections</code> lista as coleções. Uma confere o código: <code>refy_validate</code>. Duas leem uma tela inteira: <code>refy_translate</code> diz, região por região, o que o Refy usa, e <code>refy_template</code> entrega o template. Três cuidam do tema: <code>refy_theme_generate</code>, <code>refy_theme_extract</code> e <code>refy_theme_validate</code>. Uma dá nota de conformidade a um site ou projeto: <code>refy_audit</code>. E <code>refy_compare</code> compara capturas de tela. O servidor remoto, em <code>{mcpSetup.remote}</code>, funciona no Claude e no ChatGPT sem instalar nada.</p>
      </>],
      ["conferencia", "A conferência depois que o agente escreve", <>
        <p>Este é o ponto que mais separa os dois. A página do MCP do shadcn/ui descreve navegar, buscar e instalar. Ela não descreve uma etapa que confira o código que o agente escreveu.</p>
        <p>No Refy, essa etapa é uma ferramenta. O <code>refy_validate</code> lê o código da tela e devolve achados com linha, regra e correção: prop que não existe, prop obrigatória esquecida, valor fora da lista aceita, <code>button</code> ou <code>input</code> crus onde o Refy tem componente, cor ou fonte escrita à mão e import de caminho interno. Lista vazia quer dizer que passou. A mesma conferência roda no CI com <code>refy-agent check</code>, que sai com erro quando acha problema.</p>
        <p>Para quem não programa, a diferença é simples. No primeiro caso, alguém precisa ler o código para saber se o agente seguiu o padrão. No segundo, a ferramenta aponta onde ele não seguiu.</p>
      </>],
      ["tema", "Cor e marca", <>
        <p>No Refy, o agente não decide a cor. Ele usa os tokens do tema, e o <code>refy_validate</code> aponta cor literal. Para criar o tema, <code>refy_theme_generate</code> parte de uma cor da marca e devolve tema claro e escuro com contraste WCAG AA conferido. O passo a passo está em <a href={T.theme}>Como criar um tema de design system com IA</a>.</p>
        <p>No shadcn/ui, como o código do componente é seu, a aparência também é: você ou o agente mudam no próprio código.</p>
      </>],
      ["plataformas", "Web, celular e interface gerada por agente", <>
        <p>O Refy tem um pacote para React Native, o <code>@refy-design/mobile</code>, com as mesmas props e o mesmo arquivo de tema da web. Tem também o <code>@refy-design/a2ui</code>, para o agente responder com interface pelo protocolo A2UI, na web e no celular. Veja <a href={blogHref("interface-gerada-por-agente-com-a2ui-e-react")}>Interface gerada por agente com A2UI e React</a>.</p>
        <p>As páginas do shadcn/ui que consultamos não falam de React Native, então este artigo não afirma nada sobre isso.</p>
      </>],
      ["quando", "Quando escolher cada um", <>
        <ul>
          <li>Escolha o shadcn/ui se você quer o código do componente no projeto, pretende mudar a estrutura dos componentes e tem alguém para revisar o que o agente escreve.</li>
          <li>Escolha o Refy se você quer que o agente siga uma API fixa, quer a conferência automática no chat e no CI, quer trocar a marca num arquivo só ou precisa da mesma tela na web e no React Native.</li>
        </ul>
        <p>O Refy usa a licença Apache 2.0, não cobra nada, e o servidor remoto não pede conta nem chave.</p>
      </>],
      ["testar", "Para testar", <>
        <p>Ligue o servidor do Refy no seu agente com o guia <a href={T.mcp}>Design system MCP para agentes de IA</a> e peça a mesma tela que você pediria com o shadcn/ui. Compare o código e a lista de achados do <code>refy_validate</code>. O conceito por trás está em <a href="/para-ias/design-system-agentico">O que é um design system agêntico</a>, e a comparação com Once UI e Supernova está em <a href={T.agentic}>Design system agêntico: Refy, Once UI e Supernova</a>.</p>
        <p>Consultamos as páginas do shadcn/ui em 19 de dezembro de 2026. Se algo mudou, vale o que está no link.</p>
      </>],
    ],
    guidesPublished,
  ),
  en: post(blogMeta.en["refy-x-shadcn-ui-para-quem-constroi-com-ia"],
    [
      ["resposta-curta", "The short answer", <>
        <p>Both are used to build screens in React, and both have an MCP server for AI agents. The difference is what happens after the agent writes the code.</p>
        <p>shadcn/ui hands the component code to your project, and you or the agent edit that code. Refy is a versioned package: the agent looks up the API, writes the screen and sends the code to a check that says what is off the standard.</p>
        <p>If you want to own every line of the component, shadcn/ui was made for that. If you want the agent to follow a standard and a tool that enforces it, Refy was made for that. The rest of this article shows the facts behind that answer, with a link to each source.</p>
      </>],
      ["modelo", "Copied code or a versioned package", <>
        <p>The {ext(shadcnDocs, "shadcn/ui documentation")} opens with: "This is not a component library. It is how you build your component library." The same page says shadcn/ui hands you the actual component code, and to change a button you edit its code directly.</p>
        <p>One of the principles on that page is "AI-Ready": open code for LLMs to read, understand and improve. The idea is that the agent reads the code in your project and changes it.</p>
        <p>Refy follows another model. The components ship in the <code>{packageName}</code> package, and you update by changing the version. The look does not live in the component code: color, font, radius and spacing sit in a theme file. The agent does not edit the button. It uses the button with the props the API accepts.</p>
      </>],
      ["mcp", "What each MCP server does", <>
        <p>Both have an MCP server, but the tools answer different questions.</p>
        <p>According to the {ext(shadcnMcp, "shadcn/ui MCP page")}, the server lets the assistant browse, search and install items from registries: list components, blocks and templates, find a component by name or function and add it with a request like "add a login form". The page names Claude Code, Cursor, VS Code, Codex and OpenCode. Setup starts with:</p>
        {code("Terminal", shadcnInit, "bash")}
        <p>The Refy MCP server has eleven tools. Three help pick and use: <code>refy_search</code> finds the family by need, <code>refy_component</code> reads the API and <code>refy_collections</code> lists the collections. One checks the code: <code>refy_validate</code>. Two read a whole screen: <code>refy_translate</code> says, region by region, what Refy uses, and <code>refy_template</code> returns the template. Three handle the theme: <code>refy_theme_generate</code>, <code>refy_theme_extract</code> and <code>refy_theme_validate</code>. One grades a site or project for conformance: <code>refy_audit</code>. And <code>refy_compare</code> compares screenshots. The remote server, at <code>{mcpSetup.remote}</code>, works in Claude and ChatGPT with nothing to install.</p>
      </>],
      ["conferencia", "The check after the agent writes", <>
        <p>This is where the two differ most. The shadcn/ui MCP page describes browsing, searching and installing. It does not describe a step that checks the code the agent wrote.</p>
        <p>In Refy, that step is a tool. <code>refy_validate</code> reads the screen code and returns findings with line, rule and fix: a prop that does not exist, a required prop left out, a value outside the accepted list, a raw <code>button</code> or <code>input</code> where Refy has a component, a color or font written by hand and an import from an internal path. An empty list means it passed. The same check runs in CI with <code>refy-agent check</code>, which exits with an error when it finds a problem.</p>
        <p>If you do not write code, the difference is simple. In the first case, someone has to read the code to know whether the agent followed the standard. In the second, the tool points to where it did not.</p>
      </>],
      ["tema", "Color and brand", <>
        <p>In Refy, the agent does not decide the color. It uses the theme tokens, and <code>refy_validate</code> flags literal colors. To create the theme, <code>refy_theme_generate</code> starts from one brand color and returns light and dark themes with WCAG AA contrast checked. The walkthrough is in <a href={T.theme}>How to create a design system theme with AI</a>.</p>
        <p>In shadcn/ui, since the component code is yours, so is the look: you or the agent change it in the code itself.</p>
      </>],
      ["plataformas", "Web, mobile and agent-generated UI", <>
        <p>Refy has a React Native package, <code>@refy-design/mobile</code>, with the same props and the same theme file as the web. It also has <code>@refy-design/a2ui</code>, so the agent can answer with interface over the A2UI protocol, on the web and on the phone. See <a href={blogHref("interface-gerada-por-agente-com-a2ui-e-react")}>Agent-generated UI with A2UI and React</a>.</p>
        <p>The shadcn/ui pages we read do not mention React Native, so this article makes no claim about it.</p>
      </>],
      ["quando", "When to pick each one", <>
        <ul>
          <li>Pick shadcn/ui if you want the component code in your project, plan to change how components are built and have someone to review what the agent writes.</li>
          <li>Pick Refy if you want the agent to follow a fixed API, want the automatic check in chat and in CI, want to change the brand in one file or need the same screen on the web and in React Native.</li>
        </ul>
        <p>Refy uses the Apache 2.0 license, costs nothing, and the remote server needs no account and no key.</p>
      </>],
      ["testar", "Try it", <>
        <p>Connect the Refy server to your agent with the guide <a href={T.mcp}>MCP design system for AI agents</a> and ask for the same screen you would ask for with shadcn/ui. Compare the code and the list of findings from <code>refy_validate</code>. The idea behind it is in <a href="/para-ias/design-system-agentico">What an agentic design system is</a>, and the comparison with Once UI and Supernova is in <a href={T.agentic}>Agentic design system: Refy, Once UI and Supernova</a>.</p>
        <p>We read the shadcn/ui pages on December 19, 2026. If something changed, the link is the source.</p>
      </>],
    ],
    guidesPublished,
  ),
  es: post(blogMeta.es["refy-x-shadcn-ui-para-quem-constroi-com-ia"],
    [
      ["resposta-curta", "La respuesta corta", <>
        <p>Los dos sirven para armar pantallas en React, y los dos tienen servidor MCP para agentes de IA. La diferencia está en lo que pasa después de que el agente escribe el código.</p>
        <p>shadcn/ui entrega el código del componente a tu proyecto, y tú o el agente editan ese código. Refy es un paquete con versión: el agente consulta la API, escribe la pantalla y manda el código a una revisión que dice qué está fuera del estándar.</p>
        <p>Si quieres ser dueño de cada línea del componente, shadcn/ui está hecho para eso. Si quieres que el agente siga un estándar y que una herramienta lo haga cumplir, Refy está hecho para eso. El resto del artículo muestra los hechos detrás de esa respuesta, con enlace a la fuente.</p>
      </>],
      ["modelo", "Código copiado o paquete con versión", <>
        <p>La {ext(shadcnDocs, "documentación de shadcn/ui")} empieza así: "This is not a component library. It is how you build your component library." En español: no es una biblioteca de componentes, es la forma de construir la tuya. Según la misma página, shadcn/ui te entrega el código real del componente, y para cambiar un botón editas su código directamente.</p>
        <p>Entre los principios de esa página está "AI-Ready": código abierto para que el modelo lo lea, lo entienda y lo mejore. La idea es que el agente lee el código que está en el proyecto y lo cambia.</p>
        <p>Refy sigue otro modelo. Los componentes vienen en el paquete <code>{packageName}</code>, y actualizas cambiando la versión. El aspecto no vive en el código del componente: color, fuente, radio y espacio quedan en un archivo de tema. El agente no edita el botón. Usa el botón con las props que acepta la API.</p>
      </>],
      ["mcp", "Qué hace el MCP de cada uno", <>
        <p>Los dos tienen servidor MCP, pero las herramientas responden preguntas distintas.</p>
        <p>Según la {ext(shadcnMcp, "página del MCP de shadcn/ui")}, el servidor deja al asistente navegar, buscar e instalar ítems de registros: listar componentes, bloques y plantillas, encontrar un componente por nombre o función y agregarlo con un pedido como "add a login form". La página nombra Claude Code, Cursor, VS Code, Codex y OpenCode. La instalación empieza con:</p>
        {code("Terminal", shadcnInit, "bash")}
        <p>El servidor MCP de Refy tiene once herramientas. Tres ayudan a elegir y usar: <code>refy_search</code> encuentra la familia por necesidad, <code>refy_component</code> lee la API y <code>refy_collections</code> lista las colecciones. Una revisa el código: <code>refy_validate</code>. Dos leen una pantalla entera: <code>refy_translate</code> dice, región por región, qué usa Refy, y <code>refy_template</code> entrega la plantilla. Tres se ocupan del tema: <code>refy_theme_generate</code>, <code>refy_theme_extract</code> y <code>refy_theme_validate</code>. Una pone nota de conformidad a un sitio o proyecto: <code>refy_audit</code>. Y <code>refy_compare</code> compara capturas de pantalla. El servidor remoto, en <code>{mcpSetup.remote}</code>, funciona en Claude y ChatGPT sin instalar nada.</p>
      </>],
      ["conferencia", "La revisión después de que el agente escribe", <>
        <p>Aquí es donde más se separan. La página del MCP de shadcn/ui describe navegar, buscar e instalar. No describe un paso que revise el código que escribió el agente.</p>
        <p>En Refy, ese paso es una herramienta. <code>refy_validate</code> lee el código de la pantalla y devuelve hallazgos con línea, regla y corrección: una prop que no existe, una prop obligatoria olvidada, un valor fuera de la lista aceptada, <code>button</code> o <code>input</code> crudos donde Refy tiene componente, color o fuente escritos a mano e import de una ruta interna. Lista vacía quiere decir que pasó. La misma revisión corre en el CI con <code>refy-agent check</code>, que sale con error cuando encuentra un problema.</p>
        <p>Si no programas, la diferencia es simple. En el primer caso, alguien tiene que leer el código para saber si el agente siguió el estándar. En el segundo, la herramienta señala dónde no lo siguió.</p>
      </>],
      ["tema", "Color y marca", <>
        <p>En Refy, el agente no decide el color. Usa los tokens del tema, y <code>refy_validate</code> señala el color literal. Para crear el tema, <code>refy_theme_generate</code> parte de un color de la marca y devuelve tema claro y oscuro con contraste WCAG AA revisado. El paso a paso está en <a href={T.theme}>Cómo crear un tema de design system con IA</a>.</p>
        <p>En shadcn/ui, como el código del componente es tuyo, el aspecto también: tú o el agente lo cambian en el propio código.</p>
      </>],
      ["plataformas", "Web, celular e interfaz generada por agente", <>
        <p>Refy tiene un paquete para React Native, <code>@refy-design/mobile</code>, con las mismas props y el mismo archivo de tema que la web. También tiene <code>@refy-design/a2ui</code>, para que el agente responda con interfaz por el protocolo A2UI, en la web y en el celular. Mira <a href={blogHref("interface-gerada-por-agente-com-a2ui-e-react")}>Interfaz generada por agente con A2UI y React</a>.</p>
        <p>Las páginas de shadcn/ui que consultamos no hablan de React Native, así que este artículo no afirma nada sobre eso.</p>
      </>],
      ["quando", "Cuándo elegir cada uno", <>
        <ul>
          <li>Elige shadcn/ui si quieres el código del componente en el proyecto, piensas cambiar la estructura de los componentes y tienes a alguien que revise lo que escribe el agente.</li>
          <li>Elige Refy si quieres que el agente siga una API fija, quieres la revisión automática en el chat y en el CI, quieres cambiar la marca en un solo archivo o necesitas la misma pantalla en la web y en React Native.</li>
        </ul>
        <p>Refy usa la licencia Apache 2.0, no cobra nada, y el servidor remoto no pide cuenta ni clave.</p>
      </>],
      ["testar", "Para probar", <>
        <p>Conecta el servidor de Refy a tu agente con la guía <a href={T.mcp}>Design system MCP para agentes de IA</a> y pide la misma pantalla que pedirías con shadcn/ui. Compara el código y la lista de hallazgos de <code>refy_validate</code>. La idea detrás está en <a href="/para-ias/design-system-agentico">Qué es un design system agéntico</a>, y la comparación con Once UI y Supernova está en <a href={T.agentic}>Design system agéntico: Refy, Once UI y Supernova</a>.</p>
        <p>Consultamos las páginas de shadcn/ui el 19 de diciembre de 2026. Si algo cambió, vale lo que dice el enlace.</p>
      </>],
    ],
    guidesPublished,
  ),
};

// Comparativo 2: Refy, Once UI e Supernova. Só o que once-ui.com/agentic-design-system, supernova.io/for-ai
// e o anúncio do Editor MCP dizem; "a página não cita" quando ela não cita.
const compareTable = (head: string[], rows: string[][]) => (
  <table>
    <thead><tr>{head.map((cell) => <th key={cell}>{cell}</th>)}</tr></thead>
    <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => (index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index}>{cell}</td>))}</tr>)}</tbody>
  </table>
);
const agenticCompare: Record<Locale, BlogPost> = {
  pt: post(blogMeta.pt["refy-x-outros-design-systems-agenticos"],
    [
      ["termo", "O que se chama de design system agêntico", <>
        <p>Design system agêntico é um design system que o agente de IA consegue usar, e não só a pessoa. A Once UI define assim, na própria página: "A design system that a coding agent can use as well as a person can". O Refy usa o termo no mesmo sentido, em <a href="/para-ias/design-system-agentico">O que é um design system agêntico</a>.</p>
        <p>Cada produto entrega isso de um jeito. Este comparativo junta o que Refy, Once UI e Supernova dizem nas páginas deles, com link para cada fonte. Lemos as páginas em 19 de dezembro de 2026. Onde a página não diz, este texto também não diz.</p>
      </>],
      ["refy", "Refy", <>
        <p>O Refy é uma biblioteca de componentes para React e React Native, no pacote <code>{packageName}</code>, com licença Apache 2.0 e sem custo. O agente fala com ela por um servidor MCP de onze ferramentas: busca por necessidade, leitura da API, coleções, conferência de código, criação e conferência de tema, nota de conformidade e comparação de capturas de tela.</p>
        <p>O servidor remoto <code>{mcpSetup.remote}</code> funciona no Claude e no ChatGPT, sem conta e sem chave. O servidor local vem no pacote e funciona no Claude Code, no Cursor, no Codex e no VS Code. A mesma conferência roda no terminal e no CI com <code>refy-agent check</code>.</p>
      </>],
      ["once-ui", "Once UI", <>
        <p>A página {ext(onceUi, "Agentic design system")}, da Once UI, descreve um conjunto de arquivos para agente dentro do pacote npm:</p>
        <ul>
          <li>um arquivo de regras, <code>ai/rules.compact.md</code>, lido antes de tarefa de interface;</li>
          <li>um catálogo, <code>ai/catalog.json</code>, com os componentes por finalidade;</li>
          <li>pacotes por tarefa, em <code>ai/tasks</code> e <code>ai/bundles</code>, que ligam uma tarefa, como página de preços ou painel, aos componentes;</li>
          <li>exemplos, em <code>ai/examples</code>;</li>
          <li>um validador, <code>once-ui-validate-ai-code</code>, que confere o arquivo gerado contra a especificação e as regras.</li>
        </ul>
        <p>O comando abaixo escreve AGENTS.md, CLAUDE.md e uma regra do Cursor, e a página cita Claude Code, Cursor e Codex como as ferramentas que leem esses arquivos:</p>
        {code("Terminal", onceInit, "bash")}
        <p>A página diz que o núcleo, os arquivos para agente e os blocos são gratuitos, com licença MIT, e que a versão Pro, paga, acrescenta o Stack e efeitos pagos. Ela não cita servidor MCP nem React Native.</p>
      </>],
      ["supernova", "Supernova", <>
        <p>Na página {ext(supernovaAi, "For AI")}, a Supernova se apresenta como plataforma de design system e de gestão de conhecimento. Ela junta Figma, Storybook e código numa fonte única de tokens e componentes, publica a documentação e tem automações que levam tokens para produção.</p>
        <p>Para agentes, a página diz que dá para conectar a Supernova ao Claude, ao Cursor ou a qualquer cliente MCP, e que o agente lê tokens, componentes e documentação e escreve de volta neles. O {ext(supernovaMcp, "anúncio do Editor MCP")}, de 1º de setembro de 2026, cita Cursor, Claude, VS Code, Codex e ChatGPT, usa o endereço <code>https://mcp.supernova.io/mcp</code> e diz que o Editor MCP está em beta público e gratuito. A página For AI não mostra preço dos planos.</p>
        <p>A diferença de categoria é a maior: a Supernova organiza e documenta o design system que a sua equipe já tem. Ela não se apresenta como biblioteca de componentes.</p>
      </>],
      ["tabela", "Lado a lado", <>
        {compareTable(["", "Refy", "Once UI", "Supernova"], [
          ["O que é", "Biblioteca de componentes com tema por arquivo", "Biblioteca de componentes com arquivos para agente", "Plataforma para gerir e documentar um design system"],
          ["Servidor MCP", "Sim, remoto e local", "A página não cita", "Sim"],
          ["Conferência do código", "refy_validate e refy-agent check", "once-ui-validate-ai-code", "A página não descreve"],
          ["Tema com contraste conferido", "refy_theme_generate, refy_theme_extract e refy_theme_validate, com AA nos dois modos", "A página não descreve", "A página não descreve"],
          ["React Native", "@refy-design/mobile", "A página não cita", "Não se aplica"],
          ["Preço", "Sem custo, Apache 2.0", "Núcleo gratuito, MIT; Pro pago", "Planos sem preço na página; Editor MCP gratuito no beta"],
        ])}
      </>],
      ["escolher", "Como escolher", <>
        <ul>
          <li>Você já tem um design system próprio, em Figma e código, e quer que a equipe e os agentes consultem a mesma documentação: a Supernova trata disso.</li>
          <li>Você quer componentes prontos e prefere que o agente leia arquivos de regra dentro do projeto: a Once UI descreve esse caminho.</li>
          <li>Você quer componentes prontos, um agente que consulta e confere por MCP no chat, no editor e no CI, tema de marca com contraste conferido e a mesma tela na web e no React Native: é o que o Refy faz.</li>
        </ul>
        <p>O shadcn/ui não se chama de design system agêntico, mas tem servidor MCP e aparece em muita comparação. Ele tem artigo próprio: <a href={T.shadcn}>Refy x shadcn/ui para quem constrói com IA</a>.</p>
      </>],
      ["comecar", "Para testar o Refy", <>
        <p>O guia <a href={T.mcp}>Design system MCP para agentes de IA</a> liga o Refy ao Claude, ao ChatGPT e ao Cursor. Para criar a cor da marca, veja <a href={T.theme}>Como criar um tema de design system com IA</a>. Para entender os erros que a conferência pega, leia <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por que a IA erra a interface</a>.</p>
        <p>Se alguma informação sobre Once UI ou Supernova mudou, vale a página deles. Os links estão em cada seção.</p>
      </>],
    ],
    guidesPublished,
  ),
  en: post(blogMeta.en["refy-x-outros-design-systems-agenticos"],
    [
      ["termo", "What people call an agentic design system", <>
        <p>An agentic design system is one that an AI agent can use, not only a person. Once UI defines it on its own page: "A design system that a coding agent can use as well as a person can". Refy uses the term the same way, in <a href="/para-ias/design-system-agentico">What an agentic design system is</a>.</p>
        <p>Each product delivers it differently. This comparison puts together what Refy, Once UI and Supernova say on their own pages, with a link to each source. We read the pages on December 19, 2026. Where a page does not say something, this article does not say it either.</p>
      </>],
      ["refy", "Refy", <>
        <p>Refy is a component library for React and React Native, in the <code>{packageName}</code> package, under the Apache 2.0 license and free of charge. The agent talks to it through an MCP server with eleven tools: search by need, API lookup, collections, code check, theme creation and checking, a conformance grade, and screenshot comparison.</p>
        <p>The remote server <code>{mcpSetup.remote}</code> works in Claude and ChatGPT, with no account and no key. The local server ships in the package and works in Claude Code, Cursor, Codex and VS Code. The same check runs in the terminal and in CI with <code>refy-agent check</code>.</p>
      </>],
      ["once-ui", "Once UI", <>
        <p>Once UI's {ext(onceUi, "Agentic design system")} page describes a set of agent files inside the npm package:</p>
        <ul>
          <li>a rules file, <code>ai/rules.compact.md</code>, loaded before UI tasks;</li>
          <li>a catalog, <code>ai/catalog.json</code>, listing components by purpose;</li>
          <li>task bundles, in <code>ai/tasks</code> and <code>ai/bundles</code>, that map a task such as a pricing page or a dashboard to components;</li>
          <li>examples, in <code>ai/examples</code>;</li>
          <li>a validator, <code>once-ui-validate-ai-code</code>, that checks a generated file against the spec and the rules.</li>
        </ul>
        <p>The command below writes AGENTS.md, CLAUDE.md and a Cursor rule, and the page names Claude Code, Cursor and Codex as the tools that read those files:</p>
        {code("Terminal", onceInit, "bash")}
        <p>The page says the core library, the agent files and the blocks are free and MIT licensed, and that the paid Pro version adds Stack and paid effects. It does not mention an MCP server or React Native.</p>
      </>],
      ["supernova", "Supernova", <>
        <p>On its {ext(supernovaAi, "For AI")} page, Supernova presents itself as a design system and knowledge management platform. It connects Figma, Storybook and code into one source of truth for tokens and components, publishes documentation and has automations that ship tokens to production.</p>
        <p>For agents, the page says you can connect Supernova to Claude, Cursor or any MCP client, and that agents read tokens, components and documentation and write back to them. The {ext(supernovaMcp, "Editor MCP announcement")}, from September 1, 2026, names Cursor, Claude, VS Code, Codex and ChatGPT, uses the address <code>https://mcp.supernova.io/mcp</code> and says Editor MCP is in public beta and free to use. The For AI page lists no plan prices.</p>
        <p>The category difference is the biggest one: Supernova organizes and documents the design system your team already has. It does not present itself as a component library.</p>
      </>],
      ["tabela", "Side by side", <>
        {compareTable(["", "Refy", "Once UI", "Supernova"], [
          ["What it is", "Component library with a theme file", "Component library with agent files", "Platform to manage and document a design system"],
          ["MCP server", "Yes, remote and local", "Not mentioned on the page", "Yes"],
          ["Code check", "refy_validate and refy-agent check", "once-ui-validate-ai-code", "Not described on the page"],
          ["Theme with contrast checked", "refy_theme_generate, refy_theme_extract and refy_theme_validate, AA in both modes", "Not described on the page", "Not described on the page"],
          ["React Native", "@refy-design/mobile", "Not mentioned on the page", "Does not apply"],
          ["Price", "Free, Apache 2.0", "Free core, MIT; paid Pro", "No plan prices on the page; Editor MCP free in beta"],
        ])}
      </>],
      ["escolher", "How to choose", <>
        <ul>
          <li>You already have your own design system, in Figma and code, and want the team and the agents to read the same documentation: Supernova covers that.</li>
          <li>You want ready-made components and prefer the agent to read rule files inside the project: Once UI describes that path.</li>
          <li>You want ready-made components, an agent that looks up and checks over MCP in chat, in the editor and in CI, a brand theme with contrast checked and the same screen on the web and in React Native: that is what Refy does.</li>
        </ul>
        <p>shadcn/ui does not call itself an agentic design system, but it has an MCP server and shows up in many comparisons. It has its own article: <a href={T.shadcn}>Refy vs shadcn/ui for building with AI</a>.</p>
      </>],
      ["comecar", "To try Refy", <>
        <p>The guide <a href={T.mcp}>MCP design system for AI agents</a> connects Refy to Claude, ChatGPT and Cursor. To build the brand color, see <a href={T.theme}>How to create a design system theme with AI</a>. To understand the mistakes the check catches, read <a href={blogHref("por-que-a-ia-erra-a-interface")}>Why AI gets your UI wrong</a>.</p>
        <p>If anything about Once UI or Supernova has changed, their page is the source. The links are in each section.</p>
      </>],
    ],
    guidesPublished,
  ),
  es: post(blogMeta.es["refy-x-outros-design-systems-agenticos"],
    [
      ["termo", "Qué se llama design system agéntico", <>
        <p>Un design system agéntico es uno que el agente de IA puede usar, no solo la persona. Once UI lo define así en su propia página: "A design system that a coding agent can use as well as a person can". Refy usa el término en el mismo sentido, en <a href="/para-ias/design-system-agentico">Qué es un design system agéntico</a>.</p>
        <p>Cada producto lo entrega de una forma. Esta comparativa junta lo que Refy, Once UI y Supernova dicen en sus páginas, con enlace a cada fuente. Leímos las páginas el 19 de diciembre de 2026. Donde la página no dice algo, este texto tampoco lo dice.</p>
      </>],
      ["refy", "Refy", <>
        <p>Refy es una biblioteca de componentes para React y React Native, en el paquete <code>{packageName}</code>, con licencia Apache 2.0 y sin costo. El agente habla con ella por un servidor MCP de once herramientas: búsqueda por necesidad, lectura de la API, colecciones, revisión de código, creación y revisión de tema, nota de conformidad y comparación de capturas de pantalla.</p>
        <p>El servidor remoto <code>{mcpSetup.remote}</code> funciona en Claude y ChatGPT, sin cuenta y sin clave. El servidor local viene en el paquete y funciona en Claude Code, Cursor, Codex y VS Code. La misma revisión corre en la terminal y en el CI con <code>refy-agent check</code>.</p>
      </>],
      ["once-ui", "Once UI", <>
        <p>La página {ext(onceUi, "Agentic design system")}, de Once UI, describe un conjunto de archivos para agentes dentro del paquete npm:</p>
        <ul>
          <li>un archivo de reglas, <code>ai/rules.compact.md</code>, que se lee antes de una tarea de interfaz;</li>
          <li>un catálogo, <code>ai/catalog.json</code>, con los componentes por finalidad;</li>
          <li>paquetes por tarea, en <code>ai/tasks</code> y <code>ai/bundles</code>, que unen una tarea, como página de precios o panel, con los componentes;</li>
          <li>ejemplos, en <code>ai/examples</code>;</li>
          <li>un validador, <code>once-ui-validate-ai-code</code>, que revisa el archivo generado contra la especificación y las reglas.</li>
        </ul>
        <p>El comando de abajo escribe AGENTS.md, CLAUDE.md y una regla de Cursor, y la página nombra Claude Code, Cursor y Codex como las herramientas que leen esos archivos:</p>
        {code("Terminal", onceInit, "bash")}
        <p>La página dice que el núcleo, los archivos para agentes y los bloques son gratuitos, con licencia MIT, y que la versión Pro, de pago, agrega Stack y efectos de pago. No menciona servidor MCP ni React Native.</p>
      </>],
      ["supernova", "Supernova", <>
        <p>En su página {ext(supernovaAi, "For AI")}, Supernova se presenta como plataforma de design system y de gestión del conocimiento. Une Figma, Storybook y código en una sola fuente de tokens y componentes, publica la documentación y tiene automatizaciones que llevan tokens a producción.</p>
        <p>Para agentes, la página dice que se puede conectar Supernova a Claude, Cursor o cualquier cliente MCP, y que el agente lee tokens, componentes y documentación y escribe de vuelta en ellos. El {ext(supernovaMcp, "anuncio del Editor MCP")}, del 1 de septiembre de 2026, nombra Cursor, Claude, VS Code, Codex y ChatGPT, usa la dirección <code>https://mcp.supernova.io/mcp</code> y dice que Editor MCP está en beta pública y es gratuito. La página For AI no muestra precios de los planes.</p>
        <p>La diferencia de categoría es la mayor: Supernova organiza y documenta el design system que tu equipo ya tiene. No se presenta como biblioteca de componentes.</p>
      </>],
      ["tabela", "Lado a lado", <>
        {compareTable(["", "Refy", "Once UI", "Supernova"], [
          ["Qué es", "Biblioteca de componentes con tema por archivo", "Biblioteca de componentes con archivos para agentes", "Plataforma para gestionar y documentar un design system"],
          ["Servidor MCP", "Sí, remoto y local", "La página no lo menciona", "Sí"],
          ["Revisión del código", "refy_validate y refy-agent check", "once-ui-validate-ai-code", "La página no lo describe"],
          ["Tema con contraste revisado", "refy_theme_generate, refy_theme_extract y refy_theme_validate, con AA en los dos modos", "La página no lo describe", "La página no lo describe"],
          ["React Native", "@refy-design/mobile", "La página no lo menciona", "No aplica"],
          ["Precio", "Sin costo, Apache 2.0", "Núcleo gratuito, MIT; Pro de pago", "Planes sin precio en la página; Editor MCP gratuito en beta"],
        ])}
      </>],
      ["escolher", "Cómo elegir", <>
        <ul>
          <li>Ya tienes un design system propio, en Figma y código, y quieres que el equipo y los agentes consulten la misma documentación: Supernova se ocupa de eso.</li>
          <li>Quieres componentes listos y prefieres que el agente lea archivos de reglas dentro del proyecto: Once UI describe ese camino.</li>
          <li>Quieres componentes listos, un agente que consulta y revisa por MCP en el chat, en el editor y en el CI, un tema de marca con contraste revisado y la misma pantalla en la web y en React Native: eso es lo que hace Refy.</li>
        </ul>
        <p>shadcn/ui no se llama design system agéntico, pero tiene servidor MCP y aparece en muchas comparativas. Tiene su propio artículo: <a href={T.shadcn}>Refy vs shadcn/ui para construir con IA</a>.</p>
      </>],
      ["comecar", "Para probar Refy", <>
        <p>La guía <a href={T.mcp}>Design system MCP para agentes de IA</a> conecta Refy a Claude, ChatGPT y Cursor. Para crear el color de la marca, mira <a href={T.theme}>Cómo crear un tema de design system con IA</a>. Para entender los errores que atrapa la revisión, lee <a href={blogHref("por-que-a-ia-erra-a-interface")}>Por qué la IA se equivoca con la interfaz</a>.</p>
        <p>Si algún dato sobre Once UI o Supernova cambió, vale su página. Los enlaces están en cada sección.</p>
      </>],
    ],
    guidesPublished,
  ),
};

export const localizedBlogPosts: Record<Locale, Record<BlogTopic, BlogPost>> = Object.fromEntries(
  (["pt", "en", "es"] as const).map((locale) => [locale, {
    "por-que-a-ia-erra-a-interface": whyAi[locale],
    "design-system-no-claude-code-cursor-e-codex-com-mcp": mcpHowTo[locale],
    "interface-gerada-por-agente-com-a2ui-e-react": a2uiArticle[locale],
    "design-system-mcp-para-agentes-de-ia": mcpGuide[locale],
    "como-criar-tema-de-design-system-com-ia": themeGuide[locale],
    "refy-x-shadcn-ui-para-quem-constroi-com-ia": shadcnCompare[locale],
    "refy-x-outros-design-systems-agenticos": agenticCompare[locale],
  }]),
) as Record<Locale, Record<BlogTopic, BlogPost>>;

export const blogDate = (locale: Locale, date = blogPublished) =>
  new Intl.DateTimeFormat(htmlLang[locale], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

/** Link interno no texto do artigo: navega sem recarregar a página (o mesmo critério das Docs). */
const internalHref = (event: { target: EventTarget; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; button: number }) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return null;
  const link = (event.target as Element).closest?.("a[href^='/']");
  return link?.getAttribute("href") ?? null;
};

/** Índice do blog (sem `topic`) ou um artigo, na mesma moldura das Docs: menu, texto e sumário. */
export function BlogPage({ topic, onLink }: { topic?: BlogTopic; onLink: (href: string) => void }) {
  const { locale } = useSiteLocale();
  const text = blogText[locale];
  const posts = localizedBlogPosts[locale];
  const go = (href: string) => (event: { preventDefault: () => void }) => { event.preventDefault(); onLink(href); };
  const link = (item: { href: string }, props: SettingsSubnavLinkProps) => <a {...props} onClick={go(item.href)} />;
  const items = [{ href: blogHref(), label: text.all }, ...blogTopics.map((id) => ({ href: blogHref(id), label: posts[id].label }))];
  const page = topic ? posts[topic] : null;
  const index = topic ? blogTopics.indexOf(topic) : -1;
  const previous = index > 0 ? blogTopics[index - 1] : undefined;
  const next = index >= 0 && index < blogTopics.length - 1 ? blogTopics[index + 1] : undefined;
  return (
    <main id="site-content" className={styles.docGrid}>
      <SideNav title={text.title}>
        <div className={styles.sideLinks}>
          <SettingsSubnav label={text.pages} activeHref={blogHref(topic)} renderLink={link} items={items} />
        </div>
      </SideNav>
      <article
        className={styles.article}
        onClick={(event) => {
          const href = internalHref(event);
          if (!href || event.defaultPrevented) return;
          event.preventDefault();
          onLink(href);
        }}
      >
        {page ? (
          <>
            <Heading eyebrow={<SiteTrail items={[{ label: text.title, href: "/blog" }, { label: page.label }]} fallback={text.title} onLink={onLink} />} title={page.label} description={page.description} />
            <p className={`${styles.releaseMeta} ${styles.blogByline}`}>{text.by} {blogAuthor} · <time dateTime={page.published}>{blogDate(locale, page.published)}</time></p>
            <Prose measure="full" className={styles.docProse}>{linkFamilies(page.body)}</Prose>
            <nav className={styles.docPager} aria-label={text.pager}>
              {previous && <NavCard direction="back" eyebrow={text.previous} title={posts[previous].label} href={localePath(locale, blogHref(previous))} onClick={go(blogHref(previous))} />}
              {next && <NavCard direction="forward" eyebrow={text.next} title={posts[next].label} href={localePath(locale, blogHref(next))} onClick={go(blogHref(next))} className={styles.docPagerNext} />}
            </nav>
          </>
        ) : (
          <>
            <Heading title={text.title} description={text.description} />
            <div className={styles.blogList}>
              {blogTopics.map((id) => (
                <section key={id} id={id}>
                  <NavCard eyebrow={blogDate(locale, posts[id].published)} title={posts[id].label} description={posts[id].description} href={localePath(locale, blogHref(id))} onClick={go(blogHref(id))} />
                </section>
              ))}
            </div>
          </>
        )}
      </article>
      <Toc key={topic ?? "blog"} items={page ? page.sections : blogTopics.map((id) => [id, posts[id].label])} />
    </main>
  );
}
