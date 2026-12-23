import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { Button, CodeBlock } from "../../index";
import styles from "./RefySitePage.module.css";
import type { Locale } from "./i18n";
import { useSiteLocale } from "./i18n";
import { packageName, packageVersion } from "./packageRelease";
import { WorkspaceLoading } from "./SiteLoading";
import { GuidePage, docGroupLabel, registerAiNav, siteNavGroups } from "./SiteDocs";
import { binSince } from "./docsVersion";
import type { DocPage, GuideLink } from "./SiteDocs";

// Para IAs: tudo que um agente de código usa para montar tela com o refy mora aqui (pedido de 09/11:
// o MCP estava escondido nas Docs). A visão geral é /para-ias; MCP, Plugin e CLI têm página própria.

export type AiTopic = "design-system-agentico" | "mcp" | "plugin" | "cli" | "a2ui";
export const aiTopics: AiTopic[] = ["design-system-agentico", "mcp", "plugin", "cli", "a2ui"];
export const aiHref = (topic?: AiTopic) => (topic ? `/para-ias/${topic}` : "/para-ias");

const mcpAdd = `claude mcp add refy -- npx --no-install refy-mcp`;
const mcpAddPinned = `claude mcp add refy -- npx -y -p ${packageName}@${packageVersion} refy-mcp`;
const mcpJson = `{
  "mcpServers": {
    "refy": {
      "command": "npx",
      "args": ["-y", "-p", "${packageName}@${packageVersion}", "refy-mcp"]
    }
  }
}`;
const mcpRemote = "https://refy.design/mcp";
// Endereços públicos do refy nas lojas oficiais (diretório de conectores do Claude e plugins do ChatGPT).
export const storeLinks = {
  claude: "https://claude.ai/directory/refy-design",
  chatgpt: "https://chatgpt.com/plugins/plugin_asdk_app_6af4e5a94ea481919e41373eec640825",
} as const;
const storeLink = (href: string, label: ReactNode) => <a href={href} target="_blank" rel="noreferrer">{label}</a>;
const mcpArgs = `["-y", "-p", "${packageName}@${packageVersion}", "refy-mcp"]`;
const codexAdd = `codex mcp add refy -- npx -y -p ${packageName}@${packageVersion} refy-mcp`;
const codexToml = `[mcp_servers.refy]
command = "npx"
args = ${mcpArgs}`;
const vscodeJson = `{
  "servers": {
    "refy": {
      "type": "stdio",
      "command": "npx",
      "args": ${mcpArgs}
    }
  }
}`;

interface McpText {
  description: string;
  sections: Record<"web" | "requisitos" | "claude-code" | "codex" | "kiro" | "outros" | "ferramentas" | "testar" | "terminal" | "limites", string>;
  web: ReactNode; webClaude: ReactNode; webChatgpt: ReactNode; webGemini: ReactNode; webLimit: ReactNode;
  requires: ReactNode; withPackage: ReactNode; pinned: ReactNode; others: ReactNode; envNote: ReactNode;
  codex: ReactNode; codexFile: ReactNode; kiro: ReactNode; vscode: ReactNode;
  head: [string, string]; tools: Array<[string, string]>; resources: ReactNode;
  tryIt: ReactNode; prompt: string; terminal: ReactNode; limits: ReactNode[];
}
const mcpText: Record<Locale, McpText> = {
  pt: {
    description: "O pacote web traz um servidor MCP. Com ele, o agente acha o componente pela necessidade, lê a API, confere o código e gera tema sem sair da conversa.",
    sections: { web: "Claude, ChatGPT e Gemini na web", requisitos: "Requisitos", "claude-code": "Claude Code", codex: "Codex", kiro: "Kiro", outros: "Cursor, Windsurf e VS Code", ferramentas: "Ferramentas", testar: "Testar", terminal: "Sem MCP", limites: "Limites" },
    web: <>No chat do navegador ou do celular, conecte o servidor remoto. Não precisa instalar nada nem fazer login:</>,
    webClaude: <><strong>Claude.</strong> Abra o {storeLink(storeLinks.claude, "refy no diretório do Claude")} e clique em Conectar. Ou adicione um conector personalizado com o endereço acima e sem autenticação; no plano gratuito, cabe um conector personalizado.</>,
    webChatgpt: <><strong>ChatGPT.</strong> Abra o {storeLink(storeLinks.chatgpt, "refy nos plugins do ChatGPT")} e adicione. Sem a loja, ative o modo de desenvolvedor nas configurações (planos Plus, Pro, Business, Enterprise e Edu, no site), crie um app com o endereço acima e autenticação nenhuma. Na conversa, ligue o refy pelo botão +.</>,
    webGemini: <><strong>Gemini.</strong> Em gemini.google.com, Configurações, Apps conectados, adicione um app personalizado com o endereço acima. Por enquanto o Google libera isso só para conta pessoal nos Estados Unidos, em inglês.</>,
    webLimit: <>O servidor remoto não lê arquivos da sua máquina: <code>refy_validate</code> recebe o código na conversa e não confere tipos, e <code>refy_compare</code> só existe no servidor local.</>,
    requires: <>Node e <code>{packageName}</code> {packageVersion} ou mais. A validação usa o TypeScript do projeto, 5 ou 7 (<code>npm install --save-dev typescript</code>).</>,
    withPackage: <>Com o pacote instalado no projeto, na pasta dele:</>,
    pinned: <>Sem o pacote no projeto, o npx baixa a versão indicada. Use a mesma versão do projeto, para o catálogo e a validação baterem:</>,
    others: <>Cursor (<code>.cursor/mcp.json</code>), Windsurf e outros clientes que leem <code>mcpServers</code>:</>,
    codex: <>No terminal, com o Codex instalado:</>,
    codexFile: <>Ou direto no arquivo de configuração do Codex, <code>~/.codex/config.toml</code>:</>,
    kiro: <>O Kiro lê <code>mcpServers</code> em <code>.kiro/settings/mcp.json</code>, na pasta do projeto, ou em <code>~/.kiro/settings/mcp.json</code>, para todos os projetos:</>,
    vscode: <>O VS Code usa a chave <code>servers</code>, em <code>.vscode/mcp.json</code>:</>,
    envNote: <>O servidor fala por stdio. <code>REFY_MCP_PROJECT</code> muda a pasta que <code>refy_validate</code> lê; sem ela, vale a pasta onde o cliente abriu o servidor.</>,
    head: ["Ferramenta", "O que faz"],
    tools: [
      ["refy_search", "Acha a família pela necessidade escrita em português, inglês ou espanhol, com o motivo e o import."],
      ["refy_component", "Lê a ficha: props com tipo e padrão, os campos de cada tipo citado, exemplos, como usar, alternativas e teclado. Também lê ThemeProvider e LocaleProvider."],
      ["refy_collections", "Lista as coleções (core e especializadas) com os membros."],
      ["refy_validate", "Confere o código: prop obrigatória ausente, valor fora da união, controle HTML cru, cor ou fonte literal, import interno e, no servidor local, erro de tipo do TypeScript do projeto."],
      ["refy_theme_generate", "Gera tema claro e escuro a partir de uma cor, com contraste AA."],
      ["refy_theme_validate", "Confere um tema: tokens, referências e contraste AA."],
      ["refy_theme_extract", "Tira tema claro e escuro das cores, fontes e raios de um site, com a razão de cada escolha e contraste AA conferido."],
      ["refy_compare", "Compara a captura do original com a da tela do refy e mostra onde diferem."],
    ],
    resources: <>Recursos: <code>refy://instructions</code>, <code>refy://control-choices</code>, <code>refy://theme-probe</code>, <code>refy://catalog</code> e <code>refy://component/{"{name}"}</code>.</>,
    tryIt: <>Abra o agente na pasta do projeto e peça uma tela. Ele chama <code>refy_search</code> e <code>refy_component</code> antes de escrever e <code>refy_validate</code> depois.</>,
    prompt: "Use o refy para montar uma tela de login com e-mail e senha. Confira o código com refy_validate.",
    terminal: <>As mesmas consultas rodam no terminal, para agentes sem MCP e para a CI: veja <a href="/para-ias/cli">CLI</a>.</>,
    limits: [
      <>Lê só o que vem no pacote instalado e o que o agente manda. Não escreve no projeto, não acessa a rede e não chama modelo de IA.</>,
      <>A validação não confere valor vindo de variável, spread ou expressão. Teste de fluxo e revisão visual continuam com você.</>,
    ],
  },
  en: {
    description: "The web package ships an MCP server. With it, your agent finds the component by need, reads the API, checks the code and generates themes without leaving the chat.",
    sections: { web: "Claude, ChatGPT and Gemini on the web", requisitos: "Requirements", "claude-code": "Claude Code", codex: "Codex", kiro: "Kiro", outros: "Cursor, Windsurf and VS Code", ferramentas: "Tools", testar: "Try it", terminal: "Without MCP", limites: "Limits" },
    web: <>In the browser or phone chat, connect the remote server. Nothing to install and no login:</>,
    webClaude: <><strong>Claude.</strong> Open {storeLink(storeLinks.claude, "refy in the Claude directory")} and click Connect. Or add a custom connector with the address above and no authentication; the free plan fits one custom connector.</>,
    webChatgpt: <><strong>ChatGPT.</strong> Open {storeLink(storeLinks.chatgpt, "refy in ChatGPT plugins")} and add it. Without the store, turn on developer mode in settings (Plus, Pro, Business, Enterprise and Edu plans, on the website), create an app with the address above and no authentication. In the chat, turn refy on from the + button.</>,
    webGemini: <><strong>Gemini.</strong> On gemini.google.com, Settings, Connected apps, add a custom app with the address above. For now Google offers it only to personal accounts in the United States, in English.</>,
    webLimit: <>The remote server does not read files on your machine: <code>refy_validate</code> takes the code from the chat and does not check types, and <code>refy_compare</code> exists only in the local server.</>,
    requires: <>Node and <code>{packageName}</code> {packageVersion} or later. Validation uses the project's TypeScript, 5 or 7 (<code>npm install --save-dev typescript</code>).</>,
    withPackage: <>With the package installed in the project, from its folder:</>,
    pinned: <>Without the package in the project, npx downloads the given version. Use the project's version, so the catalog and the validation match it:</>,
    others: <>Cursor (<code>.cursor/mcp.json</code>), Windsurf and other clients that read <code>mcpServers</code>:</>,
    codex: <>In the terminal, with Codex installed:</>,
    codexFile: <>Or straight in the Codex config file, <code>~/.codex/config.toml</code>:</>,
    kiro: <>Kiro reads <code>mcpServers</code> from <code>.kiro/settings/mcp.json</code>, in the project folder, or from <code>~/.kiro/settings/mcp.json</code>, for every project:</>,
    vscode: <>VS Code uses the <code>servers</code> key, in <code>.vscode/mcp.json</code>:</>,
    envNote: <>The server talks over stdio. <code>REFY_MCP_PROJECT</code> changes the folder <code>refy_validate</code> reads; without it, the folder where the client started the server is used.</>,
    head: ["Tool", "What it does"],
    tools: [
      ["refy_search", "Finds the family from a need written in English, Portuguese or Spanish, with the reason and the import."],
      ["refy_component", "Reads the component page: props with type and default, the fields of each type they name, examples, usage, alternatives and keyboard. It also reads ThemeProvider and LocaleProvider."],
      ["refy_collections", "Lists the collections (core and specialized) with their members."],
      ["refy_validate", "Checks the code: missing required prop, value outside the union, raw HTML control, literal color or font, internal import and, on the local server, type errors from the project's TypeScript."],
      ["refy_theme_generate", "Generates light and dark themes from one color, with AA contrast."],
      ["refy_theme_validate", "Checks a theme: tokens, references and AA contrast."],
      ["refy_theme_extract", "Builds light and dark themes from a site's colors, fonts and radii, with the reason for each choice and AA contrast checked."],
      ["refy_compare", "Compares a capture of the original with the refy screen and shows where they differ."],
    ],
    resources: <>Resources: <code>refy://instructions</code>, <code>refy://control-choices</code>, <code>refy://theme-probe</code>, <code>refy://catalog</code> and <code>refy://component/{"{name}"}</code>.</>,
    tryIt: <>Open the agent in the project folder and ask for a screen. It calls <code>refy_search</code> and <code>refy_component</code> before writing and <code>refy_validate</code> after.</>,
    prompt: "Use refy to build a login screen with email and password. Check the code with refy_validate.",
    terminal: <>The same lookups run in the terminal, for agents without MCP and for CI: see <a href="/para-ias/cli">CLI</a>.</>,
    limits: [
      <>It reads only what ships in the installed package and what the agent sends. It does not write to the project, does not use the network and does not call an AI model.</>,
      <>Validation does not check values coming from a variable, spread or expression. Flow tests and visual review are still on you.</>,
    ],
  },
  es: {
    description: "El paquete web trae un servidor MCP. Con él, tu agente encuentra el componente por necesidad, lee la API, revisa el código y genera temas sin salir de la conversación.",
    sections: { web: "Claude, ChatGPT y Gemini en la web", requisitos: "Requisitos", "claude-code": "Claude Code", codex: "Codex", kiro: "Kiro", outros: "Cursor, Windsurf y VS Code", ferramentas: "Herramientas", testar: "Probar", terminal: "Sin MCP", limites: "Límites" },
    web: <>En el chat del navegador o del celular, conecta el servidor remoto. No hay que instalar nada ni iniciar sesión:</>,
    webClaude: <><strong>Claude.</strong> Abre {storeLink(storeLinks.claude, "refy en el directorio de Claude")} y haz clic en Conectar. O agrega un conector personalizado con la dirección de arriba y sin autenticación; en el plan gratuito cabe un conector personalizado.</>,
    webChatgpt: <><strong>ChatGPT.</strong> Abre {storeLink(storeLinks.chatgpt, "refy en los plugins de ChatGPT")} y agrégalo. Sin la tienda, activa el modo de desarrollador en la configuración (planes Plus, Pro, Business, Enterprise y Edu, en el sitio web), crea una app con la dirección de arriba y sin autenticación. En la conversación, activa refy con el botón +.</>,
    webGemini: <><strong>Gemini.</strong> En gemini.google.com, Configuración, Apps conectadas, agrega una app personalizada con la dirección de arriba. Por ahora Google la ofrece solo a cuentas personales en Estados Unidos, en inglés.</>,
    webLimit: <>El servidor remoto no lee archivos de tu máquina: <code>refy_validate</code> recibe el código desde la conversación y no revisa tipos, y <code>refy_compare</code> existe solo en el servidor local.</>,
    requires: <>Node y <code>{packageName}</code> {packageVersion} o superior. La validación usa el TypeScript del proyecto, 5 o 7 (<code>npm install --save-dev typescript</code>).</>,
    withPackage: <>Con el paquete instalado en el proyecto, desde su carpeta:</>,
    pinned: <>Sin el paquete en el proyecto, npx descarga la versión indicada. Usa la misma versión del proyecto, para que el catálogo y la validación coincidan:</>,
    others: <>Cursor (<code>.cursor/mcp.json</code>), Windsurf y otros clientes que leen <code>mcpServers</code>:</>,
    codex: <>En la terminal, con Codex instalado:</>,
    codexFile: <>O directo en el archivo de configuración de Codex, <code>~/.codex/config.toml</code>:</>,
    kiro: <>Kiro lee <code>mcpServers</code> en <code>.kiro/settings/mcp.json</code>, en la carpeta del proyecto, o en <code>~/.kiro/settings/mcp.json</code>, para todos los proyectos:</>,
    vscode: <>VS Code usa la clave <code>servers</code>, en <code>.vscode/mcp.json</code>:</>,
    envNote: <>El servidor habla por stdio. <code>REFY_MCP_PROJECT</code> cambia la carpeta que lee <code>refy_validate</code>; sin ella, vale la carpeta donde el cliente abrió el servidor.</>,
    head: ["Herramienta", "Qué hace"],
    tools: [
      ["refy_search", "Encuentra la familia por la necesidad escrita en español, inglés o portugués, con el motivo y el import."],
      ["refy_component", "Lee la ficha: props con tipo y valor por defecto, los campos de cada tipo citado, ejemplos, uso, alternativas y teclado. También lee ThemeProvider y LocaleProvider."],
      ["refy_collections", "Lista las colecciones (core y especializadas) con sus miembros."],
      ["refy_validate", "Revisa el código: prop obligatoria ausente, valor fuera de la unión, control HTML crudo, color o fuente literal, import interno y, en el servidor local, error de tipo del TypeScript del proyecto."],
      ["refy_theme_generate", "Genera tema claro y oscuro a partir de un color, con contraste AA."],
      ["refy_theme_validate", "Revisa un tema: tokens, referencias y contraste AA."],
      ["refy_theme_extract", "Saca tema claro y oscuro de los colores, fuentes y radios de un sitio, con el motivo de cada elección y contraste AA revisado."],
      ["refy_compare", "Compara la captura del original con la pantalla de refy y muestra dónde difieren."],
    ],
    resources: <>Recursos: <code>refy://instructions</code>, <code>refy://control-choices</code>, <code>refy://theme-probe</code>, <code>refy://catalog</code> y <code>refy://component/{"{name}"}</code>.</>,
    tryIt: <>Abre el agente en la carpeta del proyecto y pide una pantalla. Llama a <code>refy_search</code> y <code>refy_component</code> antes de escribir y a <code>refy_validate</code> después.</>,
    prompt: "Usa refy para armar una pantalla de inicio de sesión con correo y contraseña. Revisa el código con refy_validate.",
    terminal: <>Las mismas consultas funcionan en la terminal, para agentes sin MCP y para la CI: mira <a href="/para-ias/cli">CLI</a>.</>,
    limits: [
      <>Lee solo lo que viene en el paquete instalado y lo que manda el agente. No escribe en el proyecto, no usa la red y no llama a un modelo de IA.</>,
      <>La validación no revisa valores que vienen de una variable, spread o expresión. Las pruebas de flujo y la revisión visual siguen a tu cargo.</>,
    ],
  },
};

function mcpPage(locale: Locale): DocPage {
  const text = mcpText[locale];
  return {
    label: "MCP", group: "ai", description: text.description,
    sections: Object.entries(text.sections),
    body: (<>
      <section id="web">
        <h2>{text.sections.web}</h2>
        <p>{text.web}</p>
        <CodeBlock label="URL" code={mcpRemote} wrap />
        <p>{text.webClaude}</p>
        <p>{text.webChatgpt}</p>
        <p>{text.webGemini}</p>
        <p>{text.webLimit}</p>
      </section>
      <section id="requisitos">
        <h2>{text.sections.requisitos}</h2>
        <p>{text.requires}</p>
      </section>
      <section id="claude-code">
        <h2>{text.sections["claude-code"]}</h2>
        <p>{text.withPackage}</p>
        <CodeBlock label="Terminal" language="bash" code={mcpAdd} wrap />
        <p>{text.pinned}</p>
        <CodeBlock label="Terminal" language="bash" code={mcpAddPinned} wrap />
      </section>
      <section id="codex">
        <h2>{text.sections.codex}</h2>
        <p>{text.codex}</p>
        <CodeBlock label="Terminal" language="bash" code={codexAdd} wrap />
        <p>{text.codexFile}</p>
        <CodeBlock label="~/.codex/config.toml" language="toml" code={codexToml} wrap />
      </section>
      <section id="kiro">
        <h2>{text.sections.kiro}</h2>
        <p>{text.kiro}</p>
        <CodeBlock label=".kiro/settings/mcp.json" language="json" code={mcpJson} wrap />
      </section>
      <section id="outros">
        <h2>{text.sections.outros}</h2>
        <p>{text.others}</p>
        <CodeBlock label="mcp.json" language="json" code={mcpJson} wrap />
        <p>{text.vscode}</p>
        <CodeBlock label=".vscode/mcp.json" language="json" code={vscodeJson} wrap />
        <p>{text.envNote}</p>
      </section>
      <section id="ferramentas">
        <h2>{text.sections.ferramentas}</h2>
        <table>
          <thead><tr><th>{text.head[0]}</th><th>{text.head[1]}</th></tr></thead>
          <tbody>{text.tools.map(([name, what]) => <tr key={name}><td className={styles.toolName}><code>{name}</code></td><td>{what}</td></tr>)}</tbody>
        </table>
        <p>{text.resources}</p>
      </section>
      <section id="testar">
        <h2>{text.sections.testar}</h2>
        <p>{text.tryIt}</p>
        <blockquote><p>{text.prompt}</p></blockquote>
      </section>
      <section id="terminal">
        <h2>{text.sections.terminal}</h2>
        <p>{text.terminal}</p>
      </section>
      <section id="limites">
        <h2>{text.sections.limites}</h2>
        {text.limits.map((item, index) => <p key={index}>{item}</p>)}
      </section>
    </>),
  };
}


const pluginClaude = `/plugin marketplace add viniciuscoimbra/refy-design
/plugin install refy@refy`;
const pluginCodex = `codex plugin marketplace add viniciuscoimbra/refy-design
codex plugin add refy@refy`;
/** Comandos e arquivos de configuração do MCP, os mesmos da página MCP, para o Blog citar sem copiar. */
export const mcpSetup = { add: mcpAdd, addPinned: mcpAddPinned, json: mcpJson, codexAdd, codexToml, vscodeJson, remote: mcpRemote, pluginClaude, pluginCodex };
/** Ferramentas do servidor MCP com o que cada uma faz, no idioma pedido. */
export const mcpTools = (locale: Locale) => ({ head: mcpText[locale].head, tools: mcpText[locale].tools, prompt: mcpText[locale].prompt });

interface PluginText {
  description: string;
  sections: Record<"lojas" | "o-que-traz" | "claude" | "desktop" | "codex" | "requisitos" | "limites", string>;
  stores: ReactNode; storeClaude: string; storeChatgpt: string; intro: ReactNode; skills: Array<[string, string]>; head: [string, string];
  claude: ReactNode; claudeApp: ReactNode; desktop: ReactNode; codex: ReactNode; codexApp: ReactNode; requires: ReactNode; limits: ReactNode;
}
const pluginText: Record<Locale, PluginText> = {
  pt: {
    description: "Liga o servidor MCP remoto do refy e seus atalhos ao Claude, ao ChatGPT e ao Codex, pelas lojas oficiais ou pelo repositório público.",
    sections: { lojas: "Nas lojas oficiais", "o-que-traz": "O que traz", claude: "Claude Code e app do Claude", desktop: "Claude Desktop", codex: "Codex", requisitos: "Requisitos", limites: "Limites" },
    stores: <>O refy está no diretório de conectores do Claude e na lista de plugins do ChatGPT, que também vale para o Codex. Abra a página da loja e adicione: sem conta no refy, sem chave e sem instalar nada.</>,
    storeClaude: "Adicionar ao Claude", storeChatgpt: "Adicionar ao ChatGPT",
    intro: <>O plugin instala o <a href="/para-ias/mcp">servidor MCP</a> e estes atalhos:</>,
    head: ["Atalho", "O que faz"],
    skills: [
      ["refy-tela", "Acha o componente pela necessidade, escreve a tela com a API documentada e roda a conferência do refy no fim."],
      ["refy-tema-de-site", "Pega as cores, fontes, raios e o jeito de botão, cartão, campo e selo de um site e gera tema claro e escuro com contraste AA, com a razão de cada escolha. Não copia a tela."],
      ["refy-pagina-solta", "Monta uma página HTML solta, sem projeto React nem build: o refy vem pelo CDN, como na página Sem bundler, e cor e fonte vêm do tema do refy."],
      ["refy-reproduzir-tela", "Só no plugin refy-local, e só quando você pede: reproduz a tela igual ao original com componentes do refy e extensões, e compara as duas capturas até bater."],
    ],
    claude: <>No Claude Code e no Cowork:</>,
    claudeApp: <>No app do Claude, adicione o mesmo repositório como marketplace na tela de plugins.</>,
    desktop: <>No chat do Claude Desktop, baixe <code>refy.mcpb</code> do release mais recente e abra com dois cliques. O Claude Desktop já traz o Node.</>,
    codex: <>No terminal do Codex:</>,
    codexApp: <>No app do Codex, instale <strong>Refy</strong> na lista de plugins depois de adicionar o marketplace.</>,
    requires: <>O plugin <code>refy</code> liga o servidor remoto <code>https://refy.design/mcp</code>: sem conta, sem chave e sem instalar nada. O <code>refy-local</code> roda o servidor na sua máquina com <code>npx</code> (Node 20 ou mais) e chega com o <code>{packageName}</code> {packageVersion}.</>,
    limits: <>O servidor lê o catálogo e os tokens que vêm no pacote. Não escreve no projeto e não chama modelo de IA. Só <code>refy_theme_extract</code> com <code>url</code> acessa a rede, e só o endereço público que você passou. O servidor remoto também consulta o registro do npm para saber a versão mais nova do pacote.</>,
  },
  en: {
    description: "Connects the remote refy MCP server and its shortcuts to Claude, ChatGPT and Codex, from the official stores or the public repository.",
    sections: { lojas: "In the official stores", "o-que-traz": "What it adds", claude: "Claude Code and the Claude app", desktop: "Claude Desktop", codex: "Codex", requisitos: "Requirements", limites: "Limits" },
    stores: <>refy is in the Claude connector directory and in the ChatGPT plugin list, which Codex also uses. Open the store page and add it: no refy account, no key and nothing to install.</>,
    storeClaude: "Add to Claude", storeChatgpt: "Add to ChatGPT",
    intro: <>The plugin installs the <a href="/para-ias/mcp">MCP server</a> and these shortcuts:</>,
    head: ["Shortcut", "What it does"],
    skills: [
      ["refy-tela", "Finds the component by need, writes the screen with the documented API and runs the refy check at the end."],
      ["refy-tema-de-site", "Takes a site's colors, fonts, radii and the shape of its buttons, cards, fields and badges, and builds light and dark themes with AA contrast and the reason for each choice. It does not copy the screen."],
      ["refy-pagina-solta", "Builds a standalone HTML page, with no React project and no build: refy comes from the CDN, as on the No bundler page, and color and font come from the refy theme."],
      ["refy-reproduzir-tela", "Only in the refy-local plugin, and only when you ask: rebuilds a screen exactly like the original with refy components and extensions, and compares both captures until they match."],
    ],
    claude: <>In Claude Code and Cowork:</>,
    claudeApp: <>In the Claude app, add the same repository as a marketplace on the plugins screen.</>,
    desktop: <>In Claude Desktop chat, download <code>refy.mcpb</code> from the latest release and double-click it. Claude Desktop already ships Node.</>,
    codex: <>In the Codex terminal:</>,
    codexApp: <>In the Codex app, install <strong>Refy</strong> from the plugin list after adding the marketplace.</>,
    requires: <>The <code>refy</code> plugin connects the remote server <code>https://refy.design/mcp</code>: no account, no key and nothing to install. <code>refy-local</code> runs the server on your machine with <code>npx</code> (Node 20 or later) and ships with <code>{packageName}</code> {packageVersion}.</>,
    limits: <>The server reads the catalog and tokens that ship in the package. It does not write to the project and does not call an AI model. Only <code>refy_theme_extract</code> with <code>url</code> uses the network, and only for the public address you gave it. The remote server also asks the npm registry for the latest package version.</>,
  },
  es: {
    description: "Conecta el servidor MCP remoto de refy y sus atajos a Claude, ChatGPT y Codex, desde las tiendas oficiales o el repositorio público.",
    sections: { lojas: "En las tiendas oficiales", "o-que-traz": "Qué trae", claude: "Claude Code y la app de Claude", desktop: "Claude Desktop", codex: "Codex", requisitos: "Requisitos", limites: "Límites" },
    stores: <>refy está en el directorio de conectores de Claude y en la lista de plugins de ChatGPT, que también sirve para Codex. Abre la página de la tienda y agrégalo: sin cuenta en refy, sin clave y sin instalar nada.</>,
    storeClaude: "Agregar a Claude", storeChatgpt: "Agregar a ChatGPT",
    intro: <>El plugin instala el <a href="/para-ias/mcp">servidor MCP</a> y estos atajos:</>,
    head: ["Atajo", "Qué hace"],
    skills: [
      ["refy-tela", "Encuentra el componente por necesidad, escribe la pantalla con la API documentada y ejecuta la revisión de refy al final."],
      ["refy-tema-de-site", "Toma los colores, fuentes, radios y la forma de botones, tarjetas, campos y etiquetas de un sitio, y genera tema claro y oscuro con contraste AA y el motivo de cada elección. No copia la pantalla."],
      ["refy-pagina-solta", "Arma una página HTML suelta, sin proyecto React ni build: refy viene del CDN, como en la página Sin bundler, y el color y la fuente vienen del tema de refy."],
      ["refy-reproduzir-tela", "Solo en el plugin refy-local, y solo cuando lo pides: reproduce la pantalla igual al original con componentes de refy y extensiones, y compara las dos capturas hasta que coincidan."],
    ],
    claude: <>En Claude Code y Cowork:</>,
    claudeApp: <>En la app de Claude, agrega el mismo repositorio como marketplace en la pantalla de plugins.</>,
    desktop: <>En el chat de Claude Desktop, descarga <code>refy.mcpb</code> del release más reciente y ábrelo con doble clic. Claude Desktop ya trae Node.</>,
    codex: <>En la terminal de Codex:</>,
    codexApp: <>En la app de Codex, instala <strong>Refy</strong> en la lista de plugins después de agregar el marketplace.</>,
    requires: <>El plugin <code>refy</code> conecta el servidor remoto <code>https://refy.design/mcp</code>: sin cuenta, sin clave y sin instalar nada. <code>refy-local</code> corre el servidor en tu máquina con <code>npx</code> (Node 20 o superior) y llega con <code>{packageName}</code> {packageVersion}.</>,
    limits: <>El servidor lee el catálogo y los tokens que vienen en el paquete. No escribe en el proyecto y no llama a un modelo de IA. Solo <code>refy_theme_extract</code> con <code>url</code> usa la red, y solo con la dirección pública que le diste. El servidor remoto también consulta el registro de npm para saber la versión más nueva del paquete.</>,
  },
};

/** Os dois botões das lojas oficiais, usados na página Plugin e na visão geral de Para IAs. */
export function StoreButtons({ claude, chatgpt }: { claude: string; chatgpt: string }) {
  return (
    <div className={styles.storeButtons}>
      <Button href={storeLinks.claude} target="_blank" variant="secondary">{claude}</Button>
      <Button href={storeLinks.chatgpt} target="_blank" variant="secondary">{chatgpt}</Button>
    </div>
  );
}

function pluginPage(locale: Locale): DocPage {
  const text = pluginText[locale];
  return {
    label: "Plugin", group: "ai", description: text.description,
    sections: Object.entries(text.sections),
    body: (<>
      <section id="lojas">
        <h2>{text.sections.lojas}</h2>
        <p>{text.stores}</p>
        <StoreButtons claude={text.storeClaude} chatgpt={text.storeChatgpt} />
      </section>
      <section id="o-que-traz">
        <h2>{text.sections["o-que-traz"]}</h2>
        <p>{text.intro}</p>
        <table>
          <thead><tr><th>{text.head[0]}</th><th>{text.head[1]}</th></tr></thead>
          <tbody>{text.skills.map(([name, what]) => <tr key={name}><td className={styles.toolName}><code>{name}</code></td><td>{what}</td></tr>)}</tbody>
        </table>
      </section>
      <section id="claude">
        <h2>{text.sections.claude}</h2>
        <p>{text.claude}</p>
        <CodeBlock label="Claude Code" language="bash" code={pluginClaude} wrap />
        <p>{text.claudeApp}</p>
      </section>
      <section id="desktop">
        <h2>{text.sections.desktop}</h2>
        <p>{text.desktop}</p>
      </section>
      <section id="codex">
        <h2>{text.sections.codex}</h2>
        <p>{text.codex}</p>
        <CodeBlock label="Terminal" language="bash" code={pluginCodex} wrap />
        <p>{text.codexApp}</p>
      </section>
      <section id="requisitos">
        <h2>{text.sections.requisitos}</h2>
        <p>{text.requires}</p>
      </section>
      <section id="limites">
        <h2>{text.sections.limites}</h2>
        <p>{text.limits}</p>
      </section>
    </>),
  };
}

export const cliCode: Record<Locale, string> = {
  pt: "npm exec --offline -- refy-agent catalog formulário\nnpm exec --offline -- refy-agent component Input\nnpm exec --offline -- refy-agent inspect src/Tela.tsx\nnpm exec --offline -- refy-agent check src/Tela.tsx src/tela.css",
  en: "npm exec --offline -- refy-agent catalog form\nnpm exec --offline -- refy-agent component Input\nnpm exec --offline -- refy-agent inspect src/Screen.tsx\nnpm exec --offline -- refy-agent check src/Screen.tsx src/screen.css",
  es: "npm exec --offline -- refy-agent catalog formulario\nnpm exec --offline -- refy-agent component Input\nnpm exec --offline -- refy-agent inspect src/Pantalla.tsx\nnpm exec --offline -- refy-agent check src/Pantalla.tsx src/pantalla.css",
};
interface CliText {
  description: string;
  sections: Record<"comandos" | "exemplo" | "ci" | "limites", string>;
  intro: ReactNode; head: [string, string]; commands: Array<[string, string]>; ci: ReactNode; limits: ReactNode;
}
const cliText: Record<Locale, CliText> = {
  pt: {
    description: "refy-agent vem junto com o pacote web e faz no terminal as mesmas consultas do MCP, para agente sem MCP e para a CI.",
    sections: { comandos: "Comandos", exemplo: "Exemplo", ci: "Na CI", limites: "Limites" },
    intro: <>Com <code>{packageName}</code> instalado, rode na pasta do projeto. <code>catalog</code> e <code>component</code> só precisam do Node; <code>inspect</code> e <code>check</code> usam o TypeScript do projeto.</>,
    head: ["Comando", "O que faz"],
    commands: [
      ["catalog [busca]", "Lista as famílias que atendem a necessidade escrita em português, inglês ou espanhol."],
      ["collections [id]", "Lista as coleções e os componentes de cada uma."],
      ["component <Nome>", "Mostra a API da família: props, valores aceitos, exemplos e alternativas."],
      ["inspect [arquivos]", "Lê a tela e aponta controle HTML cru, cor e fonte literais e o componente do refy que serve no lugar."],
      ["check [arquivos]", "Confere o uso do refy e sai com erro quando acha problema."],
      ["init", "Instala o pacote e liga tokens e tema na entrada do app, mostrando a diferença de cada arquivo que muda."],
    ],
    ci: <><code>check</code> sem argumento lê os arquivos de <code>include</code> em <code>refy-agent.config.json</code>. Rode no CI como qualquer outro teste: código de saída diferente de zero reprova.</>,
    limits: <>Só <code>init</code> escreve no projeto e acessa a rede (pelo <code>npm install</code>; <code>--offline</code> proíbe). Os outros comandos leem o pacote instalado e os arquivos que você passa.</>,
  },
  en: {
    description: "refy-agent ships with the web package and runs the same lookups as the MCP server in the terminal, for agents without MCP and for CI.",
    sections: { comandos: "Commands", exemplo: "Example", ci: "In CI", limites: "Limits" },
    intro: <>With <code>{packageName}</code> installed, run it from the project folder. <code>catalog</code> and <code>component</code> need only Node; <code>inspect</code> and <code>check</code> use the project's TypeScript.</>,
    head: ["Command", "What it does"],
    commands: [
      ["catalog [query]", "Lists the families that fit a need written in English, Portuguese or Spanish."],
      ["collections [id]", "Lists the collections and the components in each one."],
      ["component <Name>", "Shows the family API: props, accepted values, examples and alternatives."],
      ["inspect [files]", "Reads the screen and points out raw HTML controls, literal colors and fonts, and the refy component to use instead."],
      ["check [files]", "Checks how refy is used and exits with an error when it finds a problem."],
      ["init", "Installs the package and wires tokens and theme into the app entry, showing the diff of every file it changes."],
    ],
    ci: <><code>check</code> with no argument reads the files in <code>include</code> from <code>refy-agent.config.json</code>. Run it in CI like any other test: a non-zero exit code fails the build.</>,
    limits: <>Only <code>init</code> writes to the project and uses the network (through <code>npm install</code>; <code>--offline</code> forbids it). The other commands read the installed package and the files you pass.</>,
  },
  es: {
    description: "refy-agent viene con el paquete web y hace en la terminal las mismas consultas que el MCP, para agentes sin MCP y para la CI.",
    sections: { comandos: "Comandos", exemplo: "Ejemplo", ci: "En la CI", limites: "Límites" },
    intro: <>Con <code>{packageName}</code> instalado, ejecútalo en la carpeta del proyecto. <code>catalog</code> y <code>component</code> solo necesitan Node; <code>inspect</code> y <code>check</code> usan el TypeScript del proyecto.</>,
    head: ["Comando", "Qué hace"],
    commands: [
      ["catalog [búsqueda]", "Lista las familias que sirven para la necesidad escrita en español, inglés o portugués."],
      ["collections [id]", "Lista las colecciones y los componentes de cada una."],
      ["component <Nombre>", "Muestra la API de la familia: props, valores aceptados, ejemplos y alternativas."],
      ["inspect [archivos]", "Lee la pantalla y señala controles HTML crudos, colores y fuentes literales y el componente de refy que va en su lugar."],
      ["check [archivos]", "Revisa el uso de refy y sale con error cuando encuentra un problema."],
      ["init", "Instala el paquete y conecta tokens y tema en la entrada de la app, mostrando la diferencia de cada archivo que cambia."],
    ],
    ci: <><code>check</code> sin argumento lee los archivos de <code>include</code> en <code>refy-agent.config.json</code>. Ejecútalo en la CI como cualquier otra prueba: un código de salida distinto de cero reprueba.</>,
    limits: <>Solo <code>init</code> escribe en el proyecto y usa la red (con <code>npm install</code>; <code>--offline</code> lo prohíbe). Los demás comandos leen el paquete instalado y los archivos que pasas.</>,
  },
};

function cliPage(locale: Locale): DocPage {
  const text = cliText[locale];
  return {
    label: "CLI", group: "ai", description: text.description,
    sections: Object.entries(text.sections),
    body: (<>
      <section id="comandos">
        <h2>{text.sections.comandos}</h2>
        <p>{text.intro}</p>
        <table>
          <thead><tr><th>{text.head[0]}</th><th>{text.head[1]}</th></tr></thead>
          <tbody>{text.commands.map(([name, what]) => <tr key={name}><td className={styles.toolName}><code>{name}</code></td><td>{what}</td></tr>)}</tbody>
        </table>
      </section>
      <section id="exemplo">
        <h2>{text.sections.exemplo}</h2>
        <CodeBlock label="Terminal" language="bash" code={cliCode[locale]} />
      </section>
      <section id="ci">
        <h2>{text.sections.ci}</h2>
        <p>{text.ci}</p>
      </section>
      <section id="limites">
        <h2>{text.sections.limites}</h2>
        <p>{text.limits}</p>
      </section>
    </>),
  };
}


// Playground A2UI (11/12): o A2UI do refy em uso, com cenários gravados, editor e a IA da pessoa.
// O web_core e o renderizador chegam só quando a página abre.
const A2uiPlayground = lazy(() => import("../A2uiPlayground/A2uiPlayground").then((module) => ({ default: module.A2uiPlayground })));
interface A2uiText {
  label: string; description: string;
  sections: Record<"playground" | "como-funciona" | "instalar", string>;
  how: ReactNode[]; install: ReactNode;
}
const a2uiText: Record<Locale, A2uiText> = {
  pt: {
    label: "Playground A2UI",
    description: "Um agente manda mensagens A2UI 1.0 e o app desenha com os componentes e o tema do refy. Toque um cenário gravado, edite as mensagens ou peça uma tela à sua IA.",
    sections: { playground: "Playground", "como-funciona": "Como funciona", instalar: "No seu app" },
    how: [
      <>O agente não manda código. Ele manda mensagens: <code>createSurface</code> cria a tela com as peças do catálogo, <code>updateComponents</code> troca peças pelo id e <code>updateDataModel</code> muda um dado sem redesenhar. Quando a pessoa usa um botão, o app devolve ao agente uma ação com o nome e os dados da tela.</>,
      <>O tema é do app. As mensagens não carregam cor nem fonte; troque o modo do site e a tela do agente muda junto.</>,
      <>Os cenários são gravados: as mensagens são as de um agente de verdade, mas a resposta a cada ação já está escrita. Para uma IA de verdade, use a aba Com a sua IA.</>,
    ],
    install: <>O mesmo catálogo está no pacote <code>@refy-design/a2ui</code>, para React na web e React Native. Instalação e código em <a href="/docs/a2ui">A2UI nas Docs</a>.</>,
  },
  en: {
    label: "A2UI playground",
    description: "An agent sends A2UI 1.0 messages and the app draws them with refy's components and theme. Play a recorded scenario, edit the messages or ask your AI for a screen.",
    sections: { playground: "Playground", "como-funciona": "How it works", instalar: "In your app" },
    how: [
      <>The agent sends no code. It sends messages: <code>createSurface</code> creates the screen with catalog pieces, <code>updateComponents</code> replaces pieces by id and <code>updateDataModel</code> changes data without redrawing. When the person uses a button, the app sends the agent an action with its name and the screen's data.</>,
      <>The theme belongs to the app. Messages carry no color or font; switch the site's mode and the agent's screen follows.</>,
      <>Scenarios are recorded: the messages are those of a real agent, but the answer to each action is already written. For a real AI, use the With your AI tab.</>,
    ],
    install: <>The same catalog ships in the <code>@refy-design/a2ui</code> package, for React on the web and React Native. Install and code in <a href="/docs/a2ui">A2UI in the Docs</a>.</>,
  },
  es: {
    label: "Playground A2UI",
    description: "Un agente manda mensajes A2UI 1.0 y la app los dibuja con los componentes y el tema de refy. Reproduce un escenario grabado, edita los mensajes o pide una pantalla a tu IA.",
    sections: { playground: "Playground", "como-funciona": "Cómo funciona", instalar: "En tu app" },
    how: [
      <>El agente no manda código. Manda mensajes: <code>createSurface</code> crea la pantalla con piezas del catálogo, <code>updateComponents</code> cambia piezas por id y <code>updateDataModel</code> cambia un dato sin redibujar. Cuando la persona usa un botón, la app le devuelve al agente una acción con el nombre y los datos de la pantalla.</>,
      <>El tema es de la app. Los mensajes no llevan color ni fuente; cambia el modo del sitio y la pantalla del agente cambia también.</>,
      <>Los escenarios son grabados: los mensajes son los de un agente de verdad, pero la respuesta a cada acción ya está escrita. Para una IA de verdad, usa la pestaña Con tu IA.</>,
    ],
    install: <>El mismo catálogo está en el paquete <code>@refy-design/a2ui</code>, para React en la web y React Native. Instalación y código en <a href="/docs/a2ui">A2UI en las Docs</a>.</>,
  },
};
function a2uiPage(locale: Locale): DocPage {
  const text = a2uiText[locale];
  return {
    label: text.label, group: "ai", description: text.description,
    sections: Object.entries(text.sections),
    body: (<>
      <section id="playground">
        <Suspense fallback={<WorkspaceLoading page={false} />}><A2uiPlayground /></Suspense>
      </section>
      <section id="como-funciona">
        <h2>{text.sections["como-funciona"]}</h2>
        {text.how.map((line, index) => <p key={index}>{line}</p>)}
      </section>
      <section id="instalar">
        <h2>{text.sections.instalar}</h2>
        <p>{text.install}</p>
      </section>
    </>),
  };
}

// Página que responde "o que é um design system agêntico" (pedido de 18/12: o refy.design não tinha
// nenhuma página sobre o termo que as pessoas buscam). Os fatos vêm das descrições das ferramentas em
// tools/refy-agent/mcp-server.mjs; se uma ferramenta mudar, este texto muda junto.
interface AgenticText {
  label: string; description: string;
  sections: Record<"o-que-e" | "ciclo" | "regras" | "tema" | "a2ui" | "onde-usar", string>;
  what: ReactNode[]; loop: ReactNode[]; rules: ReactNode[]; rulesNote: ReactNode;
  theme: ReactNode; a2ui: ReactNode; where: ReactNode[]; start: ReactNode;
}
const agenticText: Record<Locale, AgenticText> = {
  pt: {
    label: "Design system agêntico",
    description: "Design system agêntico é o design system para IA: o agente consegue ler, seguir e ter o código conferido. O refy faz isso na web e no mobile com um catálogo, um servidor MCP e um contrato de tema.",
    sections: { "o-que-e": "O que é", ciclo: "O ciclo do agente", regras: "O que o refy_validate recusa", tema: "Tema que o agente não quebra", a2ui: "Tela que o agente manda em tempo real", "onde-usar": "Onde funciona" },
    what: [
      <>Um design system documentado só para pessoas deixa o agente adivinhando: ele escreve a prop de memória, escolhe um hex parecido com a cor da marca e importa do caminho que compilou da última vez. A tela sai diferente a cada pedido.</>,
      <>No design system agêntico, as mesmas regras ficam num formato que o agente consulta, e uma ferramenta diz não quando o código quebra alguma delas. No refy, o catálogo em JSON traz a API, o uso e os limites de cada família de componentes; o servidor MCP tem oito ferramentas que o agente chama enquanto trabalha; e cor, fonte e raio vêm sempre do tema, nunca de CSS solto.</>,
    ],
    loop: [
      <><code>refy_search</code>: o agente descreve a necessidade em português, inglês ou espanhol ("confirmar antes de apagar", "escolher um período") e recebe as famílias que servem, com o motivo e quando usar outra.</>,
      <><code>refy_component</code>: lê a API real da família escolhida, com props, tipos, obrigatórias, exemplos, teclado e suporte a React Native.</>,
      <>O agente escreve a tela.</>,
      <><code>refy_validate</code>: confere o código contra a API e as regras. Lista vazia é aprovado. Cada achado vem com linha, regra e correção, e o agente corrige e confere de novo.</>,
      <>Para refazer uma tela que já existe, <code>refy_compare</code> mede a porcentagem de pixels diferentes entre o original e a versão em refy, e o agente repete até bater.</>,
    ],
    rules: [
      <>prop obrigatória faltando;</>,
      <>valor fora da união aceita pela prop;</>,
      <>prop que o componente não tem;</>,
      <>controle HTML cru (<code>button</code>, <code>input</code>, <code>select</code>) onde existe componente do refy;</>,
      <>cor ou fonte literal em vez de token do tema;</>,
      <>import de caminho interno do pacote.</>,
    ],
    rulesNote: <>A mesma conferência roda fora do agente: <code>refy check</code>, do pacote <code>@refy-design/web</code>, reprova o build no CI pelas mesmas regras. Veja <a href="/para-ias/cli">CLI</a>.</>,
    theme: <>O visual mora num arquivo de tokens. <code>refy_theme_generate</code> monta o tema claro e escuro a partir de uma cor da marca; <code>refy_theme_extract</code> lê cores, fontes e raios de um site público; <code>refy_theme_validate</code> confere qualquer tema: token desconhecido, referência quebrada e contraste WCAG AA nos dois modos. Trocou o arquivo, todas as telas mudam, inclusive as que o agente escreveu. Veja <a href="/docs/tema-por-arquivo">Tema por arquivo</a>.</>,
    a2ui: <>Quando o agente responde com interface em vez de código, o refy também é catálogo do A2UI 1.0: o agente manda mensagens e o app desenha com os componentes e o tema do refy. As mensagens não levam cor nem fonte. Teste no <a href="/para-ias/a2ui">Playground A2UI</a>.</>,
    where: [
      <>Claude, ChatGPT e Gemini, pelo servidor remoto <code>https://refy.design/mcp</code>, sem instalar nada.</>,
      <>Claude Code, Codex, Kiro, Cursor, Windsurf e VS Code, pelo servidor local que vem no pacote web. Passo a passo em <a href="/para-ias/mcp">MCP</a>.</>,
      <>Plugin para Claude e Codex, em <a href="/para-ias/plugin">Plugin</a>.</>,
      <>Modelos que leem a web: <a href="/llms.txt">llms.txt</a> e uma versão em Markdown de cada página.</>,
    ],
    start: <>Para começar, conecte o MCP e peça uma tela: "Use o refy para montar uma tela de login com e-mail e senha. Confira o código com o refy_validate."</>,
  },
  en: {
    label: "Agentic design system",
    description: "An agentic design system is a design system for AI agents: one they can read, follow and have their code checked against. refy does it on web and mobile with a catalog, an MCP server and a theme contract.",
    sections: { "o-que-e": "What it is", ciclo: "The agent's loop", regras: "What refy_validate rejects", tema: "A theme the agent can't break", a2ui: "Screens the agent sends at runtime", "onde-usar": "Where it runs" },
    what: [
      <>A design system documented only for people leaves the agent guessing: it writes props from memory, picks a hex close to the brand color and imports from whatever path compiled last time. The screen comes out different on every request.</>,
      <>In an agentic design system, the same rules live in a form the agent can query, and a tool says no when the code breaks one of them. In refy, a JSON catalog holds the API, usage and limits of every component family; an MCP server gives the agent eight tools to call while it works; and color, font and radius always come from the theme, never from loose CSS.</>,
    ],
    loop: [
      <><code>refy_search</code>: the agent describes the need in English, Portuguese or Spanish ("confirm before deleting", "pick a date range") and gets the families that fit, with the reason and when to pick another.</>,
      <><code>refy_component</code>: reads the real API of the chosen family, with props, types, required ones, examples, keyboard behavior and React Native support.</>,
      <>The agent writes the screen.</>,
      <><code>refy_validate</code>: checks the code against the API and the rules. An empty list means it passed. Each finding comes with line, rule and fix, and the agent fixes and checks again.</>,
      <>To rebuild an existing screen, <code>refy_compare</code> measures the share of different pixels between the original and the refy version, and the agent repeats until they match.</>,
    ],
    rules: [
      <>a missing required prop;</>,
      <>a value outside the union the prop accepts;</>,
      <>a prop the component does not have;</>,
      <>a raw HTML control (<code>button</code>, <code>input</code>, <code>select</code>) where a refy component exists;</>,
      <>a literal color or font instead of a theme token;</>,
      <>an import from an internal package path.</>,
    ],
    rulesNote: <>The same check runs outside the agent: <code>refy check</code>, from the <code>@refy-design/web</code> package, fails the CI build on the same rules. See <a href="/para-ias/cli">CLI</a>.</>,
    theme: <>The look lives in one token file. <code>refy_theme_generate</code> builds light and dark themes from one brand color; <code>refy_theme_extract</code> reads colors, fonts and radii from a public website; <code>refy_theme_validate</code> checks any theme for unknown tokens, broken references and WCAG AA contrast in both modes. Change the file and every screen changes, including the ones the agent wrote. See <a href="/docs/tema-por-arquivo">Theming</a>.</>,
    a2ui: <>When the agent answers with interface instead of code, refy is also an A2UI 1.0 catalog: the agent sends messages and the app draws them with refy components and the app's theme. The messages carry no color or font. Try it in the <a href="/para-ias/a2ui">A2UI Playground</a>.</>,
    where: [
      <>Claude, ChatGPT and Gemini, through the remote server at <code>https://refy.design/mcp</code>, with nothing to install.</>,
      <>Claude Code, Codex, Kiro, Cursor, Windsurf and VS Code, through the local server in the web package. Setup in <a href="/para-ias/mcp">MCP</a>.</>,
      <>A plugin for Claude and Codex, in <a href="/para-ias/plugin">Plugin</a>.</>,
      <>Models that read the web: <a href="/llms.txt">llms.txt</a> and a Markdown version of every page.</>,
    ],
    start: <>To start, connect the MCP and ask for a screen: "Use refy to build a login screen with email and password. Check the code with refy_validate."</>,
  },
  es: {
    label: "Design system agéntico",
    description: "Un design system agéntico es el design system para IA: el agente lo lee, lo sigue y su código se revisa contra él. refy lo hace en la web y en móvil con un catálogo, un servidor MCP y un contrato de tema.",
    sections: { "o-que-e": "Qué es", ciclo: "El ciclo del agente", regras: "Lo que refy_validate rechaza", tema: "Un tema que el agente no rompe", a2ui: "Pantallas que el agente envía en tiempo real", "onde-usar": "Dónde funciona" },
    what: [
      <>Un design system documentado solo para personas deja al agente adivinando: escribe la prop de memoria, elige un hex parecido al color de la marca e importa de la ruta que compiló la última vez. La pantalla sale distinta en cada pedido.</>,
      <>En un design system agéntico, las mismas reglas están en un formato que el agente consulta, y una herramienta dice no cuando el código rompe alguna. En refy, el catálogo en JSON trae la API, el uso y los límites de cada familia de componentes; el servidor MCP tiene ocho herramientas que el agente llama mientras trabaja; y color, fuente y radio vienen siempre del tema, nunca de CSS suelto.</>,
    ],
    loop: [
      <><code>refy_search</code>: el agente describe la necesidad en español, inglés o portugués ("confirmar antes de borrar", "elegir un período") y recibe las familias que sirven, con el motivo y cuándo usar otra.</>,
      <><code>refy_component</code>: lee la API real de la familia elegida, con props, tipos, obligatorias, ejemplos, teclado y soporte para React Native.</>,
      <>El agente escribe la pantalla.</>,
      <><code>refy_validate</code>: revisa el código contra la API y las reglas. Lista vacía es aprobado. Cada hallazgo trae línea, regla y corrección, y el agente corrige y revisa de nuevo.</>,
      <>Para rehacer una pantalla que ya existe, <code>refy_compare</code> mide el porcentaje de píxeles distintos entre el original y la versión en refy, y el agente repite hasta que coincidan.</>,
    ],
    rules: [
      <>prop obligatoria que falta;</>,
      <>valor fuera de la unión que acepta la prop;</>,
      <>prop que el componente no tiene;</>,
      <>control HTML crudo (<code>button</code>, <code>input</code>, <code>select</code>) donde existe un componente de refy;</>,
      <>color o fuente literal en lugar de un token del tema;</>,
      <>import de una ruta interna del paquete.</>,
    ],
    rulesNote: <>La misma revisión corre fuera del agente: <code>refy check</code>, del paquete <code>@refy-design/web</code>, reprueba el build en el CI por las mismas reglas. Ver <a href="/para-ias/cli">CLI</a>.</>,
    theme: <>El aspecto vive en un archivo de tokens. <code>refy_theme_generate</code> arma el tema claro y oscuro desde un color de la marca; <code>refy_theme_extract</code> lee colores, fuentes y radios de un sitio público; <code>refy_theme_validate</code> revisa cualquier tema: token desconocido, referencia rota y contraste WCAG AA en los dos modos. Cambias el archivo y cambian todas las pantallas, también las que escribió el agente. Ver <a href="/docs/tema-por-arquivo">Tema por archivo</a>.</>,
    a2ui: <>Cuando el agente responde con interfaz en lugar de código, refy también es catálogo de A2UI 1.0: el agente envía mensajes y la app los dibuja con los componentes y el tema de refy. Los mensajes no llevan color ni fuente. Pruébalo en el <a href="/para-ias/a2ui">Playground A2UI</a>.</>,
    where: [
      <>Claude, ChatGPT y Gemini, por el servidor remoto <code>https://refy.design/mcp</code>, sin instalar nada.</>,
      <>Claude Code, Codex, Kiro, Cursor, Windsurf y VS Code, por el servidor local que viene en el paquete web. Paso a paso en <a href="/para-ias/mcp">MCP</a>.</>,
      <>Plugin para Claude y Codex, en <a href="/para-ias/plugin">Plugin</a>.</>,
      <>Modelos que leen la web: <a href="/llms.txt">llms.txt</a> y una versión en Markdown de cada página.</>,
    ],
    start: <>Para empezar, conecta el MCP y pide una pantalla: "Usa refy para armar una pantalla de login con correo y contraseña. Revisa el código con refy_validate."</>,
  },
};
// Título e descrição de busca da página agêntica: levam os termos que as pessoas digitam
// ("AI design system", "design system para IA"), que não cabem no rótulo curto do menu.
export const agenticSeo: Record<Locale, { title: string; description: string }> = {
  pt: { title: "Design system agêntico: o design system para IA · refy", description: "O que é um design system agêntico e como o refy faz: catálogo que o agente de IA lê, servidor MCP e validação do código, na web e no mobile." },
  en: { title: "Agentic design system: an AI design system for agents · refy", description: "What an agentic design system is and how refy does it: a catalog AI agents read, an MCP server and code validation, on web and mobile." },
  es: { title: "Design system agéntico: el design system para IA · refy", description: "Qué es un design system agéntico y cómo lo hace refy: catálogo que el agente de IA lee, servidor MCP y validación del código, en web y móvil." },
};
// Perguntas em texto puro: a página mostra e scripts/site-seo.mjs vira FAQPage no JSON-LD.
export const agenticFaq: Record<Locale, { title: string; items: Array<[string, string]> }> = {
  pt: { title: "Perguntas", items: [
    ["O refy é só uma biblioteca de componentes?", "É uma biblioteca de componentes para React e React Native com um catálogo, um servidor MCP e um validador junto, para que o código escrito pelo agente seja conferido contra a biblioteca."],
    ["Quais agentes funcionam com o refy?", "Qualquer cliente MCP: Claude, ChatGPT e Gemini pelo servidor remoto; Claude Code, Codex, Kiro, Cursor, Windsurf e VS Code pelo servidor local. Sem MCP, a CLI faz as mesmas consultas."],
    ["Funciona no mobile?", "Sim. O pacote @refy-design/mobile traz os componentes para React Native, e cada página de componente mostra o que existe na web e no mobile."],
    ["Quanto custa?", "Nada. O refy é open source sob a licença Apache 2.0, e o servidor MCP remoto não pede conta nem login."],
  ] },
  en: { title: "Questions", items: [
    ["Is refy just a component library?", "It is a component library for React and React Native that ships with a catalog, an MCP server and a validator, so the code an agent writes is checked against the library."],
    ["Which agents work with refy?", "Any MCP client: Claude, ChatGPT and Gemini through the remote server; Claude Code, Codex, Kiro, Cursor, Windsurf and VS Code through the local server. Without MCP, the CLI runs the same lookups."],
    ["Does it work on mobile?", "Yes. The @refy-design/mobile package brings the components to React Native, and every component page shows what exists on web and on mobile."],
    ["How much does it cost?", "Nothing. refy is open source under the Apache 2.0 license, and the remote MCP server needs no account or login."],
  ] },
  es: { title: "Preguntas", items: [
    ["¿refy es solo una biblioteca de componentes?", "Es una biblioteca de componentes para React y React Native que trae un catálogo, un servidor MCP y un validador, para que el código que escribe el agente se revise contra la biblioteca."],
    ["¿Qué agentes funcionan con refy?", "Cualquier cliente MCP: Claude, ChatGPT y Gemini por el servidor remoto; Claude Code, Codex, Kiro, Cursor, Windsurf y VS Code por el servidor local. Sin MCP, la CLI hace las mismas consultas."],
    ["¿Funciona en móvil?", "Sí. El paquete @refy-design/mobile trae los componentes para React Native, y cada página de componente muestra lo que existe en la web y en móvil."],
    ["¿Cuánto cuesta?", "Nada. refy es de código abierto bajo la licencia Apache 2.0, y el servidor MCP remoto no pide cuenta ni login."],
  ] },
};
function agenticPage(locale: Locale): DocPage {
  const text = agenticText[locale];
  return {
    label: text.label, group: "ai", description: text.description,
    sections: [...Object.entries(text.sections), ["perguntas", agenticFaq[locale].title]],
    body: (<>
      <section id="o-que-e">
        <h2>{text.sections["o-que-e"]}</h2>
        {text.what.map((line, index) => <p key={index}>{line}</p>)}
      </section>
      <section id="ciclo">
        <h2>{text.sections.ciclo}</h2>
        <ol>{text.loop.map((line, index) => <li key={index}>{line}</li>)}</ol>
      </section>
      <section id="regras">
        <h2>{text.sections.regras}</h2>
        <ul>{text.rules.map((line, index) => <li key={index}>{line}</li>)}</ul>
        <p>{text.rulesNote}</p>
      </section>
      <section id="tema">
        <h2>{text.sections.tema}</h2>
        <p>{text.theme}</p>
      </section>
      <section id="a2ui">
        <h2>{text.sections.a2ui}</h2>
        <p>{text.a2ui}</p>
      </section>
      <section id="onde-usar">
        <h2>{text.sections["onde-usar"]}</h2>
        <ul>{text.where.map((line, index) => <li key={index}>{line}</li>)}</ul>
        <p>{text.start}</p>
      </section>
      <section id="perguntas">
        <h2>{agenticFaq[locale].title}</h2>
        {agenticFaq[locale].items.map(([question, answer]) => (
          <div key={question}><h3>{question}</h3><p>{answer}</p></div>
        ))}
      </section>
    </>),
  };
}

export const localizedAiPages: Record<Locale, Record<AiTopic, DocPage>> = Object.fromEntries(
  (["pt", "en", "es"] as const).map((locale) => [locale, { "design-system-agentico": agenticPage(locale), mcp: mcpPage(locale), plugin: pluginPage(locale), cli: cliPage(locale), a2ui: a2uiPage(locale) }]),
) as Record<Locale, Record<AiTopic, DocPage>>;

const aiText = {
  pt: { overview: "Visão geral", pages: "Páginas para IAs" },
  en: { overview: "Overview", pages: "Pages for AI" },
  es: { overview: "Visión general", pages: "Páginas para IAs" },
};
/** Menu das páginas de Para IAs, o mesmo na visão geral e nas páginas próprias. */
export const aiNavLinks = (locale: Locale): GuideLink[] => [
  { href: aiHref(), label: aiText[locale].overview },
  ...aiTopics.map((topic) => ({ href: aiHref(topic), label: localizedAiPages[locale][topic].label })),
];
export const aiPagesLabel = (locale: Locale) => aiText[locale].pages;
registerAiNav(aiNavLinks);

export function AiGuidePage({ topic, onLink }: { topic: AiTopic; onLink: (href: string) => void }) {
  const { locale } = useSiteLocale();
  const page = localizedAiPages[locale][topic];
  const links = aiNavLinks(locale);
  const index = links.findIndex((item) => item.href === aiHref(topic));
  const title = docGroupLabel(locale, "ai");
  return (
    <GuidePage
      title={title}
      navLabel={aiPagesLabel(locale)}
      activeHref={aiHref(topic)}
      groups={siteNavGroups(locale)}
      page={page}
      eyebrow={`${title} / ${page.label}`}
      previous={links[index - 1]}
      next={links[index + 1]}
      onLink={onLink}
      versioned
      since={topic === "mcp" ? binSince("refy-mcp") : undefined}
    />
  );
}
