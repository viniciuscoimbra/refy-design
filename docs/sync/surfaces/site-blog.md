---
id: site-blog
title: Site: Blog (artigos sobre design system para IA)
files: src/pages/RefySitePage/SiteBlog.tsx
---
/blog: índice e artigos em pt, en e es, com data de publicação e autor. O texto mora no próprio TSX; comandos, versão, ferramentas do MCP e peças do A2UI vêm de SiteAI e SiteDocs.

| Afirmação | Fonte |
|---|---|
| Ferramentas do MCP e o que cada uma faz | `tools/refy-agent/mcp-server.mjs`, lido por `mcpTools` em SiteAI |
| Comandos de instalação do MCP e do plugin | `mcpSetup` em SiteAI, com `packageName` e `packageVersion` |
| Comandos da CLI | `cliCode` em SiteAI e `tools/refy-agent` |
| Regras do check, exceções e maturidade | `ai/instructions.md` |
| Peças, id do catálogo e código do A2UI | `packages/a2ui/README.md`, `a2uiPieces` e `a2ui*Code` em SiteDocs |
| Exemplo de mensagem A2UI | conferido com `createRefyValidator` de `packages/a2ui/src/definition.ts` |
| Parâmetros e limites das ferramentas de tema, trecho de uso | `refy_theme_*` em `tools/refy-agent/mcp-server.mjs` e `tools/refy-agent/theme.mjs` |
| Números do tema de exemplo (#c2410c, 30 pares, erros do validate) | chamadas a `refy_theme_generate` e `refy_theme_validate` no servidor remoto em 2026-12-19 |
| Lojas, ChatGPT em modo de desenvolvedor, conector do Claude | `storeLinks` e `mcpText` em SiteAI, `docs/MCP.md` |
| Fatos de shadcn/ui, Once UI e Supernova | só as páginas citadas com link no artigo, lidas em 2026-12-19; o que a página não diz, o artigo não afirma |

Como atualizar: ferramenta, comando ou peça nova muda na fonte e o artigo acompanha; texto próprio do artigo muda nas três línguas juntas. Artigo novo entra em `blogTopics`, com slug en/es em `i18n.tsx` e data própria em `published`. Comparativo com produto de terceiros: reler a página citada antes de mudar o texto.
