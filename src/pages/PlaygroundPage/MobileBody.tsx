import { Component, Suspense, lazy, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Callout, CodeBlock, DeviceFrame, Skeleton } from "../../index";
import { useResolvedMode } from "../../lib/ThemeProvider";
import { currentLocale, tr } from "../RefySitePage/i18n";
import nativeDocs from "../RefySitePage/nativeDocs.json";
import { mobileInstall } from "../RefySitePage/packageRelease";
import { useSiteTheme } from "../RefySitePage/platform";
import { DocumentationGuidance, Section } from "./AccordionDocumentation";
import type { MobileDocumentationProps } from "./MobileDocumentation";
import styles from "./ComponentDocumentation.module.css";

// Carregado só na aba Mobile: os dados do pacote nativo e a prévia não pesam na ficha da web.
type NativeDoc = {
  byType: boolean;
  discriminant?: string | null;
  forms?: string[][];
  props: { name: string; type: string; required: boolean; onlyMobile: boolean; deprecated?: boolean | string }[];
  onlyWeb: string[];
  example: string | null;
  section: string | null;
};
const docs = nativeDocs as Record<string, NativeDoc>;

// Só a aba Mobile baixa o react-native-web e o pacote nativo.
const NativePreview = lazy(() => import("../RefySitePage/NativePreview"));

class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p className={styles.serviceNote}>{tr("A prévia não abriu neste navegador. O código abaixo é o mesmo do app.")}</p> : this.props.children;
  }
}

/**
 * Família só da web: o exemplo da ficha num iframe de 390 px, para as media queries valerem como
 * num celular. O tema vem do site por mensagem, igual à prévia dos templates.
 */
function WebOnPhone({ id, story }: { id: string; story?: string }) {
  const theme = useSiteTheme();
  const mode = useResolvedMode();
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = () => holder.current?.querySelector("iframe")?.contentWindow;
    const send = () => frame()?.postMessage({ type: "refy:block-theme", theme, mode }, window.location.origin);
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.type === "refy:block-ready" && event.source === frame()) send();
    };
    window.addEventListener("message", onMessage);
    send();
    return () => window.removeEventListener("message", onMessage);
  }, [theme, mode]);
  const src = `/block-preview.html?refy-component=${encodeURIComponent(id)}${story ? `&refy-story=${encodeURIComponent(story)}` : ""}&lang=${currentLocale()}`;
  return (
    <div id="mobile-preview" ref={holder} className={styles.mobilePreview}>
      <Callout tone="info" title={tr("Versão web no celular")}>
        {tr("Esta família ainda não existe em @refy-design/mobile. A prévia mostra a versão web na largura de um celular, 390 px.")}
      </Callout>
      <DeviceFrame
        variant="phone"
        src={src}
        frameTitle={`${id}, ${tr("versão web no celular")}`}
        viewport={{ width: 390, height: 720 }}
        caption={tr("Versão web em 390 px de largura.")}
        className={styles.mobileFrame}
      />
    </div>
  );
}

/** A ficha na aba Mobile: prévia no celular, orientações e, no pacote mobile, instalação, uso e props. */
// Onde a orientação da web não vale no app: o texto da web continua abaixo, este aviso vem antes.
const mobileGuidance: Record<string, { title: string; body: string }> = {
  Label: {
    title: "No mobile, sem htmlFor",
    body: "O React Native não tem <label for>. Dê um nativeID ao Label e passe o mesmo valor em accessibilityLabelledBy no campo. Input, Textarea e Select já fazem isso sozinhos com a prop label.",
  },
};

// Família cujo componente no app tem outro nome: Charts sai como LineChart, BarChart... no
// pacote mobile; a ficha mostra o primeiro, como o refy_component faz pelo publicName.
const nativeName: Record<string, string> = { Charts: "LineChart" };

export default function MobileBody({ id: family, story, usage, webProps }: MobileDocumentationProps) {
  const id = docs[family] ? family : nativeName[family] ?? family;
  const doc = docs[id];
  const theme = useSiteTheme();
  const mode = useResolvedMode();
  if (!doc)
    return (
      <>
        <WebOnPhone id={family} story={story} />
        <DocumentationGuidance usage={usage} keyboard={false} />
      </>
    );
  // A descrição vem da ficha da web, já traduzida, sem as frases que citam uma prop que o celular
  // recusa (`onChange`, `required` do Select): a ficha mobile não promete o que o pacote não aceita.
  // `id` e `name` ficam fora da lista: a descrição do onSelect cita o `id` do item, não a prop.
  const refused = new Set([...doc.onlyWeb, "onChange", "htmlFor"].filter((name) => !doc.props.some((prop) => prop.name === name)));
  const describe = (name: string) => {
    const web = webProps.find((prop) => prop.name === name)?.description;
    if (!web) return undefined;
    const kept = tr(web).split(/(?<=\.)\s+/).filter((sentence) => ![...sentence.matchAll(/`(\w+)`/g)].some(([, cited]) => refused.has(cited)));
    return kept.join(" ") || undefined;
  };
  return (
    <>
      <div id="mobile-preview" className={styles.mobilePreview}>
        {doc.section ? (
          <DeviceFrame variant="phone" viewport={{ width: 390, height: 560 }} caption={tr("Prévia com react-native-web: o mesmo código do app, no tema do site.")} className={styles.mobileFrame}>
            <PreviewBoundary>
              <Suspense fallback={<Skeleton height={480} />}>
                <NativePreview section={doc.section} theme={theme} mode={mode} />
              </Suspense>
            </PreviewBoundary>
          </DeviceFrame>
        ) : (
          <p className={styles.serviceNote}>{tr("Este componente ainda não aparece na galeria do pacote.")}</p>
        )}
      </div>
      {mobileGuidance[family] && (
        <Callout tone="info" title={tr(mobileGuidance[family].title)}>
          {tr(mobileGuidance[family].body)}
        </Callout>
      )}
      <DocumentationGuidance usage={usage} keyboard={false} />
      <Section id="installation" title={tr("Instalação")}>
        <p>{tr("Num app Expo, instale o pacote e o react-native-svg:")}</p>
        <CodeBlock label="Terminal" language="bash" code={mobileInstall} wrap />
      </Section>
      <Section id="usage" title={tr("Uso")}>
        <CodeBlock label={tr("Importação")} language="tsx" code={`import { RefyProvider, ${id} } from "@refy-design/mobile";`} wrap />
        {doc.example ? (
          <>
            <p>{tr("Trecho da galeria do pacote, dentro de um RefyProvider:")}</p>
            <div className={styles.usageCode}>
              <CodeBlock label="Gallery.tsx" language="tsx" code={doc.example} />
            </div>
          </>
        ) : (
          <p>{tr("Este componente ainda não aparece na galeria do pacote.")}</p>
        )}
      </Section>
      <Section id="api-reference" title={tr("Referência da API")}>
        <p>{tr("Propriedades do tipo público em @refy-design/mobile. As de View, Text e Pressable também são aceitas.")}</p>
        {doc.byType && (doc.discriminant === "type"
          ? <Callout tone="info" title={tr("Propriedades por tipo")}>{tr("As propriedades mudam conforme o valor de type. A tabela junta todas as variantes.")}</Callout>
          : <Callout tone="info" title={tr("Mais de uma forma")}>{tr("O componente aceita mais de uma combinação de propriedades, e basta atender a uma. A tabela junta todas e marca como obrigatória só a que todas exigem.")}
            {doc.forms && <> {tr("Formas aceitas:")} {doc.forms.map((form, index) => <span key={form.join("+")}>{index ? "; " : ""}{form.map((prop, i) => <span key={prop}>{i ? " + " : ""}<code>{prop}</code></span>)}</span>)}.</>}
          </Callout>)}
        <div className={styles.apiGroup}>
          <div className={styles.tableScroll}>
            <table>
              <caption>{tr("Propriedades de")} {id} (mobile)</caption>
              <thead>
                <tr>
                  <th>{tr("Propriedade")}</th>
                  <th>{tr("Tipo")}</th>
                  <th>{tr("Uso")}</th>
                </tr>
              </thead>
              <tbody>
                {doc.props.map((prop) => (
                  <tr key={prop.name}>
                    <td>
                      <code>{prop.name}</code>
                      {prop.required && <span className={styles.required}>{tr("Obrigatória")}</span>}
                      {prop.deprecated ? <span className={styles.required}>{tr("Obsoleta")}</span> : prop.onlyMobile && <span className={styles.required}>{tr("Só mobile")}</span>}
                    </td>
                    <td>
                      <code>{prop.type}</code>
                    </td>
                    <td>{typeof prop.deprecated === "string" ? <>{tr("Nome antigo, aceito até a próxima versão maior. Use")} <code>{prop.deprecated}</code>.</> : describe(prop.name) || tr(prop.required ? "Informe esta propriedade." : "Opcional.")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {doc.onlyWeb.length > 0 && (
          <p>
            {tr("Só web:")} {doc.onlyWeb.map((name, index) => <span key={name}>{index ? ", " : ""}<code>{name}</code></span>)}.
          </p>
        )}
      </Section>
    </>
  );
}

