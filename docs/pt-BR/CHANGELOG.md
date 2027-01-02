# Changelog

[English](../../CHANGELOG.md) · [Español](../es/CHANGELOG.md)

Todas as mudanças relevantes do Refy ficam registradas aqui. O formato segue o [Keep a Changelog 1.1](https://keepachangelog.com/pt-BR/1.1.0/) e o Refy segue o [Versionamento Semântico](https://semver.org/lang/pt-BR/). Cada versão agrupa as mudanças em Adicionado, Alterado, Obsoleto, Removido, Corrigido e Segurança. O original em inglês é a referência.

## [1.61.0] - 2027-01-02

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Adicionado

- `ChipGroup`: a prop nova `scroll` põe os chips numa linha só que rola de lado, para filtros ou categorias na mesma página. A fileira guarda espaço para a área de toque de 44px e para o anel de foco, então no celular não rola mais 7px para cima e para baixo sob o dedo, como uma fileira montada à mão com `overflow-x: auto`. As setas trazem o chip escolhido para a vista, e com mouse fica uma barra de rolagem fina. Sem `scroll`, nada muda.

## [1.60.0] - 2027-01-02

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Corrigido

- Tema Glass (`"material": "glass"`): a caixa que rola não rola mais além do conteúdo por causa do vidro dentro dela. Cada peça de vidro desenha numa tela maior que ela (sombra, borda, o inchaço do toque), e essa tela entrava na conta de rolagem da caixa em volta. No celular, uma fileira de chips com `overflow-x: auto` rolava 28px para cima e para baixo, e a gaveta de navegação do site rolava 13px de lado. Agora a tela para no fim do que a caixa contém; nada que aparecia é cortado, e o vidro fica igual.

## [1.59.0] - 2027-01-02

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Corrigido

- `Hero`: a linha de `top` passa a ter 12px abaixo dela (`--hero-top-gap`). Num tema sem `--hero-title-margin`, ela ficava 4px acima do título e encostava num título grande. Um tema que já afasta o título com `--hero-title-margin` ganha os 12px somados a esse espaço: declare `--hero-top-gap: 0` para manter o espaço antigo, como fazem os temas incluídos que afastam o título (Cobalt, Fluido, Terracotta e o tema do site do Refy).
- `PlanCard`: ganchos novos para o nome (`--plan-card-name-size`, `--plan-card-name-weight`, `--plan-card-name-tracking`), o preço (`--plan-card-price-font`, `--plan-card-price-size`, `--plan-card-price-weight`, `--plan-card-price-tracking`), a nota do preço (`--plan-card-price-note-font`, `--plan-card-price-note-color`) e o espaço de cima do cartão (`--plan-card-padding-block-start`, que a capa acompanha). Um tema com fonte condensada não precisa mais de seletor em classe interna, e um nome grande mantém distância da etiqueta. Sem os ganchos, nada muda.

## [1.58.0] - 2027-01-01

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Alterado

- O texto do pacote, do kit de IA, das descrições das ferramentas do MCP e da documentação escreve Refy com R maiúsculo, como o site já faz. O nome do pacote, os comandos (`refy check`, `refy audit`), as ferramentas (`refy_search`), os recursos `refy://` e o tema `refy` continuam minúsculos.

## [1.57.0] - 2027-01-01

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Corrigido

- `Hero`: without a theme hook, the lead sat 4px under the title and ran edge to edge. It now has 16px above, a 60ch measure (`--hero-lead-max-width`; `none` restores the old line), follows the hero alignment and avoids a lone last word. The hero's default padding without a theme hook goes from 24px to 48px. Hero actions follow `--hero-align` when the theme leaves out `--hero-actions-justify`; before, a start-aligned hero kept its buttons centered.
- `refy check` warns when a top-level `Section width="wide"` with a `SectionHeader` sits under a `SiteHeader` (`page-width-wide-title`): wide is wider than the header, so the title leaves the header's line. It also warns when a Hero without media sits over Sections with a SectionHeader and the theme does not set `--hero-align` (`page-hero-axis`): the top reads on two axes; declare `--hero-align: start`.
- `AccessibilityPanel`: the saturation options now share the width like the text size options. At 390px the right segment ran 3px past the edge and the page scrolled sideways.

## [1.56.0] - 2027-01-01

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Adicionado

- Templates de imóveis, o passo que fecha o negócio: Comparar imóveis (`compare-homes-01`), apartamentos salvos lado a lado com o custo do mês, o espaço e o prédio, o melhor de cada linha marcado, só as diferenças num interruptor e um imóvel que sai com desfazer; Proposta de aluguel (`rent-offer-01`), quem vai morar, o aluguel proposto com o total do mês ao lado, a data de mudança, o que pede no imóvel e um recado, e depois o resumo do que o dono vê; e Propostas recebidas (`offer-review-01`), a lista do dono com aceitar, responder com outro valor ou recusar com motivo, em que aceitar uma põe as outras em espera.

## [1.55.0] - 2027-01-01

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Corrigido

- `refy_audit`: token do Refy publicado no `tokens.css` fora dos de fundação (as cores de dado `--chart-*`, `--shadow-1`, `--shadow-2`) passa a contar como token do Refy. Até a 1.54.0, o site que pintava gráfico com `var(--chart-primary)` perdia ponto de tokens, porque a auditoria via a cor com que o token é definido. O contrato de tokens continua medido só pelos tokens de fundação.

## [1.54.0] - 2027-01-01

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Corrigido

- `refy_translate`: seção com preço em moeda e sem sinal de plano (período como /mês, ação de escolher ou assinar, nome de plano) não sai mais como plano de preço com PlanCard; valor curto em moeda ou % sai como Stat. Tabela cujas células são campos de formulário sai como entrada de dados com DataGrid e mantém os campos de fora, no lugar de comparação de planos, e região montada por script (tbody vazio, template, botão de acrescentar linha) ganha a nota de passar o html depois da carga.
- `refy_search` em português e espanhol: citação, cotação, variação percentual, menu suspenso, número em destaque e referência bibliográfica acham Citation, Stat e Select; "fonte" ou "fuente" sozinha é a origem do dado, e o sentido de tipografia vem por expressão, como "fonte para dislexia". Tabela comparativa põe ComparisonTable antes de Table. Um teste novo confere 25 pares: a família que a consulta em inglês acha no top 3 aparece no top 3 em português e espanhol.
- `refy_search`: saíram quatro chaves repetidas no glossário da busca (configuracoes, rodape, cabecalho, encabezado); só a última valia, então a busca responde igual. Um teste reprova chave repetida.

## [1.53.0] - 2027-01-01

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Corrigido

- Templates: recuperar a senha diz em cada passo o que fazer, aceita qualquer código de seis dígitos e deixa ilegível a foto desfocada ao fundo; o painel do treino mantém o contraste no escuro, deixa encerrar antes do primeiro quilômetro e diz que a corrida não conta; a página do projeto responde o que falta, mostra a atividade recente e abre espaço para o painel da conversa no computador; a playlist lê cada linha pelo próprio texto e mantém o título do player numa linha; metas de saúde devolvem o foco à meta depois de trocá-la; notificações abrem cada aviso num painel, dizem para quem é o botão de seguir e avisam quando todas foram lidas.

## [1.52.0] - 2026-12-31

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Adicionado

- `refy_audit`, nos servidores MCP local e remoto, e `refy audit`, no CLI, dão nota a quanto um site ou projeto segue o Refy pelos critérios publicados: uso de tokens de cor, fonte, raio e sombra, famílias do Refy contra controles crus (na pasta do projeto) e checagens estáticas de acessibilidade. Na pasta, folha, bloco `<style>` ou regra igual conta uma vez, e saída de build, código de terceiros e páginas geradas ficam fora, listadas com o motivo (`--exclude` e `--include-generated` ajustam isso). Cada critério traz conformes e total. O que não dá para medir sai como não medido, e site sem o contrato de tokens do Refy fica sem nota. Pesos e limiares ficam em `tools/refy-agent/audit-criteria.json` e na página Auditoria de conformidade das Docs, que também mostra o selo de cada relatório guardado no repositório. Proposto por iosbilario ([#23](https://github.com/viniciuscoimbra/refy-design/issues/23)).
- O sitemap lista a imagem de compartilhar de cada página, para o Google Imagens poder achá-la. Até a 1.51.0, as imagens só estavam nas tags de compartilhar, que a busca de imagens não lê.

### Alterado

- Feito com Refy, nas Docs, lista os sites públicos que creditam o Refy, a partir de `site/showcase.json`, com a nota da auditoria de cada um quando o repositório tem o relatório. O Observatório de Taxas é o primeiro site depois do refy.design ([#23](https://github.com/viniciuscoimbra/refy-design/issues/23)).

## [1.51.0] - 2026-12-31

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.28.0.

### Adicionado

- A página Compatibilidade da documentação e a home mostram o nível de compatibilidade do Refy com o ChatGPT (Codex): Alta, Média ou Baixa. A ficha de cada componente mostra o nível de cada modelo medido nele.

## [1.50.0] - 2026-12-31

Mobile: o `@refy-design/mobile` vai a 1.28.0, com `gap` numérico e `justify="between"` no `Stack`, `layout="grid"` no `KeyValueList`, `description` no `PageHeader`, e `block`, `rules` em texto e `onValueChange` no `PasswordInput`.

### Adicionado

- `PasswordInput` aceita `onValueChange`, o nome que Input, Select e Switch usam para o valor, e `Stack` aceita `justify="between"` como outro nome de `"space-between"`. Nos testes de IA do `Stack`, o Haiku escreveu os dois.
- `PasswordInput` aceita `block`, como o Input, e textos soltos em `rules`: o texto aparece como requisito sem a marca de cumprido, porque só uma regra com `test` pode ser conferida. Nos testes de IA do `Stack`, o Haiku passou os dois ao campo de senha e as telas não compilavam.
- `Stack` aceita em `gap` o número do passo da escala de espaço do tema: `gap={4}` é `--space-4`, o mesmo que `"md"`. Nos testes de IA, o Haiku escreveu `gap={4}` em todas as telas de uma sessão, que não compilavam.
- `KeyValueList` aceita `layout="grid"` como outro nome de `"columns"`, e `PageHeader` aceita `description` como outro nome de `lead`. Nos testes de IA, o Haiku usou os dois nomes e as telas não compilavam.

### Corrigido

- `Table`: a documentação ganha um exemplo de página inteira, com o título e a ação no `PageHeader` e a página em `Stack as="main"`, e uma linha de uso dizendo que o título da página nunca vai num `h1` solto acima da tabela. No teste de IA às cegas no Codex, 6 das 9 telas na 1.46.0 puseram um `h1` solto acima da tabela (3 de 9); só com o exemplo, 6 de 9; com a linha de uso também, 9 de 9 no pacote local, inclusive depois que o exemplo passou para um assunto fora dos pedidos do teste.
- `ReferenceRange`: numa lista de medidas, a documentação agora diz para pôr um `ReferenceRange` por medida e deixa o `referenceStatus` para uma coluna dentro de uma `Table`; ganha o exemplo "Lista de medidas". No teste de IA às cegas no Codex, as três telas de lista na 1.46.0 usaram `referenceStatus` com Badge e nenhum `ReferenceRange` (6 de 9); com o conserto, 9 de 9 no pacote local.
- `Checkbox`: uma linha de uso diz que o título da página vai no `PageHeader`. No Codex, só com o exemplo de tela inteira, uma sessão de três ainda escreveu um `h1` solto (6 de 9, como na 1.46.0); com a linha também, uma rodada nova às cegas fez 9 de 9.
- `VideoCall` fez 9 de 9 numa rodada nova às cegas no Codex com a regra da foto acima (0 de 9 na 1.46.0). `Avatar` e `FloatingPanel` passaram de 7 e 8 de 9 para 9 de 9 na mesma rodada sem mudança na documentação deles, o que pode ser variação entre rodadas.

## [1.49.0] - 2026-12-31

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

### Adicionado

- `Stack` aceita `as="main"` e `as="article"`, para a moldura de uma página inteira ser o `main` dela sem uma tag solta em volta. No teste de IA do `Checkbox`, uma sessão envolveu a página em `<Stack as="main">`, que não compilava.

### Corrigido

- `Avatar` e `Checkbox` seguem Estáveis, agora com uma rodada às cegas: numa rodada às cegas no Sonnet com os consertos acima, os dois fizeram 9 de 9 telas usando a família. O Avatar ganhou pedidos novos, escritos pela necessidade, porque na rodada anterior os pedidos de comentário e de cabeçalho foram atendidos com CommentThread e UserMenu, que já desenham o Avatar.
- `Checkbox`: a documentação ganha um exemplo de tela pequena inteira, com o título no `PageHeader` e, numa página de verdade, a moldura em `Stack as="main"`. Os oito exemplos mostravam só o campo, e nos testes de IA toda falha, nos três modelos, veio da sessão que montou a página em volta dele: título num `h1` solto ou em texto estilizado, ou uma moldura que não compilava.
- `VideoCall`: a documentação diz para não passar foto nem `img` em `video` até o SDK da chamada entregar a imagem; sem `video`, o quadro mostra o Avatar. No teste de IA, o Codex encheu todos os quadros com foto.

## [1.48.0] - 2026-12-31

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

### Alterado

- Cada página do refy.design tem a própria imagem de compartilhar, feita da tela real na hora de montar o site: a página de tema mostra o tema vestindo uma tela e diz o nome do arquivo, a de componente mostra o componente como aparece na ficha, a de template mostra a tela, e a home e as páginas de IA mostram um agente pedindo uma tela e as ferramentas do Refy que ele chama. Até a 1.47.0, as páginas dividiam uma imagem só.
- As páginas de tema ganharam título e descrição novos para busca e compartilhamento: o nome do tema, o segmento e o que um arquivo muda, em português, inglês e espanhol.

### Corrigido

- No refy.design em largura de celular, o menu abre rolado até o componente da página aberta mesmo quando a lista da seção, que fica acima dele, chega depois. Num celular lento, o componente ficava fora da tela.

## [1.47.0] - 2026-12-30

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

### Adicionado

- `Breadcrumb` aceita `fit="wrap"`: quando a trilha não cabe na largura, ela quebra linha e todos os níveis ficam à vista e clicáveis, em vez de os do meio irem para o menu "…". O refy.design usa isso em toda trilha, e no celular a indústria de um template e Coleções continuam na tela.
- Os itens do `Menu` aceitam `href`: o item vira link (`<a role="menuitem">`), abre em outra aba e mostra o endereço; com `onSelect` junto, o clique simples chama `onSelect` e a página fica. Os níveis ocultos do `Breadcrumb` usam isso.
- Os grupos do `SettingsSubnav` aceitam `href`: o título do grupo vira link para a página do próprio grupo e fica aceso nela. Na lateral de componentes do refy.design, o título Coleções leva à página das coleções.

### Corrigido

- `Breadcrumb`: o botão "…" mede 24 × 24 px (media 22, abaixo dos 24 px do WCAG 2.2, critério 2.5.8), o menu dele se chama "Níveis ocultos da trilha" em vez de "Ações", e cada nível oculto é link com o endereço.
- `Breadcrumb`: quando uma fonte termina de carregar e a trilha é medida de novo, o foco no "…" ou num nível continua lá. Antes ele caía no corpo da página, e quem usa teclado ou leitor de tela perdia o lugar.
- O `Combobox` aberto de início (`defaultOpen`) não rola mais a página até ele: a opção ativa entra na vista rolando só a lista, e o mesmo vale para o `Multiselect` quando as setas percorrem as opções. No refy.design, as páginas de coleção abriam roladas até a demonstração do campo de país (cerca de 11.000 px num celular de 390 px), com o título e a trilha fora da tela.

## [1.46.0] - 2026-12-30

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

### Adicionado

- Templates de mídia: Início com trilhos (`streaming-home-01`), o destaque sobre a foto com assistir e minha lista, o filtro por tipo, continuar assistindo em quadros largos com a barra do que foi visto, e pôsteres em alta e na minha lista; Título com episódios (`title-01`), retomar de onde parou, a escolha da temporada e cada episódio com duração e quanto foi visto; Player de vídeo (`player-01`), o vídeo e a lista do que vem depois, que troca o vídeo e anda a fila; e Quem está assistindo (`profiles-01`), cada perfil um botão com o nome, selo de infantil, adicionar perfil e o modo de gerenciar. Abrem no escuro, como os apps.
- Template de delivery: Início do delivery (`delivery-home-01`), o endereço de entrega, a busca, seis categorias com foto, filtros rápidos que somam e as lojas perto com nota, tempo e taxa; a loja fechada fica na lista, esmaecida, com a hora em que abre, e o resultado vazio limpa tudo de uma vez.
- Template de social: Stories (`stories-01`), as fotos de uma pessoa em quadro 9:16, uma barra por story que enche em cinco segundos, tocar à esquerda volta e à direita avança, pausar, curtir e responder; escrever pausa o story, e depois do último um cartão oferece ver de novo.
- Template de fitness: Ranking do desafio (`challenge-01`), seis pessoas num mês de 100 km, os três primeiros no pódio e o resto em lista com a sua linha marcada, distância ou dias ativos para ordenar, o seu progresso com quanto falta por dia e o aplauso confirmado ao lado da lista.

### Alterado

- `npm run check:theme-vars` reprova quando um componente, bloco ou tema pede uma variável CSS, sem valor reserva, que nenhum tema, token ou código define. `npm run check:template-quality` abre todo template em 320, 390 e 1440 px e lista o que uma pessoa veria como erro: margem do celular fora do valor do tema, texto sobre foto abaixo de 4,5:1 (título abaixo de 3:1) no pior pixel, cartões de uma fileira com foto ou preço desalinhados, fonte que não é a do tema, rolagem para o lado e primeira tela vazia.
- `MediaRail` aceita `--media-rail-aspect` para o formato de cada quadro, e um trilho pode mostrar quadros largos em vez de quadrados.

### Corrigido

- O `Calendar` mantém o foco do teclado num dia. PageUp e PageDown levam o dia ativo um mês, para o último dia quando o mês é mais curto; antes, só trocavam o mês e o foco saía do calendário. Nenhuma tecla nem seta de mês passa de `min` ou `max`: um mês com todos os dias fora do limite deixava a grade sem dia para focar. No limite, a seta de mês aparece desligada.
- Com o dedo, `Chip`, `Tabs`, `Button` com `variant="link"` e as setas de mês do `Calendar` respondem numa área de pelo menos 44 px de altura; o chip, o link e as setas mantêm o desenho, e cada aba cresce para 44 px; chips de um `ChipGroup` que quebram linha ganham 14 px entre as linhas, e setas lado a lado, 14 px entre elas.
- `Calendar` com `numberOfMonths={2}` mostra só os dias de cada mês, e o primeiro mês não repete mais o começo do seguinte; a noite desligada por `isDateDisabled` mantém uma cor legível com o risco.
- As legendas do `ImageGallery` têm pelo menos 13 px.
- Templates: a caixa de atendimento e a tela de prioridades não rolam mais para o lado em 320 px com tema de letra mais larga ou em espanhol; o selo de não lidas desce para baixo do título em vez de alargar a página.
- `Table` não cria mais uma parada de Tab na área de rolagem quando a tabela cabe ou está escondida da tela (tabelas só para leitor de tela eram uma parada em branco).
- `NumberInput` no tamanho `sm` aumenta os botões de passo para 44 px de largura e o campo para 36 px de altura em telas de toque.
- `IntentComposer` dá ao grupo o nome do `label` quando há um, e no celular os exemplos quebram em linhas acima do botão em vez de rolar cortados.
- Templates: o item do cardápio, a ficha do cliente e o roteiro de visitas mantêm rodapés e botões dentro da tela em 320 px em qualquer tema; o roteiro marca a visita, passa para a próxima parada e avisa o leitor de tela; o item do cardápio mostra preços na própria moeda; a tela de prioridades diz em palavras quanto o trimestre estourou e abre o detalhe logo abaixo da matriz no celular; a caixa de atendimento não mostra mais uma conversa como aberta quando só a lista está na tela.
- Templates: a ficha do cliente segue a margem da página no celular; os preços da loja, do cardápio e da busca de produtos se alinham na fileira, e todo cartão de produto diz quanto custa o frete; produto esgotado oferece Avise-me no lugar de Adicionar ao carrinho; o destaque do início de mídia tem véu mais forte.
- O `Checkbox` desenha a caixa na cor de contorno, legível contra a página a 3:1; antes usava a cor de divisória, a 1,3:1.
- O `WeekCalendar` desenha a linha da hora atual por baixo dos eventos, e ela não risca mais o título da reunião que está acontecendo; o título do evento ocupa até duas linhas, quebrando entre palavras; eventos na mesma hora ficam em cascata, cada um 24 px à direita do anterior, no lugar de colunas iguais que cortavam duas reuniões em poucas letras mesmo a 1440 px; em evento estreito de 30 minutos a hora sai da vista e continua no nome acessível.
- Templates: o pedido de corrida deixa o painel à esquerda a partir de 900 px com a rota inteira à vista, diz o motorista e o carro ao leitor de tela e oferece o carro mais rápido quando o escolhido não tem motorista por perto; o início do café troca a sacola flutuante por uma barra com a contagem e o total, no topo da coluna da direita no computador, e o Adicionar tocado diz Adicionado; os arquivos cabem no celular com as pastas dobradas num botão, enviam um arquivo do aparelho e mantêm o Desfazer depois de excluir até a próxima ação; a semana mostra um dia por vez no celular e três dias até 1280 px, a partir de hoje, com as agendas dobradas num botão; a lição mostra a resposta certa e marca as palavras fora do lugar depois de um erro; a planilha avisa no celular que a tabela rola de lado.
- O `TableOfContents` marca a primeira seção no topo da página e a última no fim: uma última seção curta nunca chegava à linha de leitura, então clicar nela marcava a anterior, e a marca ficava quando a página voltava ao topo.
- O tema do site Refy desenha a borda dos campos na cor de contorno, a 3:1 contra a página; antes usava a cor de divisória, a 1,3:1.
- Templates: o painel conclui um projeto com um botão que diz o que faz, avisa e oferece Desfazer, e cabe no celular com responsável e data sob o nome do projeto; as entregas e o gráfico chegam a dezembro de 2026; Novo projeto põe o foco no campo do nome, fecha o menu do celular e mostra o projeto novo com o foco na linha dele; a busca de lugares enquadra a rota inteira no celular, mede as distâncias a partir do embarque escolhido e oferece duas opções de corrida com preço depois de definir o destino, e a corrida pedida mostra o estado com Cancelar pedido; o artigo quebra o código no celular, dobra o sumário sob o título e o mantém à vista no computador; a página de aluguel mostra o aluguel de cada um de seis bairros em reais em todos os idiomas, em duas colunas no celular, sem o selo de dados de exemplo.
- `AppShell`: na gaveta do celular, a ação principal do menu lateral fecha a gaveta antes de rodar, como os itens do menu; a janela que ela abria ficava sobre a gaveta, e a gaveta ficava sobre o resultado. O foco volta ao botão do menu.
- `Popover` fecha quando o foco do teclado sai dele e quando Esc é apertado com o foco fora; antes, ficava aberto sobre a página depois que o Tab seguia.
- `VisitSchedulePicker` mostra em cada dia do calendário quantos horários estão livres, diz o fuso em palavras, marca o horário escolhido com um visto e a cor primária e oferece Tirar este dia; antes, o horário escolhido só se diferenciava do livre por uma borda fina.
- `BarChart` reserva espaço depois da barra mais longa para o valor dela; um valor como 1h40 saía cortado na borda do gráfico. Um gráfico estreito mostra menos marcas no eixo, e os rótulos delas não se juntam mais.
- Templates: o agendamento de visita começa em janeiro de 2027 e, no celular, mostra o imóvel acima do calendário; as avaliações filtram por estrela nas barras do resumo, que mostram a contagem; o roadmap mostra o trimestre em torno de hoje e vira lista por área no celular; o timer de foco conta só os minutos que correram; sair da teleconsulta pede confirmação e deixa voltar; os voos mostram a tarifa ao lado do botão e uma barra para seguir com o voo escolhido.
- `IntentComposer` quebra os exemplos em linhas em vez de rolá-los por baixo do botão de enviar, chama-os de Pedidos comuns e só dá nome ao grupo de exemplos quando há exemplos; o grupo vazio levava um rótulo que leitores de tela não aceitam.
- `EntityCard` dá a cada botão de ação o nome do rótulo seguido do título do cartão, como Adicionar ao carrinho Bule de ferro fundido, e sete botões Adicionar ao carrinho numa grade não soam mais iguais no leitor de tela.
- `VisitSchedulePicker` desenha o visto no horário escolhido sem lê-lo: o botão se chama 08:00 e o estado pressionado diz que está escolhido; antes, o leitor de tela lia visto 08:00.
- `Refy translate` e o `refy_translate` do MCP só escolhem um template de tela inteira para uma parte da descrição abaixo de 8 pontos quando o template casa todas as palavras dessa parte: pedidos recentes num painel de vendas recebiam o template de acompanhar pedido só pela palavra pedidos.
- Templates: o assistente de busca de imóveis tira um critério pela etiqueta ou por uma frase como não precisa ser perto do metrô, lê R$ 3.500,00 como 3.500, envia com Enter e mantém o foco no campo; a conversa do projeto responde o que foi perguntado, com datas de janeiro; a busca de produtos mostra dois produtos por linha no celular, foto certa para cada nome e abre o produto pelo nome; o mural de inspiração tem duas colunas no celular e nenhuma foto repetida; o explorador de gráficos mostra um mês sim, um não no celular e a tendência com valor e variação.
- O `promote.mjs preparar` recusa começar no macOS sem `CI=1` e `REFY_FIREFOX_CONTAINER=1` e diz por quê: sem elas, o Firefox não abre no macOS e os testes rodam no servidor de desenvolvimento do Storybook, com falhas falsas no catálogo.
- `PropertyPicker`: o atalho apertado logo depois do Esc abre o menu, e o menu fica aberto. O foco não volta mais atrasado para o botão que acabou de fechar, o que fechava o menu novo.

## [1.45.1] - 2026-12-30

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

### Corrigido

- As páginas de componente em português e espanhol não mostram mais frases em inglês: 155 frases (descrições de props mais novas, nomes e descrições de exemplo, avisos de prop obsoleta e pedidos do teste com IA) e 54 textos de dentro dos exemplos ganharam tradução. Até a 1.43.0, 51 das 195 páginas tinham frase em inglês.
- Um teste reprova quando uma frase da página de componente não tem tradução em português ou espanhol, e `node scripts/ficha-locale.mjs --render <url>` abre todas as páginas nos dois idiomas e reprova inglês no texto da tela, exemplos incluídos. Contra o refy.design na 1.43.0 ele achou 166 frases; contra esta versão, nenhuma.
- Os exemplos do `DeviceFrame` carregam a página inicial do app que os mostra (`src="/"`), que existe no site, no Storybook e em qualquer projeto que copie o código. Eles apontavam para um endereço do Storybook: no refy.design a moldura abria uma página que não existe, e o código copiado levava esse endereço.
- Nas páginas de componente em inglês e espanhol, a home dentro do exemplo do `DeviceFrame` sai no idioma da página. Antes mostrava a home em português.
- `node scripts/lojas.mjs` também confere a versão fixada no plugin local público: quando ela não está no npm, o servidor local não sobe, e a linha diz para publicá-la ou voltar o pin.

## [1.45.0] - 2026-12-30

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

### Alterado

- A galeria de temas mostra cada tema como um bloco: o cartão tem fundo em tom e borda visível, a tela fica num quadro próprio dentro dele, e o vão entre temas é de 32 a 40 px. O foco do cartão voltou a aparecer, e a prévia só aparece quando a tela está pronta.
- A galeria de temas abre com a mesma tela em cada tema: escolha um tema e só o arquivo muda no Início da conta, com a fonte dos títulos e as cores de ação, fundo e cartão lidas do arquivo, e um botão para baixá-lo.
- Início da viagem: cada oferta abre pelo nome ou pelo cartão e mostra primeiro o total das 3 noites, com o preço por noite embaixo; o subtítulo do herói chega a 4,5:1 sobre o verde. Datas, hóspedes, a última busca, os destinos e os cartões de oferta mostram o anel de foco (também no Início da loja e no Início da conta), os campos têm 44 px de altura no toque, datas e hóspedes empilham abaixo de 360 px, e escolher um destino o põe na busca e leva ao Buscar.

### Corrigido

- As páginas de tema não rolam mais para o lado no celular: com nome longo nos dois lados dos links de tema anterior e próximo (Terracotta depois do Roast), a página ficava 14 px mais larga que uma tela de 390 px.
- O teste do Marquee no site espera o React montar a página. O build entrega a página pronta, e o React a troca cerca de 200 ms depois; o teste que pegava a faixa antes disso a perdia no meio da ação.

## [1.44.3] - 2026-12-29

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

A 1.44.2 não chegou ao npm: dois testes de template reprovaram no CI público e passavam aqui. A 1.44.3 leva tudo da 1.44.2 e roda no CI público antes da tag.

### Corrigido

- A prévia de um template carrega só o template mostrado. Antes carregava os 93 para mostrar um, 250 arquivos por prévia, e numa máquina mais lenta esses arquivos esperavam na fila mais de 15 s.
- O teste de geometria dos componentes abre uma família por vez. Com todas abertas juntas, a demo do Avatar esperava outras 195 e levava mais de 35 s numa máquina mais lenta.
- O teste do template de treino para o relógio entre os passos: com ele andando, uma máquina mais lenta somava um segundo ao resumo da corrida.
- O teste da fonte dos títulos espera o tema antes de medir e, quando uma prévia não carrega, diz o que a página ainda esperava.
- O CI público roda também nas branches candidato/v*: a versão roda lá inteira antes de o main andar e de a tag sair.

## [1.44.2] - 2026-12-29

Não publicada no npm; o conteúdo sai na 1.44.3.

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

A 1.44.0 e a 1.44.1 não chegaram ao npm: no CI público, um teste do site esperava a rede parar e ficava 15 minutos parado. A 1.44.2 leva tudo o que estava na 1.44.1.

### Corrigido

- Os testes do site esperam o que a página mostra, e não a rede parar.
- O histórico da API lê cada versão num lote só: uns 15 s em vez de 20 minutos, que tinham levado o job check além do limite.

## [1.44.1] - 2026-12-29

Não publicada no npm; o conteúdo sai na 1.44.3.

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

A 1.44.0 não chegou ao npm: a rodada do Chromium no CI público passou do limite de 30 minutos do job. A 1.44.1 leva tudo o que estava na 1.44.0.

### Corrigido

- O CI público roda a suíte do Chromium em duas metades, com os mesmos testes.
- O AppShell escolhe celular ou computador antes de pintar. A 375 px aparecia um quadro com o menu lateral, e a página rolava para o lado.

## [1.44.0] - 2026-12-28

Não publicada no npm; o conteúdo sai na 1.44.3.

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.27.0.

### Adicionado

- Templates de banco: Fatura do cartão (`card-bill-01`), o valor da fatura em destaque com o fechamento e o vencimento, botões redondos para pagar, ver os dados e bloquear o cartão, o cartão desenhado com o limite usado e a fatura dividida por categoria, cada categoria abrindo as compras dela; pagar abre um painel com o total ou o mínimo, com os juros escritos. Investimentos (`investments-01`), o total investido com o ganho do período, o gráfico de 1 mês, 6 meses, 12 meses ou tudo, a divisão por tipo de investimento e cada investimento com o valor e o ganho; investir abre um painel com o destino e o valor, limitado ao saldo da conta.
- Templates de delivery: Avaliar pedido (`order-rating-01`), estrelas para a comida com uma palavra para cada nota, motivos que trocam de lado em quatro estrelas, gostei ou não gostei em cada item com a foto, o entregador avaliado à parte porque a loja não escolhe quem entrega, uma observação opcional para a loja e o pedido ao lado com itens, taxa e total.
- Templates de viagem: Anúncio da estadia (`stay-01`), fotos com a principal maior, o que a casa tem, a anfitriã, as datas num calendário de dois meses com as noites ocupadas fechadas, os hóspedes até o limite da casa e o preço aberto em noites, limpeza e serviço, com Reservar confirmando na hora; e Minhas viagens (`trips-01`), viagens próximas e passadas, a próxima em destaque com o que acontece em cada dia, a cancelada com o reembolso e a nota pedida só da estadia que não tem.
- Template de trabalho: Ficha do cliente (`customer-01`), a pessoa com cargo, empresa e etapa do negócio, três números para o negócio aberto, o que já pagou e o último contato, contato e empresa ao lado, e o histórico em Atividade, Negócios e Notas, onde a nota salva entra no topo da atividade e é anunciada.
- O Card lê `--card-backdrop`: um tema pode deixar os cartões foscos com `backdrop-filter`. O Glass usa isso, e um aparelho sem placa de vídeo vê painéis foscos em vez de brancos e opacos.
- Templates dos temas Terracotta e Cobalt: Início da loja (`store-home-01`), uma loja de objetos feitos à mão com cinco categorias em fotos redondas, as peças novas da semana com quem fez cada uma e as promessas de entrega numa faixa; e Início da viagem (`travel-home-01`), a busca numa faixa azul, estadias com nota em estrela de 0 a 5, o preço antigo riscado e o cancelamento grátis, e dois destinos em fotos grandes.
- Sete temas novos: Reserve (banco), Pace (esporte), Nocturne (música), Onyx (ferramenta de equipe), Recess (ensino), Newsprint (editorial) e Roast (café). Cada um é um arquivo em `src/themes`, com modo claro e escuro, fontes próprias e contraste conferido como os outros. As fontes (Plus Jakarta Sans, Figtree, Nunito, Nunito Sans, Playfair Display, Work Sans, Lora, Barlow e Barlow Condensed) vão hospedadas no pacote, sob a SIL Open Font License.
- Templates que mostram cada tema novo no seu melhor: Conta (`account-home-01`), Semana da prova (`race-01`), Álbum (`album-01`), Minhas tarefas (`issues-01`), Exercício de lição (`lesson-01`), Capa de revista (`front-01`) e Início do café (`cafe-home-01`).
- Galeria de temas no site em /temas, /en/themes e /es/temas: cada tema na sua tela, no modo original, claro ou escuro, com prévia no celular e um botão que baixa o arquivo do tema.
- Uma página para cada tema em /temas/<nome> (/en/themes/<nome>, /es/temas/<nome>): o nome do tema, uma trilha de volta à galeria, a tela no computador e no celular lado a lado, o botão Baixar tema, um link que abre o tema no editor, os componentes da tela por átomo, molécula e organismo com link para a ficha de cada um, mais quatro telas do mesmo ramo já com o tema, e o tema anterior e o próximo. Cada cartão da galeria abre a página dele, e a seção de temas da home leva à galeria.

### Alterado

- Templates de educação refeitos como escola on-line, todos do mesmo curso de cerâmica com fotos reais: Meus cursos (`course-01`), a aula onde você parou em destaque com o progresso, os cursos em andamento e o catálogo por tema; Página do curso (`modules-01`), a capa com a apresentação, a nota, o que vai aprender, o conteúdo por módulo e a professora, com o preço e Comprar num cartão fixo ao lado na tela larga e no rodapé no celular; Área do aluno (`video-lesson-01`), o vídeo grande com os módulos e as aulas ao lado, a aula atual marcada, Concluir para ir à próxima e os materiais; e Teste do módulo (`quiz-01`), uma pergunta do curso por vez com a foto do passo e o porquê da resposta. A trilha de lições, com bolas e sem caminho desenhado entre elas, saiu da vitrine.
- O menu do app de banco ganha Investir, comum aos templates de conta, Pix, fatura do cartão e investimentos.
- Terracotta e Cobalt usam fotos próprias: as ofertas do Cobalt mostram uma cabana, um quarto de hotel, uma varanda sobre o mar e um loft de tijolo, e a página de produto mostra a luminária acesa numa sala. No celular, a quinta categoria aparece na borda, datas e hóspedes dividem a linha e a primeira oferta vem logo abaixo da busca.
- No início da loja do Terracotta, Pôr na sacola fica na base de todo cartão, o coração de salvar sobre a foto volta a 32 px no Terracotta e no Cobalt, e a cerâmica, a manta de tricô e o caderno usam fotos com ambiente em vez de fundo branco.
- Nocturne e Onyx usam tons de fundo próprios, o Onyx chama as iterações de Sprints e a tela do álbum tira o selo de faixa explícita. No celular, a prévia do Nocturne na galeria vai até a primeira faixa.
- O Onyx marca o andamento com um ponto e a prioridade como P1 a P3, e o campo de busca deixa de mostrar o atalho de teclado. No celular, os contadores do perfil ficam numa linha própria, abaixo da foto e do nome.
- Nocturne, Onyx, Roast e Recess usam cores próprias: nenhum repete o hex exato de uma marca conhecida. O Recess agora é laranja.
- Terracotta e Cobalt leem texto a 13, 15, 16 e 18 px e deixam botões e campos com 44 px; títulos de seção ficam com entrelinha 1,15. O Terracotta tem seis fotos novas e o Cobalt mantém a faixa azul no modo escuro.
- O Início da cafeteria mostra um cartão de selos até o próximo café grátis, o Exercício da lição conta o exercício (6/10) em vez de vidas, e o cartão de aluguel do painel do Glass mostra a tendência com o período.
- A barra lateral do tema Refy tem 224 px, e os rótulos da navegação e o nome da conta não são cortados.
- Terracotta e Cobalt escrevem os rótulos de campo e os detalhes da interface na fonte do corpo, sem maiúsculas, e os campos do Cobalt têm 44 px de altura. Os dois temas voltam à galeria, cada um na sua tela.
- O Glass põe manchas suaves de cor atrás de todos os cartões da tela de dados em bento, e o fosco mostra cor em vez de ler como branco. Os templates leem o fundo em `--bento-backdrop`.
- Os cartões da galeria abrem o tema de qualquer ponto, com uma parada de Tab cada, e a caixa da prévia já nasce na altura final. O seletor de modo diz Do tema em vez de Original. Na galeria e na página de cada tema, o seletor Claro e Escuro tem 44 px de altura no celular, e a prévia do tema Refy mostra três números em vez de um.
- O editor de temas passou para /temas/criar (/en/themes/create, /es/temas/crear); o botão Criar tema da galeria abre ele.
- O editor de temas tem o título Editor de tema, diz qual tema está aberto e mostra uma trilha de volta à galeria ou ao tema de onde se chegou.
- Os temas Vidro, Terracota e Cobalto aparecem como Glass, Terracotta e Cobalt em todos os idiomas. Ids e nomes de arquivo continuam os mesmos.

### Corrigido

- Os gráficos leem a largura real antes da primeira pintura. Até então o mapa era enquadrado nos 520 px de partida, e os marcadores do `DeliveryTracker` apareciam por um instante fora do lugar.
- O `refy_translate` não oferece mais um template para uma página só porque as duas têm a barra presa embaixo: o `StickyFooter` conta como moldura, como o cabeçalho e o rodapé. A página de venda de um curso cobria uma landing de bem-estar só por ter um `Accordion` e uma barra embaixo. Um template só vira ponto de partida com três peças em comum além da moldura.
- `Segmented` traz para a vista a opção escolhida pelas setas quando o grupo rola de lado, em tela estreita ou com zoom alto. A opção ganhava o foco fora da área visível, e o anel de foco não aparecia.
- `NavigationMenu` com `href` e `onNavigate` deixa Ctrl, Cmd, Shift e o botão do meio abrirem o link em outra aba. O clique ia sempre para `onNavigate`, e o item não abria em aba nova.
- O `Calendar` mantém um dia alcançável pelo teclado depois de trocar o mês pelas setas do cabeçalho. O dia ativo ficava no mês que saiu da vista, e o Tab pulava o calendário.
- O `ActivityItem` com autor começa a descrição e os detalhes onde o nome começa, depois da foto. Eles começavam sob a foto, uma coluna à esquerda do nome e da hora.
- No modo escuro a cor de aviso (`--weak`) é âmbar, como no claro e no editorial. Ela apontava para `--tertiary-container`, um salmão que lia como erro: as estrelas do `Rating`, o `ProgressBar` de aviso, o `Callout` de aviso, o `StatusDot` e os gráficos pintavam o aviso com a cor de uma falha.
- O `Rating` só de leitura põe a primeira estrela na margem do texto e deixa as estrelas juntas. Cada estrela guardava a folga do desenho, então a fileira começava uns 2 px para dentro e as estrelas ficavam a 5 px uma da outra. A nota agora mostra até duas casas: 4,95 aparecia como 5. A estrela vazia tem contorno de pelo menos 3:1 e não some mais em superfície tingida nem no modo escuro.
- A legenda sobre a foto no `ImageGallery` `featured` é texto claro num véu escuro nos dois modos. No modo escuro o véu ficava claro e o texto escuro, e a legenda não se lia sobre a foto.
- ImageGallery: no layout em destaque com duas fotos, a segunda ocupa a altura toda ao lado da primeira, sem deixar uma célula vazia.
- O início do café termina onde o conteúdo termina: o botão flutuante da sacola não cria mais linhas vazias abaixo do cardápio.
- Com ponteiro grosso, o Button tem 44 px de altura em todo tamanho, o IconButton ganha uma área de toque invisível de 44 px sem mudar o desenho, e a área de toque do ordenar da Table chega a 44 px.
- O início do café não repete foto: a faixa do chá e o café coado têm fotos próprias, com fundo escuro.
- As opções do Segmented têm 44 px de altura com ponteiro grosso, então cada uma é um alvo de toque inteiro no celular e no tablet; com mouse, vale a altura do tema.
- A dica abaixo do ColorField sai na fonte do texto. Ela pegava as maiúsculas monoespaçadas do valor hexadecimal.
- O `Video` escreve a legenda sobre a capa em texto claro num véu escuro nos dois modos, na fonte da página. No escuro o véu clareava, e o botão de tocar usava a fonte do navegador.
- O `EntityCard` põe o preço no pé do corpo com a nota embaixo, e preços e botões se alinham numa fileira. Foto em pé não estica mais a caixa da foto além de 4:3.
- No celular o `StickyFooter` começa na margem de página do tema, e o `Calendar` pode encolher até a largura da tela dentro de uma grade. Os dois empurravam a página para o lado a 320 px.
- O `Accordion` `plain` pequeno mantém os títulos na margem da coluna. Eles ficavam 12 px para dentro.

## [1.43.0] - 2026-12-28

Mobile: `@refy-design/mobile` vai a 1.27.0, com os consertos do `Combobox`, do `Drawer` e do `Avatar`.

### Adicionado

- Templates de mobilidade: Buscar endereço (`place-search-01`), embarque e destino em duas buscas ligadas com lugares salvos e recentes, o botão de trocar e a rota no mapa; Motorista a caminho (`ride-tracking-01`), o carro e os minutos no mapa, a placa em destaque, o código de embarque, mensagens prontas e o cancelamento com a taxa dita antes; Avaliar e dar gorjeta (`ride-rating-01`), estrelas com a palavra de cada nota, motivos que trocam em quatro estrelas, gorjeta em valores prontos ou outro valor e o recibo ao lado; e Histórico de viagens (`ride-history-01`), viagens por mês com o total gasto, perfil pessoal ou de trabalho e a viagem escolhida ao lado da lista ou como a tela seguinte no celular.
- Templates de saúde: Encontrar médico (`doctor-search-01`), a especialidade e os filtros de plano, consulta por vídeo e esta semana, cada médico com a nota, onde atende e os horários livres por dia, e o agendamento com quanto custa; Remédios do dia (`medications-01`), as doses por período com tomar, pular e desfazer, a dose atrasada marcada, a reposição que está acabando e a semana em barras; e Metas de saúde (`health-goals-01`), passos, água, sono e minutos ativos contra as metas, água contada com um toque, meta trocada com controle deslizante e os passos da semana com a linha da meta e os dias seguidos.
- Templates de rede social: Feed de fotos (`feed-01`), com posts que você curte (também com dois cliques na foto), salva e comenta no próprio post, Para você e Seguindo, e sugestões de quem seguir, com os posts encostando nas bordas da tela no celular; Perfil com grade (`profile-01`), com publicações, seguidores e seguindo, seguir e mensagem, a bio e as fotos numa grade de três colunas em retrato, com a aba das fotos em que a pessoa foi marcada; e Notificações (`notifications-01`), com curtidas, comentários, menções e novos seguidores agrupados em hoje, nesta semana e antes, filtros de menções e dos seus posts, não lidas marcadas até Marcar todas como lidas e seguir de volta na própria linha.

### Alterado

- Maturidade dos componentes: `Card` e `Stat` passam a Estáveis, com os testes de interação dos templates de rede social, que rodam o axe no claro e no escuro.

### Corrigido

- O `Combobox` com `value` controlado, na web e no celular, mostra o rótulo da opção nova quando `value` muda por fora, como um lugar salvo escolhido em outro ponto da tela ou dois campos trocados, e esvazia o campo quando `value` é limpo por fora. O campo ficava com o texto antigo. O que a pessoa digita fica quando a tela limpa a escolha a cada tecla, e a opção que chega depois de carregar preenche o rótulo.
- `ActivityItem`: na linha estreita, a ação só desce para baixo do texto quando o texto ficaria com menos de 10rem. Antes ela descia sempre abaixo de 380 px de contêiner, mesmo quando cabia.
- O `ActivityItem` põe um espaço só entre o nome e o texto. Havia um espaço mais uma margem, que parecia vão duplo.
- O `Drawer` começa o título e o rodapé na mesma linha do conteúdo (16 px, na web e no celular). Aberto por toque ou clique, o painel não mostra mais contorno de foco ao receber o foco; aberto pelo teclado, mostra o contorno de foco dos controles, que antes era inválido e não aparecia.
- O `Avatar` com `seed` ou com o degradê da marca escurece as cores para as iniciais brancas passarem de 4,5:1, na web e no celular. No tema escuro, os degradês de informação, crítico e cinza começavam em 1,6:1.

## [1.42.0] - 2026-12-28

Mobile: `@refy-design/mobile` vai a 1.26.0, com ruas e áreas sob a rota no `DeliveryTracker`.

### Adicionado

- O `DeliveryTracker` desenha ruas e áreas sob a rota, na web e no celular: `map.streets` recebe linhas e `map.areas`, contornos com `kind` park, water ou building. Os dois são opcionais e mantêm o enquadramento na rota e nos marcadores.
- Templates de fitness: Treino em andamento (`workout-01`), cronômetro com volta a cada quilômetro, distância, ritmo médio e último quilômetro que seguem as voltas, a meta da semana e o resumo ao encerrar; e Atividade com mapa e parciais (`activity-01`), o percurso num mapa desenhado com a subida marcada, os totais, o ritmo e a subida de cada quilômetro com o mais rápido, a altimetria, o aplauso e o ranking da subida entre todos ou quem você segue.
- Os templates tiram a margem da página do tema: `--page-margin` (24 px no computador por padrão) e `--page-margin-phone` (16 px no celular). Um tema que define as duas move todos os templates de uma vez; um tema sem elas fica igual a antes.

### Alterado

- Os templates terminam a 16 px da borda no celular, sem moldura extra em volta, e o template de gráfico de dados não mostra mais um botão de demonstração.
- Os templates de banco, Pix, entrar, foco e configuração inicial parecem telas de produto no computador: banco e Pix dividem um app com menu, a família de acesso flutua sobre uma foto com os campos do código na largura do botão, e os textos de demonstração saíram dessas telas e das de checkout, arquivos, página de status e loja. O `SetupBlock` aceita `layout="page"`, uma página com a proposta ao lado do fluxo; o fluxo solto continua o padrão.
- O template Cardápio (`menu-01`) virou um café, com foto na capa, os mais pedidos em cartões com foto e o botão de adicionar sobre ela, a taxa de entrega abaixo do nome e um botão redondo de adicionar em cada linha.
- O template Item com adicionais (`menu-item-01`) mostra o Chá para dois com foto, no lugar do hambúrguer desenhado, com chá, leite, extras e adoçantes como grupos de adicionais.
- O template Teleconsulta (`telehealth-01`) não mostra mais controles de demonstração: a médica entra alguns segundos depois de abrir a sala de espera, a reconexão segue o navegador ficar sem rede e voltar, e o resultado da permissão vem do que o navegador já sabe da câmera, sem abri-la.

### Corrigido

- O `ActivityItem` com `density="compact"` mantém uma ação curta, como um valor, ao lado do título num contêiner de até 380 px. Antes ela descia para uma linha própria e cada linha ocupava três; agora só desce quando o título ficaria com menos de 10rem.
- A validação de tema confere os pares invertidos, texto e destaque sobre `--inverse-surface`, a 4,5:1. Terracota e Vidro reprovavam no modo escuro (4,21:1 e 3,77:1): o `--inverse-primary` deles ficou mais escuro.
- O `Timer` grande mede a célula de cada algarismo pelo algarismo mais largo da fonte do tema. Antes usava uma fração fixa do tamanho da letra, e nos temas de algarismos largos os números se sobrepunham.
- Os templates seguem a margem de página do tema em todo lugar: os rodapés do imóvel, do item do cardápio e do quiz, o corpo do quiz, as telas de acesso no celular, a configuração de conta e o artigo no computador usavam 16 ou 24 px fixos. O editor de tema guarda `--page-margin` e `--page-margin-phone` ao importar um tema; antes, descartava os dois.
- O `Timer` se lê da esquerda para a direita em páginas da direita para a esquerda. Cada dígito tem sua célula, e 12:34 aparecia como 43:21. No template de treino, uma hora (1:00:00) cabe numa tela de 320 px em temas de algarismos largos.
- O título do template de Contrato (`contract-01`) tem tamanho de título. Ele usava um tamanho de texto que não existe e aparecia no tamanho do corpo.
## [1.41.0] - 2026-12-27

Mobile: `@refy-design/mobile` vai a 1.25.0, com o `LessonPath`.

### Adicionado

- `LessonPath`, na web e no celular: a trilha de um curso em unidades e passos, cada passo feito, atual, disponível ou bloqueado, com o atual marcado e um botão redondo no canto que traz ele de volta quando sai da tela, sem cobrir nenhum passo. Na web, as setas do teclado andam entre os passos; `layout="list"` mostra os passos em linhas com o nível de domínio.
- Templates de educação: Trilha de lições (`course-01`), Exercício com certo ou errado (`quiz-01`), Módulos e aulas (`modules-01`) e Aula em vídeo (`video-lesson-01`).

### Corrigido

- `Timer`: a lista de voltas ocupa a largura do contêiner. Ela parava em 24rem e deixava os tempos no meio de um cartão largo. No tamanho grande, cada algarismo do tempo fica numa célula própria e mais estreita: o "11" não abre vão e o segundo que corre não move os outros algarismos.
- Templates de educação: as mesmas margens de página dos outros templates. A trilha de lições não tem mais abas de demonstração (os estados carregando, vazio e concluído vêm da prop `state`) e, na tela larga, põe o progresso ao lado da trilha. O exercício mostra a situação e a pergunta em letra grande, as respostas em cartões grandes perto do polegar no celular, e marca a resposta certa e a escolhida. A aula em vídeo tem capa com foto e os capítulos logo abaixo do vídeo. O título do módulo não quebra mais a contagem de aulas em duas linhas.
- Anúncio de imóvel: no celular, a barra com o preço e o botão de visita vai de ponta a ponta, e a última linha da página fica livre dela.
- A tabela com os dados de um gráfico tira a legenda do idioma da página: dizia "Dados:" em português também em inglês e espanhol.
- Templates de imóveis: o Simulador de financiamento põe os cartões de resultado numa coluna quando a coluna de resultado é estreita, para o maior preço caber, e o Anúncio do imóvel anuncia a visita marcada ao leitor de tela depois que o painel fecha.

## [1.39.0] - 2026-12-27

A2UI: o `@refy-design/a2ui` vai para 0.8.0, com 77 peças.

Mobile: o `@refy-design/mobile` não acompanha e fica em 1.24.0.

### Adicionado

- A2UI: o catálogo curado ganha as quinze famílias que as telas prontas mais usam, na web e no celular: `Badge`, `Callout`, `EmptyState`, `PageHeader`, `Segmented`, `Tabs`, `Accordion`, `ActivityItem`, `Video`, `Carousel`, `ScoreGauge`, `AvatarGroup`, `Switch`, `Item` e `Questionnaire`. O `@refy-design/a2ui` vai para 0.8.0, com 77 peças.
- A2UI: `Tabs`, `Accordion` e `Carousel` recebem um filho por aba, seção ou slide em `children`, pela posição, e gravam o que está aberto no `value` ligado (`Carousel`: `index`). O `Video` recebe `url`, o nome do `Video` básico do A2UI. O `Questionnaire` grava as respostas em `value` e depois manda `submit`.
- Templates de imóveis: Anúncio do imóvel (`listing-01`), com as fotos, o que decide, o custo do mês aberto em aluguel, condomínio, IPTU e seguro com o total, e a visita marcada num painel lateral com dia e horário, com o total e o botão no rodapé no celular; e Simular financiamento (`mortgage-01`), com preço, entrada, prazo e juros ao ano, parcelas que caem com o tempo ou iguais, a primeira e a última parcela, o total de juros, o saldo ano a ano e um aviso quando a primeira parcela passa de 30% da renda.

### Alterado

- A2UI: o `@refy-design/a2ui` pede `@refy-design/web` 1.38 e `@refy-design/mobile` 1.24 ou mais novos, as primeiras versões com tudo o que as peças novas usam.
- A2UI: o exemplo de peça fora do catálogo passa a ser `AudioPlayer`, no README, na Docs e no blog, porque o `Video` entrou no catálogo.

### Corrigido

- A página de A2UI da Docs volta a contar as peças do catálogo: faltavam `Ticket`, `ReferenceRange` e `Drawer`.

## [1.38.0] - 2026-12-27

Celular: `@refy-design/mobile` vai para 1.24.0: o `Drawer` aceita `detents` com a API da web e, com `modal={false}`, fica na árvore do app, fora do `Modal` do React Native, e a tela de trás continua recebendo toques.

### Adicionado

- O `Drawer` de baixo para em alturas: `detents` (`"peek"`, `"medium"`, `"large"` ou uma fração da tela), `detent` e `onDetentChange` para controlar, `peekHeight` e `dismissible`. Com mais de uma altura, uma alça em botão diz a altura atual e troca para a próxima. Arrastar para na altura mais perto; abaixo da menor o painel fecha, ou fica na menor com `dismissible={false}`. Abaixo da altura máxima, arrastar o conteúdo aumenta o painel; na máxima, rola a lista. A altura `"peek"` nunca esconde a alça, o título e o rodapé. Mesma API na web e no celular, com base na ajuda da Uber e no Human Interface Guidelines da Apple para sheets.
- A2UI: o catálogo curado ganha o `Drawer`, com `detents` e o `detent` atual como dado ligado ao modelo, e o `@refy-design/a2ui` vai para 0.7.0.
- Templates: Pedir corrida (`ride-01`), com as opções de corrida num `Drawer` com alturas sobre o mapa em tela cheia, a confirmação do embarque, a busca com cancelar, o aviso quando não há motorista e o motorista a caminho; e Busca com filtros (`product-search-01`), com pílulas, o painel com todos os filtros, a contagem de produtos que sobram, a ordem e a grade de produtos. Sem contagem por opção de filtro: não há fonte para ela.

### Alterado

- Celular: o `Drawer` com `modal={false}` fica na árvore do app em vez de abrir dentro do `Modal` do React Native, e a tela de trás continua recebendo toques; o botão voltar do Android ainda fecha. Até a 1.23 ele abria dentro do `Modal` mesmo sem `modal`.

## [1.37.0] - 2026-12-27

Celular: `@refy-design/mobile` vai para 1.23.0: `ColorField`, zoom, seleção de trecho e dados ao vivo no `D3Chart`, `Money`, `LevelMeter` e `MediaRail`, `block` no `Segmented`, `tone` no `Avatar` e a variante `floating` no `IconButton`.

### Adicionado

- `Money` (Beta), na web e no celular: valor em números tabulares, escrito pelo `Intl` no idioma e na moeda da página, com a moeda a um espaço curto do lado que o idioma pede e a pontuação justa. `signed` escreve o sinal de mais antes dos créditos.
- `LevelMeter` (Beta), na web e no celular: régua em faixas rotuladas, com as faixas até o nível atual acesas, para escala curta e ordenada, como prioridade, dificuldade ou força da senha. O leitor de tela anuncia o nome do nível.
- `MediaRail` (Beta), na web e no celular: trilho de cartões de mídia quadrada, com título, linha de apoio e detalhe, que rola de lado. Cartão com `href` é link e, com `onItemPress` sem `href`, botão; na web a borda de saída esmaece, à esquerda nos idiomas da direita para a esquerda.
- `block` no `Segmented`, na web e no celular: o controle ocupa o contêiner e os segmentos dividem a largura em partes iguais.
- `tone` no `Avatar`, na web e no celular: tom chapado para as iniciais (fundo suave, texto forte da mesma família de status); `"auto"` escolhe o tom pelo nome, e a mesma pessoa sempre ganha o mesmo.
- A variante `floating` no `IconButton`, na web e no celular: pílula translúcida que continua legível sobre um mapa, uma foto ou um vídeo que rola por baixo.
- `useCurrency` e `currencyOf` na biblioteca: a moeda da região do idioma da página (en é dólar, es é euro, pt é real).
- `width` no `Hero` (`auto`, `content`, `wide`, `full`), com os mesmos tokens da `Section`. Embaixo de um `SiteHeader`, `width="content"` alinha o cabeçalho, o hero e as seções.
- O `refy check` avisa com `page-width-unset` quando um `Hero` ou uma `Section` de topo fica sem `width` numa página com `SiteHeader`.
- `ColorField` no celular, com as mesmas props da web: a amostra abre o seletor com controles de matiz, saturação e luminosidade e as cores do tema, e o hexadecimal vale quando o campo perde o foco ou no retorno do teclado.
- No `D3Chart` do celular, `stream`, `zoom`, `brush`, `renderMark` e `renderOverlay`, como na web: zoom por botões ou pinça, a faixa do eixo X escolhida num intervalo de dois controles abaixo do gráfico, e o mesmo SVG (`<circle>`, `<path>`) desenhado por `renderMark` nas duas plataformas. `line` e `area` no celular também recebem `areaFill`, `dataTable` e `dataTableLabel`.

### Alterado

- Os templates com preço usam a moeda do idioma da página: em inglês mostram dólar, em espanhol euro e em português real. O `checkout-01` oferece Pix só em reais, e carteira de cartão nas outras moedas.
- O lead do `Hero` usa a fonte de corpo no tamanho de lead do tema. Um tema que queira outra fonte define `--hero-lead-font`, `--hero-lead-leading` e `--hero-lead-tracking`; o tema do site mantém a fonte de título.
- O `SiteHeader` tira o recuo lateral de `--section-padding-inline`, como a `Section`.
- As regras de página devolvidas com cada família (`Refy component`, `refy_component`) agora dizem: embaixo de um `SiteHeader`, `width="content"`; preço pelo `useCurrency`, e Pix só em reais.
- A paridade do celular por API passa de 138 para 143 famílias iguais de 194: `Charts` e `ColorField` agora são iguais, e `Money`, `LevelMeter` e `MediaRail` já nascem iguais. 28 diferem só por um limite da plataforma, 2 ainda têm diferença própria (`Select` e `PostalCodeInput`, que mudam na 2.0) e 21 são só da web.

### Corrigido

- A extração de tema (`Refy theme extract`, `refy_theme_extract`) tomava a cor de um pseudo-elemento ou de uma etiqueta pequena como superfície. Agora ignora `::before`, `::after`, selos, chips e rótulos para a superfície, e dá mais peso ao fundo de cartão.
- No `DataGrid` do celular, a primeira coluna fixa cabe na grade também quando o `width` dela é maior que a grade e depois que a grade estreita, como ao girar a tela.
- No `Coverflow` do celular, um dedo fora do carrossel não segura mais a pausa do autoplay, e com dois itens em loop o outro cartão entra pelo lado que o arrasto revela.
- No `D3Chart` da web e do celular, ligar o `stream` ou aumentar `maxPoints` mantém os pontos que a série já tinha até o primeiro lote chegar, e desligar o `stream` apaga o aviso do último lote recusado.

## [1.36.0] - 2026-12-27

Celular: `@refy-design/mobile` vai para 1.22.0: `ChipGroup`, `defaultValue` no `Select`, `resizableColumns` no `DataGrid`, `loop` e `autoplay` no `Coverflow` e outras props que a web já tinha, e o ícone do item atual do `BottomNav` fica legível sobre o indicador.

### Adicionado

- `defaultValue` no `Select` do celular: sem `value`, o campo guarda a escolha, como na web.
- `ChipGroup` no celular, com `value` no `Chip`, igual à web: `single` é um grupo de rádio nomeado pelo rótulo e `multiple` alterna cada chip.
- No celular, `eyebrow` e `direction` no `NavCard`, `position` no `StickyFooter`, e `placeholder` e `maxLength` em `PasswordInput`, `NumberInput` e `TimePicker` (`maxLength` também no `TagsInput`), as mesmas props da web.
- Na web, `minTileWidth` no `StatGroup`, `height` no `Matrix2x2` (a altura mínima) e `itemWidth` no `Coverflow`, as mesmas props do celular.
- `loop` e `autoplay` no `Coverflow` do celular, como na web: o autoplay pausa com o dedo na tela, com o app em segundo plano, com o leitor de tela ligado e quando `disabled`, e tem botão de pausa.
- `appearance="field"` no `Button`, no `OAuthButton` e no `GoogleButton` do celular, com a mesma precedência da web: cores de campo no repouso, fundo da variante no toque e as cores do Google mantidas.
- `resizableColumns` e `onColumnResize` no `DataGrid` do celular: uma alça na borda de cada cabeçalho muda a largura no arrasto, e o leitor de tela ajusta de 16 em 16.
- `fromTop` no `Toast` da web, como no celular: o toast mostrado sozinho no alto entra e sai por cima. A região no centro de cima agora também entra por cima, como a da direita já fazia.

### Alterado

- A paridade com o celular por API passa de 129 para 138 famílias iguais de 191. Das outras 31 que existem nos dois, 28 diferem só por limite da plataforma, listado com o motivo (validação de formulário do HTML, valor em texto de CSS, teclado e hover), e 3 ainda têm diferença própria (`Select`, `PostalCodeInput` e `Charts`); 22 são só da web. O relatório de paridade ganha o estado `limite-da-plataforma` e a lista `limits`; antes desta versão as 40 famílias diferentes contavam todas como dívida.
- No `Button` da web com `appearance="field"`, as cores de sucesso e erro agora vencem as de campo, no repouso e no hover.
- O `Label` do celular aceita ficar sem filhos, como o `<label>` da web.
- Publicação: depois do `promote.mjs preparar`, a suíte Chromium no Linux roda uma vez na árvore pública, não duas. A rodada no Docker antes do PR, a preparação e o CI do PR continuam iguais.

### Corrigido

- `BottomNav`: o ícone do item atual usava `--primary-ink` sobre o indicador, 1,25:1 no tema Refy claro e 1,63:1 no cobalto. Agora usa `--on-primary-container` (9,6:1 e 12,2:1), na web e no celular, e o tema pode trocar a cor com `--bottom-nav-indicator-ink`. A validação de tema passa a conferir esse par a 3:1.

## [1.35.0] - 2026-12-26

Celular: `@refy-design/mobile` vai para 1.21.0: `DecisionActions`, `DecisionDeck`, `ContentCard` e `MediaGallery` chegam com os nomes da web, e o `PropertyMedia` aceita `aspectRatio` em texto do CSS, e o `Button` dá aos ícones 14 px e a cor do rótulo.

### Adicionado

- Docs: página Ícones (`/docs/icones`) em pt, en e es. O Refy não traz conjunto de ícones e recomenda a Lucide, `lucide-react` na web e `lucide-react-native` no Mobile, instalada no app; as regras de página da IA, a documentação das props de `Button` e `IconButton` e o README do Mobile dizem o mesmo: passe o ícone sem tamanho nem cor e não desenhe `svg` à mão.
- `DecisionActions`, `DecisionDeck`, `ContentCard` e `MediaGallery` no celular, com os tipos `DecisionAction`, `DecisionDeckItem` e `MediaGalleryItem`, os mesmos nomes da web. No celular, o `aspectRatio` do `PropertyMedia` também aceita texto com um número positivo ou dois separados por `/`, como `"4 / 3"`; outro texto, como `"auto 16 / 9"`, cai em 4/3.

### Alterado

- A paridade com o celular por API passa de 125 para 129 famílias iguais de 191, com 40 que diferem e 22 só da web. Das 40, 22 têm prop, valor, exigência ou componente próprio de um lado, e 18 diferem só em props que um lado herda do elemento HTML ou do React Native, como `required` e `minLength` nos campos da web. Antes desta versão eram 26 e 18.
- `Hero` e `Section` sem `width` ganham a margem lateral da página (`--section-padding-inline`) quando ocupam a janela: numa página montada sem contêiner, título e texto não encostam mais na borda da tela do celular. Dentro de um contêiner mais estreito, como uma seção `wide` ou um Card, nada muda, e `width="full"` continua de ponta a ponta.
- Link sem estilo de componente usa `--primary-ink`, a cor de texto da marca que todo tema mede a 4.5:1 contra a superfície. `--primary` é cor de preenchimento e dava 3.7:1 no modo escuro de refy-site e vidro. Um tema feito à mão que define `--primary` sem `--primary-ink` passa a ter a cor de texto do Refy nos links soltos; os temas do `Refy theme` sempre definem as duas.

### Corrigido

- Celular: o `Button` não passava tamanho e cor ao `leadingIcon` e ao `trailingIcon`, e o ícone que lê `useIconStyle()` saía com 24 px e preto; agora recebe os mesmos 14 px da web e a cor do rótulo.

- Catálogo de IA: a ficha do `LocaleProvider` dizia que `locale` era opcional sem dizer que isso só vale para o import de `@refy-design/web/locales/pt`; num teste com modelo leve, uma sessão juntou o `LocaleProvider` da raiz com o `messages` de `/locales/pt` e sem `locale`, e as três telas não compilaram. A ficha e a documentação das props agora dizem qual import é cada um, que o de um idioma vai sem props e que os dois não se misturam.
- `SiteHeader` sem logo mostrava o link da página inicial vazio: `homeLabel` era só o nome acessível dele. Agora aparece como o nome do site, cortado com reticências antes da ação e do Menu.
- Site: o HTML pré-renderizado apontava imagens importadas para caminhos de fonte (`/src/...`), que davam 404 no refy.design. Agora aponta para os arquivos do build, e a conferência do site recusa `/src/` em `src`, `href`, `srcset` e `poster`.
- `Chip` com `removable` não se anuncia mais como alternância: ele mantinha `aria-pressed`, então o leitor de tela dizia "não pressionado" num botão que remove, e os exemplos e o `Multiselect` apagavam o atributo à mão com `aria-pressed={undefined}`. O chip removível agora é uma ação, e a documentação diz que um clique em qualquer ponto o remove e que ele precisa de `aria-label`, como "Remover Design".
- Catálogo de IA: as regras de página vinham no fim do `Refy component` e da ficha do MCP, depois de exemplos e tokens (linha 354 de 361 no `Chip`), onde um modelo que lê parte da saída não chega; num teste com modelo leve, uma sessão escreveu `h1` solto nas três telas. Agora elas vêm logo depois do `import`.
- Guia de uso: `Stat` diz que o `StatGroup` põe os números lado a lado com 180 px cada e quebra a linha, sem prop de colunas; `Table` diz como deixar a pessoa esconder colunas; `AppShell` manda o app só de celular com barra no rodapé para `PageHeader` e `BottomNav`, sem a moldura.

## [1.34.0] - 2026-12-26

Celular: `@refy-design/mobile` vai para 1.20.0: o `DataGrid` ordena pelo cabeçalho da coluna e seleciona linhas.

### Adicionado

- `locale` na web em `DateInput`, `DataGrid`, `GuestPicker`, `InstallmentPicker`, `LogViewer`, `MaskedValue`, `ModifierGroup`, `PropertyPicker` e `WeekCalendar`, a mesma prop que o celular já tinha. Ela define o idioma e a região com que o componente formata datas e valores, também no que ele abre dentro (o calendário do `PropertyPicker`, os contadores do `GuestPicker`, os grupos aninhados do `ModifierGroup`; o editor de data do `DataGrid` é o campo do próprio navegador) e vence o idioma do `LocaleProvider`; sem ela, nada muda. Os textos seguem no idioma das mensagens.
- `DataGrid` ordena pelo cabeçalho da coluna, seleciona linhas com uma caixa e, na web, deixa mudar a largura das colunas (`sortable`, `selectable`, `resizableColumns`)

### Alterado

- Teste de IA: `Stack` é Estável, com 9 de 9 numa rodada às cegas de nove pedidos escritos para ele e nunca mostrados em lugar nenhum. Todas as telas foram montadas com `Stack`.
- A paridade com o celular por API passa de 117 para 125 famílias iguais de 191, com 44 que diferem e 22 só da web. Das 44, 26 têm prop, valor, exigência ou componente próprio de um lado, e 18 diferem só em props que um lado herda do elemento HTML ou do React Native, como `required` e `minLength` nos campos da web. O `DataGrid` está entre as 26: `resizableColumns` e `onColumnResize` são só da web. Antes desta versão eram 34 e 18.

### Corrigido

- Catálogo de IA: a ficha do `LocaleProvider` no `Refy component` começava pelo import de três idiomas de `@refy-design/web`, com `locale` obrigatório, que o `refy check` recusa com idioma fixo. Agora começa pelo import de um idioma de `@refy-design/web/locales/pt`, onde `locale` é opcional, e guarda o outro em `switchingLanguagesImport`.
- Exemplos de `AccessibilityPanel`, `DateInput`, `ReferenceRange`, `TimePicker`, `Timer`, `UptimeBar` e `WeekCalendar` que o `refy check` recusava: usavam o `LocaleProvider` de três idiomas com idioma fixo. Agora importam os provedores de um idioma de `@refy-design/web/locales/pt` e `/locales/es`, e o inglês não precisa de nenhum.
- Exemplos de `AppShell`, `BottomNav`, `Card`, `Chip` e `StickyFooter` que o `refy check` recusava: tamanho de fonte, cor e fundo soltos, e `h1`/`h3` soltos. Agora usam `PageHeader`, `SectionHeader`, `CardHeader`, `Stat`, `Input` e `ThemeProvider`, como uma tela deve usar.
- Exemplos de `Button`, `Coverflow`, `FilterBar`, `MiniPlayer` e `TableOfContents` que o `refy check` recusava: tamanho de fonte, cor, borda e fundo soltos, e `h2`/`h3` soltos. Agora usam `PageHeader`, `SectionHeader`, `Card`, `CardHeader` e `Badge`.
- Exemplos de `AccessibilityPanel`, `CompareSlider`, `Drawer`, `EmojiPicker`, `HoverCard`, `Masonry`, `PresenceAvatars`, `SettingsSubnav`, `Table`, `Timeline` e `VoiceRecorder` que o `refy check` recusava: tamanho de fonte, cor e fundo soltos, um `h1` solto, um botão cru e imagens sem `loading`.
- Os últimos 88 exemplos de ficha que o `refy check` recusava, em 58 famílias de `AspectRatio` a `WorkspaceSwitcher`: tamanho de fonte, cor, borda e fundo soltos, `h2`/`h3` soltos, botões e caixas de seleção crus e imagens sem `loading`. Agora usam `SectionHeader`, `CardHeader`, `Card`, `Badge`, `Button`, `Checkbox`, `Avatar` e `ThemeProvider`. Nenhum dos 932 exemplos falha no `refy check`, e o build da documentação recusa um novo.

## [1.33.0] - 2026-12-26

Celular: `@refy-design/mobile` vai para 1.19.0 com o `Stack`.

### Adicionado

- `Stack`, na web e no celular: põe os filhos numa linha, vertical ou horizontal, com o espaço entre eles tirado da escala do tema (`gap` de `xs` a `xl`, com os mesmos degraus `sm`, `md` e `lg` do Masonry), mais `align`, `justify` e `wrap`. Na web, `as` troca a tag, e com `ul` a lista fica sem marcador nem recuo. Fica fora do A2UI, onde `Row` e `Column` já fazem isso. Beta, ainda não medido.

### Alterado

- Catálogo de IA: `Refy component` e `refy_component` devolvem `pageRules` com cada família, a lista curta de regras de toda tela (PageHeader como título da página, sem títulos soltos, cor e tipo do tema, LocaleProvider, sem controles crus), tirada da seção "Regras de toda tela" do `ai/instructions.md`. A sessão que lia só o arquivo da família não as via: em duas rodadas cegas do teste de IA, uma sessão do `Toast` em três abriu a página com `h1` solto. Acrescenta 811 bytes a cada resposta.
- `Toast` continua Estável. Duas rodadas às cegas do teste de IA deram 6 de 9: uma sessão em três escreveu um `h1` solto como título da página em todas as telas. Uma rodada de confirmação com 9 telas novas, depois que as `pageRules` entraram na resposta do `Refy component`, não teve erro. Sessões repetidas somam à primeira e não a substituem.

### Corrigido

- Docs: as páginas de `IconButton`, `Toast`, `ImageGallery` e `AlertDialog` respondem o que uma rodada cega do teste de IA perguntou. Formato que liga e desliga vai no `ToggleGroup`; a ação do aviso o fecha e chama `onDismiss`; o visor da galeria tem o próprio botão de fechar; e o `AlertDialog` mostra como avisar antes de sair com alterações não salvas.

## [1.32.0] - 2026-12-26

Celular: `@refy-design/mobile` vai para 1.18.1: participante do `VideoCall` sem `video` mostra o Avatar com as iniciais.

### Alterado

- Catálogo de IA: `aiTests` no arquivo de cada família traz só o placar de cada rodada. Os pedidos e os erros do teste ficam na página do componente, então a sessão que lê o catálogo não vê o que o teste vai pedir. Até a 1.31.0 eles apareciam, e as páginas dizem isso. `Ticket`, `ReferenceRange` e `VideoCall` foram medidos de novo com pedidos novos numa rodada cega: 9 de 9 cada no modelo forte.

### Corrigido

- `VideoCall`: os exemplos e o template Teleconsulta não desenham mais um quadro de vídeo de enfeite como `div` com fundo, que o `refy check` recusa. Um participante sem `video` nem `stream` mostra o Avatar com as iniciais, na web e no celular, em vez de um quadro vazio. Achado pelo teste de IA do `VideoCall`: três de nove telas no modelo forte copiaram esse quadro e reprovaram.
- Docs: `Ticket`, `ReferenceRange` e `VideoCall` ganham o teste de IA em português, inglês e espanhol, 9 telas no modelo forte e 9 no leve. A página do `ReferenceRange` diz o que `referenceStatus` recebe e devolve; a do `Ticket` diz que a linha mostra `title` sem rota e não é botão; a do `VideoCall` diz que `micOn` e `cameraOn` já comandam o seu próprio quadro.

## [1.31.0] - 2026-12-26

Celular: `@refy-design/mobile` vai para 1.18.0 com `Ticket`, `ReferenceRange` e `VideoCall`; `@refy-design/a2ui` vai para 0.6.0 com `Ticket` e `ReferenceRange`, 61 peças.

### Adicionado

- `Ticket` (Organismos), na web, no celular e no A2UI: um bilhete só para cartão de embarque, ingresso e passagem de ônibus. Cada hora aparece no fuso do seu lugar, a hora que mudou aparece ao lado da original riscada, campo vazio some, o status tem palavra além da cor, os selos de necessidade especial vêm por último e o código é QR ou a imagem de quem emitiu, com o texto embaixo. Variante `row` para listas. Fontes: o modelo de cartão de embarque do Google Wallet e as semantic tags do Apple Wallet.
- `ReferenceRange` (Moléculas), na web, no celular e no A2UI: valor de exame sobre uma barra com a faixa normal marcada e escrita ("Normal: 70 a 99 mg/dL"), e o status em palavra: Crítico baixo, Baixo, Normal, Alto, Crítico alto. O status sai dos limites ou é forçado; o leitor de tela ouve valor, unidade, status e faixa num medidor só. Fontes: o portal do paciente da Oracle Health e o MyChart.
- `VideoCall` (Organismos), na web e no celular: a tela da chamada de vídeo, sem transmitir vídeo. Recebe um `MediaStream` na web, ou o vídeo pronto, mostra a outra pessoa grande e a própria câmera pequena no canto, nome e ícone de mudo por pessoa, e botões controlados de microfone, câmera e sair, na prévia, na espera, na chamada, reconectando e no fim. Fonte: o guia do paciente para consulta por vídeo do healthdirect.
- Templates Cartão de embarque, Resultado de exame, Teleconsulta, Busca de voos e Avaliações. Resultado de exame mostra o histórico com a faixa normal atrás da linha e os estados carregando, sem resultados, ainda não liberado, fora da faixa e crítico; Teleconsulta cobre acesso à câmera bloqueado, falta de câmera e conexão caindo; Busca de voos liga filtros, ordem, tarifas no calendário e gráfico; Avaliações filtra por estrela e compra verificada, sem barras por estrela.

### Corrigido

- Publicação: cada versão vai para o npm uma vez só. O run do `main` agora pula quando a tag tem run de CI próprio, e dois runs no mesmo commit esperam um pelo outro; na 1.30.0 os dois publicavam e o segundo falhava com 409.

## [1.30.0] - 2026-12-25

Celular: `@refy-design/mobile` vai para 1.17.0 com `onValueChange` em `Input`, `Textarea`, `PhoneInput`, `Switch` e `Checkbox`, os estados aprovado e recusado do `ApprovalWorkbench` e os filtros de nível do `LogViewer`; o `onCheckedChange` continua funcionando; `@refy-design/a2ui` continua na 0.5.0.

### Adicionado

- Os itens do `ApprovalWorkbench` aceitam `state` "approved" e "rejected", que mostram a decisão com marca e tom e contam no andamento como "complete", na web e no celular. As duas sessões de IA do teste combinado escreviam a decisão em `meta`.
- `LogViewer` aceita `levelFilters`, para escolher ou esconder os botões de filtro de nível, e `levelLabels`, para renomeá-los, na web e no celular.
- `Sidebar`: o `icon` de cada item é opcional. Sem ele o item mostra só o rótulo, e a primeira letra do rótulo quando a barra lateral está recolhida aos ícones. Achado pelo teste de IA do `FloatingPanel`: o Refy não tem conjunto de ícones, e duas de três telas com menu lateral falharam pelo ícone que faltava.

### Alterado

- `onValueChange` tem o mesmo nome na web e no celular em `Input`, `Textarea`, `PhoneInput`, `Switch` e `Checkbox`, e faz parte do contrato comum deles. No celular, `onChangeText` continua valendo e `onCheckedChange` segue aceito até a próxima versão maior; com os dois nomes, o celular chama só o antigo.
- A paridade com o celular passa a ser medida pela API: uma família difere quando um lado aceita uma prop ou um valor que o outro recusa, sem contar o que é da plataforma (`onPress` e `onClick`, `style` e `className`, `href`) nem nomes antigos. Contam todos os componentes da família, o tipo de cada valor, o que cada valor de `type` aceita, as props herdadas que carregam dado (`value`, `defaultValue`, `placeholder`, `maxLength`, `minLength`, `required`, `disabled`) e as props que cada lado exige, com os nomes de cada lado (o `RadioGroup` da web exige `name`). Por essa medida, 113 das 187 famílias têm a mesma API na web e no celular, 52 diferem e 22 são só da web, o mesmo que antes desta versão. Os cinco campos desta versão perdem a diferença de retorno e ainda diferem: `Input`, `Textarea` e `PhoneInput` porque a web também aceita número ou lista em `value`, além de `minLength` e `required`; `Switch` e `Checkbox` pelas props do `<input>` da web. A conta anterior (14 iguais) tratava toda nota da lista de divergências como diferença.
- Docs: `JsonTreeView` e `FloatingPanel` ganham o teste com IA em português, inglês e espanhol, 9 telas no modelo forte e 9 no leve. A página do `JsonTreeView` diz que a raiz não é linha, o que acontece com o item escolhido quando `data` muda e como passar um valor com tipo `unknown`.

### Obsoleto

- `Switch` e `Checkbox` do celular: `onCheckedChange`. Use `onValueChange`.

### Corrigido

- `refy check` não aponta mais h2 a h6 dentro do `Prose` como título solto: o `Prose` dá a eles a tipografia do tema.

## [1.29.0] - 2026-12-25

Celular: `@refy-design/mobile` vai para 1.16.0 com o `JsonTreeView` e o leitor de tela lendo o `meta` da linha do `TreeView`; `@refy-design/a2ui` continua na 0.5.0; o `FloatingPanel` é só da web.

### Adicionado

- `JsonTreeView` (Organismos): um valor JSON como árvore que abre e fecha, sobre o `TreeView` e com o mesmo teclado. Cada linha mostra chave e valor com a cor do tipo, objeto e lista mostram quantos itens têm, e uma barra mostra o caminho do item escolhido em JavaScript ou JSON Pointer, com um botão para copiá-lo. Mesma API no celular, onde o app copia com `onCopy`.
- `FloatingPanel` (Organismos): janela solta sobre a página que se arrasta pelo título, muda de tamanho pelo canto, minimiza e fecha, e fica sempre dentro da janela do navegador. É um diálogo não modal, então o foco não fica preso; o menu Mover e redimensionar tem lugares prontos, Maior, Menor e as setas do teclado, e nada exige arrastar. Só web.

### Corrigido

- `TreeView` do celular: o leitor de tela ouve o `meta` da linha (tamanho, contagem, valor), como na web.
- `Marquee` do `@refy-design/web/motion`: um botão de pausa aparece no foco do teclado, e um toque na faixa, fora de link ou botão, para e solta. Uma faixa só de logos ou de texto não tinha onde focar, então quem usa teclado ou toque não conseguia pausar.

## [1.28.0] - 2026-12-25

Celular: `@refy-design/mobile` continua na 1.15.0 e `@refy-design/a2ui` na 0.5.0; os dois templates são só da web.

### Adicionado

- Template `contract-01` (Assinar contrato): resumo do contrato de aluguel, o texto inteiro numa caixa que rola, a confirmação de leitura, o `SignaturePad` desenhado ou digitado e um botão Assinar que diz o que falta; depois de assinar, o recibo com data e hora.
- Template `focus-01` (Foco): foco ou pausa e a duração em `Segmented`, um `Timer` em contagem regressiva e a lista do dia ao lado; o fim do foco conta a sessão e troca para a pausa. No celular, a lista fica embaixo do timer.

## [1.27.0] - 2026-12-25

Celular: `@refy-design/mobile` continua na 1.15.0 e `@refy-design/a2ui` na 0.5.0.

### Adicionado

- O `refy check` recusa página cujo `index.html` declara idioma que não é o inglês quando nenhum arquivo monta `LocaleProvider` e há na tela uma peça do Refy com texto próprio (`locale-missing`): rótulos e nomes para leitor de tela saíam em inglês numa página em português.
- `SiteHeader` traz o link "Pular para o conteúdo" antes do cabeçalho, escondido até receber foco, que leva ao elemento de `mainId` ou ao primeiro `<main>` (`skipLink={false}` desliga). O `refy check` recusa link de pular escrito à mão em projeto que usa `SiteHeader` (`skip-link-duplicate`): o feito à mão ficava por cima da marca e reprovava a área de toque.
- `CardHeader` e `EmptyState` aceitam `titleAs` (`h2`, `h3`, `h4`).

### Alterado

- A contagem do `CardHeader` e o ponto do `Badge` seguem o canto do `Badge` (`--badge-radius`, depois `--control-group-radius`): no tema padrão a contagem era pílula ao lado de etiquetas em retângulo arredondado.
- O `ai/instructions.md` diz as peças da página de detalhe de um registro num painel: `Breadcrumb`, `PageHeader`, `KeyValueList` e `Table` para o histórico, com `BarChart` para valor por mês e `DateInput` para datas.
- `CardHeader` e `EmptyState` usam `h2` no título por padrão (antes, `h3` e `h4` fixos), e o título nunca pula nível logo abaixo do `h1` da página. O visual não muda.

### Corrigido

- `Table` mais larga que o contêiner (`minTableWidth`) vira região focável com nome, e o teclado alcança as colunas escondidas; antes, o axe acusava `scrollable-region-focusable`. Sem rolagem, não ganha parada de foco.
- Marca só em texto no `SiteHeader` mantém área de toque de 24 px.
- Título ou região que só recebe foco por script (`tabIndex={-1}`, sem papel), como o `PageHeader` que recebe o foco depois de trocar de rota, não desenha mais o contorno de foco; antes, toda página de painel abria com uma caixa em volta do título. Controles e `role="alert"` mantêm o contorno.
- `Card` dentro de grade ou flex não cresce mais além da coluna por causa de conteúdo largo: uma `Table` com `minTableWidth` dentro dele rola de lado, como rola fora. Um painel num celular de 390 px abria com 604 px de largura.

## [1.26.0] - 2026-12-25

Celular: `@refy-design/mobile` continua na 1.15.0 e `@refy-design/a2ui` na 0.5.0; `Figure` é só da web.

### Adicionado

- `@refy-design/web/locales/pt` e `@refy-design/web/locales/es`: o mesmo `LocaleProvider`, preso a um idioma. Site de um idioma leva um dicionário em vez de três, cerca de 21 kB comprimidos a menos. O `LocaleProvider` de `@refy-design/web` continua trazendo en, pt e es, para quem troca de idioma na tela.
- `refy-agent theme <nome> <cor>` imprime o tema do mesmo gerador do `refy_theme_generate`, e a IA deixa de derivar fundo, tinta e linha à mão.
- `refy-agent check` recusa `h1` solto (o título da página é `Hero` ou `PageHeader`), `h2` a `h6` soltos (`SectionHeader`, `CardHeader` ou a prop de título), fundo pintado com token no CSS da página, `img` sem `loading` e `LocaleProvider` de três idiomas com `locale` fixo.
- `refy-agent check` recusa cor de texto com token abaixo de 4,5:1 sobre `--bg` e `--surface` (`text-contrast`) e, sem `--theme`, acha o tema sozinho em `theme.json`, `src/tema.json` ou `src/theme.json`.
- `refy-agent check` recusa tema cujo modo claro deixa `--bg`, `--surface`, `--ink-1` a `--ink-3`, `--line`, `--primary` ou `--on-primary` para o tema padrão (`theme-incomplete`).
- `refy-agent check` recusa rotas do React Router quando nenhum arquivo checado monta um roteador (`router-missing`): a página compila e abre em branco.
- `refy_translate` mostra as partes da tela à pessoa antes de montar: `show` é uma lista em markdown, em português, inglês e espanhol, com cada parte nas palavras da pessoa, a forma (cartões lado a lado, lista em linhas, formulário) e o link da prévia quando a peça está decidida; no Claude e no ChatGPT a ferramenta também desenha um rascunho da tela dentro da conversa, uma faixa por parte, pelo recurso MCP Apps `ui://refy/screen-parts.html`, com a imagem de cada peça. Cada opção de uma dúvida também traz `image`. O site publica as imagens das 184 famílias e dos 51 templates em `refy.design/previews/`.
- `Figure` (Moléculas): imagem ou gráfico com `<figcaption>` de verdade. Dentro do `Prose`, `span="wide"` ocupa a coluna inteira e `span="bleed"` a tela inteira, enquanto o texto fica na medida; com `narrow="scroll"`, a figura estreita mantém a imagem mais larga que a coluna (`--figure-scroll-width`, 182% por padrão) e rola na horizontal de borda a borda, numa área que o teclado alcança e que leva o nome da legenda. Só na web: no celular é layout do app. Obrigado a @viniciuscoimbra pelo pedido (#22).

### Alterado

- Os temas gerados mantêm `--ink-4` em 4,5:1 sobre `--surface-2`, no claro e no escuro. Vinte componentes usam essa cor em texto pequeno, e o título de seção da `Sidebar` saía com 3,93:1.
- `Stat`: a unidade segue a escala de texto do tema em cada tamanho, em vez de 0,55 do valor.
- Dentro do `ThemeProvider`, link sem classe herda a cor em volta e ganha sublinhado, em vez do azul do navegador, quando o app não importa `global.css`.
- `refy_search` e `Refy catalog <necessidade>`: a resposta de tela inteira traz `firstQuestion`, a primeira pergunta à pessoa em português, inglês e espanhol, com as partes que a tela vai ter e a pergunta do que falta ou sobra; com a leitura, `refy_translate` pede ao agente que confirme as partes antes das dúvidas. Antes, o agente perguntava de cor e idioma e a pessoa só descobria no fim que faltava uma parte que ela queria.

## [1.25.0] - 2026-12-24

Celular: `@refy-design/mobile` vai para 1.15.0 com `Switch` e `Checkbox` aceitando o rótulo como children; `@refy-design/a2ui` continua na 0.5.0.

### Adicionado

- `refy_translate` (MCP e CLI `Refy translate`): lê um site público, um HTML renderizado ou uma tela descrita em palavras e diz, região por região, o que o Refy usa ali: um template inteiro, uma família pronta, uma composição, a família mais próxima para estender com o que se perde, ou uma falta. Compara pelo comportamento, não pelo nome: select com busca vira `Combobox`, campo com rótulo de telefone vira `PhoneInput`, campo de CPF aparece como falta. Para uma tela descrita em palavras, ele primeiro pede a leitura do próprio agente (os 51 templates e as famílias candidatas por região, em formato fechado) e devolve a montagem quando essa leitura volta: a peça do agente vence onde a regra só casou palavras, a da regra vence onde há evidência escrita (moldura, campo, HTML observado), e a divergência volta como pergunta nas palavras da pessoa, com o link da prévia de cada opção. A CLI recebe a leitura em `--reading`, em arquivo ou em JSON na própria linha.
- `refy_template` (MCP e CLI `Refy template`): os 51 templates do site entram no catálogo da IA (`ai/catalog.json` e `ai/templates/`) com as famílias, e `refy_search` devolve o template quando a necessidade é uma tela inteira (comprovante Pix, checkout, quadro de tarefas, agendamento).

### Alterado

- `refy_search` entende depoimentos, FAQ, preços, equipe, WhatsApp, extrato, saldo, Pix copia e cola, antes e depois, cartão de crédito e vendas em português, espanhol e inglês; antes, "depoimentos" e "CPF" voltavam vazios e FAQ levava a `Questionnaire`.
- `refy_search` e `Refy catalog <necessidade>`: quando a necessidade é uma tela inteira (um tipo de página, três partes ou um template citado pelo título), a resposta traz o pedido de leitura do `refy_translate` e o comando de uma linha para enviá-la. Antes, um modelo barato chamava a busca em toda tela e nunca o tradutor.
- `refy check` avisa `page-without-translate`, sem reprovar, quando um arquivo monta uma página inteira (moldura de site ou de app, ou oito famílias), para o agente compará-la com `Refy translate`.
- `refy check` recusa `font-family` e `font-size` apontados para token do tema numa página (`typography-local`): o texto vai para o componente que cuida dele (`Hero`, `SectionHeader`, `PageHeader`, `Card`, `Stat`), e família e escala mudam no tema. O `ai/instructions.md` manda o agente importar `fonts.css` e titular com `Hero`, `PageHeader`, `SectionHeader` ou `CardHeader`.

### Corrigido

- `Switch` e `Checkbox` também aceitam o rótulo como children: `<Switch checked onValueChange={setOnly}>Gluten free</Switch>` passava na checagem de tipos e derrubava a página com o erro #137 do React, porque o texto ia para o `<input>`, que não aceita filhos. Web e celular. O `refy check` agora recusa children em `Input`, `NumberInput`, `PasswordInput`, `PhoneInput`, `TagsInput`, `TimePicker`, `Combobox` e `Multiselect` e os descarta em tempo de execução; `children` nesses campos está obsoleto e sai na 2.0.0.

## [1.24.0] - 2026-12-24

Celular: o `@refy-design/mobile` vai para 1.14.0 com `Timer`, `DateInput`, `SignaturePad` e o aviso de Copiado do `Input`; o `@refy-design/a2ui` fica em 0.5.0.

### Adicionado

- `Timer` (Moléculas): cronômetro ou contagem regressiva que a pessoa inicia, pausa e zera, com voltas no cronômetro. Conta pelo relógio, então uma aba em segundo plano ou um celular que dormiu mostra o tempo certo quando volta; `startedAt` faz ele correr desde um horário que já começou, como um pedido na cozinha. O leitor de tela ouve o início, a pausa com o tempo que falta, cada minuto cheio, cada volta e o fim, nunca cada segundo. Web e celular.
- `DateInput` (Átomos): data digitada em campos de dia, mês e ano, na ordem do idioma, que passa sozinha para o próximo campo e aceita a data colada. `value` é "AAAA-MM-DD" lido no horário local; o erro diz se a data não existe ou se está antes ou depois de `min` e `max`, e espera o ano completo. Web e celular.
- `SignaturePad` (Moléculas): área para assinar com o dedo, a caneta ou o mouse, com linha de base, o nome de quem assina, Desfazer e Limpar, e "Digitar o nome" para quem usa teclado e leitor de tela. O valor é o mesmo na web e no celular, e `signatureToSvg` transforma ele num SVG para guardar ou enviar.
- Template "Pix" (`pix-01`): o código do `PixBlock` ganha `variant="charge"`, o Pix copia e cola de uma cobrança: o QR Code e o código num `Input` só de leitura com `copyable`.
- `SiteHeader` (Organismos): cabeçalho de site público, feito com `NavigationMenu` e `Drawer`: logo que leva ao início, links, uma ação que fica na barra em qualquer largura e, na tela estreita, os links numa gaveta atrás do botão Menu. `tone="brand"` pinta a barra na cor da marca. O cabeçalho mede o próprio fundo e mostra o logo feito para ele (`logo` ou `logoInverse`); só com o outro, o logo de imagem vai sobre uma placa do tom contrário, e o logo claro não some mais na barra clara. Só web: no app, a navegação vem do roteador.
- `Section` ganha `width`: `content` (72rem) para texto e formulário, `wide` (90rem) para grade e galeria, `full` de ponta a ponta, lidos do tema (`--section-width-content`, `--section-width-wide`). Com ela, nenhuma página escreve o próprio contêiner com max-width; o padrão `auto` mantém a largura de hoje.

### Alterado

- O `Input` com `copyable` mostra "Copiado" ao lado do botão por 2 segundos, e o leitor de tela ouve o aviso; copiar de novo dentro dos 2 segundos recomeça a contagem. O `Input` do celular faz o mesmo com `announceForAccessibility`.
- `Countdown`: as caixas do `variant="boxes"` mantêm a mesma largura quando a fonte do tema chega, então o timer não pula mais ao carregar. As caixas ficaram um pouco mais largas.
- Site: as páginas Para IAs (MCP, Plugin, CLI, A2UI e Design system agêntico) baixam quando abertas, não junto com a home. O JavaScript da primeira carga da home foi de 256,6 kB para 241,9 kB gzip.

### Corrigido

- Tema Vidro: num navegador sem placa de vídeo (WebGL desenhado por software, como nas máquinas de CI), o tema passa a usar o visual de CSS em vez de redesenhar a página, o que a prendia por segundos. Abrir um template com Vidro nesse caso caiu de 4,2 s para 1,6 s.

## [1.23.0] - 2026-12-24

Mobile: o `@refy-design/mobile` vai para a 1.13.0 com o `ModifierGroup` (a 1.12.0 está só na tag pública 1.22.0, que não chegou ao npm), e o `@refy-design/a2ui` vai para a 0.5.0 com as 16 peças novas.

### Adicionado

- `ModifierGroup` (Moléculas): adicionais de um item do cardápio, como nos apps de delivery. Um grupo por pergunta com a regra sob o nome ("Obrigatório · escolha 1", "Escolha até 2 · 2 grátis"); rádios, caixas de seleção ou contadores de quantidade vêm de `min`, `max` e do `max` de cada opção. Opções esgotadas recebem o foco mas não podem ser escolhidas, uma opção escolhida pode abrir grupos dentro dela e `freeCount` deixa grátis as unidades mais baratas. Funções puras dão à tela o preço dos adicionais e os grupos obrigatórios que faltam. Mesma API no `@refy-design/mobile`. Beta: o teste com IA ainda não foi medido.
- Template "Item com adicionais" (`menu-item-01`, Loja): obrigatórios primeiro, total com adicionais vezes a quantidade, e Adicionar rola até o primeiro grupo com problema e põe o foco nele. Estados carregando e esgotado.
- `TableOfContents`: `orientation="horizontal"` transforma o trilho numa faixa que rola de lado, gruda no topo com `sticky` e traz a seção ativa para a vista, como a barra de categorias de um cardápio no celular. Mesmo scrollspy e `aria-current="location"`. Só na web, como antes. Volta a Beta, porque a API mudou.
- Template "Pix" (`pix-01`, Conta): enviar um Pix como o Banco Central pede, com um só campo para qualquer chave, quem recebe com nome completo e CPF mascarado e sem agência nem conta, conferência que pode agendar, senha ou biometria e os textos de erro do Banco Central; saldo insuficiente só no fim.
- Template "Comprovante Pix" (`pix-receipt-01`, Conta): confirmado, agendado ou em análise, com quem pagou e quem recebeu, valor, descrição, o EndToEndID com botão de copiar e a hora com segundos no horário de Brasília. Só o botão Compartilhar.
- Template "Cardápio" (`menu-01`, Loja): capa da loja, busca, uma seção por categoria e a sacola no rodapé; as categorias são um trilho lateral na tela larga e uma faixa fixa no celular. Categoria esgotada some; busca vazia, loja fechada e carregamento têm estado próprio.
- A2UI: `@refy-design/a2ui` ganha 16 peças de 12 famílias que já existem na web e no celular: Stat, LineChart, AreaChart, BarChart, DonutChart, Sparkline, Avatar, GeoAreaPicker, Rating, KeyValueList, EntityCard, ProgressBar, Table, DeliveryTracker, ImageGallery e InstallmentPicker, com o mesmo JSON nas duas. O que o componente recebe como função vira dado: os gráficos e as colunas da Table recebem `format`, opções do `Intl.NumberFormat`; o clique na linha da Table grava o id da linha em `selected` e manda `action`; cada ação do EntityCard é `{label, action}`; os slots `chart` do Stat e `map` do GeoAreaPicker recebem o id de outra peça. Rating, InstallmentPicker e GeoAreaPicker gravam a escolha pelo `{"@path"}`.
- Docs: `PaymentCardInput` fica fora do catálogo A2UI porque número e CVC do cartão não podem passar pelo modelo de dados do agente; a ficha (em português, inglês e espanhol) e o README do pacote dizem isso e indicam no lugar a ação "Pagar com cartão": um `Button` com um evento que o app trata abrindo o próprio campo de cartão.

### Alterado

- Publicação: o site só sobe quando o npm já serve a mesma versão. `promote.mjs publicar` agora só envia; `promote.mjs site X` confere `npm view @refy-design/web@X` antes do deploy, e o mesmo comando com uma versão anterior volta o site para ela.

### Corrigido

- 1.22.0 não chegou ao npm: no CI público, que roda o Chromium no Linux sem GPU, o Tema Vidro redesenha a prévia quando a janela do teste cresce e prende a página por segundos, e os testes do bento-01 estouraram a espera de 5 s. Os testes agora crescem a janela antes de esperar e aguardam a página acalmar; o conserto no próprio Tema Vidro vem numa versão seguinte. Tudo da 1.22.0 (web) e do mobile 1.12.0 está na 1.23.0 e no mobile 1.13.0.

## [1.22.0] - 2026-12-23

Mobile: `@refy-design/mobile` acompanha na 1.12.0 com as mudanças desta versão que valem no celular (as mesmas props da web onde elas existem lá), e `@refy-design/a2ui` fica na 0.4.0.

### Adicionado

- Editor de tema: Começar de uma cor recebe a cor da marca e monta o modo claro e o escuro de uma vez (superfícies, texto, ação principal, linhas e as oito séries de gráfico), com o mesmo gerador e o contraste medido do `refy_theme_generate`, no Playground e no painel Personalizar do site.
- Docs: os Fundamentos ganham a página Direção de escrita em português, inglês e espanhol: como ligar a leitura da direita para a esquerda com `dir="rtl"` ou `Direction`, os mesmos componentes lado a lado nas duas direções, o que espelha, o que ainda não espelha (Slider, Range e o Switch do Material vidro) e as propriedades lógicas de CSS para usar na sua tela.
- Storybook: um controle na barra troca qualquer história entre esquerda para a direita e direita para a esquerda.
- `AccessibilityPanel` (Organismos): conforto de leitura para a página inteira além do piso WCAG: tamanho do texto, espaçamento do WCAG 1.4.12, fonte legível, alinhamento à esquerda, alto contraste, tons de cinza, saturação, cores invertidas, modo leitura, menos movimento e leitura em voz alta com a voz do próprio navegador, mais perfis para baixa visão, daltonismo, TDAH e leitura confortável. Tudo começa desligado, segue o tema e fica salvo no navegador; `comfortBootScript()` no `<head>` aplica antes da primeira pintura. Só na web: no celular esses ajustes são do sistema. Obrigado a @iosbilario pela proposta do pacote de acessibilidade (#21).
- `AccessibilityPanel`: Libras sob demanda com `vlibras`. A opção abre o VLibras, o tradutor de português para Libras do governo federal, baixado de vlibras.gov.br só quando a pessoa escolhe, nunca antes; `{ src }` carrega uma cópia sua. Obrigado a @iosbilario (#21).
- Docs: a página Acessibilidade dos Fundamentos ganha um checklist WCAG 2.2 AA (cada critério, o que o Refy faz e o que fica com você, com a ABNT NBR 17225 na mesma base) e um modelo de declaração de acessibilidade, em português, inglês e espanhol. O Refy ajuda o site a ficar conforme; quem declara a conformidade é o dono do site.
- Docs: a página Acessibilidade dos Fundamentos ganha a seção Painel de conforto em português, inglês e espanhol.
- `onValueChange` nos sete campos que desenham um controle nativo (`Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `PhoneInput`, `PostalCodeInput`): recebe o valor (um `string`, ou um `boolean` no `Checkbox` e no `Switch`), como o `onChange` dos outros campos. O `onChange` deles continua recebendo o evento nativo.
- `tone: "danger"` nos itens do `Menu`, nas opções do `SplitButton` e nas ações do `FabMenu`, o mesmo nome que `Badge`, `Callout` e `BulkActionBar` usam, na web e no celular.
- `Card` aceita `padding="lg"` e `Accordion` aceita `size="md"` (o mesmo que `"default"`), e os dois seguem a escala `sm`, `md`, `lg` das outras famílias, na web e no celular.
- Docs: toda ficha de componente ganha a seção Tipos em português, inglês e espanhol, com os campos ou os valores aceitos de cada tipo que as propriedades citam (320 tipos em 128 famílias, como `TabItem`, `MenuEntry` e `BadgeTone`). `ai/components/*.json` e `refy_component` levam os tipos em `types`.
- Kit de IA: `ThemeProvider` e `LocaleProvider` ganham props e tipos em `ai/providers.json`, e `Refy component` e `refy_component` respondem por eles.
- `Modal` aceita `onOpenChange`, que recebe `false` ao fechar, o mesmo nome que `AlertDialog`, `Drawer` e `Popover` usam, na web e no celular. `onClose` continua funcionando e passa a ser opcional.
- `Table` aceita `selectable`, `selectedKeys`, `onSelectionChange` e `rowTone`, na web e no celular: uma caixa de marcar por linha, com a do cabeçalho marcando todas as linhas filtradas, e um tom que pinta a linha inteira. As seis sessões de IA que montaram tabela no teste do lote 2 relataram a falta de seleção e de destaque da linha.
- `Checkbox` aceita `indeterminate`, para um "Selecionar todos" com só parte dos itens marcados: desenha um traço e o leitor de tela ouve "misto", na web e no celular. No teste de IA, as seis telas de "Selecionar todos" mexiam no DOM à mão para chegar nisso.
- `Checkbox` aceita `error`, como os outros campos: o texto aparece abaixo do rótulo e a caixa fica marcada como inválida, na web e no celular.
- `AlertDialog` aceita `confirmDisabled`, que deixa o botão de confirmar desligado até uma condição valer, como digitar o nome do projeto, na web e no celular. No teste de IA, as três telas do Sonnet desse caso trocavam o `AlertDialog` pelo `Modal`.
- `Select` aceita `placeholder` na web, como no celular: uma primeira opção vazia que pede a escolha e que o `required` recusa.
- `DatePicker` aceita `isDateDisabled`, como o `Calendar`: fins de semana, feriados ou dias esgotados não podem ser escolhidos, na web e no celular. No teste de IA, toda sessão que precisava pular fins de semana trocou o `DatePicker` pelo `Calendar`.
- `FileUpload` aceita `maxFiles`, que limita a lista e diz o limite quando uma seleção passa dele, e `fileProgress`, uma barra de progresso por arquivo durante o envio, na web e no celular.
- `Textarea` aceita `showCount`: o contador embaixo do campo mostra os caracteres digitados, e o limite quando há `maxLength` (`42/280`), na web e no celular.
- `ProgressBar` aceita `label`, o texto acima da barra que também a nomeia para leitores de tela, e `showValue`, a porcentagem à direita, na web e no celular.
- `SettingsSubnav` aceita `onChange` e `defaultActiveHref`, para trocar de seção numa tela sem rotas: o clique marca o item e devolve o `href`, na web e no celular.
- `PostalCodeInput` aceita `label`, `hint`, `required` e `id`, como os outros campos, na web e no celular (`id` na web). As duas sessões de IA do teste combinado o embrulharam num `div` pra ligar um resumo de erros a ele.
- As opções do `Multiselect` aceitam `avatar` e `description`, como no `Combobox`, pra escolher pessoas; a busca também lê a descrição, na web e no celular.
- `GuestPicker` aceita linhas do app, como quartos: qualquer outro `id` em `categories`, com `label` e `unit`. Elas não contam como hóspede nem pedem adulto (`needsAdult`), na web e no celular.
- `ButtonGroup` aceita `selection="none"` pra ações avulsas, como Desfazer e Refazer, sem botão ativo e sem `aria-pressed`, na web e no celular.
- `MaskedValue` aceita `copyable` e `onCopy`: um botão de copiar ao lado do olho que copia o valor real mesmo oculto, na web e no celular (no celular o app copia em `onCopy`).
- Os itens de menu aceitam `description`, uma segunda linha embaixo do nome, no `Menu`, no `NavigationMenu`, no `ContextMenu` e nas outras famílias que recebem `MenuEntry`, na web e no celular.
- `Topbar` aceita `composition="plain"`, uma barra sem busca, abas ou segmentos.
- `AppShell` aceita `bottomNav`: uma barra mostrada embaixo com 720 px ou menos, no lugar do Sidebar.
- `Fab` e `FabMenu` aceitam `placement` (`bottom-end`, `bottom-start`), que prende o botão num canto de baixo da tela acima da área segura, na web e no celular.
- `Button` aceita `variant="link"`: só texto na cor de ação, sem fundo, borda ou altura de controle, pra um "Ver tudo" no fim de um cabeçalho, na web e no celular. As duas sessões de IA do teste combinado usaram `ghost` pra isso.
- `PlanCard` aceita `media`, uma foto ou capa encostada no topo do cartão, na web e no celular.
- `Countdown` aceita `format="dhm"`, sem segundos, com os minutos arredondados pra cima, na web e no celular.
- `ToastRegion` aceita `position="bottom-center"` e `"top-center"`, na web e no celular.
- `UsageMeter` aceita `display="percent"`, que escreve só a parte do limite, como "42%" pra carga de CPU, na web e no celular.
- `DangerZoneRow` aceita `actionVariant="secondary"` pra uma ação que se desfaz, como Arquivar, ao lado de um Excluir, na web e no celular.
- `SetupChecklist` aceita `countMode="remaining"`, que conta os passos que faltam ("Faltam 3 de 5") em vez dos concluídos, na web e no celular.
- `IntentComposer` aceita `rows` e `submitOnEnter` pra caixa compacta de um chat: Enter envia e Shift+Enter quebra a linha, na web e no celular. As duas sessões de IA do teste combinado montaram a caixa de chat na mão.
- `Message` aceita `footer`, pra Reactions ou ações embaixo do balão, alinhadas a ele, na web e no celular.
- Os passos do `Trace` aceitam `content`, conteúdo livre como uma lista de arquivos ou links, e `detailLanguage` pro `detail`, que agora é opcional, na web e no celular.
- `LogViewer` aceita `onLineSelect` e `selectedLine`, pra escolher uma linha e mostrar o detalhe ao lado do log, na web e no celular.
- `InlineEdit` aceita `activateOn="doubleClick"`, pra uma célula de tabela em que um clique seleciona a linha, na web e no celular.
- `KeyValueEditor` aceita `keyLabel`, `valueLabel`, `addLabel`, `keyPlaceholder` e `valuePlaceholder`, pra pares que não são variáveis, como metadados de arquivo, na web e no celular.
- `AudioPlayer` aceita `playbackRates`, um botão de velocidade, e `playing`, `onPlayingChange` e `onTimeUpdate`, pra espelhar num MiniPlayer, na web e no celular. As duas sessões de IA do teste combinado mexeram no `<audio>` interno pra isso.
- `Modal` aceita `fullScreen`, pra uma foto ou um vídeo em tela inteira, na web e no celular.
- `EntityCard` aceita `imageShape="avatar"` e `"logo"`, uma foto redonda pequena ou um logo quadrado acima do título no lugar da capa, na web e no celular.
- `CommentThread` aceita `resolved` e `onResolvedChange`: "Resolver" e "Reabrir", e uma conversa resolvida não aceita respostas novas, na web e no celular.
- `DeliveryTracker` aceita `stageTimeFormat`, para mostrar a data junto da hora de cada etapa numa entrega de vários dias, na web e no celular.
- `Matrix2x2` aceita `showLabels`, que escreve cada nome ao lado do seu ponto, na web e no celular. As duas sessões de IA do teste combinado mantinham uma lista à parte para nomear os pontos.
- `Questionnaire` aceita `value`, `defaultValue` e `onChange`, para guardar um rascunho das respostas e trazê-lo de volta, na web e no celular.
- `SeatMap` aceita `adjacent`, que mantém os lugares de um grupo lado a lado na mesma fileira, na web e no celular.
- `Input` aceita `copyable` e `onCopy`: um botão de copiar no fim do campo, para um link de convite ou uma chave de API, na web e no celular.
- `DecisionDeck` (`SwipeDeck`) e `DecisionActions` (`PropertyActionGroup`) aceitam `actions`, para mostrar só recusar e escolher sem Salvar, e a fila aceita `labels`, na web e no celular. As duas sessões de IA do teste combinado não conseguiam esconder o Salvar.
- `InlineEdit` aceita `headingLevel`, para um título de página editável continuar sendo título, na web e no celular.
- `OverflowList` aceita `readOnly`, para etiquetas: texto simples, e o "+N" lista as escondidas sem ações, na web e no celular.
- `Topbar` aceita `logo`, o logo ou o nome do seu produto no lugar da marca Refy.
- `refy_validate` no servidor local roda o TypeScript do projeto (5 ou 7) na tela e devolve cada erro de tipo em `types.errors`, com linha, código e mensagem, como `.startsWith` num `string | Date`. A conferência do contrato sozinha não via esses erros. O servidor remoto não confere tipos e diz isso em `types.reason`.
- Docs: toda página de componente ganha a seção Teste com IA em português, inglês e espanhol: uma IA monta três pedidos fixos só com o catálogo, três vezes num modelo forte e três num leve, e a tabela mostra data, versão, modelo, telas certas e cada erro. Família sem teste diz que ainda não foi medida; Menu, Input e Agenda são as três primeiras. `refy_component` traz os resultados em `aiTests`. Família nova, ou com API mudada, só fica estável com 9 de 9 telas certas no modelo forte; as 63 famílias que já eram estáveis continuam estáveis até um teste registrado falhar.

### Alterado

- Docs: a ficha do BrandLogo mandava passar a sua marca em `brand`, que só aceita "refy"; agora diz para passar o seu logo em `children`.
- Kit de IA: atributo HTML herdado só aparece na ficha quando é do controle de formulário que o componente desenha. `Button`, `Avatar` e outras famílias que não são campo deixam de listar `value`, `defaultValue` e `onChange`; `Checkbox` e `Switch` listam `checked` e `defaultChecked`, e o `onChange` nativo deles diz para ler `event.target.checked`.
- `PlanCard` não lista mais `children` entre as props: o cartão nunca as mostrava. Use `media` pra uma capa.
- `ContextMenu` não desenha mais moldura tracejada nem espaço interno em volta da área: a área fica do tamanho de `children` e aceita `className` e `style` na web.
- Kit de IA: as páginas de `Input` e `Textarea` listam `maxLength` e `minLength`, e a de `Button` lista `form`; a página do `Sidebar` explica `defaultCollapsed` e o menu de conta padrão, e a do `PlanCard` explica `highlighted` e `highlightLabel`. No teste combinado de IA, as sessões cortaram texto à mão e trocaram um submit por `onClick` porque as páginas não os listavam.
- `Refy catalog` e `Refy search` mostram primeiro as famílias encontradas e por último a lista de coleções, e quem corta a saída fica com a resposta.
- `Callout` aceita aviso sem `title`: o texto de `children` fica sozinho, na web e no celular. Três das 80 telas medidas escreveram assim e não compilavam.
- Direita para a esquerda: o CSS dos componentes passa a usar propriedades lógicas (início e fim em vez de esquerda e direita), então margens, bordas, cantos arredondados, alinhamento de texto e posições espelham com `dir="rtl"`. O `npm run check` reprova qualquer esquerda ou direita física nova no CSS dos componentes sem motivo escrito em `scripts/logical-css-exceptions.json` (22 famílias mantêm uma: eixo de gráfico, posição calculada em JavaScript e props `side="left"`/`"right"`).
- Teclado da direita para a esquerda: em `Tabs`, `Segmented`, `Menubar`, `Calendar`, grupos de `Chip`, `ChoiceCard`, `Rating`, `TreeView`, `WizardStepper` e `DataGrid`, a seta para a esquerda avança e a seta para a direita volta com `dir="rtl"`, como pedem as práticas de autoria do WAI-ARIA; na `TreeView` a seta para a esquerda abre a pasta. O `Switch` desliza a alça para a esquerda quando ligado.
- `Input`: um prefixo como `example.com/` mantém a ordem dos caracteres com `dir="rtl"`.
- Maturidade dos componentes: `Switch` e `ColorField` passam a Estável com os testes de interação novos que rodam o axe; o selo da Docs agora conta 65 famílias estáveis e 114 Beta.

### Obsoleto

- `danger: true` nos itens do `Menu`, nas opções do `SplitButton` e nas ações do `FabMenu`: use `tone: "danger"`. Continua funcionando.

### Corrigido

- `refy check`, `Refy inspect` e `refy_validate` rodam com o TypeScript 7, que o `npm install typescript` instala desde 2026. Antes recusavam rodar e pediam o TypeScript 5.
- `ActivityTimeline` não quebra mais a tela quando o `timestamp` de um evento é texto que não é data ("há 10 min"): mostra o texto como foi escrito, depois dos eventos com data, na web e no celular.
- Docs: a ficha do `Badge` chamava os tons de "warning" e a do `ProgressBar` de "warning" e "danger"; os tipos são `warn` e `critical`. O kit de IA leva os nomes certos.
- Kit de IA: as fichas dos campos listam `required`, `name`, `autoComplete`, `inputMode`, `aria-describedby` e `aria-invalid`, que o guia de formulário pede, e o `Callout` lista `role` e `tabIndex`, que o próprio exemplo de erro usava.
- Kit de IA: o `ai/instructions.md` mandava o Desfazer só para o `Snackbar`, e a ficha do `Toast` o oferecia no toast. Agora o Desfazer vai num `Toast`, ou num `Snackbar` quando a tela decide onde ele fica e quando sai.
- `SortableList` e `Resizable` funcionam sem arrastar (WCAG 2.5.7). No `SortableList`, um toque na alça pega o item e um toque em outra alça solta naquele lugar. No `Resizable`, um toque no divisor o pega e o toque seguinte, em qualquer painel, leva o divisor até ali; `Enter` recolhe o primeiro painel até `min` e devolve o tamanho que ele tinha, como no splitter da APG.
- Rótulo no nome (WCAG 2.5.3): `UserMenu`, `WorkspaceSwitcher`, `Coverflow` e a busca do `Topbar` tiram o nome de texto em vez de `aria-label`, e o nome contém o nome ou rótulo que aparece; as iniciais do avatar e o atalho `⌘K` ficam de fora, lidos como foto da pessoa e como dica. Os botões do `AvatarGroup` dizem o nome inteiro, como antes. O leitor de tela ouve os mesmos nomes de antes. Os chips do `GeoAreaPicker` começam pela palavra do botão, como em "Incluir Vila Clóris na busca". Obrigado a @iosbilario pela proposta do Accessibility Pack (#21).
- Os pontos de foto do `PropertyMedia`, usados também por `PropertyCard` e `SwipeDeck`, têm área de toque de 24 × 24 px (WCAG 2.5.8). O ponto continua desenhado com 8 px; agora os pontos ficam a 24 px um do outro e, com mais de sete fotos, a fileira mostra sete pontos que acompanham a foto atual.
- `ButtonGroup` não define mais `aria-orientation`, que não vale em `role="group"`. `Matrix2x2` é um `group` em vez de `img`, porque os pontos recebem foco.
- `Tabs` com a primeira aba desligada e sem `defaultValue` agora seleciona a primeira aba ligada, e o Tab chega à lista; a parada do Tab nunca cai numa aba desligada.
- `HoverCard` aberto pelo ponteiro agora fecha com Esc, esteja o foco onde estiver (WCAG 1.4.13).
- `Rating`: `Delete` ou `Backspace` limpa a avaliação, como o clique na estrela escolhida já fazia (WCAG 2.1.1), e o `Rating` interativo pequeno (`size="sm"`) tem estrelas de 24 × 24 px para tocar (WCAG 2.5.8); a estrela continua desenhada com 14 px.
- `UsageMeter` em atenção mostra o número em `--weak-ink`: no branco, passou de 2,1:1 para mais de 4,5:1. As casas do `Otp` usam a borda de campo do tema (`--field-border`), como o `Input`.
- Tema Vidro, modo escuro: os rótulos do `Segmented` (novo gancho `--segment-color`) e o texto do `Button` de perigo agora passam de 4,5:1, parados, no hover e pressionados.

## [1.21.0] - 2026-12-22

Mobile: o `@refy-design/mobile` não acompanha e fica na 1.11.0, e o `@refy-design/a2ui` fica na 0.4.0; só web: documentação e catálogo dos agentes, sem mudança nos componentes.

### Adicionado

- Docs: toda ficha de componente mostra um selo de maturidade em português, inglês e espanhol: Estável (63 famílias) ou Beta (116), e no Beta o que falta para ficar estável.
- Docs: toda ficha de componente ganha a seção Tokens do componente em português, inglês e espanhol, com os tokens de tema que levam o nome do componente (53 famílias, o Button com 43) e o padrão de cada um quando o tema não define, como as tabelas de tokens por componente do Carbon e do Polaris.

### Alterado

- A maturidade dos componentes agora é calculada pela evidência em `scripts/maturity-evidence.mjs`: a família é estável (`estavel`) quando tem teste de interação marcado que roda o axe e ficha com como usar e alternativas; senão é Beta (`experimental`), com `gaps` listando o que falta. `ai/catalog.json`, `refy_component` e `refy-agent` trazem os estados novos; antes, todas as famílias estavam em `nao-avaliado`. O `agent:check` reprova quando o registro deixa de bater com a evidência.

## [1.20.0] - 2026-12-21

Mobile: o `@refy-design/mobile` acompanha na 1.11.0 com as mesmas oito famílias e o caminho `./motion`. O `@refy-design/a2ui` vai para a 0.4.0.

### Adicionado

- `WeekCalendar` (Organismos): grade de horas da semana com eventos lado a lado quando se sobrepõem, uma linha na hora atual e arrastar para mover ou esticar um evento em passos, como no Google Calendar. Todo arraste tem par no teclado (setas movem, Shift e setas esticam) e o novo horário é anunciado uma vez.
- `DataGrid` (Organismos): tabela editada célula a célula com as teclas de planilha (setas, Enter ou F2 para editar, Tab, Esc, Delete, Shift e setas para selecionar), copiar e colar várias células como texto separado por tabulação e validação por coluna, como no Airtable e no Google Sheets.
- `LogViewer` (Organismos): log em tempo real com números de linha, níveis em texto e cor, busca com as ocorrências contadas, filtro por nível e um modo de seguir o fim que para quando você rola para cima, como nas páginas de deploy e de CI. Reaproveita o `VirtualList` para milhares de linhas e anuncia os erros novos, não cada linha.
- `KeyValueEditor` (Moléculas): variáveis de ambiente em linhas de chave e valor, com validação da chave, duplicadas marcadas, valores ocultos com o `MaskedValue` e um arquivo .env inteiro colado em linhas.
- `GuestPicker` (Moléculas): adultos, crianças, bebês e pets com um `NumberInput` cada dentro de um `Popover`, limites por grupo e no total e um resumo com plurais no idioma da página, como no Airbnb.
- `PropertyPicker` (Moléculas): status, prioridade, responsável, data e etiquetas editados no lugar, cada um num botão compacto que abre uma lista com busca ou um calendário, com atalhos de teclado, como no Linear.
- `PresenceAvatars` (Moléculas) com `PresenceCursors`: quem está vendo agora, com uma cor fixa por pessoa, ausente mostrado sem depender da cor e o resto numa lista "+N", além de cursores coloridos com nome que o leitor de tela ignora, como no Figma e no Google Docs.
- `ImageCropper` (Organismos): recorte de foto de perfil com arraste, zoom pelo controle deslizante, pela roda ou pinça, teclado completo e um resumo curto ao vivo do zoom e da posição. `cropImage` e `cropImageToDataURL` são exportadas e desenham o recorte num canvas.
- Docs: Padrões ganha Dados e gráficos em português, inglês e espanhol: qual gráfico responde cada pergunta (Table, LineChart, BarChart, DonutChart, AreaChart, Sparkline, D3Chart), números à direita com `align="num"`, ordenação e seleção em lote, as oito cores de série e o que o leitor de tela recebe, com tabela e gráfico de barras vivos com os mesmos dados.
- Docs: Padrões ganha Carregamento e estado vazio e Avisos em português, inglês e espanhol: qual indicador usar em cada espera (Skeleton, Button carregando, ProgressBar, Spinner) e como o leitor de tela ouve, os três tipos de vazio, e qual aviso serve a cada caso (erro no campo, Callout, Toast, Snackbar, AlertDialog, Tooltip) com quanto tempo cada um fica. As mesmas regras vão para o kit de IA.
- Docs: seção Padrões, começando por Formulários e validação em português, inglês e espanhol: estrutura, campo obrigatório e opcional, quando validar, o resumo de erros que recebe o foco ao enviar e erro do servidor, com um formulário vivo. As mesmas regras vão para o kit de IA (`ai/instructions.md`).
- Docs: Fundamentos ganha a página Conteúdo em português, inglês e espanhol: voz, rótulos de botão e link, mensagens de erro, estado vazio, confirmação, datas e números e os textos prontos dos componentes, com uma tabela "em vez de / escreva". As mesmas regras vão para o kit de IA (`ai/instructions.md`), e o agente escreve o texto da interface do mesmo jeito.
- Docs: os Fundamentos ganham a página Estados em português, inglês e espanhol: passar o mouse, foco do teclado, pressionado, selecionado, desabilitado e arrastando, com a aparência de cada um, um Button vivo em cada estado e como o pressionado é medido.
- Docs: os Fundamentos ganham a página Densidade em português, inglês e espanhol: os níveis compacto, padrão e confortável, o valor de cada token em cada nível e quando usar cada um.
- Docs: seção Fundamentos com quatro páginas, Cor, Espaço, Forma e Elevação e camadas, em português, inglês e espanhol. Cada página lista os tokens por papel, diz quando usar cada um e desenha as amostras com o tema em uso; Cor mostra o contraste WCAG medido de cada par que os componentes usam, no claro e no escuro.
- Docs: Fundamentos ganha a página Acessibilidade em português, inglês e espanhol: foco visível, alto contraste do Windows, contraste de cor, teclado, movimento reduzido e o que fica com quem monta a tela.
- Templates `week-01` (Semana), `spreadsheet-01` (Planilha), `deploy-01` (Deploy), `issue-01` (Issue) e `team-chat-01` (Chat de equipe), e a categoria Operações na lista de templates.
- `@refy-design/a2ui` 0.4.0: o catálogo A2UI vai de 36 para 43 peças com WeekCalendar, GuestPicker, DataGrid, PropertyPicker, LogViewer, KeyValueEditor e PresenceAvatars, na web e no React Native. O ImageCropper fica de fora: o resultado útil é o arquivo recortado, que só o app consegue gerar. Pede `@refy-design/web` 1.20 ou mais nova e `@refy-design/mobile` 1.11 ou mais nova.
- `@refy-design/mobile/motion` (caminho opcional, sem dependência nova): as mesmas molas do Material 3 para o `Animated` do React Native, com `Reveal`, `Counter`, `PressScale`, `MotionArea` e `springConfig`, que converte a razão de amortecimento do Compose no coeficiente do `Animated.spring`. Tudo para com o movimento reduzido do sistema.
- Site: abrir um template pela vitrine de Templates é uma View Transition. A vitrine sai e o template entra logo depois, sem as duas telas sobrepostas. Com movimento reduzido, a troca é direta.
- `curtain` em `@refy-design/web/motion`: o painel abre num círculo que nasce do botão que o chamou e fecha de volta nele. /docs/movimento mostra um menu em tela cheia com links que sobem em sequência e uma capa de carregamento que conta até 100 e sobe.
- Movimentos de galeria em `@refy-design/web/motion`: `morph` faz a foto grande nascer da miniatura e voltar ao fechar, `wipe` traz o próximo slide por uma cortina de clip-path, e `reveal` ganha as entradas `clip-down`, `clip-right` e `circle`. /docs/movimento mostra uma grade que abre em tela cheia e um slideshow.
- `@refy-design/web/motion` (caminho opcional, sem dependência): as molas do Material 3, tiradas do código do Compose, viram curvas `linear()` no `@refy-design/web/motion.css`, nos esquemas standard e expressive, com `Reveal`, `SplitText`, `Magnetic`, `Tilt`, `Counter`, `Marquee`, `useFlip` e `MotionArea` para React e os mesmos movimentos como funções (`animate`, `reveal`, `splitText`, `inView`, `flip`, `viewTransition`). Tudo para com movimento reduzido, e o ponto de entrada principal não cresce. Docs: /docs/movimento.

### Alterado

- `refy_theme_generate` (MCP) e o editor de temas: as oito séries de gráfico agora saem com matizes diferentes a partir da cor da marca, cada uma com 3:1 ou mais contra o cartão e a página. Antes, as séries 2 a 6 eram tons mais claros da marca, e a 6 ficava quase branca (1,1:1) no modo claro. `refy_theme_validate` agora avisa (`chart-contrast`) quando uma série do tema fica abaixo de 3:1, sem reprovar o tema.
- Estado pressionado: 33 componentes (Tabs, Calendar, Table, Reactions, Breadcrumb, WizardStepper e outros) agora mostram uma camada da cor do conteúdo a 10% enquanto pressionados, como a state layer do Material 3 (`--state-pressed-layer`). Nas fichas, 193 de 374 controles não mudavam nada ao pressionar; sobraram 53, 24 deles capas de foto, vídeo e avatar que respondem abrindo algo.
- `refy_theme_generate` (MCP): `density` agora também ajusta botão de ícone, chip, chip de seleção, linha de árvore, item do OverflowList e célula de tabela. Antes só mudavam botão, campo e espaço do cartão, e um tema compacto ficava com chips, linhas e botões de ícone na altura padrão.
- Site: páginas e exemplos que baixam sob demanda (catálogo de componentes, templates, Playground, gráficos, Fundamentos, blog, editor de tema, Playground A2UI) agora mostram um Skeleton no formato do conteúdo, no lugar da linha "Carregando…" ou de uma área vazia. A frase continua para leitor de tela.

### Corrigido

- `LogViewer`: a coluna fica presa à largura do componente. Num celular de 320 px, a barra (busca, contador e botão) a alargava além da caixa e a página rolava de lado (visto no deploy-01 com as fontes do Linux).
- `PaymentCardInput`: a disposição em uma linha ou empilhada agora é medida pelo componente, e não por container query. Dentro do fieldset, o Chromium às vezes deixava os campos sem layout depois de uma troca de foco (altura 0), e o campo em que se digitava perdia o foco.
- `ActivityItem` compacto: num container estreito (420 px ou menos) o horário vai para baixo do título. Antes, o horário mantinha a largura toda ao lado do título e nomes longos quebravam uma letra por linha; em qualquer largura o título nunca fica mais estreito que a sua palavra mais longa.
- Template `bank-01` no celular: os atalhos Transferir, Pagar e Cobrar crescem a partir do próprio rótulo e passam para uma segunda linha em vez de cortar o texto.
- `Prose`: uma `Table` do Refy dentro de texto escrito com `Prose` mantém as próprias células. O Prose alinhava toda célula ao início e vencia o `align="num"`, e os números das tabelas da Docs ficavam à esquerda; o estilo de tabela do `Prose` passou a ter especificidade zero e continua valendo para tabelas escritas no texto.
- As séries de gráfico dos temas Cobalto, Fluido, Terracota e Vidro e do tema do site agora têm 3:1 contra o cartão e a página (WCAG 1.4.11). Séries claras como `--chart-senary` ficavam entre 1,2:1 e 1,6:1 e sumiam do fundo; o matiz fica e só a claridade muda. O `check-themes` agora mede todas as séries.
- `AppShell`: um link "Pular para o conteúdo" é a primeira parada do Tab e leva o foco ao conteúdo; a `Topbar` agora fica fora do `<main>`, como cabeçalho da página, a navegação do `Sidebar` tem nome, e a página reserva a altura da `Topbar` ao rolar até um controle focado, que não fica mais escondido debaixo da barra (WCAG 2.4.1, 1.3.1 e 2.4.11). Obrigado a @iosbilario pela proposta do pacote de acessibilidade (#21).
- `Combobox`, `Multiselect` e `Otp`: o texto de erro agora faz parte da descrição acessível do campo, e o leitor de tela o lê junto com o campo, como já fazia no `Input`, no `Textarea` e no `Select` (WCAG 3.3.1).
- O foco do teclado em `Tabs`, `Chip`, `Slider`, `Range` e `Matrix2x2` agora usa o contorno de foco do tema (`--control-focus-outline`, 2 px em `--primary-ink` por padrão), como os outros controles. Antes ele era marcado por uma sombra translúcida de verde fixo ou um halo de 16 a 30%, abaixo de 3:1 sobre a superfície (WCAG 2.4.7 e 1.4.11).
- Área de toque de pelo menos 24 × 24 px (WCAG 2.2, 2.5.8) no botão de fechar do `Toast` (20 px), no de limpar do `Combobox` (22 px) e no `Switch` (20 px de altura); o desenho não muda.
- Área de toque de pelo menos 24 × 24 px (WCAG 2.2, 2.5.8) no botão de ordenar da `Table`, na ação do `Snackbar`, no link da `BulkActionBar` e nas amostras do `ColorField`, que mediam de 19 a 22 px. Uma camada invisível centrada em cada controle recebe o clique; o desenho não muda.
- `Input` com prefixo (`ColorField`, `"example.com/"`): o bloco do prefixo segue o raio e o recuo do próprio campo. Em tema que arredonda o campo mais que `--radius-default`, como o Fluido, o canto quadrado vazava pela borda.
- Alto contraste do Windows (`forced-colors`): o foco do teclado não some mais. Nesse modo o navegador apaga sombras e iguala as cores de borda, e 37 de 170 famílias desenhavam o foco assim (campos, Chip, Slider, Tabs, Otp, a busca da Table). Agora todo controle desenha o foco com contorno na cor Highlight do sistema, e um teste de navegador percorre o catálogo com Tab nesse modo.
- Busca da `Table`: o foco do teclado agora marca a faixa da busca; antes o campo não tinha borda nem marca de foco.
- Template `delivery-01` e `DeliveryTracker`: o botão que abre a tabela de dados do mapa diz "Ver o trajeto em texto" no lugar de "Ver dados de Mapa da entrega". O `D3Chart` ganha `dataTableLabel` para esse botão.
- Templates `roadmap-01` e `files-01`: os nomes aparecem inteiros no desktop (coluna de nomes do Gantt e barra lateral mais largas).
- Template `spreadsheet-01` em celular pequeno: os totais ficam um por linha abaixo de 360 px e um valor nunca quebra no meio do número. O teste de templates passa a cobrir também 320 px.

## [1.19.1] - 2026-12-21

Mobile: o `@refy-design/mobile` não acompanha e fica na 1.10.0, e o `@refy-design/a2ui` fica na 0.3.0; só web: uma correção num template do site, sem mudança nos componentes.

### Corrigido

- Template `bank-01`: a lista de movimentações volta a ocupar a largura do conteúdo. No desktop ela encolhia até a palavra mais larga e cada nome quebrava uma letra por linha; o botão do olho agora fica alinhado aos cartões.

## [1.19.0] - 2026-12-20

Mobile: o `@refy-design/mobile` acompanha na 1.10.0, com as mesmas sete famílias. O `@refy-design/a2ui` vai para 0.3.0.

### Adicionado

- `RichTextEditor` (Organismos): editor de texto com negrito, itálico, listas, link e @menções, com a barra de ferramentas numa parada de Tab e Ctrl ou Cmd+B, I e K, como no Notion e no GitHub. Tudo o que entra ou sai, HTML colado inclusive, passa pela mesma lista branca, e o `onChange` devolve `{ html, markdown }`.
- `SlashMenu` (Moléculas): "/" no começo da linha abre uma lista de blocos filtrada pelo que se digita, com setas, Enter e Esc e a quantidade de resultados anunciada, como no Notion. Funciona com o `RichTextEditor` ou sozinho sobre um campo de texto.
- `SetupChecklist` (Organismos): primeiros passos de uma conta com progresso em texto e barra, passos que abrem com descrição e ação, passos concluídos marcados para leitor de tela e um anúncio polido por passo concluído, como nos guias de configuração de painéis de pagamento.
- `MaskedValue` (Moléculas) com `MaskedValueGroup`: valor sensível, como um saldo, com um botão de olho que oculta e mostra. Oculto, os algarismos saem da página, o leitor de tela ouve "valor oculto" e a largura não pula; um olho no grupo oculta todos os valores dentro dele, como em apps de banco.
- `InstallmentPicker` (Moléculas): escolha de parcelamento com parcela, juros e total de cada opção formatados no idioma da página, numa parada de Tab, e modo compacto com `Select`, como em lojas on-line no Brasil. `computeInstallments` é exportada e conta em centavos: o total é exato sem juros e segue a tabela Price com juros.
- `MiniPlayer` (Organismos): player fixo no rodapé com capa, título, tocar e pausar, anterior e próxima e uma barra de progresso fina, que anuncia a faixa nova uma vez e fica acima do `BottomNav`, como em apps de música.
- `DeliveryTracker` (Organismos): etapas da entrega com horário e a atual marcada, a janela de chegada no idioma da página e um mapa opcional com marcadores focáveis e alternativa em texto, como em apps de comida e de encomendas. Cada mudança de etapa é anunciada uma vez.
- Templates `document-01` (Documento), `account-setup-01` (Configurar conta), `bank-01` (Banco) e `delivery-01` (Acompanhar entrega).
- `@refy-design/a2ui` 0.3.0: o catálogo A2UI vai de 12 para 36 peças com 24 famílias da curadoria (NumberInput, TreeView, BulkActionBar, Masonry, Truncate, PasswordInput, TimePicker, TagsInput, QRCode, Reactions, Mentions, Calendar, FilterBar, CompareSlider, VariantPicker, Countdown, UptimeBar, Gantt, DiffView, SeatMap, InlineEdit, SortableList, EmojiPicker, OverflowList), na web e no React Native. Os valores se ligam ao modelo de dados com `{"@path"}` e a `action` opcional sai depois da mudança. PaymentCardInput, StoryViewer, BottomNav, CommentThread e VirtualList ficam de fora porque dependem de código do app. O playground A2UI ganha o cenário "Reservar uma estadia". Pede `@refy-design/web` 1.18 ou posterior e `@refy-design/mobile` 1.9 ou posterior.

### Corrigido

- A prévia de template no site e no Playground não fica mais em branco: ela repete o aviso de pronto até a página mandar o tema, em vez de avisar uma vez e esperar para sempre quando a página ainda não ouvia.

## [1.18.0] - 2026-12-20

Mobile: o `@refy-design/mobile` acompanha na 1.9.0, com as mesmas sete famílias e o stepper novo.

### Adicionado

- `BottomNav` (Organismos): barra de abas no rodapé do celular para os destinos principais, com ícone e rótulo sempre visíveis, o destino atual marcado para leitor de tela, aviso em ponto ou contador lido em voz alta, ação central opcional e espaço para a área segura, como em apps de banco, entrega e redes sociais.
- `InlineEdit` (Moléculas): texto que vira campo com clique, Enter ou F2, como no Jira, no Notion e no Linear. Enter confirma, Esc devolve o valor anterior, `validate` mostra o erro e `onConfirm` pode devolver uma Promise enquanto salva.
- `SortableList` (Moléculas): reordenar arrastando ou pelo teclado (Espaço pega, setas movem, Espaço solta, Esc cancela), com cada movimento anunciado com posição e total, como no Trello e em playlists.
- `CommentThread` (Organismos): comentários com respostas, edição marcada como editada, exclusão com confirmação, menções e reações, datas relativas no idioma da página e foco levado à resposta nova, como nas issues e pull requests do GitHub.
- `EmojiPicker` (Moléculas): grade de emoji com busca, categorias, recentes e tom de pele, com uma parada de Tab e setas, Home e End, como no Slack e no GitHub. O `Reactions` abre o seletor com `picker="full"`; sem a prop, continua com a grade atual.
- `OverflowList` (Moléculas): fileira de itens em que o que não cabe vira um botão "+N" que abre um Menu com os itens escondidos, recontado ao mudar de tamanho sem piscar, como nas barras de ação do Gmail e do GitHub.
- `VirtualList` (Organismos): listas com milhares de linhas que desenham só as visíveis, mantêm a linha com foco durante a rolagem, informam posição e total, vão até uma linha com `scrollToIndex` e chamam `onEndReached` perto do fim.
- `Calendar`: `isDateDisabled` desliga dias específicos, que continuam focáveis, são lidos como indisponíveis e não podem ser escolhidos. Sem a prop, nada muda.
- `SeatMap`: `passengers` atribui um assento por viajante. Com todos sentados, um assento novo troca o do viajante ativo, e cada atribuição é anunciada ("Assento 12C para Ana").
- Template `discussion-01` (Discussão): página de issue com título editável, comentários com respostas, menções e reações pelo EmojiPicker. O template `playlist-01` reordena faixas com a `SortableList`.

### Alterado

- O `WizardStepper` ganha um novo visual padrão, com uma única marca de progresso por layout. Quando os nomes das etapas cabem, as etapas ficam ligadas por um segmento entre cada par e não há barra de progresso. Quando não cabem, ele mostra "Etapa 2 de 7", o nome da etapa, um segmento por etapa, a próxima etapa e a lista "Todas as etapas" para voltar. A troca acontece quando cada etapa ficaria com menos de 96 px, em vez de num corte fixo de 620 px. As props não mudam. A contagem passa a dizer "Etapa 2 de 7" e há quatro mensagens novas (`next`, `last`, `allSteps`, `unavailable`): quem passa um objeto de mensagens completo precisa incluí-las.
- O `Breadcrumb` recolhe os níveis do meio num menu "…" quando o caminho não cabe e mostra o nível atual inteiro. Quando tudo cabe, fica igual a antes.
- `Calendar` e `DatePicker`: o foco do teclado acompanha o dia ativo quando as setas o movem.

### Corrigido

- O `Gantt` mostra o nome inteiro da tarefa no celular, em até duas linhas, e nunca mostra um rótulo de mês cortado na borda.
- No template `stay-search-01`, os marcadores de preço do mapa recebem foco pelo teclado, são lidos com a estadia e o preço e destacam o cartão correspondente.
- `ImageGallery`: a legenda da miniatura quebra linha em vez de ser cortada.

## [1.17.0] - 2026-12-20

Mobile: o `@refy-design/mobile` acompanha na 1.8.0 com as mesmas oito famílias.

### Adicionado

- `CompareSlider` (Moléculas): comparação de antes e depois com uma divisória que se move arrastando, clicando ou pelo teclado, na horizontal ou na vertical, como em editores de foto e lojas de reforma. O texto do valor diz a parte de cada lado.
- `VariantPicker` (Moléculas): escolha de variante com amostra de cor, imagem ou texto, com a opção esgotada riscada, que recebe foco e é lida como esgotada, como na Amazon, na Nike e na Shopify.
- `Countdown` (Moléculas): contagem regressiva até uma data com dígitos tabulares que não mudam de largura, o fim anunciado uma vez e `now` para o primeiro render ser igual no servidor e no navegador, como na Amazon e no Mercado Livre.
- `UptimeBar` (Moléculas): barra de disponibilidade com uma célula por dia, padrão diferente por estado além da cor, navegação pelo teclado e dica por dia, como nas páginas de status do GitHub e do Atlassian Statuspage. Em tela estreita mostra 60 ou 30 dias.
- `StoryViewer` (Organismos) com `StoryRing`: fileira de pessoas com anel que diferencia visto de novo e um visualizador em diálogo modal com progresso por item e avanço automático que pausa com Espaço, enquanto se segura e com a aba oculta, como no Instagram e no WhatsApp.
- `Gantt` (Organismos): roadmap numa grade de árvore com barras por data, progresso, marcos, dependências e a linha de hoje, escala de semana, mês ou trimestre e `selectedId` para o item aberto, como no Linear, no Jira e no GitHub Projects.
- `SeatMap` (Organismos): mapa de assentos numa grade em que as setas pulam o corredor, com ocupados e bloqueados anunciados e sem escolha, um limite e a contagem escolhida anunciada com calma, como em companhias aéreas e cinemas.
- `DiffView` (Organismos): diferença de texto calculada no próprio aparelho (linhas e palavras alteradas) ou a partir de trechos prontos, com os números das duas versões, marcas + e − além da cor, modo unificado ou lado a lado e o contexto longo recolhido num botão, como no GitHub.
- Template `product-page-01` (Página de produto): galeria, escolha de variante, comparação de antes e depois e oferta com contagem regressiva. Template `status-page-01` (Status do serviço): disponibilidade de cada sistema em 90 dias e um incidente recente. Template `roadmap-01` (Roadmap): trimestre num Gantt com filtros e o detalhe do item numa gaveta. Template `seat-select-01` (Escolher assento): mapa de assentos com o resumo do pedido e o total no idioma da página.

### Alterado

- O `npm run check` também roda a varredura da árvore pública (`scripts/public-tree.mjs --check`), para um termo proibido aparecer no CI e não só na hora de promover uma versão.

### Corrigido

- A 1.16.0 não chegou ao npm: o CI público roda o Chromium no Linux, onde o leitor que o teste do QRCode usava (BarcodeDetector) não existe. Agora o teste compara o código desenhado com matrizes de referência, em qualquer plataforma. Tudo o que a 1.16.0 (web) e o mobile 1.7.0 trazem está na 1.17.0 e no mobile 1.8.0.

## [1.16.0] - 2026-12-20

Mobile: o `@refy-design/mobile` acompanha na 1.7.0 com as mesmas nove famílias e o conteúdo por dia do `Calendar`.

### Adicionado

- `Truncate` (Átomos): texto longo cortado depois de algumas linhas, com "Ver mais" e "Ver menos", como no Airbnb e na Amazon. O botão só aparece quando o texto passa de fato do limite, e um link escondido pelo corte abre o texto quando recebe o foco.
- `PasswordInput` (Moléculas): campo de senha com mostrar e ocultar, aviso de Caps Lock, regras e medidor de força, como no Stripe e na Shopify. A força é calculada no próprio aparelho (`passwordStrength`) e anunciada com calma quando muda.
- `TimePicker` (Moléculas): campo de horário no formato do idioma ativo (24 h ou AM/PM) que aceita "930" ou "21h", com seletor de fuso opcional, nome e deslocamento tirados do `Intl`, e o equivalente no horário local, como no Calendly e no Linear.
- `FilterBar` (Organismos): linha de pílulas de filtro com o valor escolhido no rótulo e "Mais filtros" numa gaveta com a contagem de resultados, como no Airbnb, na Amazon e no Booking.
- `PaymentCardInput` (Moléculas): número do cartão com bandeira, validade e CVV, como no Stripe. Agrupa pela bandeira, confere o Luhn, avança sozinho entre os campos, mostra erro só depois de sair do campo e não põe `name` nos campos; nada é enviado nem guardado.
- `TagsInput` (Moléculas): texto digitado vira etiqueta com Enter, vírgula ou colando, com sugestões, validação, limite e remoção pelo teclado, como no GitHub e no Linear.
- `Mentions` (Moléculas): campo de texto em que `@` (ou outro gatilho, como `#`) abre a lista de pessoas para mencionar, filtrada sem acento; a menção fica destacada e sai inteira ao apagar, como no Slack e no GitHub.
- `Reactions` (Moléculas): reações com emoji e contagem, quem reagiu numa dica e um seletor para adicionar, como no Slack e no GitHub.
- `QRCode` (Átomos): QR Code em SVG para Pix, ingresso e login, com codificador próprio (níveis L, M, Q e H, versões 1 a 25), zona de silêncio e ícone opcional no centro; módulos escuros sobre fundo claro em todo tema.
- O `Calendar` ganha `dayInfo`: conteúdo curto embaixo de cada dia, como o preço por noite, que também entra no nome acessível do dia, como no Airbnb e no Booking. Sem a prop, o calendário não muda.
- Template `stay-search-01` (Busca de estadia): barra de filtros, calendário com preço por noite, mapa e cards das estadias. Template `checkout-01` (Checkout): resumo do pedido com quantidades, pagamento com cartão e Pix com QR Code.

### Alterado

- O deploy do site (`promote.mjs publicar`) e o workflow do MCP remoto usam o login da Cloudflare do Refy guardado em `~/.refy-wrangler`, e não o login global da máquina.

## [1.15.1] - 2026-12-19

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.6.0; só na web: o idioma da prévia dos templates no site.

### Corrigido

- No site, a prévia dos templates `files-01`, `inspiration-01` e `store-01` segue o idioma da página: o subtítulo e os rótulos de salvar do mural de inspiração, os avisos e rótulos da lista de arquivos e os rótulos de quantidade da sacola ficavam em inglês no português e no espanhol. Datas, tamanhos e preços saem pelo `Intl` no idioma da página ("12 de dez." e "4,2 MB" em português, "Dec 12" e "4.2 MB" em inglês).

## [1.15.0] - 2026-12-19

Mobile: o `@refy-design/mobile` acompanha na 1.6.0 com as mesmas quatro famílias.

### Adicionado

- `TreeView` (Organismos): lista aninhada com pastas que abrem e fecham, para arquivos, categorias e menus com níveis, como no GitHub e no Drive. Teclado do padrão WAI-ARIA tree (setas, Home, End, `*` e busca ao digitar), um item selecionado, filhos carregados sob demanda com estado ocupado e erro quando a carga falha.
- `NumberInput` (Átomos): campo de número com − e + para quantidade, hóspedes e valores, como no Airbnb, no Uber Eats e nos carrinhos de loja. Respeita `min`, `max` e `step`, formata no idioma ativo, aceita número digitado, repete enquanto o botão fica pressionado e usa setas, PageUp, PageDown, Home e End.
- `BulkActionBar` (Moléculas): barra que aparece quando há linhas marcadas, com a contagem, selecionar todos, as ações e limpar, como no Gmail, no Drive e no Shopify. Esc limpa e o foco volta para a lista; ações a mais vão para o menu Mais ações.
- `Masonry` (Organismos): mural de cartões de alturas diferentes em colunas, como no Pinterest e no Unsplash. Tab e leitor de tela seguem a ordem dos itens, o número de colunas acompanha a largura e carregar mais leva o foco ao primeiro item novo.
- Template `files-01` (Arquivos com pastas, Produtividade): árvore de pastas, tabela com caixas de seleção e a barra de ações em massa. Template `inspiration-01` (Mural de inspiração, Descoberta): mural de fotos com filtro por tema, salvar e carregar mais.

### Alterado

- O carrinho do template `store-01` usa `NumberInput` na quantidade e um botão para tirar a linha.
- A API das fichas de componente lista as props que vêm dos contratos compartilhados; `Rating` e as outras famílias do A2UI estavam sem elas.

## [1.14.1] - 2026-12-18

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.5.0; só na web: o link do Glama no README.

### Alterado

- O README em inglês, português e espanhol ganha a seção "Testar no Glama" com o link do Refy no Glama, onde dá para ver as ferramentas do servidor MCP e testá-lo online com o MCP Inspector antes de instalar.

## [1.14.0] - 2026-12-17

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.5.0; só na web: o template `bento-01`, o `aria-current` no `Button` com `href` e a grade do `Calendar` para leitor de tela.

### Adicionado

- As Docs do refy.design ganham quatro páginas e o grupo Guias: Quando usar o Refy (para que serve, quando outra biblioteca resolve melhor e a comparação com shadcn/ui, MUI e o catálogo básico do A2UI), Como funciona (um pedido do arquivo de tema à tela conferida), guias por tarefa para tela de entrada, tema da marca, Next.js e Expo, e Feito com Refy, que lista só o refy.design e explica como pôr o seu no ADOPTERS.md.
- Cada página do refy.design tem uma versão em Markdown no mesmo endereço terminado em `.md` (a home é `/index.md`), anunciada no cabeçalho da página, e o llms.txt agrupa as páginas por intenção: começar, guias por tarefa, ligar a sua IA, referência, componentes e templates.
- O refy.design e os READMEs levam ao Refy nas lojas oficiais: o diretório de conectores do Claude e a lista de plugins do ChatGPT (que também vale para o Codex). Os links ficam em Para IAs, na página Plugin, no guia do MCP em "Claude, ChatGPT e Gemini na web" e na doc do MCP.
- O playground A2UI no refy.design (Para IAs, Playground A2UI): três cenários gravados desenhados passo a passo com o catálogo do `@refy-design/a2ui`, com as mensagens e o modelo de dados ao lado da tela; um editor que redesenha a tela a partir do JSON A2UI e mostra o erro do validador; e uma instrução, montada do catálogo, para colar em qualquer IA e colar a resposta de volta.
- Template `bento-01` (Home de dados em bento, Painéis): a página inicial de um site de dados numa grade de 12 colunas, com menu em pílula flutuante, hero sobre foto, número grande com o período, três indicadores com sparkline e um bloco largo de análise; uma coluna só no celular. No tema Vidro, os blocos e o menu usam o material de vidro. Os números são dados de exemplo e a tela diz isso. Obrigado a @iosbilario pela sugestão (#18).

### Alterado

- O servidor MCP descreve as oito ferramentas e as instruções em inglês, cada uma com o que faz, o que devolve, quando usar, qual ferramenta irmã usar no lugar e o que muda; todo parâmetro tem descrição. Nomes, entradas e resultados das ferramentas continuam iguais.
- refy.design: Primeiros passos abre com um prompt para colar no Claude Code, Codex, Cursor ou outro agente de código, para Web e Mobile, só Web ou só Mobile; os quatro passos à mão continuam logo abaixo.
- refy.design: o hero da home mostra o comando de instalação com botão de copiar, e Docs e Para IAs dividem uma barra lateral só, com MCP, Plugin, CLI, A2UI e o Playground A2UI no grupo Para IAs.
- O produto se chama Refy em todo lugar: a página Para IAs, o guia do MCP, a descrição do pacote no npm e o Storybook não dizem mais "Refy Design".
- refy.design: a home ficou mais curta e mostra o produto. Uma tela inteira viva (Painel, Conversa ou Loja) troca entre os cinco temas; Claude, ChatGPT, MCP, plugin e A2UI ganham uma linha e um link cada; seis templates vivos; e um fecho por tipo de projeto (Vite, Next.js, Expo, HTML sem bundler). O título continua e o prompt para o agente fica ao lado do comando npm. Saem os temas empilhados, a faixa de cartões e o manifesto do fim.
- refy.design: o cabeçalho fica só com o que leva a algum lugar. Menu à esquerda; à direita o campo de busca, o GitHub como ícone, um botão principal (Playground) e o modo de cor como ícone pequeno no canto. Instalar e a escolha de idioma saíram: o topo da home tem Começar e o comando npm, e o idioma vem do navegador e do endereço, com a troca no rodapé e no menu do celular.

### Corrigido

- refy.design: a primeira carga da home volta ao orçamento de JavaScript (232 kB gzip, limite de 256 kB; eram 571 kB). A home não importa mais o registro de templates, e cada tela viva começa quando a página fica ociosa.
- `Calendar` é lido como grade pelo leitor de tela: cada semana é uma linha, a grade leva o nome do mês e a doc ganha o exemplo do rótulo compacto do mês.
- `Button` com `href` passa `aria-current` ao link, e um menu feito com ele consegue marcar a página atual.

## [1.13.0] - 2026-12-10

Mobile: o `@refy-design/mobile` acompanha na 1.5.0 com o mesmo material de vidro; o vidro de verdade pede o `@shopify/react-native-skia`, opcional.

### Adicionado

- Material vidro e o tema Vidro. Um tema pode declarar `"material": "glass"`; o `src/themes/vidro.json` declara. `Button` (menos ghost e field), `Card`, `Segmented`, `Switch`, `Checkbox`, `Slider`, `Input`, `Modal`, `Menu`, `Popover`, `Toast` e `Accordion` (e as demais superfícies flutuantes) passam a desenhar vidro líquido que dobra a página atrás deles, incham no toque, levam a seleção do `Segmented` como uma lente que viaja e fazem do botão do `Switch` uma lente que se arrasta; o vidro do botão que abre um `Menu` ou um `Popover` cresce até virar o painel e volta para ele. O motor é o do Liquid Glass UI (MIT, Bilal Abdullah Gürşen), carregado só quando um tema de vidro monta um componente. Sem WebGL2 vale o CSS do tema. O `Segmented` lê `--segmented-background`, `--segmented-gap` e `--segmented-padding`. No React Native (`@refy-design/mobile`) o mesmo tema desenha vidro fosco nesses componentes; com o `@shopify/react-native-skia` instalado (opcional) e a tela dentro do `GlassBackdrop` de `@refy-design/mobile/glass`, o vidro dobra, desfoca e tinge uma foto da tela que está atrás dele com o shader de lente da web e as mesmas molas; o `Select` abre a lista numa folha de vidro.
- No material de vidro, `Select`, `Multiselect`, `Combobox`, `PhoneInput`, `Textarea` e o `Chip` de filtro desenham o mesmo vidro do `Input`; o chip selecionado tinge o vidro com o próprio fundo. Um `Menu` ou `Popover` aberto de um controle que não é vidro (botão fantasma, a amostra do `ColorField`) abre como painel de vidro em vez de crescer do nada.

### Corrigido

- Cobalto, Terracota e Fluido não mostram mais o verde do Refy nos blocos de código: o destaque e a cor das tags seguem a marca de cada tema. No refy.design o painel do Playground também veste o tema escolhido.
- Com raio de campo em pílula (Vidro), a lista aberta do `Multiselect` e do `Combobox`, o `Textarea` e o título de duas linhas do `KanbanCard` não são mais recortados em oval: os cantos param no raio do cartão. No Vidro a sombra do campo é mais curta, e campos empilhados não sombreiam mais o rótulo de baixo; o campo inválido mantém o anel vermelho no vidro; o botão de perigo é texto vermelho num botão de vidro cinza; os painéis flutuantes cobrem mais da página atrás; o menu do topo marca a página atual; e o anel de foco da linha do `Item` fica dentro dos cantos dela.
- No Vidro o `Modal` cobre a página de trás, e os campos dentro dele não mostram mais essa página; os menus flutuantes têm contorno e não somem mais sobre cartões brancos; e campo ou botão de vidro de largura inteira não faz mais a página rolar de lado no celular. O rótulo do `ScoreGauge` médio cabe no anel em qualquer tema.

## [1.12.0] - 2026-12-03

Mobile: o `@refy-design/mobile` acompanha na 1.4.0 com a mesma variante do `VoiceRecorder`.

### Adicionado

- `VoiceRecorder` ganha `variant="compact"`. Gravando, ele vira uma linha de até 56 px que toma o lugar do compositor de uma conversa: descartar, uma faixa com ponto piscando, o tempo e uma onda de 16 barras que segue `level`, e enviar. Pausar só aparece quando `onPause` vem. Mesmas props e callbacks; idle, error e fallback ficam iguais. O mobile acompanha com a mesma variante.

## [1.11.0] - 2026-11-22

Mobile: `@refy-design/mobile` acompanha na 1.3.0 com as mesmas doze famílias da web.

### Adicionado

- `Rating`. Nota em estrelas que lê fração (4,5) com o número de avaliações, ou vira um grupo de rádios para escolher a nota com as setas, `Home` e `End`. `showLabel` põe o rótulo em cima das estrelas.
- `Quote`. Citação com autor e origem, como trecho no texto (`block`) ou depoimento com foto ou iniciais (`pull`).
- `KeyValueList`. Pares de rótulo e valor em linhas ou numa grade de colunas, com uma nota curta embaixo de cada valor e um `title` opcional que dá nome à lista.
- `ComparisonTable`. Opções lado a lado, um critério por linha, com marcas de sim e não lidas em voz alta, a opção recomendada em destaque e a coluna do critério parada enquanto a tabela rola.
- `Agenda`. Cartão com os compromissos agrupados por dia, com horário, local e cor; `title` encabeça o cartão, `from` e `to` mostram os dias vazios como "Nada marcado", data sem hora vale o dia todo em qualquer fuso, e `timezone` fixa os horários num lugar.
- `EntityCard`. Cartão de produto, lugar, pessoa ou anúncio: foto, categoria, selo, título, nota, preço, detalhes e até três ações, na vertical ou na horizontal. Sem foto, vira um cartão compacto.
- `ImageGallery`. Grade de fotos com legenda, ou `featured`: três colunas de fotos quadradas, a primeira em dois por dois e as legendas sobre as fotos. Cada foto abre num visualizador com anterior, próxima, contador e setas do teclado.
- `Video`. Arquivo de vídeo, YouTube ou Vimeo atrás de uma capa com botão de tocar. Nada da plataforma carrega antes do clique; o YouTube usa o domínio sem cookies e o Vimeo, não rastrear.
- `AudioPlayer`. Player de áudio com tocar, linha do tempo, tempo decorrido e total e saltos de 15 segundos; o arquivo só baixa ao tocar.
- `LinkCard`. Prévia de um endereço da web com ícone do site, domínio, título, descrição e miniatura. Nunca busca a página, e sem `favicon` mostra a primeira letra do domínio.
- `Citation`. Marcador de fonte [1] dentro de uma frase; apontar, focar ou tocar mostra o título, o trecho e o link.
- `FollowUp`. Sugestões de próxima pergunta depois de uma resposta; um toque entrega a mensagem ao app para enviar como a próxima fala da pessoa.

## [1.10.0] - 2026-11-19

Mobile: o `@refy-design/mobile` acompanha na 1.2.0: o BrandLogo ganha `symbol` e `height`, e o PlanCard ganha `ctaPosition`, como na web. Ficam só na web o `ColorField` e o `loop` e o `autoplay` do Coverflow.

### Adicionado

- `ColorField`. Campo de cor: uma amostra que abre um seletor com matiz, saturação e luminosidade, ao lado do valor hexadecimal editável. `presets` oferece as cores do tema num clique, o valor é sempre `#rrggbb` e o formulário recebe só cor aceita. O editor de tema do Playground usa o campo nos tokens de cor.
- `loop` e `autoplay` no Coverflow. `loop` deixa o carrossel circular: avançar no último item volta ao primeiro. `autoplay` avança sozinho a cada 5 s, ou `{ interval }` a partir de 2 s, e oferece um botão de pausa. O avanço automático pausa com o ponteiro em cima, com o foco dentro, durante o toque e com a aba oculta, e nunca roda com movimento reduzido.
- Template `route-01`, roteiro de visitas: cinco visitas do dia no mapa de bairros de Belo Horizonte. Escolher no mapa ou na lista destaca a parada nos dois, e cada visita feita muda a cor do bairro.
- Template `inbox-01`, caixa de atendimento: lista de conversas, conversa aberta e resposta no mesmo lugar. Responder, resolver e reabrir funcionam; no celular, lista e conversa viram duas telas.
- Página "Sem bundler" na documentação (`/docs/sem-bundler`, en `/en/docs/no-bundler`, es `/es/docs/sin-bundler`): uma página HTML solta que carrega o Refy e o React do jsDelivr, o mesmo HTML que o `scripts/check-cdn.mjs` abre depois de cada release. A página agora também carrega `fonts.css` e `global.css`, e a conferência falha quando nenhuma fonte do tema carrega.
- Atalho `refy-pagina-solta` nos plugins `refy` e `refy-local`: página HTML solta com o Refy pelo CDN e o tema do Refy em vez de cor e fonte escritas à mão, conferida com `refy_validate` na mesma árvore escrita em JSX.

### Corrigido

- BrandLogo com `markOnly` e `height`: o quadrado do monograma tem a altura de `height`; antes tinha 1,75 vez essa altura.

## [1.9.5] - 2026-11-18

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- Página das Docs para `@refy-design/a2ui` em refy.design/docs/a2ui, em inglês, português e espanhol: instalação na web e no React Native, as 12 peças, validação no servidor com `@refy-design/a2ui/definition`, e `onError` e `openUrl` no React Native. O menu das Docs, as páginas de Para IAs, o llms.txt e o sitemap levam até ela.
- refy.design/version.json declara as versões de `@refy-design/web`, `@refy-design/mobile` e `@refy-design/a2ui` que o site documenta.

### Alterado

- A página do MCP manda procurar Refy Design no diretório de conectores do Claude, além da configuração manual com o endereço.
- O site diz que a licença é Apache 2.0 a partir da 1.9.4 e que as versões até a 1.9.3 saíram sob MIT, nas perguntas frequentes e na página de contribuição.
- O workflow de release publica o `@refy-design/mobile` no npm por Trusted Publishing, com proveniência, como o `@refy-design/web` e o `@refy-design/a2ui` ([RELEASES.md](../../RELEASES.md), passo 3).
- Uma versão só está pronta quando o npm, a documentação em inglês, português e espanhol e o refy.design mostram a mesma versão ([RELEASES.md](../../RELEASES.md), passo 5).

## [1.9.4] - 2026-11-18

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- Documentos do projeto em inglês, português e espanhol: governança, mantenedores, segurança, código de conduta, suporte, marcas, versões, roadmap e adotantes. O README, o CONTRIBUTING e este CHANGELOG também saem nos três idiomas.
- Formulários de issue para bug, pedido de recurso e documentação. Relato de segurança vai pelo aviso privado do repositório.

### Alterado

- A licença passa de MIT para Apache 2.0 em `@refy-design/web` e `@refy-design/a2ui` 0.2.1. O [NOTICE](../../NOTICE) acompanha os pacotes: quem redistribui mantém a licença e o NOTICE, e o nome Refy fica fora da licença. As versões até a 1.9.3 continuam sob MIT.
- O CHANGELOG passa a ser escrito em inglês no formato Keep a Changelog, com data no formato ISO e link para comparar cada versão.
- O rodapé do site diz "Mantido por Vinícius Coimbra e contribuidores", e o link de contribuidores abre a lista no GitHub. A página de mantenedores traz o mantenedor responsável.

## [1.9.3] - 2026-11-18

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- Pacote `@refy-design/a2ui` 0.2.0 com React Native: `@refy-design/a2ui/native` desenha o mesmo JSON do agente com as mesmas 12 peças sobre o `@refy-design/mobile`, com o tema do `RefyProvider` do app. A função `openUrl` abre pelo `Linking` e os erros da superfície (função recusada, link que o sistema não abre, expressão inválida) chegam a `onError` da `A2uiNativeSurface`.

### Alterado

- No `@refy-design/a2ui`, `@a2ui/react`, `react-dom`, `@refy-design/web`, `@refy-design/mobile` e `react-native` viram peers opcionais: cada app instala só o da sua plataforma. Na web, instale `@a2ui/react@0.15.0` junto.

## [1.9.2] - 2026-11-18

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Alterado

- O site baixa só o que cada página usa: o GSAP fica só nas cenas de rolagem da home e chega depois da primeira pintura, os textos da documentação chegam por página e por família, e o JSON de tokens de origem saiu da primeira carga. A home em português baixa 233 KB de JavaScript gzip em vez de 287 KB, e a ficha de um componente, 330 KB em vez de 462 KB. A aparência e os pacotes publicados não mudam.

## [1.9.1] - 2026-11-15

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Corrigido

- A 1.9.0 não foi publicada no npm; tudo o que ela traz está na 1.9.1.

## [1.9.0] - 2026-11-15

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- Pacote novo `@refy-design/a2ui` 0.1.0: os componentes do Refy como catálogo [A2UI](https://a2ui.org) 1.0, com id `https://refy.design/a2ui/v1` e 12 peças (Text, Image, Row, Column, List, Card, Divider, Button, TextField, CheckBox, ChoicePicker, Slider). Um agente manda as mensagens; o app React desenha com os componentes e o tema do Refy. Só web nesta versão: a ponte para React Native ainda não existe.
- `@refy-design/a2ui/definition` traz o catálogo sem React e sem DOM, para o servidor do app validar a resposta do agente com as mesmas regras do renderizador. Peça fora do catálogo é recusada com `A2uiValidationError`.
- O release anexa o pacote `@refy-design/a2ui` e o publica no npm quando a versão dele ainda não está lá.
- `node scripts/docs-sync.mjs --check` confere README, docs, plugins, catálogo de IA, server.json e site em pt, en e es contra números e versões calculados do código (famílias, ferramentas e recursos do MCP, tipos D3, trechos, templates, idiomas) e recusa promessa de futuro para o que já existe. Roda no check, no CI e na promoção; na árvore exportada pela promoção, que não tem git, confere só os fatos e ignora `test-results*` e `playwright-report*`.

### Corrigido

- README: 524 trechos compilados, não 523.
- `docs/MCP.md`: o exemplo de `version` é a versão anterior que o servidor remoto carrega; dizia 1.2.0.
- REFY_SITE.md, THEMING.md e DESIGN.md: 122 famílias; diziam 117 e 113.
- Para IAs, em pt, en e es: a lista de recursos do MCP inclui `refy://theme-probe`.
- PLAYGROUND_CATALOGS.md: Charts tem 24 tipos, não 24 famílias.

## [1.8.0] - 2026-11-13

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- Cada família do catálogo de IA traz `mobile`: `igual`, `com-divergencia` ou `so-web`, gerado de `src/catalog/native-parity.json`. Hoje são 12, 92 e 18. `refy-agent component` e o `refy_component` do MCP devolvem o campo.
- `docs/INTERACTION_COVERAGE.md` lista as famílias com teste de clique, teclado ou digitação: 21 de 122. O check recusa que esse número caia.
- Depois de cada release, um workflow monta Button, Input e Card direto do jsDelivr, sem bundler, e confere o tema e o console.

### Alterado

- GOVERNANCE.md e CONTRIBUTING.md descrevem só as verificações que a promoção roda, e um teste confere essa lista contra o script.

## [1.7.0] - 2026-11-12

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- Cada família do catálogo de IA traz `maturity`, um dos quatro estados do QUALITY.md (`nao-avaliado`, `experimental`, `estavel`, `depreciado`), lido de `src/catalog/maturity.json`. Hoje as 122 famílias estão em `nao-avaliado`. `refy-agent catalog`, `refy-agent component` e o `refy_component` do MCP devolvem o campo (#16).
- O check recusa família promovida sem a evidência que o estado exige, com estado desconhecido, campo a mais ou nome fora do catálogo.

## [1.6.2] - 2026-11-12

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Corrigido

- O catálogo do site mostra a descrição de cada componente, e a busca do menu acha o componente pela descrição (#14).
- `AvatarGroup` anuncia o grupo no idioma da página e o "+N" sem botão é lido pelo leitor de tela (#15).
- **Mudança de comportamento:** tela sem `LocaleProvider` passa a ler o grupo do `AvatarGroup` em inglês ("3 people"), como o resto das mensagens. Quem passa um objeto de mensagens completo ganha a chave `avatarGroup.people`.

## [1.6.1] - 2026-11-12

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Corrigido

- A 1.6.0 não chegou ao npm: um teste do repositório falhava no CI público, que roda num contêiner onde o git recusa o checkout. O teste passa a ler a pasta quando o git não responde. O pacote é o mesmo da 1.6.0, com as correções das issues #6 a #13.

## [1.6.0] - 2026-11-12

Correções das issues #6 a #13, abertas por @iosbilario. Obrigado.

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; ficam só na web `Command.search`.

### Adicionado

- `Command` aceita `search(items, query)`: quem usa a paleta decide quais itens aparecem e em que ordem. Sem a propriedade, a busca continua como antes ([#7](https://github.com/viniciuscoimbra/refy-design/issues/7)).

### Corrigido

- A busca do site, do Playground e do `refy-agent catalog` acha termos em português e espanhol: "tabela" traz Table, "botao" traz Button e "senha" traz Input ([#7](https://github.com/viniciuscoimbra/refy-design/issues/7)).
- A página inicial baixa 274 KB de JavaScript comprimido em vez de 436 KB. A ficha dos componentes e os exemplos baixam quando a página precisa deles ou quando o navegador fica ocioso, e nunca com economia de dados ligada ([#6](https://github.com/viniciuscoimbra/refy-design/issues/6)).
- No celular, o título, a frase e os botões da abertura aparecem no primeiro quadro em vez de surgir depois de cerca de 2 segundos ([#9](https://github.com/viniciuscoimbra/refy-design/issues/9)).
- O editor de tema avisa no próprio campo quando a cor principal fica sem contraste com o texto e oferece usar texto preto ([#8](https://github.com/viniciuscoimbra/refy-design/issues/8)).
- O validador de tema não arredonda mais a razão de contraste antes de comparar com o mínimo e mostra a razão arredondada para baixo ([#8](https://github.com/viniciuscoimbra/refy-design/issues/8)).
- O tema escolhido na página inicial vale também no Playground, e o caminho inverso também ([#10](https://github.com/viniciuscoimbra/refy-design/issues/10)).
- `AvatarGroup` anuncia o nome de cada pessoa para leitores de tela, com ou sem foto ([#10](https://github.com/viniciuscoimbra/refy-design/issues/10)).
- A página /contribuir, o CLI, as skills e o template de issue mandam rodar `npx -p @refy-design/web refy contribute`, que não baixa um pacote `refy` de terceiros ([#11](https://github.com/viniciuscoimbra/refy-design/issues/11)).
- A label `gap`, usada pelo template "Falta no Refy", passa a existir no repositório ([#12](https://github.com/viniciuscoimbra/refy-design/issues/12)).
- O CONTRIBUTING.md abre com o caminho para propor um componente: as perguntas antes de abrir, a issue "Falta no Refy", a pasta `refy-extensions/` e o comando seguro ([#13](https://github.com/viniciuscoimbra/refy-design/issues/13)).

## [1.5.2] - 2026-11-12

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- Plugin `refy-local` no mesmo marketplace: roda o `refy-mcp` na sua máquina com `npx` (`@refy-design/web@1.5.2`) e traz `refy-tela`, `refy-tema-de-site` e `refy-reproduzir-tela`, que usa `refy_compare`.

### Alterado

- O plugin `refy` liga o servidor remoto `https://refy.design/mcp` em vez de rodar o `refy-mcp` com `npx`. O diretório de plugins do Claude só aceita servidor que roda na máquina de quem usa vindo de organização verificada. Sem instalar nada, o plugin traz `refy-tela` e `refy-tema-de-site`.

### Removido

- O plugin `refy` deixa de trazer `refy-reproduzir-tela`, a conferência por `files` e o Playwright do projeto em `refy_theme_extract`, que precisam do servidor na sua máquina. Para tê-los, instale `refy-local@refy` no lugar de `refy@refy`.

## [1.5.1] - 2026-11-11

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- `PRIVACY.md`: o que o pacote, o plugin e os servidores MCP local e remoto leem, enviam e guardam (nada é guardado).
- `server.json` descreve o servidor remoto para o registro oficial de servidores MCP.

### Alterado

- O plugin fixa a versão exata do pacote (`@refy-design/web@1.5.1`) em vez de `^1.5.0`. Os diretórios de plugins do Claude e do OpenAI recusam `npx` com faixa de versão; cada release sobe o plugin junto com o pacote.
- O README do plugin diz o que ele roda e o que envia, e traz privacidade e suporte. O manifesto do Codex ganha ícone, privacidade, termos e suporte.

## [1.5.0] - 2026-11-11

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- `Refy search <necessidade>`: a mesma busca do `refy_search` na linha de comando, em português, inglês ou espanhol.

### Alterado

- `Refy catalog` responde a necessidade além do nome: `catalog tabela` e `catalog login` voltavam vazios e agora trazem Table e GoogleButton primeiro. O nome exato de família ou de membro da API continua respondendo pelo casamento literal.
- A busca (`refy_search` e `Refy catalog`) não sobe mais família que cita o termo só para recusá-lo ("no nested submenus", "instead of hiding the table"), dá peso ao nome da família e lê "data table" e "tabela de dados" como tabela.
- Cada componente leva para a tela só o próprio texto pronto. Antes, Tabs, Pagination, Callout, Table e outros 65 levavam o texto em inglês de todos os componentes: o JS gzip mediano por família cai de 6,5 KB para 1,8 KB. `LocaleProvider` continua trazendo os três idiomas.
- `tokens.css` declara uma vez o que é igual nos modos claro, escuro e editorial: de 98 KB para 54 KB (8,0 KB para 6,8 KB gzip), com os mesmos valores computados.

### Corrigido

- `Modal`: as ações do rodapé quebram linha quando não cabem lado a lado, em vez de serem cortadas num diálogo da largura de um celular.
- O README dizia 118 famílias, seis ferramentas no MCP e React Native "em breve". São 122 famílias, oito ferramentas e `@refy-design/mobile` está no npm.

## [1.4.0] - 2026-11-10

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; ficam só na web `PlanCard.ctaPosition` e `PlanCard.description`.

### Alterado

- **Mudança de comportamento:** `ThemeProvider` dentro de outro herda o que o escopo de fora calculou e aplica só o próprio tema. Ele não pinta fundo e não muda fonte, tamanho, entrelinha nem quebra de palavra. Com `mode` diferente do pai, aplica os papéis daquele modo e a cor do texto, e reaplica os temas de fora no modo novo. Antes, todo provider aninhado voltava à fundação inteira: virava uma caixa com `--bg`, voltava o texto ao tamanho do tema e apagava o que o escopo de fora tinha sobreposto. Token derivado (`--field-radius: var(--control-radius)`) resolve com o token do aninhado; se o tema de fora fixou o derivado com valor, esse valor continua valendo. Para manter o comportamento antigo numa vitrine, numa prévia de outro tema ou numa troca de identidade inteira, passe `isolate`.
- **Mudança de comportamento:** o escopo do Refy usa `overflow-wrap: normal`; antes era `anywhere`, que quebrava palavra entre letras em barra estreita. Para voltar, defina `--scope-overflow-wrap: anywhere` no tema.
- **Mudança de comportamento:** no `Hero`, a margem de baixo de `--hero-title-margin` passa a valer e `--hero-align` vale também abaixo de 720 px. Tema que declarava a margem sem querer a de baixo usa `calc(var(--hero-title-descender, 0.12em) * -1)` no terceiro valor, como os temas incluídos.
- `--site-footer-columns` passa a ser o template inteiro da grade do `SiteFooter`; a contagem de colunas que o componente escrevia virou `--site-footer-column-count`.
- `refy check` aceita hook ou token do tema declarado no CSS da tela com `var(--token)`, em qualquer seletor, media query ou pseudo-classe. Com valor literal, continua erro.
- `refy check` dá um aviso `unverified-token` por token, com a contagem de usos, e trata como verificado o que o tema do projeto declara (`--theme <arquivo>` ou `theme.json` na raiz). `refy_validate` aceita `theme`.
- Os temas Cobalto e Terracota declaram a cor primária do claro em `modes.light`, sem mudar a aparência.

### Adicionado

- `isolate` no `ThemeProvider`.
- `refy check` avisa `class-override` quando uma classe passada a componente do Refy muda cor, fundo, borda, raio, sombra ou fonte, e sugere o hook da família. O catálogo leva os hooks que o CSS de cada família lê.
- `refy_theme_validate` avisa `token-shadowed-by-mode` quando o mesmo token está em `tokens` e num modo. `docs/THEMING.md` explica a precedência, os escopos aninhados e o tema derivado.
- Hooks de medida: `--chip-padding-inline`, `--chip-gap`, `--chip-icon-size`, `--badge-height`, `--badge-padding-inline`, `--badge-radius`, `--bubble-padding`, `--bubble-max-width`, `--bubble-radius`, `--bubble-tail-radius`, `--bubble-end-border-width`, `--icon-button-icon-md`, `--icon-button-icon-lg`, `--switch-thumb-inset`, `--switch-track-off`, `--input-prefix-color`, `--field-font-family`, `--hero-lead-leading`.
- `Button`: borda por variante (`--button-primary-border-width`, `--button-secondary-border-width`, `--button-ghost-border-width`, `--button-danger-border-width`) e `--button-white-space`.
- `PlanCard`: `description`, `ctaPosition` e `--plan-card-tag-inset-inline`. `SiteFooter`: `--site-footer-heading-weight` e `--site-footer-link-gap`.

### Corrigido

- O polegar do `Switch` anda o que sobra da largura, do polegar e do recuo; antes andava 16 px fixos.

## [1.3.4] - 2026-11-10

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Corrigido

- A 1.3.3 ficou no repositório sem tag nem release, porque o GitHub recusou criar a tag pela API. O release cria a tag anotada pelo git e, se for recusado, publica com tag leve, e a 1.3.4 leva ao npm o conteúdo da 1.3.1 à 1.3.3.

## [1.3.3] - 2026-11-10

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Corrigido

- A 1.3.2 ficou no repositório sem tag nem release: a tag criada pelo release agora é anotada pelo mantenedor e conferida pelo commit para onde aponta, e a 1.3.3 leva ao npm o conteúdo da 1.3.1 e da 1.3.2.

## [1.3.2] - 2026-11-10

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- A doc de cada componente diz desde que versão a família e cada propriedade existem, e marca a propriedade obsoleta com a troca. O histórico sai das tags de release (`src/catalog/versions.json`), e a verificação recusa remover família ou propriedade dentro da mesma versão maior.

### Corrigido

- A 1.3.1 ficou só no release do GitHub e não chegou ao npm. A 1.3.2 leva o conteúdo dela ao npm.

## [1.3.1] - 2026-11-10

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; ficam só na web `ChipGroup`.

### Adicionado

- `ChipGroup`: rótulo, setas, Home e End e foco único para Chips de escolha única ou múltipla. Chip com `selectionMode="radio"` fora do grupo avisa em desenvolvimento.
- O servidor MCP informa a versão que o npm instala hoje (`publishedVersion`) e avisa quando a documentação lida é de outra. As ferramentas aceitam `version` para ler a API de uma versão anterior e declaram `annotations` (só leitura).
- `refy check` marca prop deprecada (`deprecated-prop`) com a substituta, e todo achado de cor, fonte, raio ou sombra literal traz `suggestion` com o token ou componente a usar.

### Alterado

- Rótulo do `Range` e do `Slider` usa o rótulo de campo do tema, igual ao do `Input`.
- README e `docs/THEMING.md` explicam que o esbuild leva a folha inteira pela raiz do pacote e mostram o import direto por componente.

### Corrigido

- O sufixo do valor no `ContentCard` desce inteiro quando não cabe, sem quebrar o número.

## [1.3.0] - 2026-11-09

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; ficam só na web `BrandLogo.height` e `SiteFooter.externalIcon`.

### Adicionado

- Plugin do Refy para Claude Code, app do Claude, Cowork e Codex, instalado pelo repositório (`/plugin marketplace add viniciuscoimbra/refy-design`, `codex plugin marketplace add viniciuscoimbra/refy-design`), com os atalhos `refy-tela`, `refy-tema-de-site` e `refy-reproduzir-tela`. Extensão `refy.mcpb` para o chat do Claude Desktop no release.
- `refy_theme_extract`: tema claro e escuro a partir das cores, fontes e raios de um site, com a razão de cada escolha e contraste AA conferido. Sonda `refy://theme-probe` para ler site montado por JavaScript no navegador do agente. O jeito de botão, cartão, campo e selo vira token, e o que o Refy não recebe volta como lacuna com a rota de extensão.
- `refy_compare`: compara a captura do original com a da tela do Refy e mostra onde diferem.

### Segurança

- `refy_theme_extract` com `url` só fala com endereço público: confere o IP para onde o nome aponta, cada redirecionamento e cada pedido feito pela página no navegador, e conecta no IP conferido.

## [1.2.0] - 2026-11-09

Mobile: o `@refy-design/mobile` não acompanha e segue na 1.1.0; nenhuma família ou propriedade nova.

### Adicionado

- Servidor MCP no pacote `@refy-design/web` (`npx --no-install refy-mcp`). O agente acha a família pela necessidade escrita em português, inglês ou espanhol, lê a API, confere o código contra o contrato dos componentes e gera tema claro e escuro com contraste AA a partir de uma cor. Configuração em `docs/MCP.md`.

## [1.1.0] - 2026-11-07

Mobile: estreia nesta versão, com o `@refy-design/mobile` 1.1.0.

### Adicionado

- Novo pacote `@refy-design/mobile`: os componentes do Refy em React Native, com o mesmo contrato de props da web (`npx expo install @refy-design/mobile react-native-svg`).

## [1.0.0] - 2026-11-07

Primeira versão pública.

### Adicionado

- 118 famílias de componentes React e TypeScript em átomos, moléculas e organismos, com API, exemplos e teclado documentados.
- Tema por arquivo: um JSON define cor, fonte, forma, espaço e movimento. Temas Refy, Fluido, Terracota e Cobalto incluídos.
- Kit para agentes de código (`refy-agent catalog`, `component`, `inspect`, `check`) instalado junto com o pacote.
- Pacote `@refy-design/web` no npm (`npm install @refy-design/web`), com o `.tgz` também anexado ao release `v1.0.0`.
- Site [refy.design](https://refy.design) com páginas estáticas por rota, sitemap, `llms.txt` e `llms-full.txt`.
- Testes de navegador em Chromium, Firefox e WebKit no CI público, e a publicação passa por varredura de segredos no código e no pacote.
- Código de conduta, governança e mantenedores publicados.

### Obsoleto

- `ContentCard` (e o nome antigo `PropertyCard`): `address`, `price` e `priceSuffix` continuam funcionando e podem sair a partir da 2.0.0. Use `subtitle`, `value` e `valueSuffix`.

[Unreleased]: https://github.com/viniciuscoimbra/refy-design/compare/v1.17.0...HEAD
[1.17.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.15.1...v1.16.0
[1.15.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.15.0...v1.15.1
[1.15.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.14.1...v1.15.0
[1.14.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.14.0...v1.14.1
[1.14.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.13.0...v1.14.0
[1.13.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.12.0...v1.13.0
[1.12.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.11.0...v1.12.0
[1.11.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.10.0...v1.11.0
[1.10.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.5...v1.10.0
[1.9.5]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.4...v1.9.5
[1.9.4]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.3...v1.9.4
[1.9.3]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.2...v1.9.3
[1.9.2]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.1...v1.9.2
[1.9.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.0...v1.9.1
[1.9.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.6.2...v1.7.0
[1.6.2]: https://github.com/viniciuscoimbra/refy-design/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.5.2...v1.6.0
[1.5.2]: https://github.com/viniciuscoimbra/refy-design/compare/v1.5.1...v1.5.2
[1.5.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.3.4...v1.4.0
[1.3.4]: https://github.com/viniciuscoimbra/refy-design/compare/v1.3.1...v1.3.4
[1.3.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/viniciuscoimbra/refy-design/releases/tag/v1.0.0
