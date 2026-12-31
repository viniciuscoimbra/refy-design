import { currentLocale, loadFamilyText, localePath, tr } from "../RefySitePage/i18n";
import { MobileDocumentation, MobileToc, PlatformToggle } from "./MobileDocumentation";
import { syncPlatformUrl, usePlatform } from "../RefySitePage/platform";
import { useEffect, useReducer, useState } from "react";
import type { ReactNode } from "react";
import {
  Badge,
  Button,
  Callout,
  CodeBlock,
  Skeleton,
  TableOfContents,
} from "../../index";
import { componentCatalog } from "./catalog";
import { ComponentExample } from "./ComponentArea";
import {
  Example,
  Installation,
  Section,
  DocumentationGuidance,
  type DocumentationGuidanceData,
} from "./AccordionDocumentation";
import styles from "./ComponentDocumentation.module.css";
import { collectionLabels } from "./collections";
import { demoLabel } from "../RefySitePage/demoText";
import { familySince, isNewerThanBaseline, missingIn, NotInVersion, propDeprecation, SinceBadge, useDocsVersion, VersionSelect } from "../RefySitePage/docsVersion";

// Selo da ficha. "experimental" do registro aparece como Beta (docs/QUALITY.md).
const maturityLabel = { "nao-avaliado": "Não avaliado", experimental: "Beta", estavel: "Estável", depreciado: "Descontinuado" } as const;
const maturityTone = { "nao-avaliado": "neutral", experimental: "info", estavel: "success", depreciado: "warn" } as const;
import { levelNames, levelOf, levelTones, modelNames } from "../RefySitePage/aiTestLevels";
import { propSince } from "../RefySitePage/propVersions";

// Marca de versão da propriedade: obsoleta (com a troca, na coluna de uso) e a versão em que chegou,
// quando chegou depois da primeira. Na versão escolhida em que ela ainda não existia, o aviso diz isso.
function PropVersion({ api, prop }: { api: string; prop: string }) {
  const version = useDocsVersion();
  const since = propSince(api, prop);
  const deprecation = propDeprecation(api, prop);
  return (
    <>
      {deprecation && <span className={styles.propMark}><Badge tone="warn">{tr("Obsoleta")}</Badge></span>}
      {isNewerThanBaseline(since) && (
        <span className={styles.propMark}>
          <Badge tone={missingIn(since, version) ? "warn" : "neutral"}>
            {missingIn(since, version) ? `${tr("Não existe na")} ${version}` : `${tr("Desde a")} ${since}`}
          </Badge>
        </span>
      )}
    </>
  );
}

const exampleLabel = (text: string) => {
  const site = tr(text);
  return site !== text ? site : demoLabel(text);
};

type Prop = {
  name: string;
  type: string;
  required: boolean;
  description: string;
  defaultValue?: string;
  deprecated?: { replacement?: string; note?: string };
};
type Api = { name: string; props: Prop[] };
type ExampleSource = {
  id: string;
  label: string;
  description: string;
  code: string;
};
export interface ComponentDocument extends DocumentationGuidanceData {
  id: string;
  publicName: string;
  collections: string[];
  description: string;
  selected: string;
  import: string;
  composition: string[];
  api: Api[];
  examples: ExampleSource[];
  /** Ganchos de tema que só esta família lê, com o valor quando o tema não define. */
  tokens: Array<{ name: string; fallback: string }>;
  /** Tipos do refy citados nas propriedades, com campos, formas ou valores aceitos. */
  types?: TypeDefinition[];
  /** Estado calculado por scripts/maturity-evidence.mjs; gaps lista o que falta para estável. */
  maturity: { state: "nao-avaliado" | "experimental" | "estavel" | "depreciado"; gaps?: string[] };
  /** Teste de IA da família (scripts/ai-tests.mjs); ausente quando ainda não foi medida. */
  aiTests?: { prompts: string[]; runs: AiTestRun[] };
}
// Farol da ficha, os mesmos selos e nomes da página Compatibilidade e da home (pedido de 30/12, horário de
// Brasília: só o nível por modelo, sem pedidos, placar nem erros; os registros completos ficam em
// src/catalog/ai-tests). Conta a última rodada às cegas de cada modelo, com as telas que usaram a família;
// modelo sem rodada às cegas fica fora da tabela, e ficha sem nenhum diz que ainda não tem nível.
const aiTestModels = [
  { role: "strong", model: "sonnet" },
  { role: "light", model: "haiku" },
  { role: "cross", model: "codex" },
] as const;
type AiRun = { role: string; passedWithFamily: number; total: number; blind?: boolean };
const aiTestLevelsOf = (runs: AiRun[] = []) => aiTestModels.flatMap(({ role, model }) => {
  const blind = runs.filter((run) => run.role === role && run.blind).slice(-1)[0];
  return blind ? [{ role, name: modelNames[model], level: levelOf(blind.passedWithFamily, blind.total) }] : [];
});
interface AiTestRun {
  date: string;
  /** Telas que falharam só por erro do código que a IA escreveu (screenCode). */
  screenCode?: number;
  version: string;
  model: string;
  role: "strong" | "light" | "cross";
  /** O que a rodada mediu, quando a família tem mais de uma no mesmo dia (antes e depois de um conserto). */
  note?: string;
  /** Rodada às cegas: a IA não via os pedidos do teste no catálogo (scripts/ai-tests.mjs, isBlind). */
  blind?: boolean;
  /** Pedidos próprios da rodada, quando ela não usou os três da família (rodada cega com pedidos novos). */
  prompts?: string[];
  passed: number;
  /** Telas certas que usaram a família: o que o farol conta (scripts/ai-tests.mjs). */
  passedWithFamily: number;
  total: number;
  otherFamily: number;
  errors: Array<{ text: string; count: number; screenCode?: boolean }>;
}
interface TypeField { name: string; type: string; required: boolean; description?: string }
interface TypeDefinition {
  name: string;
  description?: string;
  values?: string[];
  fields?: TypeField[];
  variants?: TypeField[][];
  definition?: string;
}
function FieldTable({ fields, caption }: { fields: TypeField[]; caption: string }) {
  return (
    <div className={styles.tableScroll}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th>{tr("Campo")}</th>
            <th>{tr("Tipo")}</th>
            <th>{tr("Uso")}</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => (
            <tr key={field.name}>
              <td>
                <code>{field.name}</code>
                {field.required && <span className={styles.required}>{tr("Obrigatória")}</span>}
              </td>
              <td><code>{field.type}</code></td>
              <td>{field.description ? tr(field.description) : tr(field.required ? "Informe este campo." : "Opcional.")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const sources = import.meta.glob<ComponentDocument>("./documentation/*.json", {
  import: "default",
});
const cache = new Map<string, ComponentDocument>();
const componentLevel = (name: string) =>
  componentCatalog.find((item) => item.label === name)?.level;
const externalLimits: Record<string, string> = {
  FileUpload:
    "A seleção e a prévia são locais. Envio, armazenamento e progresso real devem ser conectados pela aplicação.",
  GeoAreaPicker:
    "A seleção textual funciona sem mapa. Os exemplos de mapa exigem um provedor e sua chave configurada no consumidor; o Playground não fornece esse serviço.",
  GoogleButton:
    "A ação demonstra o callback da interface. Autenticação com Google deve ser implementada no projeto consumidor.",
  VoiceRecorder:
    "A UI emite callbacks e apresenta o estado recebido. A aplicação integra captura, permissão de microfone e transcrição; o exemplo é simulado, sem captura ou envio.",
  PostalCodeInput:
    "O exemplo usa uma consulta local de demonstração. A aplicação deve fornecer o provedor de CEP e tratar seus erros.",
  IntentComposer:
    "Sugestões e estados são demonstrativos. Transcrição e processamento por IA não são serviços fornecidos pelo componente.",
  BillingCard:
    "Métodos, cobranças e faturas deste exemplo são dados fictícios, sem transação financeira.",
  PlanCard:
    "A escolha altera somente o estado demonstrativo. Contratação e cobrança pertencem à aplicação.",
  ConnectorCard:
    "O estado de conexão é demonstrativo. OAuth e chamadas ao provedor pertencem ao consumidor.",
};
function needsLaunch(id: string, example: ExampleSource) {
  if (id === "GuidedTour") return true;
  return /\b(?:open|defaultOpen)\s*[:=]\s*(?:\{\s*)?true\b/.test(example.code);
}

export function ComponentDocumentation({
  id,
  onCustomize,
  onSelect,
  footer,
  trail,
}: {
  id: string;
  onCustomize?: () => void;
  onSelect?: (id: string) => void;
  /** Fim da ficha no site (as telas que usam o componente); o Playground não passa. */
  footer?: ReactNode;
  /** Trilha do site até a ficha, com o nome dela; no lugar do rótulo acima do título. */
  trail?: (label: string, eyebrow: string) => ReactNode;
}) {
  const [loadedDoc, setDoc] = useState<ComponentDocument | undefined>(() =>
    cache.get(id),
  );
  const doc = loadedDoc?.id === id ? loadedDoc : cache.get(id);
  const [failed, setFailed] = useState<string>();
  const [, retranslate] = useReducer((n: number) => n + 1, 0);
  const platform = usePlatform();
  const mobile = platform === "mobile";
  useEffect(() => syncPlatformUrl(true), [id, platform]);
  useEffect(() => {
    let current = true;
    setFailed(undefined);
    if (cache.has(id)) {
      setDoc(cache.get(id));
      // As frases da família podem ter falhado na primeira visita: tenta de novo e redesenha.
      void loadFamilyText(id).then(() => {
        if (current) retranslate();
      });
      return () => {
        current = false;
      };
    }
    setDoc(undefined);
    // A ficha espera também as frases dela que só ela mostra (loadFamilyText).
    Promise.all([sources[`./documentation/${id}.json`](), loadFamilyText(id)])
      .then(([value]) => {
        cache.set(id, value);
        if (current) setDoc(value);
      })
      .catch(() => {
        if (current) setFailed(id);
      });
    return () => {
      current = false;
    };
  }, [id]);
  if (failed === id)
    return (
      <Callout tone="danger" title={tr("Não foi possível carregar a documentação")}>
        <Button variant="secondary" onClick={() => window.location.reload()}>
          {tr("Recarregar")}</Button>
      </Callout>
    );
  if (!doc)
    return (
      <div className={styles.document} aria-label={tr("Carregando documentação")}>
        <Skeleton height={40} />
        <Skeleton height={260} />
      </div>
    );
  const entry = componentCatalog.find((item) => item.id === id)!;
  const primary = doc.examples.find((example) => example.id === doc.selected)!;
  const variants = doc.examples.filter(
    (example) => example.id !== doc.selected,
  );
  const wide =
    entry.level === "Organismos" ||
    [
      "CodeBlock",
      "DatePicker",
      "Calendar",
      "Range",
      "TableOfContents",
    ].includes(id);
  const aiTestLevels = aiTestLevelsOf(doc.aiTests?.runs);
  const compatHref = localePath(currentLocale(), "/docs/compatibilidade");
  const sections = [
    { id: "installation", label: tr("Instalação") },
    { id: "usage", label: tr("Uso") },
    { id: "composition", label: tr("Composição") },
    { id: "guidance", label: tr("Orientações de uso") },
    ...variants.map((example) => ({
      id: `example-${example.id}`,
      label: exampleLabel(example.label),
    })),
    { id: "api-reference", label: tr("Referência da API") },
    ...(doc.types?.length ? [{ id: "types", label: tr("Tipos") }] : []),
    ...(doc.tokens.length ? [{ id: "tokens", label: tr("Tokens do componente") }] : []),
    { id: "ai-tests", label: tr("Compatibilidade") },
  ];
  const slots =
    doc.api
      .find((api) => api.name === doc.publicName)
      ?.props.filter((prop) => !prop.deprecated && /ReactNode|ReactElement/.test(prop.type)) ?? [];
  const composition = [
    `${doc.publicName} (${tr(entry.level).toLocaleLowerCase()})`,
    ...doc.composition.map(
      (name, index) =>
        `${index === doc.composition.length - 1 && !slots.length ? "└" : "├"}── ${name}${componentLevel(name) ? ` (${tr(componentLevel(name)!).toLocaleLowerCase()})` : ""}`,
    ),
    ...slots.map(
      (prop, index) =>
        `${index === slots.length - 1 ? "└" : "├"}── ${prop.name}: ${prop.type}`,
    ),
  ].join("\n");
  return (
    <>
      <article
        className={styles.document}
        data-documentation={id}
        aria-label={`${tr("Documentação de")} ${entry.label}`}
      >
        <header className={styles.docHeader}>
          {trail ? trail(entry.label, `${tr("Componentes")} / ${tr(entry.level)}`) : <span className={styles.eyebrow}>{tr("Componentes")} / {tr(entry.level)}</span>}
          <h1>{entry.label}</h1>
          <p>{tr(doc.description)}</p>
          <div className={styles.docMeta}>
            <span>{tr("Coleção:")} {collectionLabels(id).map((label) => tr(label)).join(" · ")}</span>
            <SinceBadge since={familySince(id)} />
            <Badge tone={maturityTone[doc.maturity.state]}>{tr(maturityLabel[doc.maturity.state])}</Badge>
            <VersionSelect compact />
            {onCustomize && (
              <Button variant="secondary" size="sm" onClick={onCustomize}>
                {tr("Personalizar no Playground")}</Button>
            )}
          </div>
          {doc.maturity.gaps && (
            <p className={styles.maturityGaps}>
              {tr("Falta para estável:")} {doc.maturity.gaps.map((gap) => tr(gap)).map((gap) => gap.charAt(0).toLocaleLowerCase() + gap.slice(1)).join("; ")}.</p>
          )}
          <PlatformToggle id={id} />
          <NotInVersion since={familySince(id)} />
        </header>
        {mobile ? <MobileDocumentation id={id} story={primary.id} usage={doc.usage} webProps={doc.api.find((api) => api.name === doc.publicName)?.props ?? []} /> : (<>
        <Example
          name={`${id}-${primary.id}`}
          code={primary.code}
          wide={wide}
          deferred={false}
        >
          <ComponentExample id={id} story={primary.id} />
        </Example>
        {externalLimits[id] && (
          <p className={styles.serviceNote}>{tr(externalLimits[id])}</p>
        )}
        <Section id="installation" title={tr("Instalação")}>
          <Installation />
        </Section>
        <Section id="usage" title={tr("Uso")}>
          <CodeBlock label={tr("Importação")} language="tsx" code={doc.import} />
          <p>
            {tr("Exemplo completo, com os dados e os eventos usados na demonstração.")}</p>
          <div className={styles.usageCode}>
            <CodeBlock
              label={`${entry.label}.example.tsx`}
              language="tsx"
              code={primary.code}
            />
          </div>
        </Section>

        <Section id="composition" title={tr("Composição")}>
          <p>
            {tr("Estrutura do componente e partes reutilizadas na implementação. Conteúdo e controles adicionais são compostos pelas propriedades da API.")}</p>
          <CodeBlock language="text" code={composition} />
          {doc.composition.length > 0 && (
            <div className={styles.relatedComponents}>
              {doc.composition.map((name) => {
                const related = componentCatalog.find(
                  (item) => item.label === name,
                );
                return (
                  related && (
                    <a key={name} href={`#component=${related.id}`} onClick={onSelect ? (event) => {
                      event.preventDefault();
                      onSelect(related.id);
                    } : undefined}>
                      {name} ↗
                    </a>
                  )
                );
              })}
            </div>
          )}
        </Section>
        <DocumentationGuidance usage={doc.usage} />
        {variants.map((example) => (
          <Section
            key={example.id}
            id={`example-${example.id}`}
            title={exampleLabel(example.label)}
          >
            {example.description && <p>{tr(example.description)}</p>}
            <Example
              name={`${id}-${example.id}`}
              code={example.code}
              wide={wide}
              deferred={needsLaunch(id, example)}
            >
              <ComponentExample id={id} story={example.id} />
            </Example>
          </Section>
        ))}
        <Section id="api-reference" title={tr("Referência da API")}>
          <p>
            {tr("Propriedades extraídas dos tipos públicos da implementação. Atributos nativos herdados também são aceitos conforme o tipo do componente.")}</p>
          {doc.api.map((api) => (
            <div key={api.name} className={styles.apiGroup}>
              <h3>{api.name}</h3>
              <div className={styles.tableScroll}>
                <table>
                  <caption>{tr("Propriedades de")} {api.name}</caption>
                  <thead>
                    <tr>
                      <th>{tr("Propriedade")}</th>
                      <th>{tr("Tipo")}</th>
                      <th>{tr("Uso")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {api.props.map((prop) => (
                      <tr key={prop.name}>
                        <td>
                          <code>{prop.name}</code>
                          {prop.required && (
                            <span className={styles.required}>{tr("Obrigatória")}</span>
                          )}
                          <PropVersion api={api.name} prop={prop.name} />
                        </td>
                        <td>
                          <code>{prop.type}</code>
                        </td>
                        <td>
                          {tr(prop.description || (prop.deprecated ? "" :
                            (prop.required
                              ? "Informe esta propriedade."
                              : "Opcional.")))}
                          {propDeprecation(api.name, prop.name) && (
                            <span className={styles.deprecatedNote}>
                              {tr(propDeprecation(api.name, prop.name)!.use)}{" "}
                              {tr("Pode sair a partir da")} {propDeprecation(api.name, prop.name)!.removal}.
                            </span>
                          )}
                          {prop.defaultValue && (
                            <span className={styles.defaultValue}>
                              {tr("Padrão:")} <code>{prop.defaultValue}</code>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </Section>
        {doc.types && doc.types.length > 0 && (
          <Section id="types" title={tr("Tipos")}>
            <p>
              {tr("Formato de cada tipo citado nas propriedades acima: os campos de um item ou os valores aceitos.")}</p>
            {doc.types.map((type) => (
              <div key={type.name} className={styles.apiGroup}>
                <h3>{type.name}</h3>
                {type.description && <p>{tr(type.description)}</p>}
                {type.values && (
                  <p>{tr("Valores aceitos:")} {type.values.map((value, index) => (
                    <span key={value}>{index > 0 && " · "}<code>{value}</code></span>
                  ))}</p>
                )}
                {type.fields && <FieldTable fields={type.fields} caption={`${tr("Campos de")} ${type.name}`} />}
                {type.variants?.map((variant, index) => (
                  <FieldTable key={index} fields={variant} caption={`${type.name}, ${tr("forma")} ${index + 1}`} />
                ))}
                {type.definition && <p><code>{type.definition}</code></p>}
              </div>
            ))}
          </Section>
        )}
        {doc.tokens.length > 0 && (
          <Section id="tokens" title={tr("Tokens do componente")}>
            <p>
              {tr("Tokens com o nome deste componente. Defina um deles no tema, em tokens ou em modes, para mudar este componente sem mexer nos outros. Sem definição, vale o padrão, que costuma apontar para um token da fundação.")}</p>
            <div className={styles.tableScroll}>
              <table>
                <caption>{tr("Tokens de")} {entry.label}</caption>
                <thead>
                  <tr>
                    <th>{tr("Token")}</th>
                    <th>{tr("Padrão")}</th>
                  </tr>
                </thead>
                <tbody>
                  {doc.tokens.map((token) => (
                    <tr key={token.name}>
                      <td><code>{token.name}</code></td>
                      <td>{token.fallback ? <code>{token.fallback}</code> : tr("Definido pelo tema")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}
        <Section id="ai-tests" title={tr("Compatibilidade")}>
          {aiTestLevels.length ? (
            <div className={styles.tableScroll}>
              <table className={styles.aiTestTable} aria-label={`${tr("Compatibilidade de")} ${entry.label}`}>
                <thead>
                  <tr>
                    <th scope="col">{tr("Modelo")}</th>
                    <th scope="col">{tr("Neste componente")}</th>
                  </tr>
                </thead>
                <tbody>
                  {aiTestLevels.map(({ role, name, level }) => (
                    <tr key={role}>
                      <th scope="row">{name}</th>
                      <td><Badge tone={levelTones[level]} dot>{levelNames[currentLocale()][level]}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p>{tr("Este componente ainda não tem nível de compatibilidade.")}</p>}
          <p><a className={styles.aiTestLink} href={compatHref}>{tr("Nível geral de cada modelo")}</a></p>
        </Section>
        </>)}
        {footer}
      </article>
      <aside className={styles.toc}>
        {mobile ? <MobileToc id={id} /> : <TableOfContents key={id} items={sections} label={tr("Nesta página")} />}
      </aside>
    </>
  );
}
