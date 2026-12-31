---
id: site-docs
title: Site: Docs (guias e versões da API)
files: src/pages/RefySitePage/SiteDocs.tsx, src/pages/RefySitePage/docsMeta.ts, src/pages/RefySitePage/agentPrompt.ts, src/pages/RefySitePage/SiteGuides.tsx, src/pages/RefySitePage/SiteFoundations.tsx, src/pages/RefySitePage/SiteFoundationsMeta.tsx, src/pages/RefySitePage/SitePatterns.tsx, src/pages/RefySitePage/SitePatternsMeta.tsx, src/pages/RefySitePage/SiteMotionDocs.tsx, src/pages/RefySitePage/motionDocsMeta.ts, src/pages/RefySitePage/docsVersion.tsx, src/pages/RefySitePage/locales/docs.pt.json, src/pages/RefySitePage/locales/docs.es.json, src/pages/RefySitePage/nativeDocs.json, src/pages/RefySitePage/FamilyLinks.tsx, src/pages/RefySitePage/familyLinksHost.tsx, src/pages/RefySitePage/SiteCompatibility.tsx, src/pages/RefySitePage/aiTestLevels.ts, src/pages/RefySitePage/data/ai-tests-levels.json, src/pages/RefySitePage/data/ai-tests-matrix.json, src/pages/RefySitePage/SiteConformance.tsx, src/pages/RefySitePage/conformanceData.ts, site/showcase.json
---
/docs: primeiros passos, instalação (web e mobile), fundamentos (cor, espaço, forma, elevação), padrões (formulários), temas, versões. Os Fundamentos têm o texto das três línguas em SiteFoundations.tsx (corpo, baixa ao abrir a página) e SiteFoundationsMeta.tsx (rótulo, descrição e sumário, na primeira carga) e citam só tokens de `src/tokens/tokens.css` e contraste de `docs/CONTRAST.json`. Rótulo, grupo e descrição de cada página ficam em `docsMeta.ts` (primeira carga) e o corpo em SiteDocs.tsx e SiteGuides.tsx (baixa ao abrir); o prompt do agente, em `agentPrompt.ts`, aparece em Primeiros passos e no topo da home. O texto-fonte dos guias longos está em inglês no TSX; `docs.pt.json` e `docs.es.json` traduzem.

| Afirmação | Fonte |
|---|---|
| Comandos e nomes de pacote | `package.json`, `packages/native/package.json` |
| Versões da API | `src/catalog/versions.json` |
| Fichas do mobile | `nativeDocs.json`, gerado do pacote nativo |
| Movimento (/docs/movimento): molas, peças e funções | `src/motion/tokens.ts`, `src/motion/react.tsx`, `src/motion/core.ts` |

Como atualizar: o guia muda em en no TSX e a tradução em pt e es junto.

A primeira citação em código de uma família (`Drawer`) vira link para a ficha, na tela e no HTML estático, por uma função só (`familyCitations.mjs`); a home não carrega o pedaço dos links.

Auditoria de conformidade e Feito com refy (SiteConformance.tsx): os números (pesos, limiares, amostras, letras) vêm de `tools/refy-agent/audit-criteria.json`, os relatórios de `site/audits/<id>.json` e a lista de quem usa de `site/showcase.json`. O selo e o JSON do relatório saem em `/auditorias/<id>.svg` e `.json` (scripts/site-seo.mjs). Nenhum cliente entra na lista.
