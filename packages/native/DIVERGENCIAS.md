# Divergências entre @refy-design/mobile e @refy-design/web

Este arquivo lista o que o nativo faz diferente da web e por quê. Ele foi escrito a partir do código e dos testes, e conferido no simulador de iPhone em 06/11/2026 (seção "Comparação visual").

## O que vale para todos os componentes

| Web | Nativo | Razão |
|---|---|---|
| Cascata de variáveis CSS | `RefyProvider` resolve os tokens de cada modo; `RefyScope` resolve de novo para uma subárvore | O RN não tem cascata. Re-resolver mantém aliases como `--brand → --primary` iguais aos da web |
| `color-mix()` e `oklch()` | cor sRGB calculada no build (`@refy/tokens`) e `t.mix()` em tempo de execução | O RN não entende essas funções. 33 cores conferidas no Chromium, diferença zero |
| `:hover` | não existe; o estado pressionado usa as cores de hover e active somadas | Toque não tem hover. O desktop mostra as duas durante o clique |
| `:focus-visible` com anel | sem anel desenhado | No toque não há foco de teclado; VoiceOver e TalkBack desenham o próprio foco |
| Setas, Home e End (roving tabindex) em Tabs, Segmented, ChoiceCard, WizardStepper | o leitor de tela percorre item a item e anuncia o estado | Teclado físico em celular fica fora do MVP |
| Área de clique do tamanho do desenho | `hitSlop` completa 44 pt sem mudar o desenho | Mínimo da Apple e do Material. O teste `a11y.test.tsx` cobra isso em toda a galeria |
| `className` | `style` | O RN não tem classe |
| `onClick` do DOM em Button | `onPress` | Evento do `Pressable`. Onde o contrato declara `onClick` (Item), o nome fica |
| Pilha de fontes (`Inter, system-ui, ...`) | primeira família do token, entregue ao `fonts` do provider | O app registra as fontes com expo-font e mapeia família e peso para o nome registrado |
| `calc()` e `dvh` em tokens | valor calculado no componente | `--dialog-max-height` vira altura da tela menos o padding do scrim |
| `--brand-gradient` (`linear-gradient`) | degradê SVG no Card invertido | O RN não tem gradiente em `backgroundColor` |
| `box-shadow` | `boxShadow` com a mesma string | Exige RN 0.76+ com a nova arquitetura (Expo 54 já usa) |
| Fundo de token com `linear-gradient(...)` (ex.: `--button-primary-background`) | `experimental_backgroundImage` com a mesma string, em Button, IconButton e Fab | `backgroundColor` não aceita degradê; antes deste ajuste o botão primário de um tema com degradê ficava transparente |
| `.md svg { width: 16px }` e `color` herdado pelo ícone | `useIconStyle()` devolve tamanho e cor que o componente decidiu | O RN não herda cor nem seleciona o filho por CSS. O ícone do app lê o contexto |

## Limite da plataforma

A régua de paridade (`scripts/native-parity.mjs`) separa da dívida o que difere porque um lado não tem o recurso. A família fica `limite-da-plataforma` no catálogo, e cada diferença vai para `limits` em `src/catalog/native-parity.json`, com o motivo. Só sai da dívida o que está em `PLATFORM_LIMITS`, com motivo escrito; prop ou valor sem motivo continua contando como divergência.

| O que difere | Onde | Motivo |
|---|---|---|
| `required` e `minLength` | campos da web | Validação do `<form>` do HTML ao enviar; o RN não tem formulário |
| `value` e `defaultValue` número ou lista | campos da web | Tipo do atributo `value` do HTML; no RN o valor é texto |
| `value` | Button, IconButton, OAuthButton, GoogleButton, Fab | Valor do `<button>` enviado com o `<form>` |
| `value`, `defaultValue`, `placeholder`, `maxLength` | Checkbox, Switch | Atributos do `<input>` que a caixa de marcar não usa |
| filhos `<option>` | Select | `<option>` e `<optgroup>` do `<select>`; o celular recebe `options` |
| `name` obrigatório | RadioGroup da web | Agrupa os rádios do `<form>` e dá nome ao campo no envio; o RN não tem formulário |
| `maxLength` | RichTextEditor do celular | O editor da web é `contenteditable`, sem `maxLength` |
| `disabled` | LinkCard e Marker do celular | `<a>` e `<mark>` do HTML não têm `disabled` |
| `captions` | Video da web | Legenda em `<track>`; no celular o player é do app (`renderVideo`) |
| `scrim` | Menu do celular | Véu da folha modal; o menu da web é um popover sem véu |
| `delayMs` e `shortcut` | Tooltip da web | Espera do hover e atalho de teclado; o celular abre no toque longo |
| texto em `width` e `minTableWidth` | Drawer e Table da web | Texto de CSS (rem, %, calc) não existe no estilo do RN |
| `codeBlockProps` | Trace do celular | Copiar e realçar que o app injeta no CodeBlock do celular |

## Por componente

**Select.** `label`, `hint`, `error`, `block`, `placeholder` e `onValueChange` são os mesmos nos dois. A web recebe `<option>` como filhos; o nativo recebe `options`, porque o RN não tem `<select>`, e abre a lista numa folha modal que sobe de baixo enquanto o véu esmaece (no tema de vidro a folha é vidro). O `placeholder` da web é uma primeira opção vazia: na escolha única, escolhê-la limpa o valor; com `multiple`, `onValueChange` recebe o valor da primeira opção marcada na ordem da lista, ou texto vazio se nenhuma estiver marcada; no celular ele fica fora da lista, que só tem `options`. Diferença que sobra: `options` ainda não existe na web; com sobrecarga ou com `children` opcional, o tipo de quem já usa quebrava (revisão de 27/12). `defaultValue` guarda a escolha sem `value` nos dois. `required`, os valores número e lista de `value` e os filhos `<option>` são do `<select>` do HTML e ficam só na web.

**SettingRow.** `href`, `target`, `rel` e `onClick` saem; entram `onPress` e `switchProps` (o `Switch` do sistema). Navegação no app é do roteador, não de link.

**Segmented.** Em `iconOnly` não há tooltip; o rótulo vira só o nome acessível. Toque não tem hover para abrir tooltip.

**Tabs.** Sem `id` e `aria-controls` entre aba e painel; o RN não tem essa ligação. A lista rola na horizontal quando não cabe, como o `overflow-x` da web.

**WizardStepper.** `variant="auto"` fica compacto quando cada etapa teria menos de 96 pt, a mesma regra da web, medida com `onLayout`. A lista "Todas as etapas" abre dentro do fluxo, abaixo da barra, e não por cima do conteúdo como na web. Sem teclado (setas, Home e End).

**ChoiceCard.** O grid vira linhas com largura calculada pela largura medida. Cards com preview não alinham preview e texto entre si numa mesma linha (a web usa `subgrid`).

**Modal.** Usa o `Modal` do RN: o botão voltar do Android fecha, e o título é anunciado ao abrir. O desfoque do scrim (`backdrop-filter`) não existe no RN.

**Toast e ToastRegion.** Não há popover nem top layer: a região é `position: absolute` e deve ser montada uma vez na raiz do app. A área segura entra por `style`, porque o Refy não depende de `react-native-safe-area-context`. Segurar o dedo pausa o tempo, no lugar do hover. Com leitor de tela ligado o toast não some sozinho; na web ele some depois de `duration`. `fromTop` existe nos dois: a região de cima o passa, e o toast solto entra por cima.

**Chip.** `aria-pressed` vira `accessibilityRole="togglebutton"` com `selected`; em `selectionMode="radio"`, papel `radio` com `checked`. `ChipGroup` existe nos dois, com o mesmo `value` por chip: `single` é um `radiogroup` nomeado pelo rótulo, `multiple` alterna cada chip; sem setas, porque o leitor de tela percorre chip a chip. O check aparece sem a animação de giro e largura. Sem `translateY` de hover.

**IconButton.** O nome acessível obrigatório é `accessibilityLabel` (na web, `aria-label`). Os tamanhos de 28, 32 e 36 pt ganham `hitSlop` até 44 pt.

**Avatar.** `src` continua aceitando URL; `source` aceita imagem empacotada (`require`), que é como o app carrega arquivo local. O gradiente por `seed` usa o mesmo hash da web e é desenhado em SVG.

**Fab.** Mesmo desenho; posicionar é do app, como na web. Sem `:hover`.

**BrandLogo.** O ponto pulsa com `Animated`; com movimento reduzido fica parado, como na web. Com `symbol`, o símbolo é SVG (`react-native-svg`) e a palavra usa a família "Manrope" em peso 800, como na web; o app registra a fonte com o expo-font, senão o sistema cai na fonte padrão. `height` fixa a altura em pt.

**ScrollArea.** `maxHeight` aceita número, porcentagem e `"240px"`. Outras unidades CSS são ignoradas.

**Switch.** Desenhado com os tokens do tema (`--switch-*`, `--primary`), não com o `Switch` do sistema, para ficar igual à web em qualquer tema. O estado sai por `onValueChange(checked)`, como na web. `onCheckedChange` é o nome antigo e segue aceito na 1.x; com os dois, só ele roda. A trilha que escurece no hover aparece enquanto o dedo está apertando.

**Checkbox.** O estado sai por `onValueChange(checked)`, como na web; `onCheckedChange` segue aceito na 1.x e, com os dois, só ele roda. `description` também vira `accessibilityHint`. O check aparece sem a animação de escala da web.

**RadioGroup.** `name` e `inputProps` saem: são do formulário HTML (na web `name` segue obrigatório). O grupo tem papel `radiogroup` e cada linha papel `radio` com `checked`.

**Label.** É o `FieldLabel` que Input, Textarea e Select já usam, exportado com o nome da web. Filhos opcionais, como no `<label>`. Sem `htmlFor`: no RN o campo aponta para o rótulo com `accessibilityLabelledBy` e o `nativeID` do Label.

**Divider.** Papel `separator` com `aria-orientation`. O rótulo central só aparece na horizontal, como na web.

**Spinner.** Papel `progressbar` com `busy`, porque o RN não tem `role="status"`. Com movimento reduzido para de girar e a borda fica pontilhada, igual à web.

**Skeleton.** O brilho é um degradê SVG que anda por cima do fundo; a web anima `background-position`, que o RN não tem. Fica escondido do leitor de tela, como o `aria-hidden` da web.

**StatusDot.** O halo é um círculo atrás do ponto; o pulso cresce o halo de 3 para 6 pt e baixa a opacidade de 18% para 8%, os mesmos números do `box-shadow` animado da web.

**Slider e Range.** Tocar na trilha leva o controle ao ponto, e arrastar segue o dedo, como o pointer capture da web. No lugar de setas, Home e End, o leitor de tela ajusta um passo por gesto (`adjustable`, ações `increment` e `decrement`). Sem o aumento de hover; enquanto arrasta, o controle cresce e ganha o halo, igual à web. Durante o arraste a trilha não deixa a tela rolar.

**ToggleGroup.** Cada botão tem papel `togglebutton` com `selected`, no lugar de `aria-pressed`.

**Pagination.** A sequência de páginas é a mesma função da web (`paginationPages`). A página atual anuncia `selected`, no lugar de `aria-current="page"`. Os botões de 32 pt ganham `hitSlop` até 44 pt.

**Otp.** O primeiro campo pede o código do SMS ao sistema (`textContentType="oneTimeCode"` no iOS, `autoComplete="sms-otp"` no Android), e o código que chega ou é colado se distribui pelos campos. Sem setas: o toque escolhe o campo. Apagar num campo vazio limpa o anterior e volta para ele.

**Bubble.** Largura máxima de 85% da linha, no lugar de `65ch`, que o RN não tem.

**Marker.** Vai dentro de um `<Text>`. Texto aninhado no RN não aceita padding nem raio, então o realce é só fundo e cor.

**GoogleButton.** É o Button secundário com as cores `--auth-control-*`, como na web. Sem hover; o toque usa `--auth-control-active`. Com `appearance="field"` a marca continua vencendo: só o conteúdo vai para o começo, como na web.

**Button.** `appearance="field"` segue a precedência do `.btn.field` da web: no repouso, fundo, borda e texto de campo, peso regular e conteúdo no começo (o link mantém as cores dele); no toque, que soma hover e aperto, borda e texto do hover do campo, com o fundo da variante. Sucesso e erro vencem nos dois. Sem vidro, como na web.

**AspectRatio.** Igual à web: largura toda e `aspectRatio`.

**Prose.** Fica fora do nativo. Ela estiliza HTML solto (títulos, parágrafos, listas) por seletor, e o RN não tem HTML nem seletor: no app cada texto já sai com o estilo do componente que o mostra.

**Accordion e Collapsible.** Abrir e fechar usa `LayoutAnimation` com `--motion-context-duration`; no tema de vidro o Accordion anima por quadro a altura, o afastamento e os cantos da faixa no mesmo tempo, como a web; com movimento reduzido o bloco aparece sem transição. O título anuncia `expanded`, no lugar de `aria-expanded` e `aria-controls`. Sem hover: o toque num item fechado mostra `--legacy-surface-hover` enquanto o dedo está apertando.

**Callout.** Papel `summary`, porque o RN não tem `role="note"`. O degradê do tom `upsell` é SVG. A saída anima opacidade e 4 pt para cima, como a web, e só então desmonta e chama `onDismiss`.

**ButtonGroup.** Recebe `Button` do nativo como filhos e troca a variante e os cantos, como a web. A opção ativa anuncia `selected`, no lugar de `aria-pressed`.

**AvatarGroup.** Sem tooltip, porque toque não tem hover: o nome de cada pessoa vira o nome acessível, e o "+N" lê os nomes que ficaram de fora. O anel é uma borda da cor da superfície em volta de cada avatar.

**SectionHeader.** Sem `id` de âncora: no app não há sumário com rolagem por âncora. O título tem papel `header`.

**ActivityItem.** O autor não vira link (`href`, `target`): navegar é do roteador do app. Em largura estreita a web quebra a ação para a linha de baixo por container query; no nativo a ação fica sempre à direita.

**NavCard.** `href`, `target`, `rel` e `onClick` saem; entra `onPress`. O estado de hover (borda da marca, sombra, seta colorida) aparece enquanto o dedo está apertando. `current` anuncia `selected`. `eyebrow` e `direction` são os da web: `back` põe a seta à esquerda, `forward` alinha o texto à direita.

**PersonCell.** Igual à web; nome e linha de apoio cortam com reticências numa linha.

**UsageMeter.** O texto lido pelo leitor de tela é "usado de limite unidade", igual ao `aria-valuetext` da web.

**ScoreGauge.** Papel `progressbar` com valor de 0 a 100, porque o RN não tem `role="meter"`. O arco é SVG e cresce até o valor com `--motion-context-duration`; com movimento reduzido nasce no valor.

**StickyBar.** Na web a barra gruda no topo com `position: sticky`; o RN não tem isso. O app monta a barra sobre a lista e liga `visible` pela rolagem; a entrada e a saída são as mesmas (opacidade e deslize). O meta só aparece acima de 720 pt de largura, a mesma regra da web.

**StickyFooter.** `sticky` (padrão) é o rodapé montado fora do ScrollView, que já o prende embaixo; `fixed` o põe sobre o pé do pai (`position: absolute`), e a tela deixa o espaço dele, porque o celular não insere o espaçador da web. A área segura entra por `bottomInset`, porque o Refy não depende de `react-native-safe-area-context`; na web é `env(safe-area-inset-bottom)`.

**Camada ancorada (AnchoredLayer).** A web posiciona o painel na top layer do documento; o nativo abre um Modal transparente e mede o gatilho com `measureInWindow`. A conta de posição (virar de lado, encostar na borda) é cópia de `floatingPosition` da web, e o teste de paridade compara as duas em 144 combinações. Escape do teclado vira voltar do Android e o gesto de escape do VoiceOver.

**Menu / ContextMenu.** Sem navegação por setas, Home/End nem busca por letra: no toque cada item é um alvo de 44 pt e o leitor de tela percorre a lista. `shortcut` não aparece. O menu de contexto abre no toque longo, no ponto do dedo; pelo leitor de tela, a ação "Abrir menu" ancora na própria área. `style` (caixa do gatilho) e `scrim` são só do nativo.

**Popover.** Sem foco automático no primeiro controle: o Modal já prende o leitor de tela no painel.

**Tooltip.** Sem hover nem foco de teclado: abre no toque longo e fecha no toque seguinte. O texto vai também para o `accessibilityHint` do gatilho. Sem a seta (a bolha pode encostar na borda e a seta apontaria para o lugar errado). `shortcut`, `delayMs` e `portalled` ficam só na web.

**Snackbar / SplitButton / FabMenu.** Mesmas cores, medidas e composição da web (Button + Menu, Fab + Menu). O FabMenu escurece a tela com o próprio Menu (`scrim` de 24% de ink-1).

**Calendar.** Cada dia é um alvo de 44 pt (a web usa 36), então o mês tem 308 pt de largura em vez dos 252 do `--calendar-month-width`. O círculo do dia segue `--calendar-day-size`. Sem prévia do fim do intervalo no hover e sem navegação por setas e PageUp/PageDown: o leitor de tela lê cada dia pelo nome completo ("sexta-feira, 6 de novembro de 2026"). A grade, o rótulo do mês e a regra do intervalo (`calendarCells`, `calendarMonthLabel`, `nextRange`) são as mesmas da web.

**DatePicker.** Mesmo desenho da web: botão com a data, Calendar num Popover e "Limpar data".

**DateInput.** A conta (conferir a data por partes, ordem dos campos, colar e o pulo para o próximo campo) é cópia idêntica da web em `pure/dateParts.ts`. Cada campo é um `TextInput` com teclado numérico (`number-pad`) e nome "rótulo, Dia"; a data colada chega pelo `onChangeText` com mais dígitos do que o campo cabe. A ordem dos campos vem da prop `locale` (padrão `pt-BR`), porque o celular não tem o idioma da página; na web a mesma prop vence o idioma do provider. Mensagens de erro fixas em português, com a data no formato dd/mm/aaaa.

**PhoneInput.** O país abre num Menu (a web usa um `select` invisível sobre a bandeira). Teclado de telefone e preenchimento automático do sistema. `onValueChange` e `onChangeText` entregam o número (com os dois, só `onChangeText` roda); com `country="BR"` ele vem com máscara, como na web, e o campo só mostra a máscara quando é controlado por `value` (sem `value`, ele mostra os dígitos digitados). A lista de países e a máscara são cópias da web conferidas no teste de paridade.

**PostalCodeInput.** `onChangeText` recebe o CEP já com máscara 00000-000 e é obrigatória: o celular ainda não tem `onValueChange`. Na web, `onChange` e `onValueChange` são opcionais. Igualar quebra quem já usa um dos lados (sobrecarga quebra wrapper tipado com `typeof`), por isso fica para a 2.0. Botão embaixo do campo em telas de até 480 pt, como a regra de 30rem da web.

**HelpField.** Sem hover: o ícone abre a ajuda num Popover no toque. O texto de ajuda vai para o `accessibilityHint` do campo. `htmlFor` fica só na web.

**ColorField.** Mesmas props da web. A amostra abre o seletor num Popover, com matiz, saturação e luminosidade em Sliders e as cores do tema como atalhos; o hexadecimal digitado vale ao sair do campo ou no ↵ do teclado. `name` é do formulário do HTML e fica só na web.

**Combobox.** A lista abre dentro do contorno do campo, como na web, e fecha ao escolher ou quando o campo perde o foco. Sem navegação por setas nem a tecla ↵ na linha ativa: no toque cada sugestão é um alvo de 44 pt. O campo usa o papel `search` do sistema: o papel `combobox` do RN vira um botão no iOS e o leitor de tela deixaria de oferecer digitação. Filtro e seções (`comboboxSections`) iguais aos da web.

**Multiselect.** Mesma conta da web para os chips que cabem e o "+N" (`visibleChipCount`), com a largura do contador medida uma vez. Backspace no campo vazio tira o último chip. No modo `overlay` a lista abre numa camada ancorada (Modal), então o teclado fecha enquanto ela está aberta. O campo é um texto comum com dica para o leitor de tela, pelo mesmo motivo do Combobox.

**Carousel.** Mesmas setas e "1 de N"; no toque também troca com arrasto lateral. Sem setas do teclado.

**Message / MessageScroller.** Mesma composição (Avatar + autoria + Bubble). O histórico acompanha a última mensagem e mostra "Ir para mensagens recentes" quando a pessoa rola para cima, como na web. A entrada de mensagem nova sobe 6 pt, como a animação da web.

**CodeBlock.** O nativo não traz área de transferência nem realce de sintaxe, para não somar dependência ao pacote: o app injeta `copyToClipboard` (ex.: expo-clipboard) e, se quiser cores, `highlight`, que devolve trechos com os mesmos nomes de token do Prism e pinta com os mesmos `--code-syntax-*` da web. Sem `copyToClipboard`, o botão copiar não aparece. O texto é selecionável.

**BillingCard / PlanCard / DangerZone.** Mesmas medidas e cadeias de token. No PlanCard, `ctaPosition="bottom"` põe o botão no fim com `marginTop: "auto"`, como o `margin: auto 0 0` da web; numa linha de cartões com a mesma altura, os botões se alinham. No PlanCard destacado, a borda de 2 pt faz o papel de borda + anel de 1 px da web; o degradê do topo é SVG.

**UserMenu e HelpMenu.** Compõem o Menu nativo. O atalho de teclado da web (⌘K) não aparece no toque; o item continua. `aria-describedby` fica só na web.

**NotificationBell.** O painel tem 340 pt ou a largura da tela menos 16, o que for menor. O número do sino entra sem a animação de "pop" da web. Cada notificação lê título, "não lida", descrição e tempo numa frase só.

**WorkspaceSwitcher.** As setas do teclado e o Enter da web não existem no toque; a busca (5 ambientes ou mais) recebe o foco ao abrir. No modo compacto o avatar fica com 32 pt dentro do alvo de 40 (na web ele ocupa os 40). O check entra sem a animação de "pop".

**SettingsSubnav.** Na web cada item é um link real (`href`, `renderLink`). No nativo não há endereço a seguir: o toque chama `onNavigate` e o app navega. O item ativo anuncia "selecionado" no lugar de `aria-current="page"`. `--subnav-item-padding` é atalho de CSS com dois valores; o nativo usa `--space-2` e `--space-3`, que são o padrão dele.

**KanbanCard.** Título com `onOpen` vira um toque com sublinhado ao pressionar, no lugar do sublinhado do hover.

**PropertyActionGroup.** A largura de 360 pt que empilha os botões é medida no próprio grupo, como o `@container` da web. O contorno do botão ativo é uma borda em volta dele (o RN não tem `outline-offset`). O botão que processa também fica desativado ao toque, porque o Button nativo trava durante o carregamento.

**PropertyMedia.** `aspectRatio` aceita número (largura ÷ altura, padrão 4/3) ou, em texto, um número positivo ou dois separados por `/` (`"4 / 3"`, `".5"`); outro texto, como `"auto 16 / 9"`, cai em 4/3. Na web o texto vai inteiro ao CSS. Sem setas do teclado. Até 544 pt de largura as setas descem para baixo e os pontos sobem 44, como a regra de 34rem da web. Cada ponto tem 22 pt de altura com 11 de folga para cima e para baixo, e encosta no vizinho sem sobrepor o alvo.

**FileUpload.** O celular não tem arrastar e soltar nem `<input type="file">`. A escolha vem de `pickFiles({ accept, multiple })`, injetado pelo app (expo-document-picker ou react-native-document-picker), e sem ele o botão não aparece: nenhuma dependência nova no pacote. O arquivo é `{ name, size, type?, uri? }` no lugar do `File` do DOM; a miniatura usa `uri` quando o tipo é `image/*`. A dica padrão diz "Escolha no seu dispositivo." porque "Arraste arquivos para cá" não vale no toque.

**VoiceRecorder.** Controlado como na web: o app grava e transcreve. A mensagem de erro padrão fala da permissão "nos ajustes" no lugar de "do navegador". No erro, os botões descem para baixo do texto: com 390 pt de largura, ao lado do texto eles espremiam a frase numa coluna de uma palavra. A web tem o mesmo aperto em tela estreita (`.action` com `flex-shrink: 0`); fica registrado para corrigir lá. O `variant="compact"` é igual ao da web (uma linha: descartar, faixa com ponto, tempo e 16 barras, pausar só com `onPause`, enviar); o grupo é lido pelo `accessibilityLabel` ("Gravando áudio" / "Gravação pausada").

**AlertDialog.** Usa o Modal nativo com papel de alerta. Enquanto `pending`, nem o voltar do Android fecha.

**Drawer.** `width` é número em pt (na web aceita texto de CSS) e para em 90% da tela. O painel de baixo também fecha ao arrastar o topo para baixo mais de 80 pt. Sem foco preso por teclado: o Modal do RN isola o leitor de tela. A margem segura do aparelho entra por `insets`, que o app tira de react-native-safe-area-context; o pacote não traz a dependência.

**Timeline.** A troca para linha à esquerda (640 pt) e a folga menor (380 pt) são medidas no próprio componente, como o `@container` da web. No horizontal, setas e Home/End do teclado não existem; a faixa rola no dedo. O marco atual anuncia "selecionado" no lugar de `aria-current="step"`.

**EventTimeline.** O horário vai como texto, sem `<time dateTime>`. A linha tracejada do modo compacto é uma borda tracejada do RN. `ActivityTimeline` continua como outro nome.

**PropertyCard.** `mediaProps` e `actions` usam os tipos nativos do PropertyMedia e do PropertyActionGroup. O `list` vira duas colunas só acima de 768 pt de tela, como a regra de 48rem da web.

**Matrix2x2.** A altura é `height` nos dois (padrão 460); na web ela é a altura mínima. Sem hover: o ponto cresce ao pressionar. Os rótulos dos quadrantes ocupam até 44% da largura no lugar de 190 px fixos, para não se cruzarem em 390 pt.

**Table.** A largura da coluna é `width` em pt e `minTableWidth` liga a rolagem lateral; no lugar de `className`, `style`. Os filtros abrem num painel ancorado com opções marcáveis, e a ordem é anunciada como "ordem crescente" ou "ordem decrescente".

**KanbanBoard.** Sem arrastar no toque: o card muda de etapa ou de posição pelo menu ⋯ e pelas ações do leitor de tela. A instrução visível diz isso ("Toque em ⋯ no card..."), diferente da web, que fala de arrastar e de teclado. Colunas de 264 pt numa rolagem lateral. `color` aceita token (`--info`, `var(--info)`) ou cor pronta; token que o tema não tem cai na cor de contorno.

**SwipeDeck.** Sem atalhos de teclado. O arrasto tem o mesmo limiar da web (72 pt) e fica preso a 140 pt; salvar não tem gesto e some com o cartão encolhendo. O item usa o PropertyCard nativo.

**Coverflow.** Sem teclado (Home, End, setas); no lugar, os botões de anterior e próximo e o toque no cartão vizinho. `itemWidth` nos dois (padrão 256, os 16rem da web). Com movimento reduzido, os cartões ficam retos e a troca é instantânea, como na web. `loop` e `autoplay` nos dois. No loop a trilha fica parada e cada cartão anda até a sua posição no círculo; quem troca de lado salta, sem cruzar a fila. O arrasto vai até metade do círculo para cada lado. O autoplay pausa com o dedo na tela, com o app em segundo plano, com o leitor de tela ligado (no lugar do foco dentro e do hover da web) e quando `disabled`; o botão de pausa anuncia `checked`, no lugar de `aria-pressed`.

**Questionnaire.** Sem `<form>`: o botão Continuar e o "enviar" do teclado fazem o envio da pergunta.

**GuidedTour.** O GuidedTourAnchor escurece a tela em volta do controle com quatro faixas (o `spotlight` do AnchoredLayer) no lugar do `box-shadow` da web; o recorte tem cantos retos. Sem devolução de foco ao fechar: o leitor de tela volta sozinho ao último elemento.

**ApprovalWorkbench.** Até 840 pt de tela, a fila vira faixa com rolagem lateral (cards de 260 pt) e o estado do item desce para baixo do nome, para o nome caber. O item ativo anuncia "selecionado" no lugar de `aria-current="step"`.

**Trace.** `codeBlockProps` repassa ao CodeBlock a área de transferência e o realce, que o nativo recebe do app.

**VisitSchedulePicker.** No celular os três painéis empilham e os dias selecionados ficam em duas colunas. A instrução diz "Toque" no lugar de "Clique". O título do painel e o selo do fuso quebram em duas linhas quando não cabem juntos.

**GeoAreaPicker.** Até 760 pt, mapa, controles e listas empilham, como na web. O texto do mapa indisponível diz "listas abaixo" quando empilhado e "ao lado" quando não. Exporta `geoAreaLists`, a regra de quem fica dentro e fora.

**IntentComposer.** `voiceRecorderProps` usa o VoiceRecorder nativo. O texto ocupa o Textarea sem borda; a borda do compositor fica na cor da marca enquanto o campo tem foco, no lugar de `:focus-within`. Os exemplos rolam de lado e "Experimente:" não aparece, como na web abaixo de 620 px.

**LineChart, AreaChart, BarChart, DonutChart, Sparkline.** Mesma geometria da web: `parity.test.tsx` compara os caminhos e as barras com a web renderizada em 520 de largura. Sem animação de entrada (linha desenhando, barra crescendo, anel varrendo): o gráfico aparece pronto. No toque, arrastar o dedo percorre os pontos do LineChart e soltar esconde o tooltip; com leitor de tela, o gráfico é ajustável, ponto a ponto, no lugar das setas, Home e End. BarChart, DonutChart e Sparkline são imagens com os valores no nome acessível. A tabela "Ver dados de" abre num Collapsible, no lugar do `<details>`.

**ChartLegend.** Item desligado anuncia "não selecionado" no lugar de `aria-pressed="false"`.

**D3Chart.** Todas as famílias da web. `line` e `area` usam a cena nativa (`src/chart/scene.ts`, comparada com a web em cinco casos). As demais (barra, dispersão, bolha, histograma, boxplot, candlestick, mapa de calor, pizza, rosca, barra radial, medidor, radar, treemap, pack, árvore, cluster, partição, sunburst, rede, acorde, sankey e mapa) usam cópia fiel das cenas da web em `src/chart/d3/`: `parity.test.tsx` falha se a cópia divergir da web numa linha que seja, fora o import das classes. `src/chart/d3/svg.tsx` traduz o SVG do DOM para react-native-svg e aplica as classes do D3Chart.module.css com os tokens do tema, e é por ele que `renderMark` e `renderOverlay` desenham o mesmo SVG (`<circle>`, `<path>`) nas duas plataformas. `stream` usa a cópia fiel do `useChartStream` da web. `zoom` usa a conta do `useChartNavigation` sem DOM (`src/chart/navigation.tsx`): no lugar da roda do mouse e do arrasto, botões Aproximar, Afastar, Anterior e Próxima e a pinça com dois dedos; o gesto que teve pinça não seleciona ponto. `brush` é o mesmo intervalo de dois controles que a web mostra abaixo do gráfico, sem a faixa arrastável em SVG.

No toque, arrastar o dedo escolhe a marca mais próxima e mostra o tooltip. Com leitor de tela, o gráfico é `adjustable`: deslizar para cima ou para baixo anda item a item e lê o valor; tocar duas vezes seleciona. A tabela "Ver dados de" abre num Collapsible nas famílias novas; `dataTable="screen-reader"` não mostra a tabela, porque o nativo não tem tabela só para leitor de tela.

**TimePicker.** Sem setas, PageUp, PageDown, Home, End e Esc: o campo aceita digitação ("9", "930", "21h") e um botão ao lado abre a lista de horários, rolada até o atual, em que cada horário é um botão de 44 pt. Exibição em pt-BR (24h) por padrão; `locale` muda o relógio. O fuso usa o Select nativo (folha modal). As regras de leitura, formato e fuso (`src/pure/time.ts`) são cópia de `src/components/TimePicker/time.ts`, e o teste falha se divergirem. O nome do fuso vem de `timeZoneName: "longGeneric"` do `Intl`; num motor sem essa opção (Hermes antigo), cai na cidade do id ("Sao Paulo").

**Calendar com `dayInfo`.** A célula passa de 44 para 58 pt de altura e o círculo vira um retângulo arredondado com o número e o texto. O leitor de tela ouve a data por extenso e depois o `label` ("sexta-feira, 18 de dezembro de 2026, R$ 380 por noite"); na web o nome começa pelo número e pelo texto visíveis (WCAG 2.5.3). Sem a prop, nada muda.

**NumberInput.** Sem PageUp, PageDown, Home e End: no leitor de tela o campo é ajustável e deslizar para cima ou para baixo muda um passo. O texto segue o pt-BR (vírgula decimal), não o locale do aparelho. `hideLabel` tira o rótulo da tela e o deixa no `accessibilityLabel`.

**TreeView.** Sem setas, `*` e busca ao digitar: cada linha é um botão que abre a pasta e escolhe o item, e o leitor de tela ouve nome, nível, posição, aberto ou fechado e selecionado. Linhas com 44 pt de altura para o toque.

**BulkActionBar.** Sem Esc e sem `returnFocusRef`: o RN não tem foco de teclado para devolver. `placement="floating"` fica no rodapé do pai (posição absoluta), não da tela.

**Masonry.** Cada item mede a própria altura e vai para a coluna mais baixa; a web usa a grade com linhas de 4 px. "Carregar mais" não leva o foco ao primeiro item novo.

**FilterBar.** A linha rola com o dedo, sem as setas e a sombra das bordas da web. A gaveta abre sempre de baixo (`side="bottom"`), e "Limpar" fica só nela quando há `moreFilters`. A pílula com `content` mostra "▾" no texto e é botão para o leitor de tela; o "Mais filtros" leva o número no texto ("Mais filtros · 2"). Texto fixo em português e número no formato pt-BR.

**Gantt.** Sem `treegrid` nem setas: cada linha da coluna de nomes é um botão com o nome completo do item ("Lançamento beta, 3 de março a 21 de março, 60% concluído, atrasado"), e o grupo é um botão com estado aberto ou fechado. As setas de dependência não são desenhadas; "depois de …" vai no nome lido. Sem a porcentagem ao lado da barra e sem a legenda de status. A linha do tempo rola de lado com o dedo, começa rolada até "Hoje" e sai da árvore de acessibilidade (a coluna de nomes já diz tudo). Linhas com 44 pt. Datas e textos fixos em pt-BR.

**VirtualList.** Sobre `FlatList`, com o mesmo contrato. Com `itemHeight`, usa `getItemLayout` e `scrollToIndex` é exato; sem ele, a FlatList mede cada linha sozinha e `estimateHeight` só entra no cálculo da janela e no salto para uma linha ainda não medida (rola até a posição estimada e tenta de novo). `overscan` vira `windowSize`/`initialNumToRender`, contados em telas, não em linhas. `align: "auto"` vira `"start"` (a FlatList não tem "só o necessário"). Sem teclado, roving tabindex e `aria-setsize`/`aria-posinset`: o leitor de tela percorre as linhas com o gesto dele e a lista é `role="list"`. Com `selectable`, cada linha é um botão de no mínimo 44 pt com `accessibilityState` selecionado e "N de total" no `accessibilityHint`, no lugar de `listbox`/`option`. O carregamento é anunciado com `announceForAccessibility` ("Carregando mais…", "Mais 40 itens carregados"). Textos fixos em pt-BR.

**SeatMap.** Sem `grid` e sem setas: cada assento é um botão de 34 pt (alvo de 44 pt com `hitSlop`) que o leitor de tela percorre, com `accessibilityState` selecionado ou desativado. Ocupado e bloqueado ficam desativados (o leitor diz "esmaecido" além de "ocupado"). A contagem vai num texto com `accessibilityLiveRegion`. O mapa rola de lado com o dedo em tela estreita. Bloqueado tem traço, sem as listras da web. Textos fixos em pt-BR e preço no formato pt-BR quando não há `formatPrice`.

**SeatMap com `passengers`.** Mesma regra da web (assento vai para o passageiro ativo, a vez passa para o próximo sem assento, no limite troca o assento do ativo, o próprio assento de novo libera, o de outro passa a vez para ele) e o mesmo anúncio na região live. A lista de passageiros é um `radiogroup` de botões de 44 pt que o leitor percorre, sem setas. Textos fixos em pt-BR.

**Calendar com `isDateDisabled`.** O dia desligado fica `disabled` com o número riscado, como os dias fora de `min`/`max`; o leitor de tela continua passando por ele e diz "esmaecido". Na web ele fica com `aria-disabled` e segue focável pelas setas, enquanto `min`/`max` mantêm o `disabled` nativo.

**Reactions.** Sem setas no seletor: cada emoji é um botão de 44 pt que o leitor de tela percorre. Quem reagiu vai para o `accessibilityHint` e para o tooltip do toque longo, não para o hover. Sem o movimento da contagem ao mudar. "+N" mostra o resto sem mover o foco. Texto fixo em português e contagem no formato pt-BR. Com `picker="full"`, o popover leva o EmojiPicker nativo.

**EmojiPicker.** Sem setas, Home/End e parada única de Tab: cada emoji é um botão de 44 pt que o leitor de tela percorre, e cada aba é um `tab` com estado selecionado. Os recentes ficam só na memória do app, separados por `recentKey`: o pacote não depende de armazenamento persistente (a web grava em `localStorage`). Sem a prévia do emoji em foco no rodapé. A busca escolhe o primeiro resultado pela tecla de enviar do teclado. A contagem da busca vai num texto com `accessibilityLiveRegion`. A lógica pura (dados, busca, tom de pele) é uma cópia idêntica de `src/components/EmojiPicker/emojiData.ts` em `src/pure/emojiData.ts`, conferida pelo teste. Nomes das abas fixos em português; nomes dos emoji em inglês, como na web.

**CommentThread.** Sem `article` nem lista: o cabeçalho de cada comentário é um `header` acessível lido como "Ana Souza, há 2 horas, editado", e recebe o foco do leitor de tela quando o comentário novo chega em `comments`. Responder e editar abrem o Mentions nativo com o teclado; sem Ctrl+Enter e sem Esc (os botões Comentar, Salvar e Cancelar fazem isso). As @menções não ficam destacadas no texto publicado. Data relativa montada sem `Intl.RelativeTimeFormat` ("há 5 minutos", "ontem"), para não depender do Hermes. "Comentário excluído" é anunciado com `announceForAccessibility`, sem mover o foco. Textos fixos em pt-BR.

**Countdown.** Pausa com o app em segundo plano (`AppState`), no lugar da aba oculta da web, e recalcula pelo relógio ao voltar. O rótulo do `accessibilityRole="timer"` muda uma vez por minuto e o fim é anunciado uma vez com `announceForAccessibility`. Sem o movimento dos dígitos ao virar. Texto e plural fixos em português, montados sem `Intl` para não depender do Hermes; no formato em linha o dia sai como "2d".

**Timer.** A conta (relógio guardado, início, pausa, voltas e o tempo mostrado) é cópia idêntica da web em `pure/timerClock.ts`; o teste do pacote reprova se divergirem. Conta pelo relógio e refaz a conta quando o app volta do segundo plano (`AppState`), no lugar da aba oculta da web. Os avisos (início, pausa com o que falta, cada minuto cheio, volta e fim) saem por `announceForAccessibility`, não por região `status`. Textos fixos em português, e a duração falada é montada sem `Intl` (`timerDuration`), para não depender do Hermes.

**BottomNav.** No nativo não há link: todo destino é uma aba (`accessibilityRole="tab"` dentro de `tabbar`, com `selected`) e chama `onSelect`; `href` é ignorado e o app navega pelo seu roteador. A área segura vem da prop `bottomInset` (só no nativo, como no `StickyFooter`), porque o Refy não depende de `react-native-safe-area-context`; na web vem de `env(safe-area-inset-bottom)`. `position="sticky"` e `"fixed"` prendem a barra no pé da tela (`position: absolute`), `"static"` a deixa no fluxo. O número do aviso fica escondido do leitor de tela, que ouve "Mensagens, 3 novidades" no rótulo da aba.

**OverflowList.** Não mede a largura: mostra até `maxVisible` itens (padrão 3, nunca menos que `minVisible`) e o resto vai para o "+N", que abre o `Menu` do Refy ancorado no botão. Na web a conta segue a largura do contêiner com ResizeObserver e `maxVisible` é só um teto. Item com `href` abre o endereço com `Linking.openURL`.

**InstallmentPicker.** O cálculo (`computeInstallments`, tabela Price, resto do sem juros na 1ª parcela) é cópia idêntica da web em `src/pure/installments.ts`, conferida no smoke test. Sem parada única de Tab nem setas: cada opção é um rádio (`accessibilityRole="radio"` dentro de `radiogroup`) que o leitor de tela percorre. Os valores saem do `Intl.NumberFormat` no idioma da prop `locale` (padrão "pt-BR"; na web, a mesma prop vence o idioma do provider); os textos ("12x de", "sem juros", "ao mês", "Total", "1ª parcela") são fixos em português. `variant="compact"` usa o `Select` do Refy (folha modal) no lugar do `<select>` nativo do navegador.

**MiniPlayer.** O áudio diverge: o Refy não toca, só desenha. A web toca `track.src` sozinha com `<audio preload="none">` (como o AudioPlayer) e avança com `onNext` ao fim da faixa; no nativo quem toca é o app, pela prop `controller` (a mesma `AudioPlayerController` do AudioPlayer: expo-audio, react-native-track-player) ou por `playing` + `currentTime`. Sem `controller` e sem `onPlayingChange`, tocar abre `track.src` no app do sistema (`Linking.openURL`). Sem papel de região no React Native: a barra leva só o `accessibilityLabel`. A troca de faixa é anunciada com `AccessibilityInfo.announceForAccessibility` ("Tocando agora: …", fixo em português) no lugar da região viva. A área segura vem de `bottomInset` (só no nativo, como no BottomNav) e, com `aboveBottomNav`, a barra sobe a altura do token `--bottom-nav-height` (64) mais `bottomInset`. `position="sticky"` e `"fixed"` usam `position: absolute` no pé do contêiner. Tocar na capa ou no título abre o player inteiro (`onExpand`), sem foco próprio: o botão de abrir é o caminho do leitor de tela.

**PresenceAvatars e PresenceCursors.** Sem Tooltip no toque: o nome e o estado de cada pessoa vão no `accessibilityLabel` do avatar ("Ana Souza, ausente"). O "+N" não abre Popover: é um botão de 44 pt com `accessibilityState.expanded` que abre a lista logo abaixo da pilha. Sem `filter: grayscale` no RN: quem está ausente tem a foto com opacidade menor, além do anel tracejado e do ponto vazado. A cor vem da mesma conta da web (cópia idêntica de `presenceColorIndex`), lida no tema com `t.pick`; `color` aceita cor ou `var(--token)`. Os cursores são `Animated.View` com `pointerEvents="none"` e fora do leitor de tela (`accessibilityElementsHidden` e `importantForAccessibility="no-hide-descendants"`); a posição de 0 a 1 usa o tamanho medido no `onLayout`, e o movimento é uma animação de `--motion-context-duration` que some com movimento reduzido. Textos ("3 pessoas vendo", "Também vendo", "ativo", "ausente") fixos em pt-BR.

**ImageCropper.** Sem canvas no RN: o componente devolve só o recorte em pixels da imagem (`onCropChange`, `onCropComplete`), e o app gera o arquivo com a ferramenta dele (expo-image-manipulator, por exemplo); `cropImage` e `cropImageToDataURL` são só da web. O arraste e a pinça usam `PanResponder`; sem roda do mouse e sem teclado. No lugar do Slider, botões de 44 pt "Diminuir zoom", "Aumentar zoom" e "Recomeçar", com o zoom em texto ao lado. Para o leitor de tela, a moldura é `adjustable`: deslizar para cima e para baixo dá zoom, e as ações "Mover para a esquerda", "para a direita", "para cima", "para baixo" e "Recomeçar" fazem o que as setas e o Home fazem na web; o valor lido e o anúncio por `announceForAccessibility` têm o mesmo resumo da web ("Zoom 140%. Centro a 50% na horizontal e 50% na vertical."), no lugar da região viva. A moldura redonda é um `borderRadius` de metade da largura (com `aspect` diferente de 1 vira cápsula, não elipse). O tamanho natural da imagem vem do `onLoad`. Textos fixos em pt-BR.

**DataGrid.** Edição por toque, sem teclado de planilha: cada célula é um botão de 44 pt que lê coluna, linha, valor e erro ("Preço, linha 2: R$ 189,00"), sem papel de grade, `aria-rowindex` nem tabindex móvel. Tocar em texto ou número abre um campo na própria célula (o Enter do teclado confirma; sair do campo também), a opção abre a lista de rádios numa folha (Modal do Refy) e a data abre o Calendar na folha, com Limpar; a caixa alterna no toque com `accessibilityRole="checkbox"`. Ficam de fora a seleção de intervalo (Shift + setas e arrastar), copiar, recortar e colar várias células em TSV, Delete para limpar e Ctrl/Cmd + A. A validação é a mesma (obrigatório, tipo e `validate`): o valor que não serve deixa o campo aberto e o erro vai por `announceForAccessibility` e no `accessibilityHint` do campo, no lugar de `aria-invalid` e da região live. Leitura e formatação dos valores são cópia idêntica da web em `src/pure/gridValues.ts`, conferida no smoke test. Sem `position: sticky` no RN: com `stickyFirstColumn` a primeira coluna fica fora da rolagem lateral e o cabeçalho rola junto com as linhas; sem ela, o cabeçalho fica parado. `maxHeight` só aceita número. Idioma dos números e datas pela prop `locale` (padrão "pt-BR"; na web, o do provider); textos fixos em pt-BR. Ordenar e selecionar linhas seguem a web: o cabeçalho de coluna `sortable` é um botão que lê "Preço, ordenado crescente" e ordena em três toques, a ordem fica guardada por id (editar não faz a linha pular) e `selectable` põe uma caixa de 48 pt no começo de cada linha e uma no cabeçalho, com estado `mixed` quando só parte está marcada. `resizableColumns` nos dois: no celular, uma alça de 20 pt na borda direita do cabeçalho muda a largura no arrasto e chama `onColumnResize` ao soltar; o leitor de tela a lê como ajustável ("Redimensionar Preço") e aumenta ou diminui de 16 em 16, o passo das setas da web. Limites de 64 a 1200, como na web.

**PropertyPicker.** Sem atalhos de teclado: `shortcut` da propriedade e das opções é ignorado e não aparece. Cada propriedade é um botão de 44 pt ("Status: Em andamento") que abre uma folha (Modal do Refy) com o campo de busca e a lista, no lugar do Popover ancorado com combobox e `aria-activedescendant`: as opções são rádios que se tocam, e nas etiquetas são caixas que marcam várias com a folha aberta. A data abre o Calendar na folha, com Limpar. A mudança vai por `announceForAccessibility` ("Prioridade: Alta"), no lugar da região live. No layout vertical o nome ao lado do botão fica fora do leitor de tela, porque o botão já o lê. Idioma da data pela prop `locale` (padrão "pt-BR"; na web, o do provider); textos fixos em pt-BR, e a prioridade sem opções usa os cinco níveis em português.

**DeliveryTracker.** O mapa não usa o `D3Chart`: é um desenho próprio em `react-native-svg` com a mesma projeção Mercator do `d3-geo`, ajustada ao espaço medido no `onLayout` (sem fundo de regiões, sem a figura focável com setas e sem a tabela "Ver dados" da web). A rota é uma linha tracejada; entregador e destino são `Pressable` de 44 pt por cima do desenho, com o mesmo nome da web ("Sam, a 800 m do destino"), e a frase abaixo do mapa é a alternativa em texto. A etapa atual vai em `accessibilityState.selected` (o RN não tem `aria-current`), e cada etapa é um elemento só que lê nome, estado e hora. A mudança de etapa ou de estado vai por `announceForAccessibility`, uma vez, no lugar da região live; nada ao montar. Hora pelo `Intl` do aparelho com fuso; sem ele, hora local. Textos fixos em pt-BR e o "✓" da etapa concluída é texto, no lugar do ícone SVG.

**WeekCalendar.** As contas (sobreposição lado a lado, mover e estender em passos, começo da semana) são cópia idêntica da web em `pure/weekMath.ts`. Escolha para o toque: sem arraste. Tocar e segurar um evento abre a barra de mover embaixo da grade, com Mais cedo, Mais tarde, Dia anterior, Próximo dia, Terminar mais cedo, Terminar mais tarde, Cancelar e Confirmar; a prévia aparece na grade e cada passo é anunciado, e só Confirmar chama `onEventChange`. O motivo: dentro de duas rolagens (dias para o lado, horas para baixo) o arraste briga com a rolagem e não tem equivalente para o leitor de tela. O leitor de tela tem as mesmas seis ações no menu de ações do evento, e cada uma já confirma. Toque curto chama `onEventSelect`; com `onSlotSelect`, cada hora vazia é um botão (no lugar da grade com setas da web, os passos de `step` ficam para a barra). Os dias rolam para o lado e abrem perto de hoje; nomes dos dias e horas ficam fixos só na rolagem vertical. Sem a sombra animada da web. Sem `formatRange` no motor (Hermes antigo), o intervalo junta início e fim com travessão. Texto fixo em pt-BR; datas e horas no `locale` (padrão pt-BR; na web, o do provider).

**GuestPicker.** As regras (limites por linha, `maxTotal`, adulto incluído junto com criança, bebê ou pet) são cópia idêntica da web em `pure/guests.ts`. Abre no `Popover` nativo do Refy, com o `NumberInput` nativo em cada linha; o leitor de tela lê nome e descrição da linha no campo ajustável, e o aviso de adulto incluído ou de limite total sai por `announceForAccessibility`. O botão é um `Pressable` com o resumo no nome. Plural pelo `Intl.PluralRules` quando o motor tem; sem ele, 1 é singular. Texto fixo em pt-BR; números e plural no `locale` (padrão pt-BR; na web, o do provider).

**ModifierGroup.** As regras (modo rádio, caixa ou quantidade, limites, troca no máximo 1, grátis nas unidades mais baratas, grupos aninhados e validação) são cópia idêntica da web em `pure/modifiers.ts`; o teste do pacote reprova se divergirem. Cada opção é um `Pressable` com papel `radio` ou `checkbox` e nome com preço e "esgotado"; a esgotada fica na leitura, esmaecida, e não responde ao toque (na web ela recebe foco). A quantidade usa o `NumberInput` nativo. O erro sai em região viva. Textos fixos em pt-BR; preços no `locale` (padrão pt-BR; na web, o do provider).

**SignaturePad.** A conta (pontos no espaço 600 × 200, traço suavizado e `signatureToSvg`) é cópia idêntica da web em `pure/signature.ts`, e o valor tem o mesmo formato. O traço vem do sistema de toque da `View` (`onResponderGrant`/`Move`/`Release`), sem a captura de ponteiro da web; o desenho é `react-native-svg`. O nome digitado aparece em itálico da fonte do tema, porque o celular não tem uma cursiva comum a todos os aparelhos; o SVG exportado pede a mesma lista de cursivas da web. A área é uma imagem acessível com o estado no nome, e os avisos saem por `announceForAccessibility`. Textos fixos em português.

**UptimeBar.** Sem um alvo de 44 pt por dia, a barra inteira é um controle `adjustable`: o leitor de tela passa de dia em dia deslizando para cima e para baixo e lê data, estado e nota no valor; o toque escolhe o dia pela posição e mostra o mesmo texto embaixo da barra, no lugar do Tooltip e das setas da web. Padrões por estado desenhados com `react-native-svg`. Texto e datas fixos em pt-BR.

**PaymentCardInput.** A lógica pura (bandeira, Luhn, grupos, validade) é uma cópia idêntica de `src/components/PaymentCardInput/card.ts` em `src/pure/card.ts`: o pacote só compartilha os contratos com a web, não código. O teste do pacote reprova se as cópias divergirem. Uma linha ou empilhado pela largura medida no `onLayout` (520 pt), no lugar da container query. O erro de cada campo vai no `accessibilityHint` do campo e no texto abaixo; a bandeira entra no `accessibilityLabel` do número. Textos em pt-BR fixos, como nas outras famílias do Mobile.

**CompareSlider.** Sem `clip-path` no RN: a camada "depois" fica numa caixa com `overflow: hidden` que começa na divisória, e o conteúdo dentro dela mantém a largura medida no `onLayout`. Sem setas, Home/End e PageUp/PageDown: no leitor de tela é um ajustável (`adjustable`) que anda 5% por gesto de deslizar. O toque e o arraste ficam numa camada transparente por cima das imagens; a rolagem da tela pode assumir o gesto até o arraste começar no eixo da divisória. Sem RTL: o "antes" fica sempre à esquerda. Textos padrão em pt-BR ("Antes", "Depois", "Antes e depois").

**InlineEdit.** Sem Enter, F2 e Esc de teclado físico: o toque abre o campo, "Concluído" no teclado confirma o de uma linha e os botões Salvar e Cancelar ficam sempre visíveis no multilinha (sem Ctrl/Cmd + Enter). Tocar em Salvar ou Cancelar não dispara o `confirmOnBlur`. O erro e o "Salvando…"/"Salvo" vão por `announceForAccessibility`, no lugar das regiões live, e o foco do leitor de tela volta ao texto com `setAccessibilityFocus`. Sem o lápis do hover.

**SetupChecklist.** O passo concluído vira um anúncio por `announceForAccessibility` ("Passo concluído: … 3 de 5 concluídos."), no lugar da região `aria-live` polida. Abrir e recolher não animam a altura: o painel entra e sai da árvore (a web usa o DisclosureRegion do Accordion). Sem `aria-controls` no RN: o estado vai em `accessibilityState.expanded`. A ação com `href` abre o endereço com `Linking.openURL`. Textos ("Passos", "Dispensar guia", "concluído") fixos em pt-BR.

**MaskedValue e MaskedValueGroup.** O olho é `togglebutton` com `checked` e nome fixo ("Mostrar saldo"), como o `aria-pressed` da web. Sem contexto de idioma no pacote: a prop `locale` (padrão "pt-BR"; na web, o do provider) define a formatação, e "Valor oculto" e "Mostrar …" são fixos em pt-BR. A largura estável usa duas sombras de altura zero (algarismos zerados e a máscara) numa coluna, no lugar da célula de grid; a formatação (`maskedFormat.ts`) é cópia idêntica de `src/components/MaskedValue/format.ts`, conferida em `parity.test.tsx`, e depende de `Intl.NumberFormat.formatToParts` no motor JS.

**LogViewer.** Sobre FlatList, não sobre o VirtualList da web: sem setas, PageUp/PageDown, Home/End nem parada única de Tab; cada linha é um elemento só que o leitor de tela lê inteiro ("12, ERRO, 10:02:33, texto"). Copiar linha e link não tem botões por linha: é pelo toque longo (copia a linha) e pelas ações do leitor de tela "Copiar linha 12" e "Copiar link da linha 12", e só aparece com a prop só do nativo `copyToClipboard` (o pacote não traz área de transferência). O link padrão é só `#L12`, sem o endereço da página; passe `lineHref`. Sem região live: erros novos (agrupados em 1 s) e o fim do streaming vão por `announceForAccessibility`, e o contador "3 de 12" usa `accessibilityLiveRegion`. Seguir o fim desliga quando a pessoa arrasta para cima e religa quando ela arrasta até o fim; a rolagem do mouse não conta. Sem quebra de linha, a lista fica dentro de um ScrollView horizontal com a largura estimada pelo número de caracteres. Enter vai para a próxima ocorrência (o teclado do celular não tem Shift+Enter: há os botões ↑ e ↓), sem Esc para limpar e sem marcar a linha do `#L12` do endereço. As cores ANSI viram os mesmos tokens da web (`logText.ts` é cópia idêntica, conferida em `parity.test.tsx`). Hora pelo `Intl` na prop `locale` (padrão "pt-BR"; na web, o do provider); textos fixos em pt-BR, com "ERRO" e "AVISO" no lugar de "ERROR" e "WARN".

**KeyValueEditor.** O RN não tem evento de colar: o texto que chega ao campo de chave com quebra de linha ou "=" é tratado como um .env colado e vira linhas, com a mesma regra da web (a chave que já existe recebe o valor novo). "Colar .env" abre um campo de várias linhas, sem Esc. Cada linha empilha a chave (com o botão de remover de 38 pt e área de toque de 44 pt) sobre o valor. O valor oculto é o MaskedValue do pacote; revelado, vira campo com um olho `togglebutton` com `checked`. O erro da chave vai no `accessibilityHint` do campo e no texto abaixo. "Copiar como .env" grava pela prop só do nativo `copyToClipboard` e, sem ela, abre a folha de compartilhar do sistema (`Share`). Ler e escrever o .env (`envText.ts`) é cópia idêntica da web, conferida em `parity.test.tsx`. Textos fixos em pt-BR.

**SortableList.** Sem arraste: cada item tem botões de 44 pt "Mover <item> para cima" e "para baixo" (esquerda e direita na horizontal), e o leitor de tela recebe as ações `moveUp`/`moveDown` no próprio item, que é lido como "<item>, posição 2 de 8" e omite a ação que não cabe nas pontas. Sem pegar, soltar e Esc: cada toque já é um movimento concluído, com `onReorder` e o anúncio "<item> movido para a posição 3 de 8". Sem marcador de destino nem rolagem automática.

**VariantPicker.** Sem setas, Home/End e parada única de Tab: cada opção é um rádio que o leitor de tela percorre. A opção esgotada usa `accessibilityState.disabled` (o leitor diz "esmaecido" além de "esgotado"), salvo com `allowUnavailable`. O risco da bolinha esgotada é uma barra girada com borda na cor da superfície, não degradê. "esgotado" fixo em português.

**QRCode.** O codificador é uma cópia idêntica de `src/lib/qr.ts` em `src/pure/qr.ts`, conferida pelo teste do pacote. Desenho com `react-native-svg`, sem `shape-rendering` (o RN não tem a propriedade). O ícone central fica numa `View` sobre o SVG e sai da árvore de acessibilidade; o leitor de tela ouve só `label` como imagem.

**Truncate.** Corta com `numberOfLines`; uma cópia invisível e sem limite (fora da acessibilidade) mede as linhas com `onTextLayout`, que no iOS e no Android responde diferente com o texto cortado. Sem `as`. O esmaecido é um degradê até `--surface` por cima da última linha, não máscara: em fundo de outra cor, troque o fundo ou desligue `fade`. Textos "Ver mais" e "Ver menos" em pt-BR.

**PasswordInput.** Sem aviso de Caps Lock: o RN não informa o estado da tecla. O olho é `togglebutton` com `checked` e nome fixo "Mostrar senha", como o `aria-pressed` da web. A força usa a mesma função da web (`passwordStrength.ts`, cópia conferida em `parity.test.tsx`) e é anunciada por `announceForAccessibility` depois de 800 ms sem digitar. `autoComplete` vira também `textContentType` (`password` ou `newPassword`) para o iOS. Textos em pt-BR.

**TagsInput.** Sem Tab e sem setas entre etiquetas: o teclado do celular não tem essas teclas. "Enter" do teclado (`onSubmitEditing`) e vírgula criam; apagar com o campo vazio marca a última e, de novo, remove. As sugestões são botões abaixo do campo (até 6), sem `listbox`. "Adicionada" e "removida" saem por `announceForAccessibility`. Textos em pt-BR.

**Mentions.** Sem setas, Enter, Tab e Esc: a lista abre acima do campo (o teclado ocupa a parte de baixo) e cada sugestão é uma opção que se toca. A contagem sai por `accessibilityLiveRegion` e, no iOS, por `announceForAccessibility`. A menção fica destacada no próprio TextInput (filhos `Text`), sem camada espelho; o estado aberto vai em `accessibilityState.expanded`, já que o RN não tem `aria-activedescendant`. Textos em pt-BR.

**RichTextEditor.** O RN não tem `contentEditable`: o editor é um TextInput de várias linhas que mostra markdown, e a barra de formatação escreve o markdown na seleção (**negrito**, _itálico_, "- " e "1. " no começo da linha, colchetes com o texto seguidos do endereço entre parênteses para link). O texto não aparece formatado enquanto se escreve. Os botões têm 44 pt, papel `togglebutton` e `accessibilityState.checked` lido do markdown em volta do cursor, no lugar de `aria-pressed`; sem setas no toolbar, sem Ctrl/Cmd + B, I e K e sem colar HTML (o TextInput só recebe texto). O link abre um campo "Endereço do link" com Aplicar e Cancelar, com a mesma regra da web (só http, https e mailto; "site.com" ganha https://). `@` e `/` abrem a lista acima do campo, como no Mentions; a menção entra como texto "@Nome" e vira `<span data-mention-id>` no HTML quando o nome é de `mentionOptions`. `onChange` devolve `{ html, markdown }` como na web: o HTML sai do markdown pelo mesmo `richText.ts` (cópia idêntica da web), que também limpa o HTML de `value` e `defaultValue` sem DOM. Somente leitura mostra o markdown num campo sem edição. Textos em pt-BR.

**SlashMenu.** Sem setas, Enter, Tab e Esc: "/" no começo da linha, ou depois de um espaço, abre a lista acima do campo, com títulos de grupo, e cada bloco é uma opção de 44 pt que se toca. A contagem ("3 blocos") sai por `accessibilityLiveRegion` e por `announceForAccessibility`; sem `aria-activedescendant`, o estado aberto vai em `accessibilityState.expanded`. Sem ícones na lista (`icon` é ignorado). Filtro e markdown de cada bloco são cópia idêntica da web (`slashText.ts`). Textos em pt-BR.

**StoryViewer e StoryRing.** O visualizador é o Modal do RN em tela cheia (botão voltar do Android fecha, como Esc), sem setas e espaço: o toque faz o resto e os botões de pausar, anterior, próximo e fechar ficam visíveis. Pausar é `togglebutton` com `checked`. A posição ("Ana, story 2 de 3") sai por `announceForAccessibility`, não por região live. Sem player de vídeo no pacote: a prop só do nativo `renderVideo` recebe o item, `paused`, `onEnd` e `onDuration` (expo-video, react-native-video); sem ela, o item de vídeo mostra o `alt` sobre fundo escuro e dura `duration` (5 s por padrão). O anel é um círculo do `react-native-svg` com o gradiente de `--brand-primary-container` a `--brand-inverse-primary`, como o Avatar, no lugar de `--brand-gradient`. Textos em pt-BR.

**DiffView.** Só o modo unified: `mode="split"` também desenha uma coluna, porque a tela do celular não comporta os dois lados. O diff (`src/pure/diff.ts`) é cópia idêntica de `src/components/DiffView/diff.ts`, conferida pelo teste do pacote. Sem tabela: cada linha é um elemento que o leitor de tela lê inteiro ("adicionada, linha 4: …"), e a contagem é lida como "8 adições, 7 remoções". O bloco rola de lado num `ScrollView` horizontal. "Mostrar N linhas" abre o trecho sem mover o foco. Textos em pt-BR.

**Rating.** Sem setas, Home e End: cada estrela é um rádio que o leitor de tela percorre. Sem o aumento da estrela no hover.

**ComparisonTable.** A coluna do critério rola junto com as opções; o RN não tem `position: sticky` dentro de `ScrollView` horizontal. Colunas com largura fixa (140 e 110 pt), no lugar da tabela que se ajusta ao texto.

**Agenda.** Cartão com `title`, `from` e `to` como na web, e o local sem o ícone de alfinete. Texto fixo em português ("Dia todo", "Nada marcado"); `locale` muda só as datas. O agrupamento é o mesmo arquivo da web (`agendaDays.ts`, conferido em `parity.test.tsx`).

**ImageGallery.** A foto ampliada abre numa tela cheia do `Modal` do RN com deslize lateral, no lugar do diálogo com setas do teclado. A grade cai para duas colunas abaixo de 560 pt, medida com `onLayout`. Em `layout="featured"` a grade é a da web: três colunas de fotos quadradas, a primeira em dois por dois e as legendas sobre as fotos. A legenda sobre a foto quebra linha nos dois; no app ela para em duas linhas (`numberOfLines`), porque o RN não mede a altura da miniatura para crescer a faixa, e na web ela segue quebrando.

**Video.** O Refy não traz player nativo. O toque chama `onPlay` (só no nativo), para o app tocar com expo-video ou WebView; sem ele, abre o endereço no app do YouTube, do Vimeo ou no navegador. `captions` da web não existe.

**AudioPlayer.** O Refy desenha os controles e o app toca: `controller` (só no nativo) liga play, pausa, pulo e o estado vindo de expo-audio ou react-native-track-player. Sem ele, tocar abre o arquivo no app do sistema. A linha do tempo pula para onde se toca e anda 15 segundos pelas ações de ajuste do leitor de tela.

**LinkCard.** Abre com `Linking.openURL`, ou com o `onPress` do app. Sem `target` e `rel`. O leitor de tela lê título e site e avisa que abre no navegador.

**Citation.** Sem hover: o toque abre e fecha o painel. O link "Abrir fonte" usa `Linking.openURL`.

**FollowUp.** Pílulas com 40 pt e `hitSlop` até 44 pt. Texto padrão do grupo em português.

**Quote.** Sem `cite`: o RN não tem o atributo.

**EntityCard.** Ação com `href` abre com `Linking.openURL`. Abaixo de 420 pt o layout horizontal não volta a empilhar sozinho; escolha `layout` pela largura da tela.

**Ticket.** A linha tracejada entre o bilhete e o canhoto é desenhada em SVG (`react-native-svg`), porque a borda tracejada num lado só falha no iOS. Ação abre pelo `onPress` do app; "Adicionar à carteira" continua sendo um botão do app.

**ReferenceRange.** O RN não tem `meter`: o papel é `progressbar`, e o valor, a unidade, o status e a faixa vão juntos em `accessibilityValue.text`. Sem `locale`, os números saem em pt-BR.

**VideoCall.** Não recebe `MediaStream`: cada pessoa vem com `video`, o nó pronto do SDK da chamada. O app cuida de câmera, microfone e permissões; o componente só desenha a tela e chama os botões.

**Stack.** Mesmas props e a mesma escala de espaço (`--space-1` a `--space-8`). Sem `as`: no app não há `ul`, `nav` nem `section`, só `View`. No React Native um filho não encolhe por padrão (`flexShrink: 0`, na web é 1): numa linha horizontal, texto longo pede `flexShrink: 1` no próprio filho, senão passa da borda. Texto solto precisa vir dentro de `<Text>`, como em todo `View`.

**Money.** Mesmas props. Sem `LocaleProvider` no app, o idioma padrão é o do aparelho; a moeda sai da mesma tabela da web (`pure/currencyOf.ts`, cópia idêntica de `src/lib/currencyOf.ts`). O espaço entre moeda e número é um espaço fino; o aperto da vírgula (`--money-punct-tighten`) não existe, porque `Text` não tem margem negativa por trecho.

**LevelMeter.** Mesmas props e as mesmas faixas. O leitor de tela lê como barra de progresso (`progressbar`) com o nome do nível em `accessibilityValue.text`: o React Native não tem o papel `meter`.

**LessonPath.** Mesmas props e os mesmos estados, ícones e zigue-zague. No app o componente é a própria área de rolagem (`ScrollView`): sem rolagem de página nem `IntersectionObserver`, é ele quem sabe quando o passo atual saiu da tela e rola até ele no botão redondo do canto inicial, com o nome "Voltar para onde parei". Os textos prontos saem em português, como nos outros componentes do app; troque por `label` e `resumeLabel`. As setas, Home e End da web não existem no toque; o leitor de tela anda pelos passos na ordem.

**MediaRail.** Mesmas props, com `onItemPress` para navegar no app. Sem ele, o cartão com `href` abre o endereço pelo `Linking`. A borda esmaecida da web fica de fora: a rolagem de lado já mostra que há mais cartões, e a máscara pediria uma dependência nativa.

## Só na web

Estas peças não têm versão nativa, porque dependem de navegador, de página longa ou de mouse e teclado: Direction, Kbd, Prose, Breadcrumb, DeviceFrame, HoverCard, Menubar, NavigationMenu, Resizable, TableOfContents, AppShell, Command, Hero, Section, Sidebar, SiteHeader, SiteFooter, Topbar e FloatingPanel. No app, a navegação vem do roteador do app (abas, pilha, gaveta) e o texto longo vem dos componentes de conteúdo. O AccessibilityPanel também fica só na web: no app, tamanho do texto, contraste, cores invertidas, tons de cinza, menos movimento e leitura em voz alta são ajustes do próprio sistema (iOS e Android), que o React Native já segue em `allowFontScaling`, `useColorScheme` e `AccessibilityInfo`. A Figure também: a largura de uma figura além do texto e a rolagem da imagem no celular são layout da tela do app (um `ScrollView` horizontal com a imagem), não um componente. Por isso o recolhimento do Breadcrumb em largura estreita (níveis do meio no menu "…", nível atual inteiro em até duas linhas) existe só na web; no app, o título da tela e o botão de voltar do roteador fazem esse papel.

## Comparação visual

Rodada de 06/11/2026 no simulador "iPhone 16 Refy" (iOS 27.2), Expo Go 54.0.7, tema Refy claro. Fotos em `test-results/sim-2026-11-06/` (v1, v2 e v3).

| Achado no iPhone | Causa | Correção |
|---|---|---|
| Galeria abria com tela vermelha ("Loss of precision… 66.666") | `accessibilityValue.now` fracionário; o iOS só aceita inteiro | `Math.round` em ProgressBar, ScoreGauge, Slider e Range |
| Seletor Alugar/Comprar do IntentComposer esticava na vertical | `ScrollView` horizontal cresce no eixo cruzado | `flexGrow: 0` em todo `ScrollView` horizontal |
| Aviso "Text strings must be rendered within a <Text>" | `lockHint` do ConnectorCard em `View` | `renderText` no `lockHint` e no `status`; `test/strings.test.tsx` varre a galeria |
| "COMPAT." encostava no anel do ScoreGauge | Fonte mono do iOS mais larga que a da web | Rótulo limitado a 62% do anel com `adjustsFontSizeToFit` |
| Treemap cortava "Floresta" em "Florest" | Corte por largura sem reticências (também na web) | `fitLabel` com "…" em `d3/hierarchy.tsx`, igual nas duas cópias |
| Chip de exemplo do IntentComposer cortava seco | Rolagem horizontal, como na web | Degradê na borda direita da faixa de exemplos |
| Coluna Ano encostava na borda; depois a tabela não enchia o card | Larguras fixas maiores que a tela | Galeria com coluna flexível; grade com `flexGrow: 1` dentro da rolagem |

Não conferido nesta rodada: temas escuro e editorial, tema do produto consumidor e rolagem com o dedo.

**Material vidro.** A web dobra a página a cada quadro com WebGL2. O nativo tem dois níveis: sem o `@shopify/react-native-skia`, fosco (tinta a 86%, linha e sombra, sem refração); com ele e `GlassBackdrop`, o mesmo shader de lente da web em SkSL (refração com dispersão, dobra radial, fosco, saturação, luz e espelho da borda, sombra, luz e clarão do dedo), com os valores que o motor da web calcula para cada vidro e as mesmas molas no toque, lendo uma foto da tela tirada ao montar, ao mudar de tamanho e quando o app chama `refresh`. Conteúdo que anda por trás do vidro entre duas fotos aparece parado. Botão e campo dentro de outro vidro (diálogo, painel, cartão) leem a cor do vidro de baixo no lugar da foto; na web veem o vidro de baixo. Na foto o vidro some por dois quadros. No lugar dos mipmaps da web o fosco lê uma pirâmide de quatro cópias desfocadas. Ficam só na web: vidro que derrete no vizinho, gota, puxão elástico do botão e a abertura `grow` do botão que vira menu (no celular o menu abre ao lado do botão). Com o Skia, Switch, Slider e Checkbox são desenhados inteiros pelo shader dos controles da web (trilho, caixa e marca calculados no shader no lugar da camada de Canvas2D), com as mesmas molas, o arrasto e o arremesso do Switch e a lente do Slider que estica com a velocidade. A lente do Segmented é a de glass-lens.tsx, com os mesmos valores a cada quadro (teste contra a captura da web): parada é o destaque liso por baixo dos rótulos; andando, abre com a mola do aperto, sai do fosco na cor do destaque para o vidro claro por cima dos rótulos, com os rótulos na cor escolhida recortados na lente sumindo enquanto ela clareia, e o rótulo escolhido fica na cor dos outros até ela chegar. Por dentro ela dobra o trilho e os rótulos redesenhados no Skia sobre a cor da página, como o `back` da web, e não a foto da tela; os rótulos saem na primeira fonte do sistema que tem glifo para eles. Ficam só na web o vidro que nasce do toque segurado noutra opção e o arrasto da lente. Cartão, painel e aviso entram lisos na cor da superfície por 80 ms, como o primeiro quadro da web antes de o motor desenhar o vidro. O diálogo de vidro entra opaco e liso e vira vidro em +100 ms depois de o Modal do RN aparecer (onShow), e só o véu esmaece. Antes da primeira medida, todo vidro é liso na cor da superfície. No iPhone, o fim de uma animação feita em JS pode só aparecer no evento nativo seguinte; Segmented e Modal fazem mudanças nativas de 1 pt por meio segundo depois de parar ou fechar (useNativeFlush).
