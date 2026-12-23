// Índice dos Padrões: receitas que juntam vários componentes (formulário, carregamento, aviso).
// Igual aos Fundamentos: rótulo, descrição e sumário ficam aqui, na primeira carga, e o corpo
// com exemplo vivo (SitePatterns.tsx) só baixa ao abrir a página.
import { Suspense, lazy } from "react";
import { translate } from "./i18n";
import type { Locale } from "./i18n";
import { TextPageLoading } from "./SiteLoading";
import type { DocPage } from "./SiteDocs";

export type PatternTopic = "formularios" | "carregamento" | "avisos" | "dados";
export const patternTopics: PatternTopic[] = ["formularios", "carregamento", "avisos", "dados"];

type L3 = Record<Locale, string>;
// Só o português mora aqui: inglês e espanhol vêm de locales/en.json e es.json, que cada visita
// baixa só no próprio idioma. Este índice entra na primeira carga da home (via SiteDocs), e os três
// idiomas juntos estouravam o orçamento de 256.000 B. `over` cobre a tradução que difere do dicionário.
const l = (pt: string, over: Partial<Record<"en" | "es", string>> = {}): L3 => ({
  pt,
  get en() { return over.en ?? translate("en", pt); },
  get es() { return over.es ?? translate("es", pt); },
});

export const patternMeta: Record<PatternTopic, { label: L3; description: L3; sections: Array<[string, L3]> }> = {
  formularios: {
    label: l("Formulários e validação"),
    description: l("Como montar um formulário com o refy: rótulo, campo obrigatório, quando validar, onde mostrar o erro e o resumo de erros ao enviar, com exemplo vivo."),
    sections: [
      ["exemplo", l("Exemplo")],
      ["estrutura", l("Estrutura")],
      ["obrigatorio", l("Obrigatório e opcional")],
      ["quando", l("Quando validar")],
      ["resumo", l("Resumo de erros")],
      ["servidor", l("Erro do servidor")],
    ],
  },
  carregamento: {
    label: l("Carregamento e estado vazio"),
    description: l("Qual indicador usar enquanto algo carrega, Skeleton, Spinner, botão carregando ou barra de progresso, e o que mostrar quando não há nada."),
    sections: [
      ["qual", l("Qual indicador usar")],
      ["exemplo", l("Exemplo")],
      ["leitor", l("Leitor de tela")],
      ["vazio", l("Estado vazio")],
    ],
  },
  avisos: {
    label: l("Avisos"),
    description: l("Erro no campo, Callout, Toast, Snackbar, AlertDialog ou Tooltip: qual aviso usar para cada caso, quanto tempo fica e como o leitor de tela anuncia."),
    sections: [
      ["qual", l("Qual aviso usar")],
      ["exemplo", l("Exemplo")],
      ["tempo", l("Quanto tempo fica")],
      ["regras", l("Regras")],
    ],
  },
  dados: {
    label: l("Dados e gráficos"),
    description: l("Tabela ou gráfico, qual gráfico responde cada pergunta, números alinhados, ordenação, as oito cores de série a 3:1 e o que o leitor de tela recebe."),
    sections: [
      ["qual", l("Qual gráfico usar")],
      ["tabela", l("Tabela")],
      ["exemplo", l("Exemplo")],
      ["cor", l("Cor das séries")],
      ["leitor", l("Leitor de tela")],
    ],
  },
};

/** Títulos das seções de uma página, por id, no idioma pedido. */
export const patternHeadings = (topic: PatternTopic, locale: Locale): Record<string, string> =>
  Object.fromEntries(patternMeta[topic].sections.map(([id, title]) => [id, title[locale]]));

type Body = typeof import("./SitePatterns");
let body: Body | undefined;
let bodyLoading: Promise<Body> | undefined;
/** Baixa o corpo dos Padrões. O HTML estático chama antes de renderizar. */
export const loadPatterns = () => (bodyLoading ??= import("./SitePatterns").then((module) => (body = module)));

const LazyBody = lazy(() => loadPatterns().then((module) => ({ default: module.PatternBody })));

function PatternBodyHost({ topic, locale }: { topic: PatternTopic; locale: Locale }) {
  if (body) return <body.PatternBody topic={topic} locale={locale} />;
  return <Suspense fallback={<TextPageLoading page={false} />}><LazyBody topic={topic} locale={locale} /></Suspense>;
}

export const patternPages: Record<Locale, Record<PatternTopic, DocPage>> = Object.fromEntries(
  (["pt", "en", "es"] as const).map((locale) => [locale, Object.fromEntries(patternTopics.map((topic) => [topic, {
    get label() { return patternMeta[topic].label[locale]; },
    group: "pattern",
    get description() { return patternMeta[topic].description[locale]; },
    get sections() { return patternMeta[topic].sections.map(([id, title]): [string, string] => [id, title[locale]]); },
    body: <PatternBodyHost topic={topic} locale={locale} />,
  }]))]),
) as Record<Locale, Record<PatternTopic, DocPage>>;
