# Custo do pacote — medição local

O Refy busca baixo custo, mas tamanho instalado, JS transferido e CSS são medidas diferentes. Medição em 24/10/2026: Node 22.22.3, Vite 6.4.5, React/DOM 19.2.4, máquina local macOS. gzip usa node:zlib por arquivo. Tempos incluem TypeScript + Vite, não são benchmark universal; instalação pode usar cache npm.

## Diagnóstico e correção

A distribuição anterior tinha um único JS. Button/Input retinham D3 (87 módulos) e Prism embutido, mesmo sem usar gráficos ou código. Passar o build da biblioteca não detectava essa retenção. A distribuição agora preserva módulos ESM e externaliza Prism como as demais dependências; o bundler da aplicação elimina os módulos não usados. Imports públicos e styles.css permanecem compatíveis.

Comparação inicial do mesmo consumidor mínimo, sem fontes/reset:

| Tela | Antes, JS gzip | Depois, JS gzip |
|---|---:|---:|
| React/DOM sem Refy | 60.779 bytes | 60.779 bytes |
| Button + Input | 104.467 bytes | 62.173 bytes |

O acréscimo medido dos controles cai de 43.688 para 1.394 bytes gzip; o custo total da tela inclui React/DOM. Não extrapolar esse número para o catálogo inteiro ou outros bundlers. O relatório final do candidato acompanha esta preparação.

## Limites que continuam

- O import legado styles.css continua incluindo regras do catálogo inteiro. No caminho automático browser, CSS acompanha os módulos usados; remova o import agregado para obter a redução.
- Instalar o pacote baixa também módulos D3, Prism, tipos e arquivos de fontes. Tree-shaking reduz o bundle final, não o conjunto instalado por npm.
- fonts.css é opcional. As fontes são locais; o navegador solicita apenas faces efetivamente usadas. O custo dos arquivos instalados é diferente do custo da página.
- D3Chart fornece todas as famílias pelo mesmo componente; sua escolha de type em runtime não elimina automaticamente todas as outras famílias do componente. Charts são um custo opt-in no JS, mas não cada engine individualmente.
- Preservar módulos reduziu o JS final, mas aumentou os módulos processados pelo Vite neste ensaio (604 para 869 nos controles). Os tempos observados foram próximos; não comprovam compilação mais rápida.
- A medição não mede FPS, latência de interação, SSR completo, navegação real nem compilação em hardware do usuário.

## Tipos em dependencies

`@types/geojson`, `@types/d3-geo`, `@types/d3-scale` e `@types/d3-shape` ficam em `dependencies` de propósito: os tipos públicos de Charts (`src/components/Charts/d3/types.ts`) importam `FeatureCollection`, `GeoProjection`, `ScaleContinuousNumeric` e `CurveFactory`. Em `devDependencies`, o `.d.ts` publicado apontaria para tipos que o projeto de quem consome não tem. `tests/package-types.test.mjs` recusa `@types/*` em `dependencies` que nenhum tipo do pacote importa. Passar o d3 para peer ou para um subpacote de gráficos quebraria quem usa gráfico hoje, então só entra em versão major.

## Reproduzir

```bash
npm run check
mkdir -p /tmp/refy-candidate
npm pack --pack-destination /tmp/refy-candidate
node scripts/verify-local-package.mjs /tmp/refy-candidate/refy-design-web-1.1.0.tgz /tmp/refy-cost-new
```

report.json separa React, controles, D3, CodeBlock e starter com fixtures completas, com tamanhos raw/gzip, módulos renderizados e tempo. O verificador falha se Button/Input retiverem módulos D3/Prism. O mesmo teste recusou a distribuição antiga. Não há orçamento numérico de performance aprovado pelo mantenedor; estes resultados são a referência para sua revisão.

## Rodada anterior: JS modular com CSS ainda agregado

| Consumidor | JS gzip (bytes) | CSS gzip (bytes) | Fontes emitidas raw (bytes) | tsc + Vite (ms) |
|---|---:|---:|---:|---:|
| react | 60.779 | 0 | 0 | 975 |
| controls | 62.173 | 43.173 | 0 | 1367 |
| chart | 139.579 | 43.173 | 0 | 1637 |
| code | 73.926 | 43.173 | 0 | 1398 |
| starter | 169.435 | 43.999 | 318.012 | 1695 |

`starter` nesta rodada inclui fixtures de overlays, troca de identidade, D3, CodeBlock e artigo neutro; não representa o custo do starter simples. Fontes emitidas são arquivos disponíveis no build, não necessariamente todos solicitados na primeira tela. O build da biblioteca exclui capturas de QA de public/review; o catálogo estático continua tendo seus próprios assets, separados do pacote de componentes.

## Instalação da rodada anterior

Após remover capturas de QA e o artigo legado da distribuição, o tarball fica em aproximadamente **980 KB**, com aproximadamente **3 MB descompactados**, incluindo tipos, mapas de fonte, guias e 363 KB de fontes. O candidato anterior levava capturas em dist/review e ultrapassava 7 MB. As dependências instaladas pelo npm são adicionais a esses números. Arquivos e SHA-256 exatos ficam no recibo externo do candidato, para não criar referência circular dentro do próprio pacote.

## Rodada atual: CSS seletivo automático

No mesmo cenário mínimo React 19/Vite, tokens + Button/Input passam de aproximadamente **43,2 KB para 6,6 KB gzip de CSS** (redução de ~85%). O JS continua 62.173 bytes gzip incluindo React, com delta Refy de 1.394 bytes. O teste exige regras reais de Button/Input presentes e regras de CodeBlock/Charts/Kanban ausentes — receber somente tokens não conta como otimização bem-sucedida.

| Variante | CSS gzip observado (bytes) |
|---|---:|
| Controles, automático | 6.600 |
| Controles, import legado agregado | 43.558 |
| D3Chart | 10.048 |
| CodeBlock | 5.779 |
| Starter com overlays/charts/código | 17.486 |

O teste de import dinâmico exige ausência de estilos de CodeBlock no início e presença após carregá-lo. Isso não promete eliminar cada regra não usada dentro de um mesmo componente, nem todos os engines de D3Chart: a unidade de divisão é o módulo CSS, não cada seletor/prop.

A edição Node sem imports CSS mantém SSR nativo compatível; sua cópia dos módulos aumenta o pacote instalado em comparação aos ~980 KB da rodada anterior. Só uma edição é resolvida por ambiente. O browser não recebe duas implementações. Tempos de compilação continuam observações locais, não uma promessa de ganho universal.

O candidato com CSS seletivo e fallback Node fica em aproximadamente **1,1 MB compactado / 4,9 MB descompactados**. Essa instalação é maior que os 980 KB anteriores; a transferência de CSS da tela mínima é menor. Medidas e checksum exatos acompanham o novo candidato.

## Adoção ponta a ponta — 25/10/2026

Nova medição React 19.2.4 / Node 22.22.3 / Vite 6.4.5, build de produção. React/DOM mínimo: 60.779 bytes gzip de JS; Button/Input: 62.173 bytes (delta Refy de 1.394 bytes), CSS 6.896 bytes gzip contra 43.719 no import legado agregado. D3Chart: 139.604 bytes de JS / 10.356 de CSS gzip; CodeBlock: 73.924 / 6.077; starter de teste ampliado com overlays, fontes, Block copiado e charts: 174.541 / 20.428. O starter ampliado não representa uma tela mínima.

Nenhum módulo D3/Prism foi retido na variante Button/Input. Uma primeira medição desta rodada foi descartada porque o carregamento do validador pelo Vite deixava NODE_ENV de desenvolvimento ativo no verificador; o ambiente agora é restaurado, e a medição recusa módulos React de desenvolvimento. Não confundir essa falha do verificador com custo do pacote. Valores exatos do tarball e relatório acompanham o recibo externo; não se grava checksum circular no próprio pacote.

## CSS por bundler, 09/11/2026

Cenário: pacote 1.3.0 de `npm pack` num consumidor limpo com React 18.3.1, um arquivo que só renderiza Button. Bytes de CSS sem gzip.

| Bundler | Pela raiz (`@refy-design/web`) | Pelo caminho da família (`@refy-design/web/Button`) |
|---|---|---|
| esbuild 0.24.2 | 260.431 | 7.544 |
| esbuild 0.28.2 | 260.327 | 7.544 |
| Vite 6 | 7.586 | 7.586 |
| webpack 5 + mini-css-extract-plugin | 7.587 | 7.587 |

O esbuild descarta o JavaScript das famílias não usadas, mas monta o CSS pelo grafo de imports antes disso: os 117 arquivos `.css` alcançados pelo barrel entram. `node scripts/check-css-budget.mjs`, dentro do `npm run check`, mede o Vite pela raiz e o esbuild pelo caminho da família contra o orçamento e imprime o esbuild pela raiz.

## Textos prontos e tokens, 11/11/2026

O artigo da LBP sobre o refy mediu 184 KB de JS gzip num app real e disse, com razão, que o número não isolava o refy. A medição por família (`node scripts/measure-family-cost.mjs`, depois do `npm run build`) achou dois custos que nenhuma família precisava pagar:

- Qualquer componente com texto pronto (Tabs, Pagination, Callout, Table e mais 65) levava o dicionário em inglês de todos os componentes, 16 KB sem gzip. Agora cada componente importa só o próprio texto; `LocaleProvider` continua trazendo os três idiomas, porque é ele que troca o idioma. `node scripts/check-messages-split.mjs`, no `npm run check`, reprova a volta.
- `tokens.css` repetia nos modos claro, escuro e editorial os mesmos 312 de 399 tokens. O que é igual nos três modos agora sai uma vez, num seletor que casa os mesmos elementos. Num navegador, 33.930 valores computados (raiz, escopo aninhado, troca de modo e tema próprio) saíram iguais antes e depois.

Vite 6, React externo, tokens.css mais uma família importada pela raiz, bytes gzip:

| | Antes | Depois |
|---|---:|---:|
| tokens.css sozinho (CSS) | 7.987 | 6.803 |
| tokens.css sem gzip | 97.856 | 53.803 |
| JS mediano por família (catálogo de 11/11) | 6.489 | 1.755 |
| Pagination (JS) | 6.179 | 985 |
| Tabs (JS) | 7.020 | 1.804 |
| Callout (JS) | 6.975 | 1.726 |
| Table (JS) | 10.643 | 5.611 |
| 15 famílias de painel juntas: Button, Card, Callout, Badge, Table, Input, Select, Tabs, Toast, Modal, EmptyState, Stat, Topbar, Skeleton, ProgressBar (JS / CSS) | 26.559 / 19.329 | 21.745 / 18.150 |

Para medir de novo qualquer família: `node scripts/measure-family-cost.mjs saida.json Pagination Tabs`. Button, Card e Badge não mudaram de JS: não tinham texto pronto.


## Primeira carga da home do site, 12/11/2026

Issues #6 e #9 do repositório público. Medido no navegador: tudo que a home pede ao próprio site até a rede parar, depois do `npm run build:site`, com gzip padrão do Node sobre cada arquivo. O que a home baixa com o navegador ocioso, depois da carga, fica fora da conta.

| Arquivo da home | Antes, bruto / gzip | Depois, bruto / gzip |
|---|---:|---:|
| `themeConfig-*.js` (React DOM, tema, catálogo) | 599.504 / 154.843 | 527.254 / 133.153 |
| `app-*.js` (página do site, gsap) | 340.604 / 110.632 | 342.609 / 111.255 |
| `docs.pt-*.js` (ficha dos componentes em português) | 274.297 / 95.146 | depois da carga |
| `demo.pt-*.js` (exemplos e templates em português) | 131.765 / 46.593 | depois da carga |
| `locale-*.js` (React, textos do site) | 65.156 / 22.379 | 65.956 / 22.659 |
| JS total | 1.424.731 / 436.327 | 949.224 / 273.788 |
| CSS total | 216.597 / 39.425 | 183.218 / 34.066 |

O que saiu da primeira carga:

- A ficha dos componentes e os textos dos exemplos e templates traduzidos baixam quando o navegador fica ocioso depois da carga, ou com a primeira página que precisa deles, que mostra "Carregando…" enquanto espera. Nas 522 rotas do sitemap, o texto renderizado ficou igual ao de antes, abrindo pelo endereço e vindo da home pelo menu.
- As páginas do catálogo, da família e da coleção (`SiteCatalogPages.tsx`, com a documentação de cada família e as prévias do catálogo) carregam quando a pessoa abre uma delas.

O que fica na home e por quê:

- gsap, cerca de 77 KB gzip somando os módulos (núcleo 31,5, CSSPlugin 18,7, ScrollTrigger 21,3, Observer 5,7): faz a entrada, as cenas de rolagem e o coverflow aprovados.
- Prism, cerca de 21 KB gzip: os blocos de código da própria home.
- As páginas das Docs, de Para IAs e do projeto, com o CHANGELOG (cerca de 45 KB gzip): os rótulos de menu e de busca moram no mesmo objeto que o corpo de cada página.

`tests/site-home-budget.spec.ts` reprova a home acima de 300.000 B de JS gzip, cerca de 10% sobre o número de depois.

Num celular emulado (375×812, CPU 4x, 1,6 Mbps, 150 ms de latência, servidor com gzip), o LCP mediano de 5 cargas caiu de 4.188 ms para 3.068 ms. O elemento do LCP é a frase da hero nos dois casos. A hero também deixou de começar transparente: a entrada só desloca título, frase e botões (o seletor de tema e a mídia mantêm o fade), e o estado final é igual pixel a pixel ao de antes.

## Carga sob demanda no site, 18/11/2026

Change `perf-site-carga-sob-demanda`. Medido com `node scripts/measure-site-load.mjs`: build do site do código de partida (`89240ff`) e build desta change, servidor local com gzip, JS gzip que cada página pede ao próprio site até a rede parar, com o `requestIdleCallback` desligado (o que baixa com o navegador ocioso fica de fora). LCP: 375×812, CPU 4x, 1,6 Mbps, 150 ms de latência, cache vazio, mediana de 5 cargas.

| Página | Antes, JS gzip | Depois, JS gzip |
|---|---:|---:|
| Home (pt), primeira carga | 286.709 | 233.232 |
| Home (pt), com o navegador ocioso | 428.972 | 341.532 |
| Home en | 367.576 | 260.234 |
| Home es | 363.700 | 258.961 |
| Ficha do Button (pt) | 462.300 | 330.159 |
| Ficha do Button en | 400.904 | 347.284 |
| Ficha do Button es | 540.573 | 405.472 |
| Aba Mobile da ficha (a mais) | 273.232 | 273.240 |
| Temas | 727.383 | 620.269 |
| Playground | 700.837 | 591.827 |

| LCP, celular emulado | Antes | Depois |
|---|---:|---:|
| Home | 2.540 ms | 2.296 ms |
| Ficha do Button | 4.644 ms | 4.012 ms |

O que mudou:

- GSAP e ScrollTrigger (~77 KB gzip) saíram do `app-*.js` (121.644 → 75.957 B gzip). A entrada da hero e o carrossel rodam em `siteMotion.ts`, que reproduz o relógio, o arredondamento e as strings de transform do GSAP 3; `tests/site-hero-motion.spec.ts` confere quadro a quadro (281 quadros em 4,5 s, 1280 e 375 px) contra os estilos gravados do GSAP, e `tests/site-motion-ticker.test.mjs` confere o relógio contra o do GSAP com a montagem atrasada. O GSAP vem em `homeScenes-*.js` (46.456 B gzip) quando uma cena de rolagem chega perto da tela ou o navegador fica ocioso.
- Dicionários divididos no build (`scripts/vite-locale-split.mjs`). Em pt, a ficha baixava `docs.pt` (95.642) e `demo.pt` (46.621) inteiros; agora baixa a parte comum (`locale-reference-pt-*.js`, 61.640), a parte da família (Button: 893 B) e os textos de exemplo junto do próprio exemplo. Em en e es, a primeira carga baixava o dicionário do site inteiro (en: 80.867); agora só as frases escritas no código (en: 27.067), e o resto vem com a ficha.
- O tema lê `src/tokens/foundations.meta.json` (3.436 B gzip), gerado por `npm run tokens:build`, em vez de `foundations.tokens.json` (146 KB bruto); `themeConfig-*.js` caiu de 135.548 para 127.131 B gzip. `check-tokens` reprova os metadados se divergirem da fonte.
- O preview nativo já era carregado só ao abrir a aba Mobile: 0 B na primeira carga da ficha, antes e depois. Pesa 252.591 B gzip (`NativePreview-*.js`) mais 20.648 da página Mobile; antes o número de referência era ~206 KB, cresceu com as famílias nativas novas.

O pacote publicado não muda: `node scripts/measure-family-cost.mjs` antes e depois deu 123 entradas iguais (JS e CSS por família).

`tests/site-home-budget.spec.ts` agora reprova a home acima de 256.000 B (~10% sobre 233.232).

## Celular sem pedidos em série nem concorrentes, 18/12/2026

Lighthouse 12, perfil móvel padrão (simulado: 4G lento, CPU 4x), build do site servido com brotli e cache de `/assets` como no Cloudflare; mediana de 3 cargas por página. Antes: `de355e1`. Depois: esta branch.

| Página | Perf antes | Perf depois | FCP antes | FCP depois | LCP antes | LCP depois | TBT antes | TBT depois | Peso antes | Peso depois |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| /en | 62 | 80 | 3,8 s | 3,2 s | 5,7 s | 3,5 s | 369 ms | 235 ms | 918 KB | 356 KB |
| / | 65 | 81 | 3,7 s | 3,0 s | 5,4 s | 3,4 s | 299 ms | 245 ms | 574 KB | 333 KB |
| /en/for-ai/agentic-design-system | 81 | 82 | 3,0 s | 3,2 s | 4,1 s | 3,5 s | 88 ms | 164 ms | 431 KB | 356 KB |
| /para-ias/design-system-agentico | 83 | 84 | 2,8 s | 3,0 s | 3,9 s | 3,4 s | 84 ms | 177 ms | 415 KB | 333 KB |
| /en/components/button | 73 | 66 | 3,0 s | 4,1 s | 5,0 s | 4,5 s | 224 ms | 359 ms | 479 KB | 449 KB |

O que mudou:

- O `index.html` declara o app e os pedaços que ele importa (`scripts/vite-preload-app.mjs`), e cada página declara o dicionário do idioma; fora da home, a ficha dos componentes sai junto com a entrada (`site/main.tsx`). Antes eram três idas e voltas em série (entrada, dicionário, app) e, fora da home, uma quarta para a ficha. Nas fichas de componente, o HTML declara também a página de catálogo e a documentação e os exemplos da família, lidos do manifesto do Vite.
- Para IAs (menos A2UI) e Blog trazem o próprio texto nos três idiomas e não esperam mais a ficha (45 KB em en, 183 KB em pt sem compressão). Com a ficha bloqueada, as 27 páginas dessas seções (pt, en e es) saem com o mesmo texto, os mesmos rótulos e o mesmo título.
- A moldura viva de template da home, as fontes dos outros quatro temas, a ficha para a próxima página e a contagem do GitHub esperam o primeiro gesto ou a página parada 3 s depois da carga (`whenSettled.ts`). Antes, `requestIdleCallback` disparava entre dois pedaços do próprio app: na home em inglês, 175 pedidos e 926 KB saíam antes do LCP, entre eles a moldura, que roda o app de novo, e seis arquivos de fonte de outros temas.
- Com JS, o texto estático do HTML sai do layout (`site/site.css`); recortado em 1 px, ele ainda baixava a fonte de texto do tema base (Source Sans 3, 29 KB), que o site não mostra. Só a Inter, texto corrido do tema do site, tem preload.

`themeConfig-*.js` (108 KB brotli) leva o nome do primeiro módulo, mas é o pedaço comum do site: React DOM, Prism, catálogo e os componentes da primeira tela. `app-*.js` (75 KB brotli) leva o texto de Docs, Blog, Para IAs, Projeto e Guias. Os dois chegam antes do primeiro quadro em toda página, porque o HTML não mostra nada visível até o React renderizar: o LCP ficou em ~3,4 s, acima de 2,5 s.

Primeira carga da home em `tests/site-home-budget.spec.ts`: 253.990 → 254.251 B gzip (orçamento 256.000).

## Descrições das famílias fora da primeira carga, 20/12/2026

Change `add-curated-components-batch-5`, tarefa 5.5. Com as famílias novas da 1.19.0, a primeira carga da home passou de 256.000 B, o orçamento de `tests/site-home-budget.spec.ts`: 261.112 B de JS gzip no Chromium do Linux. A 1.18.0 ficava cerca de 400 B abaixo dele. Cada família nova põe na home a descrição de uma linha, a entrada do catálogo e as versões das props.

As 170 descrições (7.747 B gzip) saíram da home. Elas vinham de um `import.meta.glob` eager em `SiteCatalog.tsx`, e a home só as usava como palavra-chave da paleta e da busca da navegação de componentes. Agora moram em `familyDescriptions.ts`: o catálogo as importa direto, e a paleta e a navegação as baixam junto com o índice de busca (`familySearch.ts`), quando a pessoa começa a buscar. O índice já ranqueia pela descrição, então o resultado da busca não muda.

| Home (pt), primeira carga | Antes | Depois |
|---|---:|---:|
| JS gzip | 261.112 | 252.429 |
| `themeConfig-*.js` gzip | 140.643 | 131.800 |

Na mesma versão saíram mais duas coisas que a home carregava sem mostrar:

- Mensagens dos componentes: o `LocaleProvider` importava os textos embutidos de en, pt e es, e o site os levava juntos. Ele foi para `src/lib/localeProvider.tsx`, e `src/lib/locale.tsx` ficou só com o contexto e os hooks. O site usa um provider interno que recebe o dicionário pronto, e baixa só o do idioma da página (pt ou es) junto com o texto do site. A API pública não muda: `LocaleProvider` e `builtInMessages` continuam no índice.
- Versões das props: `scripts/api-history.mjs` grava em `src/catalog/version-props.json` desde quando cada propriedade existe. Antes isso ia dentro de `versions.json`, que a home carrega. Só a ficha de cada família lê o arquivo novo (`propVersions.ts`).

| Home (pt), primeira carga | JS gzip |
|---|---:|
| 1.19.0 antes das mudanças | 261.112 |
| Sem as descrições | 252.429 |
| Mensagens só do idioma da página | 249.587 |
| Sem as versões das props | 244.211 |

O orçamento continua em 256.000 B. Em en a home deixa de baixar os textos de pt e de es; em es, os de pt.

## Dicionário inglês fora da primeira carga, 22/12/2026

Com o `AccessibilityPanel` (refy-design#21), a home em pt chegou a 256.371 B gzip, acima do orçamento. O site importava o dicionário en inteiro para a página em inglês, que não precisa dele: cada componente já traz o próprio texto em inglês. E o `LocaleProvider` das histórias puxava o mesmo objeto para o pedaço comum. O objeto completo foi para `src/lib/messages/all.ts`, que só o `LocaleProvider` e o `useMessages` importam.

| Home (pt), primeira carga | JS gzip |
|---|---:|
| Com o `AccessibilityPanel`, antes | 256.371 |
| Sem o dicionário en inteiro | 255.442 |

O orçamento continua em 256.000 B. O texto em inglês dos componentes que a home não mostra ainda vai no pedaço comum, porque `en.ts` é um módulo só e as histórias do catálogo usam todos os textos.
