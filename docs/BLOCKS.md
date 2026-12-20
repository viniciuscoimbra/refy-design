# Templates (Blocks) do Refy

[De–para da revisão visual e controles](CHART_VISUAL_LANGUAGE.md).

Blocks são composições editáveis de componentes. Não são uma nova camada de organismos. No site, o catálogo aparece como **Templates**; no Playground legado, como **Blocks**. Ambos usam o mesmo registro e os mesmos IDs. O fluxo de personalização está em [Criar com Refy](CREATION_PLAYGROUND.md). O catálogo segue a organização de referência de [shadcn/blocks](https://ui.shadcn.com/blocks), usando a identidade e os componentes do Refy.

## Escolher e experimentar

As categorias reúnem variantes com IDs próprios:

| Categoria | Variantes |
| --- | --- |
| Mídia | `playlist-01` |
| Descoberta | `swipe-01`, `area-01`, `route-01`, `visit-01`, `inspiration-01`, `stay-search-01` |
| Loja | `store-01`, `order-01`, `checkout-01` |
| Produtividade | `board-01`, `priorities-01`, `agenda-01`, `files-01` |
| Painéis | `dashboard-01`, `charts-01`, `bento-01` |
| Conversa | `assistant-01`, `inbox-01`, `conversation-01`, `conversation-02` |
| Conteúdo | `library-01`, `article-01` |
| Conta e configurações | `setup-01`, `settings-01` |
| Entrada e cadastro | `login-01`, `login-02`, `signup-01`, `signup-02`, `recover-01`, `verify-01` |
| Estrutura de app | `sidebar-01`, `sidebar-02` |

A lista lateral agrupa as variantes por categoria. Cada template tem Prévia/Código, arquivos, composição e controles próprios. Desktop usa a área disponível; Tablet limita a largura a 768 px; Celular limita a 375 px. A largura real aparece abaixo da prévia. Em telas menores ou com o editor aberto ela pode ser menor, sem simulação por escala.

O viewport é um documento HTML/React local independente, sem carregar outro Storybook. Media queries, menus, modais, drawers, foco e rolagem pertencem a esse documento. Tema, modo e personalização chegam do Playground, sem redefinir o estado da interação. Reiniciar redefine somente aquela prévia. Trocar entre Prévia e Código ou sair da categoria desmonta o exemplo e reinicia seu estado ao retornar.

## Usar no projeto

1. No repositório local do Refy, execute `npm pack` para gerar o pacote. Isso não publica nada.
2. Instale o arquivo gerado na aplicação: `npm install /caminho/refy-design-web-1.1.0.tgz`.
3. Importe uma vez `@refy-design/web/tokens.css`; o CSS dos componentes é carregado automaticamente pelo bundler. Use `global.css` se desejar o reset e `fonts.css` se usar as fontes fornecidas.
4. Na aba Código, copie **todos** os arquivos da variante para a mesma pasta. Use `page.tsx` como entrada ou importe sua composição no roteador da aplicação. CSS Modules precisa estar habilitado, como no Vite/Next.
5. Para herdar um tema próprio, coloque a página dentro do `ThemeProvider` da aplicação. Consulte [THEMING.md](THEMING.md).

Os arquivos exibidos são as fontes executadas pela prévia. O registro gera a entrada com as mesmas props da variação e converte apenas o import interno da biblioteca para `@refy-design/web`. Não há CLI de registry ou comando remoto fictício. Os arquivos de navegação/acesso/artigo do catálogo são receitas copiáveis; não se presume que cada composição seja uma nova exportação do pacote.

## Interações e limites

- Acesso valida dados fictícios e demonstra recuperação/OTP. Use `123456`. Não envia e-mail, autentica ou modifica senha real.
- Projetos, preferências e materiais ficam na sessão da prévia. Integração com backend e regras de domínio pertencem ao consumidor.
- `AccessBlock.initialScreen` escolhe apenas o estado inicial. `screen` e `onScreenChange` continuam disponíveis para controle externo; o default segue login.
- `route-01` (Roteiro de visitas) usa a malha de bairros do IBGE já incluída em `area-01`. Mapa e lista escolhem a mesma parada: clique ou setas e Enter no mapa marcam o item da lista, e o item da lista contorna o bairro. Marcar a visita muda a cor do bairro e o contador; tudo fica na sessão da prévia.
- `inbox-01` (Caixa de atendimento) responde, resolve e reabre conversas localmente, sem envio real. Cada conversa guarda o próprio rascunho, que só some ao enviar. Abaixo de 760 px, lista e conversa viram duas telas, com botão de volta; abrir leva o foco ao título da conversa e voltar devolve ao item da lista (ou à primeira conversa que restou, ou ao filtro ativo, se ela saiu da lista). Cada conversa abre no fim do histórico.
- `bento-01` (Home de dados em bento) é a página inicial de um site de dados numa grade de 12 colunas: barra de menu em pílula fixa no topo, hero sobre foto, número grande com período escolhido no `Segmented`, trio de indicadores com `Sparkline`, análise larga e nota sobre os dados. Os números são de exemplo e a tela diz isso. No Tema Vidro, `Card`, `Segmented` e `Button` ganham a camada de vidro; nos outros temas o mesmo template sai sólido. Abaixo de 760 px, uma coluna só. Pedido em viniciuscoimbra/refy-design#18.
- `files-01` (Arquivos com pastas) segue o Drive e a árvore de arquivos do GitHub: `TreeView` com as pastas, `Table` com uma coluna de `Checkbox` e `BulkActionBar` acima da tabela quando há arquivos marcados ("Selecionar todos os N", baixar, mover, compartilhar e excluir). Excluir tira os arquivos da lista; as outras ações só avisam, sem envio. Limpar a seleção devolve o foco à tabela. Abaixo de 760 px, a árvore fica acima da tabela.
- `inspiration-01` (Mural de inspiração) segue o Pinterest e o Unsplash: `Masonry` com as fotos dos templates em alturas diferentes, filtro por tema no `Segmented`, salvar com `IconButton` (`aria-pressed`) e "Carregar mais", que leva o foco à primeira foto nova. Tab segue a ordem das fotos, linha a linha.
- `stay-search-01` (Busca de estadia) segue o Airbnb e o Booking, com oito estadias fictícias em cinco bairros de nome genérico (formas da mesma malha de `area-01`). `FilterBar` com pílulas (cancelamento grátis, piscina, pets, espaço inteiro) e "Preço" com `Range`, cujo valor aparece no rótulo; "Mais filtros" abre a gaveta com tipo de lugar, quartos, comodidades e "Mostrar N resultados" com a contagem da lista filtrada. "Datas" abre um `Drawer` com `Calendar` em intervalo e `dayInfo`: menor preço por noite entre as estadias que passam nos filtros, em reais pelo idioma da página, as noites mais baratas em `positive` e as esgotadas (dias 9, 20 e 27) com traço e "Esgotado" no nome do dia. O Calendar não desabilita dias soltos, então o template recusa intervalo que atravessa noite esgotada e explica. Escolher datas recalcula preço médio e total de cada `EntityCard` ("R$ 1.420 por 3 noites") e os marcadores de preço no mapa (`D3Chart` geo). Passar o mouse ou focar um cartão destaca o marcador, e o marcador destaca o cartão; no teclado, as setas no mapa destacam os cartões do bairro. Filtros valem para lista e mapa. Abaixo de 900 px, uma coluna, com o mapa recolhido atrás de "Mostrar mapa".
- `checkout-01` (Checkout) segue o Stripe e o Mercado Pago: resumo do pedido com `NumberInput` por linha e subtotal, frete e total em reais formatados pelo idioma da página; `Segmented` entre cartão (`PaymentCardInput`) e Pix (`QRCode` com BR Code fictício válido, chave `pix@example.com`, valor igual ao total, mais "Copiar código" com aviso no `ToastRegion` e prazo de 30 minutos em texto). "Pagar R$ X" só habilita com o cartão completo; no Pix o botão diz "Já paguei". Pagar mostra a confirmação e leva o foco ao título, sem chamada externa. Os dois painéis ficam montados, então voltar ao cartão mantém o que foi digitado. "Voltar ao pagamento" limpa o cartão, desabilita Pagar de novo e leva o foco ao título "Pagamento". Abaixo de 860 px, uma coluna na mesma ordem do Tab (pagamento, depois resumo). Só cartões de teste públicos (4242 4242 4242 4242).
- `BlogBlock` mantém o nome público e a chamada sem props, mas agora compõe `TextArticleBlock` com Lorem ipsum. O conteúdo autoral e as imagens antigas não fazem parte do candidato. O catálogo usa a mesma composição neutra. O destino Tipografia também usa texto fictício.

Automação e revisão visual do agente não substituem a aprovação estética do mantenedor. Leitor de tela manual continua adiado.

## Navegação atual — 30/10/2026
A lista à esquerda agrupa as 14 variantes por categoria e permite busca. Apenas uma composição é montada por vez. No celular, o seletor Template (ou Block na entrada legada) substitui a lista. Prévia Desktop/Tablet/Celular, expansão, reinício e arquivos reais são preservados. login-02 demonstra Google, GitHub e Apple por OAuthButton; os demais provedores estão documentados em Componentes/Moléculas/OAuthButton.
