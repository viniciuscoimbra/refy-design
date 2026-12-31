// Farol de compatibilidade com IA: o que a home, a ficha e a página Compatibilidade precisam (nomes, tons,
// cortes e o nível por modelo já somado). O nível por modelo vem de data/ai-tests-levels.json, que
// `node scripts/ai-tests.mjs --matrix` escreve junto com a matriz (data/ai-tests-matrix.json) e o check confere.
import levelsData from "./data/ai-tests-levels.json";

export type Model = "sonnet" | "haiku" | "codex";
export type Level = "high" | "medium" | "low" | "none";

export const models: Model[] = ["sonnet", "haiku", "codex"];
// O mantenedor pediu Claude e ChatGPT (30/12): o modelo da OpenAI foi medido no Codex CLI, que entra entre parênteses.
export const modelNames: Record<Model, string> = { sonnet: "Claude Sonnet", haiku: "Claude Haiku", codex: "ChatGPT (Codex)" };
// Página Compatibilidade e home mostram só o modelo medido às cegas nos 30 componentes (escolha do
// mantenedor em 31/12, horário de Brasília): Claude Sonnet e Haiku foram medidos em menos
// componentes (ver ai-tests-levels.json) e lado a lado pareceriam a mesma prova; a página diz que o
// Claude ainda não foi medido nos 30. A ficha de cada componente mostra todos, porque ali a medida é a mesma.
export const farolModels: Model[] = ["codex"];
export const levelNames: Record<"pt" | "en" | "es", Record<Level, string>> = {
  pt: { high: "Alta", medium: "Média", low: "Baixa", none: "Não medido" },
  en: { high: "High", medium: "Medium", low: "Low", none: "Not measured" },
  es: { high: "Alta", medium: "Media", low: "Baja", none: "No medido" },
};
export const levelTones = { high: "success", medium: "warn", low: "danger", none: "neutral" } as const;
export const cuts = { high: 90, medium: 70 };

export const levelOf = (passed: number, total: number): Level => {
  if (!total) return "none";
  const pct = (passed / total) * 100;
  return pct >= cuts.high ? "high" : pct >= cuts.medium ? "medium" : "low";
};

export interface ModelLevel { passed: number; total: number; components: number; level: Level }
/** Nível por modelo, calculado no build por scripts/ai-tests.mjs (aiTestLevels). */
export const modelLevels = () => ({ levels: levelsData.levels as Record<Model, ModelLevel> });
