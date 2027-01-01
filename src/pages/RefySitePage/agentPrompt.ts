// O prompt para colar no agente de código: o caminho de quem já trabalha com IA. Mora fora de
// SiteDocs porque o topo da home mostra o mesmo texto, e a página Primeiros passos só baixa quando
// abre. Os comandos são os mesmos das seções à mão de Primeiros passos; mudou um, muda o outro.
import type { Locale } from "./i18n";

export type AgentTarget = "both" | "web" | "mobile";
interface PromptText {
  head: Record<AgentTarget, string>;
  web: (folder: string) => string; mobile: string; catalog: Record<AgentTarget, string>;
  screen: Record<AgentTarget, string>; check: Record<AgentTarget, string>;
}
const promptText: Record<Locale, PromptText> = {
  pt: {
    head: { both: "Configure o Refy (https://refy.design) neste projeto, na web e no celular.", web: "Configure o Refy (https://refy.design) neste projeto web.", mobile: "Configure o Refy (https://refy.design) neste app React Native." },
    web: (folder) => `Web: se não houver app React 18 ou mais, crie um com \`npm create vite@latest ${folder} -- --template react-ts\`. Instale \`@refy-design/web\`, importe uma vez na entrada do app \`@refy-design/web/tokens.css\` e \`@refy-design/web/fonts.css\` e envolva o app em \`ThemeProvider\` com \`refySiteTheme\`.`,
    mobile: "Mobile: se não houver app Expo, crie um com `npx create-expo-app`. Rode `npx expo install @refy-design/mobile react-native-svg` e envolva o app em `RefyProvider`.",
    catalog: { both: "Antes de cada tela, consulte o catálogo do Refy: pelo MCP (https://refy.design/mcp), se estiver conectado, ou com `npm exec --offline -- refy-agent catalog <necessidade>` e `refy-agent component <Nome>`. Use só componentes que existem.", web: "Antes de cada tela, consulte o catálogo do Refy: pelo MCP (https://refy.design/mcp), se estiver conectado, ou com `npm exec --offline -- refy-agent catalog <necessidade>` e `refy-agent component <Nome>`. Use só componentes que existem.", mobile: "Antes de cada tela, consulte o catálogo do Refy pelo MCP (https://refy.design/mcp), se estiver conectado, ou em https://refy.design/llms.txt. Use só componentes que existem no `@refy-design/mobile`." },
    screen: { both: "Monte uma tela de entrada (e-mail, senha e botão Entrar) com componentes do Refy, na web e no celular.", web: "Monte uma tela de entrada (e-mail, senha e botão Entrar) com componentes do Refy.", mobile: "Monte uma tela de entrada (e-mail, senha e botão Entrar) com componentes do Refy." },
    check: { both: "Cor, fonte e raio vêm do tema: nada de CSS solto nem de `button` ou `input` crus. Confira a tela web com `npm exec --offline -- refy-agent check <arquivo>`, rode os dois apps e me diga onde troco o tema pela minha marca.", web: "Cor, fonte e raio vêm do tema: nada de CSS solto nem de `button` ou `input` crus. Confira a tela com `npm exec --offline -- refy-agent check <arquivo>`, rode o app e me diga onde troco o tema pela minha marca.", mobile: "Cor, fonte e raio vêm do tema, nunca de estilo solto. Rode o app e me diga onde troco o tema pela minha marca." },
  },
  en: {
    head: { both: "Set up Refy (https://refy.design) in this project, on the web and on mobile.", web: "Set up Refy (https://refy.design) in this web project.", mobile: "Set up Refy (https://refy.design) in this React Native app." },
    web: (folder) => `Web: if there is no React 18+ app, create one with \`npm create vite@latest ${folder} -- --template react-ts\`. Install \`@refy-design/web\`, import \`@refy-design/web/tokens.css\` and \`@refy-design/web/fonts.css\` once in the app entry, and wrap the app in \`ThemeProvider\` with \`refySiteTheme\`.`,
    mobile: "Mobile: if there is no Expo app, create one with `npx create-expo-app`. Run `npx expo install @refy-design/mobile react-native-svg` and wrap the app in `RefyProvider`.",
    catalog: { both: "Before each screen, look up the Refy catalog: through the MCP (https://refy.design/mcp) if it is connected, or with `npm exec --offline -- refy-agent catalog <need>` and `refy-agent component <Name>`. Use only components that exist.", web: "Before each screen, look up the Refy catalog: through the MCP (https://refy.design/mcp) if it is connected, or with `npm exec --offline -- refy-agent catalog <need>` and `refy-agent component <Name>`. Use only components that exist.", mobile: "Before each screen, look up the Refy catalog through the MCP (https://refy.design/mcp) if it is connected, or at https://refy.design/llms.txt. Use only components that exist in `@refy-design/mobile`." },
    screen: { both: "Build a sign-in screen (email, password and a Sign in button) with Refy components, on the web and on mobile.", web: "Build a sign-in screen (email, password and a Sign in button) with Refy components.", mobile: "Build a sign-in screen (email, password and a Sign in button) with Refy components." },
    check: { both: "Color, font and radius come from the theme: no loose CSS and no raw `button` or `input`. Check the web screen with `npm exec --offline -- refy-agent check <file>`, run both apps and tell me where to swap the theme for my brand.", web: "Color, font and radius come from the theme: no loose CSS and no raw `button` or `input`. Check the screen with `npm exec --offline -- refy-agent check <file>`, run the app and tell me where to swap the theme for my brand.", mobile: "Color, font and radius come from the theme, never from loose styles. Run the app and tell me where to swap the theme for my brand." },
  },
  es: {
    head: { both: "Configura Refy (https://refy.design) en este proyecto, en la web y en el móvil.", web: "Configura Refy (https://refy.design) en este proyecto web.", mobile: "Configura Refy (https://refy.design) en esta app React Native." },
    web: (folder) => `Web: si no hay una app React 18 o superior, crea una con \`npm create vite@latest ${folder} -- --template react-ts\`. Instala \`@refy-design/web\`, importa una vez en la entrada de la app \`@refy-design/web/tokens.css\` y \`@refy-design/web/fonts.css\` y envuelve la app en \`ThemeProvider\` con \`refySiteTheme\`.`,
    mobile: "Móvil: si no hay una app Expo, crea una con `npx create-expo-app`. Ejecuta `npx expo install @refy-design/mobile react-native-svg` y envuelve la app en `RefyProvider`.",
    catalog: { both: "Antes de cada pantalla, consulta el catálogo de Refy: por el MCP (https://refy.design/mcp), si está conectado, o con `npm exec --offline -- refy-agent catalog <necesidad>` y `refy-agent component <Nombre>`. Usa solo componentes que existen.", web: "Antes de cada pantalla, consulta el catálogo de Refy: por el MCP (https://refy.design/mcp), si está conectado, o con `npm exec --offline -- refy-agent catalog <necesidad>` y `refy-agent component <Nombre>`. Usa solo componentes que existen.", mobile: "Antes de cada pantalla, consulta el catálogo de Refy por el MCP (https://refy.design/mcp), si está conectado, o en https://refy.design/llms.txt. Usa solo componentes que existen en `@refy-design/mobile`." },
    screen: { both: "Arma una pantalla de acceso (correo, contraseña y botón Entrar) con componentes de Refy, en la web y en el móvil.", web: "Arma una pantalla de acceso (correo, contraseña y botón Entrar) con componentes de Refy.", mobile: "Arma una pantalla de acceso (correo, contraseña y botón Entrar) con componentes de Refy." },
    check: { both: "Color, fuente y radio vienen del tema: nada de CSS suelto ni de `button` o `input` crudos. Revisa la pantalla web con `npm exec --offline -- refy-agent check <archivo>`, ejecuta las dos apps y dime dónde cambio el tema por mi marca.", web: "Color, fuente y radio vienen del tema: nada de CSS suelto ni de `button` o `input` crudos. Revisa la pantalla con `npm exec --offline -- refy-agent check <archivo>`, ejecuta la app y dime dónde cambio el tema por mi marca.", mobile: "Color, fuente y radio vienen del tema, nunca de estilos sueltos. Ejecuta la app y dime dónde cambio el tema por mi marca." },
  },
};

export function agentPrompt(locale: Locale, target: AgentTarget, folder: string): string {
  const text = promptText[locale];
  const setup = target === "both" ? [text.web(folder), text.mobile] : target === "web" ? [text.web(folder)] : [text.mobile];
  const steps = [...setup, text.catalog[target], text.screen[target], text.check[target]];
  return `${text.head[target]}\n\n${steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}`;
}
