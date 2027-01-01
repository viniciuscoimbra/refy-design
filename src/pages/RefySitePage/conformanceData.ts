// Dados das páginas de auditoria e de quem usa o Refy. Os relatórios ficam em site/audits/<id>.json,
// medidos pelo projeto com `refy audit <url>`; o build gera deles o selo (scripts/site-seo.mjs).
import showcase from "../../../site/showcase.json";
import criteria from "../../../tools/refy-agent/audit-criteria.json";

export interface AuditCount { ok: number; applicable: number }
export interface AuditCriterion {
  id: string; measured: boolean; score?: number; threshold?: number; meets?: boolean; conforming?: number; total?: number; reason?: string;
  breakdown?: Record<string, number>; checks?: Record<string, AuditCount>; notMeasured?: string[];
}
export interface AuditReport {
  methodVersion: string; date: string; measuredWith: { package: string; version: string };
  target: { kind: string; url?: string; reading: string };
  contract: { found: boolean; defined: number; expected: number; share: number };
  grade: { score: number; letter: string; coverage: { measured: number; total: number } } | null;
  criteria: Record<string, AuditCriterion>;
  sources: { html: { url: string; sha256: string }; stylesheets: Array<{ url: string; sha256: string }>; failed: string[]; skipped: number };
  reproduce: string;
}
/** Site na lista "Feito com Refy", gravado por scripts/showcase-check.mjs: endereço, nome e linha da própria página e a data da conferência. */
export interface ShowcaseEntry { url: string; name: string; line: string; checked: string }

const files = import.meta.glob<AuditReport>("../../../site/audits/*.json", { eager: true, import: "default" });
export const auditReports: Array<{ id: string; report: AuditReport }> = Object.entries(files)
  .map(([path, report]) => ({ id: path.split("/").pop()!.replace(/\.json$/, ""), report }))
  .sort((a, b) => a.id.localeCompare(b.id));
export const auditCriteria = criteria;
export const showcaseEntries = showcase.entries as ShowcaseEntry[];
export const reportFor = (id: string) => auditReports.find((entry) => entry.id === id)?.report;
/** Endereços fixos, sem idioma: o selo e o relatório em JSON que ele prova. */
export const badgePath = (id: string) => `/auditorias/${id}.svg`;
export const reportJsonPath = (id: string) => `/auditorias/${id}.json`;
