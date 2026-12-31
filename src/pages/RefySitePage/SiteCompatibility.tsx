// Página Compatibilidade das Docs. Pedido do mantenedor (30/12, horário de Brasília): só o farol por modelo,
// sem placar, sem passou/falhou e sem texto de método. O nível sai de
// data/ai-tests-levels.json, que `node scripts/ai-tests.mjs --matrix` escreve dos registros em
// src/catalog/ai-tests (o --check recusa o arquivo que não bate). Rótulo e descrição ficam em docsMeta.ts.
import { Badge, CodeBlock } from "../../index";
import type { ReactNode } from "react";
import { localePath, type Locale } from "./i18n";
import type { DocBody } from "./docsMeta";
import { packageName, packageVersion } from "./packageRelease";
import { cuts, farolModels, levelNames, levelTones, modelLevels, modelNames, type Level } from "./aiTestLevels";
import styles from "./RefySitePage.module.css";

const pluginClaude = `/plugin marketplace add viniciuscoimbra/refy-design
/plugin install refy@refy`;
const pluginCodex = `codex plugin marketplace add viniciuscoimbra/refy-design
codex plugin add refy@refy`;
const mcpClaude = `claude mcp add refy -- npx -y -p ${packageName}@${packageVersion} refy-mcp`;
const mcpCodex = `codex mcp add refy -- npx -y -p ${packageName}@${packageVersion} refy-mcp`;
const mcpRemote = "https://refy.design/mcp";
const mcpPath = "/para-ias/mcp";
const pluginPath = "/para-ias/plugin";

type Section = "nivel" | "instalacao" | "requisitos";

interface CompatText {
  sections: Record<Section, string>;
  levels: Record<Level, string>;
  modelHead: string;
  levelHead: string;
  legend: string;
  notMeasured: string;
  install: { intro: ReactNode; claude: ReactNode; codex: ReactNode; web: ReactNode; others: ReactNode; orMcp: string };
  requirements: { web: ReactNode; mobile: ReactNode; mobileTitle: string };
}

const text: Record<Locale, CompatText> = {
  pt: {
    sections: { nivel: "Nível por modelo", instalacao: "Instalação por ferramenta", requisitos: "Versões exigidas" },
    levels: levelNames.pt,
    modelHead: "Modelo",
    levelHead: "Compatibilidade",
    legend: `Alta: ${cuts.high}% ou mais. Média: de ${cuts.medium}% a ${cuts.high - 1}%. Baixa: abaixo de ${cuts.medium}%.`,
    notMeasured: "O Claude ainda não foi medido nos 30 componentes. O nível dele está na ficha dos componentes em que já foi medido.",
    install: {
      intro: <>O refy chega à IA pelo servidor MCP, que vem no pacote web, ou pelo plugin, que instala o MCP e atalhos. Passo a passo de cada cliente em <a href={localePath("pt", mcpPath)}>MCP</a> e <a href={localePath("pt", pluginPath)}>Plugin</a>.</>,
      claude: <>Dentro de uma sessão do Claude Code:</>,
      codex: <>No terminal:</>,
      web: <>Claude e ChatGPT na web e nos apps: adicione o refy pela loja de cada um, em <a href={localePath("pt", pluginPath)}>Plugin</a>, ou pelo servidor remoto <code>{mcpRemote}</code>, sem instalar nada.</>,
      others: <>Cursor, Windsurf, Kiro e VS Code leem o mesmo servidor MCP; a configuração de cada um está em <a href={localePath("pt", mcpPath)}>MCP</a>.</>,
      orMcp: "Ou só o servidor MCP:",
    },
    requirements: {
      web: <><code>react</code> e <code>react-dom</code> 18 ou mais. Os componentes rodam em Next.js com <code>"use client"</code> já declarado.</>,
      mobile: <><code>react</code> 19.1, <code>react-native</code> 0.76 (nova arquitetura) e <code>react-native-svg</code> 15, ou mais.</>,
      mobileTitle: "Mobile",
    },
  },
  en: {
    sections: { nivel: "Level by model", instalacao: "Installation by tool", requisitos: "Required versions" },
    levels: levelNames.en,
    modelHead: "Model",
    levelHead: "Compatibility",
    legend: `High: ${cuts.high}% or more. Medium: ${cuts.medium}% to ${cuts.high - 1}%. Low: under ${cuts.medium}%.`,
    notMeasured: "Claude has not been measured on the 30 components yet. Its level is on the page of each component where it has been measured.",
    install: {
      intro: <>refy reaches the AI through the MCP server that ships in the web package, or through the plugin, which installs the MCP server and shortcuts. Setup for each client in <a href={localePath("en", mcpPath)}>MCP</a> and <a href={localePath("en", pluginPath)}>Plugin</a>.</>,
      claude: <>Inside a Claude Code session:</>,
      codex: <>In the terminal:</>,
      web: <>Claude and ChatGPT on the web and in the apps: add refy from each store, in <a href={localePath("en", pluginPath)}>Plugin</a>, or through the remote server <code>{mcpRemote}</code>, with nothing to install.</>,
      others: <>Cursor, Windsurf, Kiro and VS Code read the same MCP server; the setup for each is in <a href={localePath("en", mcpPath)}>MCP</a>.</>,
      orMcp: "Or the MCP server alone:",
    },
    requirements: {
      web: <><code>react</code> and <code>react-dom</code> 18 or later. Components run in Next.js with <code>"use client"</code> already declared.</>,
      mobile: <><code>react</code> 19.1, <code>react-native</code> 0.76 (new architecture) and <code>react-native-svg</code> 15, or later.</>,
      mobileTitle: "Mobile",
    },
  },
  es: {
    sections: { nivel: "Nivel por modelo", instalacao: "Instalación por herramienta", requisitos: "Versiones exigidas" },
    levels: levelNames.es,
    modelHead: "Modelo",
    levelHead: "Compatibilidad",
    legend: `Alta: ${cuts.high}% o más. Media: del ${cuts.medium}% al ${cuts.high - 1}%. Baja: menos del ${cuts.medium}%.`,
    notMeasured: "Claude todavía no se midió en los 30 componentes. Su nivel está en la ficha de los componentes en que ya se midió.",
    install: {
      intro: <>refy llega a la IA por el servidor MCP, que viene en el paquete web, o por el plugin, que instala el MCP y atajos. Paso a paso de cada cliente en <a href={localePath("es", mcpPath)}>MCP</a> y <a href={localePath("es", pluginPath)}>Plugin</a>.</>,
      claude: <>Dentro de una sesión de Claude Code:</>,
      codex: <>En la terminal:</>,
      web: <>Claude y ChatGPT en la web y en las apps: agrega refy desde la tienda de cada uno, en <a href={localePath("es", pluginPath)}>Plugin</a>, o por el servidor remoto <code>{mcpRemote}</code>, sin instalar nada.</>,
      others: <>Cursor, Windsurf, Kiro y VS Code leen el mismo servidor MCP; la configuración de cada uno está en <a href={localePath("es", mcpPath)}>MCP</a>.</>,
      orMcp: "O solo el servidor MCP:",
    },
    requirements: {
      web: <><code>react</code> y <code>react-dom</code> 18 o superior. Los componentes funcionan en Next.js con <code>"use client"</code> ya declarado.</>,
      mobile: <><code>react</code> 19.1, <code>react-native</code> 0.76 (nueva arquitectura) y <code>react-native-svg</code> 15, o superior.</>,
      mobileTitle: "Móvil",
    },
  },
};

export function compatibilityPage(locale: Locale): DocBody {
  const t = text[locale];
  const { levels } = modelLevels();
  return {
    sections: Object.entries(t.sections),
    body: (<>
      <section id="nivel">
        <h2>{t.sections.nivel}</h2>
        <div className={styles.testLevelsWrap}><table className={styles.testLevels}>
          <thead><tr><th scope="col">{t.modelHead}</th><th scope="col">{t.levelHead}</th></tr></thead>
          <tbody>{farolModels.map((model) => (
            <tr key={model}><th scope="row">{modelNames[model]}</th><td><Badge tone={levelTones[levels[model].level]} dot>{t.levels[levels[model].level]}</Badge></td></tr>
          ))}</tbody>
        </table></div>
        <p className={styles.testWhen}>{t.legend}</p>
        <p className={styles.testWhen}>{t.notMeasured}</p>
      </section>
      <section id="instalacao">
        <h2>{t.sections.instalacao}</h2>
        <p>{t.install.intro}</p>
        <h3>Claude Code</h3>
        <p>{t.install.claude}</p>
        <CodeBlock label="Claude Code" language="bash" code={pluginClaude} />
        <p>{t.install.orMcp}</p>
        <CodeBlock label="Claude Code" language="bash" code={mcpClaude} />
        <h3>Codex CLI</h3>
        <p>{t.install.codex}</p>
        <CodeBlock label="Codex CLI" language="bash" code={pluginCodex} />
        <p>{t.install.orMcp}</p>
        <CodeBlock label="Codex CLI" language="bash" code={mcpCodex} />
        <h3>Claude, ChatGPT</h3>
        <p>{t.install.web}</p>
        <h3>Cursor, Windsurf, Kiro, VS Code</h3>
        <p>{t.install.others}</p>
      </section>
      <section id="requisitos">
        <h2>{t.sections.requisitos}</h2>
        <h3>Web</h3>
        <p>{t.requirements.web}</p>
        <h3>{t.requirements.mobileTitle}</h3>
        <p>{t.requirements.mobile}</p>
      </section>
    </>),
  };
}
