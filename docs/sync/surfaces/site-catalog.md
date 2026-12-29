---
id: site-catalog
title: Site: catálogo de componentes, templates, temas e tipografia
files: src/pages/RefySitePage/SiteCatalog.tsx, src/pages/RefySitePage/SiteCatalogPages.tsx, src/pages/RefySitePage/SiteTypography.tsx, src/pages/RefySitePage/TemplateUsage.tsx, src/pages/RefySitePage/SiteThemes.tsx, src/pages/RefySitePage/themeEntries.ts, src/pages/RefySitePage/LinkedLayers.tsx, src/pages/RefySitePage/TemplatePicture.tsx
---
/componentes, as fichas, /templates com as categorias por indústria, a galeria de temas (/temas), a página de cada tema (/temas/<nome>) e a página de tipografia.

| Afirmação | Fonte |
|---|---|
| Famílias, níveis e coleções | `ai/catalog.json`, `src/catalog/collections.json` |
| Templates | `blockRegistry` |
| Indústria de cada template e peças de cada tela | `templateIndustries.json`, `templateIndex.json` |
| Temas da galeria | `src/themes/*.json` (nome em `label`), telas em `blockRegistry` |
| Disponível no mobile | `nativeComponents.json` |

Como atualizar: texto em pt, en e es junto (en/es em site-translations).
