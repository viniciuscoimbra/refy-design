import { Suspense, lazy, useEffect, useState } from "react";
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "../tokens/tokens.css";
import "../styles/fonts.css";
import "../styles/global.css";
import { ThemeProvider } from "../lib/ThemeProvider";
import { LocaleScopeProvider } from "../lib/locale";
import { currentLocale, htmlLang, loadComponentMessages } from "../pages/RefySitePage/i18n";
import type { RefyTheme, ThemeMode } from "../lib/ThemeProvider";
import blockPreviews from "../pages/PlaygroundPage/blockPreviews.json";
import {
  defaultConfig,
  resolveTheme,
} from "../pages/PlaygroundPage/themeConfig";
// ?refy-block=<id> baixa só o template pedido. Antes o iframe importava o registro inteiro (93 telas
// e o código de todas): cada prévia pedia 250 arquivos, e no CI público a fila passava de 15 s.
// Os outros modos (exemplo de componente e prévia do Playground) vêm de BlockFrameModes, entregue por
// quem monta: o Storybook o baixa só quando pedido (blockFrameEntry.ts); o site o traz junto
// (siteBlockFrame.ts), porque baixado à parte ele dividia em mais pedaços o código comum com a home.
type Modes = typeof import("./BlockFrameModes");
let modes: () => Promise<Modes>;
const PreviewDocument = lazy(() => modes().then((m) => ({ default: m.PreviewDocument })));
const ComponentExample = lazy(() => modes().then((m) => ({ default: m.ComponentExample })));
const blockModules = import.meta.glob(["../blocks/*.tsx", "../_demo/ConversationExample.tsx"]);
const previews: Record<string, { name: string; props: Record<string, unknown> }> = blockPreviews;
function loadBlock(id: string | null) {
  const entry = id ? previews[id] : undefined;
  const key = entry && Object.keys(blockModules).find((path) => path.endsWith(`/${entry.name}.tsx`));
  if (!entry || !key) return null;
  return lazy(async () => {
    const Block = ((await blockModules[key]()) as Record<string, ComponentType<Record<string, unknown>>>)[entry.name];
    // Cada template põe a própria margem (16 px no celular): um invólucro com padding daria margem dupla.
    return { default: () => <div style={{ minHeight: "100vh" }}><Block {...entry.props} /></div> };
  });
}
const BlockRender = loadBlock(new URLSearchParams(window.location.search).get("refy-block"));
function Preview() {
  const [theme, setTheme] = useState<RefyTheme>(resolveTheme(defaultConfig));
  const [mode, setMode] = useState<ThemeMode>("light");
  const [ready, setReady] = useState(window.parent === window);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== window.parent ||
        event.data?.type !== "refy:block-theme"
      )
        return;
      const data = event.data;
      if (
        !data.theme ||
        typeof data.theme.name !== "string" ||
        !["light", "dark", "system", "editorial"].includes(data.mode)
      )
        return;
      setTheme(data.theme);
      setMode(data.mode);
      setReady(true);
      window.clearInterval(asking);
    };
    window.addEventListener("message", receive);
    // O anfitrião pode ainda não estar ouvindo quando este aviso sai (o "load" dele também
    // já pode ter passado): sem resposta, a prévia ficaria invisível para sempre. Repete o
    // aviso até o tema chegar.
    const announce = () =>
      window.parent.postMessage(
        { type: "refy:block-ready" },
        window.location.origin,
      );
    const asking = window.parent === window ? undefined : window.setInterval(announce, 250);
    announce();
    return () => {
      window.removeEventListener("message", receive);
      window.clearInterval(asking);
    };
  }, []);
  const params = new URLSearchParams(window.location.search);
  // ?refy-component=<id>&refy-story=<story>: the web example of one component, alone in the frame.
  // The Mobile tab of a web-only component shows it at a phone's real width, with its media queries.
  const component = params.get("refy-component");
  if (component)
    return (
      <ThemeProvider
        theme={theme}
        mode={mode}
        style={{ minHeight: "100vh", padding: "var(--space-4)", visibility: ready ? "visible" : "hidden" }}
      >
        <Suspense fallback={null}>
          <ComponentExample id={component} story={params.get("refy-story") ?? undefined} />
        </Suspense>
      </ThemeProvider>
    );
  if (!BlockRender) return <p role="alert">Block not found.</p>;
  return (
    // O escopo do tema só aparece com o template pronto: quem espera [data-refy-scope] espera a tela.
    <Suspense fallback={null}>
      <ThemeProvider
        theme={theme}
        mode={mode}
        style={{ minHeight: "100vh", visibility: ready ? "visible" : "hidden" }}
      >
        <BlockRender />
      </ThemeProvider>
    </Suspense>
  );
}
// ?refy-view=<view> is the Playground preview (PreviewFrame); ?refy-block=<id> stays the template preview.
const playgroundView = new URLSearchParams(window.location.search).has("refy-view");
// Os textos prontos dos componentes chegam antes de montar, só no idioma da página.
export function mountBlockFrame(loadModes: () => Promise<Modes>) {
  modes = loadModes;
  const locale = currentLocale();
  return loadComponentMessages(locale).then((messages) => createRoot(document.getElementById("root")!).render(
    <LocaleScopeProvider locale={htmlLang[locale]} messages={messages}>{playgroundView ? <Suspense fallback={null}><PreviewDocument /></Suspense> : <Preview />}</LocaleScopeProvider>,
  ));
}
