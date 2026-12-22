// Índice dos Padrões: receitas que juntam vários componentes (formulário, carregamento, aviso).
// Igual aos Fundamentos: rótulo, descrição e sumário ficam aqui, na primeira carga, e o corpo
// com exemplo vivo (SitePatterns.tsx) só baixa ao abrir a página.
import { Suspense, lazy } from "react";
import type { Locale } from "./i18n";
import { TextPageLoading } from "./SiteLoading";
import type { DocPage } from "./SiteDocs";

export type PatternTopic = "formularios" | "carregamento" | "avisos" | "dados";
export const patternTopics: PatternTopic[] = ["formularios", "carregamento", "avisos", "dados"];

type L3 = Record<Locale, string>;
const l = (pt: string, en: string, es: string): L3 => ({ pt, en, es });

export const patternMeta: Record<PatternTopic, { label: L3; description: L3; sections: Array<[string, L3]> }> = {
  formularios: {
    label: l("Formulários e validação", "Forms and validation", "Formularios y validación"),
    description: l("Como montar um formulário com o refy: rótulo, campo obrigatório, quando validar, onde mostrar o erro e o resumo de erros ao enviar, com exemplo vivo.", "How to build a form with refy: labels, required fields, when to validate, where to show the error and the error summary on submit, with a live example.", "Cómo armar un formulario con refy: etiqueta, campo obligatorio, cuándo validar, dónde mostrar el error y el resumen de errores al enviar, con ejemplo vivo."),
    sections: [
      ["exemplo", l("Exemplo", "Example", "Ejemplo")],
      ["estrutura", l("Estrutura", "Structure", "Estructura")],
      ["obrigatorio", l("Obrigatório e opcional", "Required and optional", "Obligatorio y opcional")],
      ["quando", l("Quando validar", "When to validate", "Cuándo validar")],
      ["resumo", l("Resumo de erros", "Error summary", "Resumen de errores")],
      ["servidor", l("Erro do servidor", "Server errors", "Errores del servidor")],
    ],
  },
  carregamento: {
    label: l("Carregamento e estado vazio", "Loading and empty states", "Carga y estado vacío"),
    description: l("Qual indicador usar enquanto algo carrega, Skeleton, Spinner, botão carregando ou barra de progresso, e o que mostrar quando não há nada.", "Which indicator to use while something loads, Skeleton, Spinner, a loading button or a progress bar, and what to show when there is nothing.", "Qué indicador usar mientras algo carga, Skeleton, Spinner, botón cargando o barra de progreso, y qué mostrar cuando no hay nada."),
    sections: [
      ["qual", l("Qual indicador usar", "Which indicator", "Qué indicador usar")],
      ["exemplo", l("Exemplo", "Example", "Ejemplo")],
      ["leitor", l("Leitor de tela", "Screen readers", "Lector de pantalla")],
      ["vazio", l("Estado vazio", "Empty state", "Estado vacío")],
    ],
  },
  avisos: {
    label: l("Avisos", "Notices", "Avisos"),
    description: l("Erro no campo, Callout, Toast, Snackbar, AlertDialog ou Tooltip: qual aviso usar para cada caso, quanto tempo fica e como o leitor de tela anuncia.", "Field error, Callout, Toast, Snackbar, AlertDialog or Tooltip: which notice to use for each case, how long it stays and how screen readers announce it.", "Error de campo, Callout, Toast, Snackbar, AlertDialog o Tooltip: qué aviso usar en cada caso, cuánto tiempo queda y cómo lo anuncia el lector de pantalla."),
    sections: [
      ["qual", l("Qual aviso usar", "Which notice", "Qué aviso usar")],
      ["exemplo", l("Exemplo", "Example", "Ejemplo")],
      ["tempo", l("Quanto tempo fica", "How long it stays", "Cuánto tiempo queda")],
      ["regras", l("Regras", "Rules", "Reglas")],
    ],
  },
  dados: {
    label: l("Dados e gráficos", "Data and charts", "Datos y gráficos"),
    description: l("Tabela ou gráfico, qual gráfico responde cada pergunta, números alinhados, ordenação, as oito cores de série a 3:1 e o que o leitor de tela recebe.", "Table or chart, which chart answers each question, aligned numbers, sorting, the eight series colors at 3:1 and what screen readers get.", "Tabla o gráfico, qué gráfico responde cada pregunta, números alineados, orden, los ocho colores de serie a 3:1 y lo que recibe el lector de pantalla."),
    sections: [
      ["qual", l("Qual gráfico usar", "Which chart", "Qué gráfico usar")],
      ["tabela", l("Tabela", "Table", "Tabla")],
      ["exemplo", l("Exemplo", "Example", "Ejemplo")],
      ["cor", l("Cor das séries", "Series colors", "Color de las series")],
      ["leitor", l("Leitor de tela", "Screen readers", "Lector de pantalla")],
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
    label: patternMeta[topic].label[locale],
    group: "pattern",
    description: patternMeta[topic].description[locale],
    sections: patternMeta[topic].sections.map(([id, title]): [string, string] => [id, title[locale]]),
    body: <PatternBodyHost topic={topic} locale={locale} />,
  }]))]),
) as Record<Locale, Record<PatternTopic, DocPage>>;
