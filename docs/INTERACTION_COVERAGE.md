# Cobertura de interação por família

Gerado por `node scripts/interaction-coverage.mjs` a partir das marcas `// interação: <Família>` nos specs de `tests/`. Render, tema, contraste e fonte de todas as famílias são cobertos por `tests/catalog.spec.ts`; esta tabela trata só de interação (clique, teclado, toque, foco).

52 de 148 famílias têm teste de interação marcado; 96 não têm.

| Família | Teste |
|---|---|
| Button | `tests/core.spec.ts:9` Button respeita bloqueios e dispara uma ação por ativação<br>`tests/template-bento.spec.ts:63` bento-01: Tab mostra o foco nos links e as setas trocam o período |
| IconButton | `tests/control-focus-ring.spec.ts:45` anel de foco do tema em IconButton e Switch control (${theme}/${mode})<br>`tests/template-map-conversation.spec.ts:70` inbox-01: abrir, responder, resolver e telas separadas no celular<br>`tests/template-map-conversation.spec.ts:130` inbox-01: rascunho por conversa e foco entre as telas no celular<br>`tests/template-map-conversation.spec.ts:173` inbox-01: voltar depois de resolver leva o foco a quem ficou na lista |
| Select | `tests/native-select-state.spec.ts:28` ${example.family} native open/close and trusted keyboard selection (${mode}/${width}) |
| Combobox | `tests/combobox-focus-ring.spec.ts:8` Combobox aberto sem foco não mostra anel de foco |
| Switch | `tests/control-focus-ring.spec.ts:45` anel de foco do tema em IconButton e Switch control (${theme}/${mode}) |
| Segmented | `tests/template-bento.spec.ts:63` bento-01: Tab mostra o foco nos links e as setas trocam o período<br>`tests/template-checkout.spec.ts:74` checkout-01: Pix mostra QR com nome acessível, copiar avisa e Já paguei confirma<br>`tests/template-map-conversation.spec.ts:19` route-01: mapa e lista escolhem a mesma parada, por clique e teclado<br>`tests/template-map-conversation.spec.ts:70` inbox-01: abrir, responder, resolver e telas separadas no celular<br>`tests/template-map-conversation.spec.ts:173` inbox-01: voltar depois de resolver leva o foco a quem ficou na lista |
| PhoneInput | `tests/native-select-state.spec.ts:28` ${example.family} native open/close and trusted keyboard selection (${mode}/${width}) |
| ColorField | `tests/color-field.spec.ts:9` ColorField: teclado abre o seletor, sliders mudam a cor e Esc fecha (${mode}) |
| NumberInput | `tests/curated-components.spec.ts:19` NumberInput: setas, PageUp, Home/End e botões respeitam os limites (${mode})<br>`tests/template-checkout.spec.ts:22` checkout-01: quantidade muda subtotal e total em reais no formato pt-BR |
| TimePicker | `tests/curated-timepicker-calendar.spec.ts:58` TimePicker: aceita 9, 930, 9:30 e 21h; texto inválido volta ao valor |
| PaymentCardInput | `tests/curated-payment-qrcode.spec.ts:82` PaymentCardInput: formata pela bandeira, avança sozinho e o Backspace volta<br>`tests/template-checkout.spec.ts:46` checkout-01: cartão de teste habilita Pagar e a confirmação recebe o foco |
| QRCode | `tests/curated-payment-qrcode.spec.ts:33` QRCode: o código desenhado lê de volta o mesmo texto, com ícone e UTF-8 (${mode})<br>`tests/template-checkout.spec.ts:74` checkout-01: Pix mostra QR com nome acessível, copiar avisa e Já paguei confirma |
| BulkActionBar | `tests/curated-components.spec.ts:127` BulkActionBar: contagem, selecionar todos, Esc limpa e o foco volta à tabela<br>`tests/template-files-inspiration.spec.ts:20` files-01: pasta pela árvore, marcar arquivos, ação em massa e excluir |
| TreeView | `tests/curated-components.spec.ts:74` TreeView: teclado do padrão WAI-ARIA tree e busca ao digitar<br>`tests/template-files-inspiration.spec.ts:20` files-01: pasta pela árvore, marcar arquivos, ação em massa e excluir |
| Masonry | `tests/curated-components.spec.ts:161` Masonry: alturas diferentes em colunas e Tab na ordem dos itens<br>`tests/template-files-inspiration.spec.ts:47` inspiration-01: colunas de alturas diferentes, filtro, salvar e carregar mais |
| Truncate | `tests/curated-truncate-password-tags.spec.ts:49` Truncate: botão só quando passa das linhas, aria-expanded e aria-controls |
| PasswordInput | `tests/curated-truncate-password-tags.spec.ts:101` PasswordInput: olho com aria-pressed mostra a senha sem tirar o foco do campo |
| TagsInput | `tests/curated-truncate-password-tags.spec.ts:164` TagsInput: Enter, vírgula e Tab criam; Backspace seleciona e remove; anúncio na região live |
| Mentions | `tests/curated-mentions.spec.ts:78` Mentions: clique insere, apagar dentro da menção a remove inteira e o filtro ignora acento |
| FilterBar | `tests/curated-filterbar-reactions.spec.ts:21` FilterBar: toggle com aria-pressed, popover com valor no rótulo e Esc devolvendo o foco (${mode})<br>`tests/template-stay-search.spec.ts:22` stay-search-01: pílulas e gaveta filtram lista e mapa, e a gaveta devolve o foco |
| Reactions | `tests/curated-filterbar-reactions.spec.ts:125` Reactions: toggle com nome acessível, tooltip de quem reagiu e axe (${mode}) |
| Rating | `tests/a2ui-parity-components.spec.ts:9` Rating: setas, Home e End mudam a nota e o foco acompanha (${mode}) |
| Quote | `tests/a2ui-parity-components.spec.ts:106` Quote: citação em bloco com autor e origem na legenda |
| KeyValueList | `tests/a2ui-parity-components.spec.ts:116` KeyValueList: cada valor fica ligado ao rótulo numa lista de descrição com título |
| ComparisonTable | `tests/a2ui-parity-components.spec.ts:96` ComparisonTable: marcas de sim e não têm texto para leitor de tela |
| Agenda | `tests/a2ui-parity-components.spec.ts:89` Agenda: compromisso clicável é botão e entrega o evento |
| EntityCard | `tests/a2ui-parity-components.spec.ts:126` EntityCard: a nota é lida inteira e as ações são botões na ordem<br>`tests/template-stay-search.spec.ts:103` stay-search-01: cartão e marcador do mapa se destacam juntos |
| ImageGallery | `tests/a2ui-parity-components.spec.ts:34` ImageGallery: a foto abre ampliada, as setas trocam, Esc fecha e o foco volta |
| Video | `tests/a2ui-parity-components.spec.ts:70` Video: nada do arquivo toca antes do clique; o clique troca a capa pelo player |
| AudioPlayer | `tests/a2ui-parity-components.spec.ts:137` AudioPlayer: total antes de carregar, tocar vira pausar e o salto de 15 s anda |
| LinkCard | `tests/a2ui-parity-components.spec.ts:149` LinkCard: o cartão inteiro é um link que avisa da nova aba |
| Citation | `tests/a2ui-parity-components.spec.ts:52` Citation: o foco abre a fonte e Esc fecha |
| FollowUp | `tests/a2ui-parity-components.spec.ts:63` FollowUp: a sugestão entrega a mensagem longa ao app |
| Calendar | `tests/template-stay-search.spec.ts:70` stay-search-01: intervalo no calendário com preço por noite atualiza o total em pt-BR |
| VisitSchedulePicker | `tests/board-revision.spec.ts:124` ${mode}/${font}: SchedulePicker em telefone com toque e múltiplos dias |
| Menu | `tests/consumer-overlays.spec.ts:21` consumidor isolado: modal/drawer, menu, seleção e foco — ${mode}<br>`tests/core.spec.ts:31` Menu pula item bloqueado, navega, busca, seleciona e restaura foco |
| Chip | `tests/chip-group.spec.ts:15` CHIPG-01: seleção única tem uma parada de Tab e setas movem foco e seleção<br>`tests/chip-group.spec.ts:54` CHIPG-02: seleção múltipla alterna com Space e Enter e Tab passa por cada Chip |
| EmptyState | `tests/template-map-conversation.spec.ts:70` inbox-01: abrir, responder, resolver e telas separadas no celular |
| Modal | `tests/consumer-overlays.spec.ts:21` consumidor isolado: modal/drawer, menu, seleção e foco — ${mode}<br>`tests/core.spec.ts:44` Diálogos aninhados restauram foco, inert e bloqueio de scroll |
| Drawer | `tests/consumer-overlays.spec.ts:21` consumidor isolado: modal/drawer, menu, seleção e foco — ${mode}<br>`tests/playground.spec.ts:262` ${width}px: drawer direito por abas, validação, exportação e retorno de foco |
| Command | `tests/command-search.spec.ts:17` Command.search recebe o texto aparado e substitui o filtro embutido<br>`tests/purposeful-motion.spec.ts:137` ${mode}: Command compõe Modal com foco, saída e reabertura |
| Charts | `tests/chart-exploration.spec.ts:6` zoom, brush, controles e opções · ${mode}<br>`tests/template-map-conversation.spec.ts:19` route-01: mapa e lista escolhem a mesma parada, por clique e teclado |
| Matrix2x2 | `tests/family-regressions.spec.ts:75` Matrix pointer and keyboard selection preserve structural positioning (${context}/${mode}/${motion.preference}/${motion.explicit ? "explicit" : "system"}) |
| Timeline | `tests/timelines.spec.ts:45` ${mode}: marcos alternam, preservam ordem e abrem detalhes<br>`tests/timelines.spec.ts:63` ${mode}: horizontal rola por teclado sem aumentar a página |
| EventTimeline | `tests/timelines.spec.ts:27` ${mode}: widget reutiliza conteúdo compacto e abre histórico; popover fecha por teclado |
| KanbanBoard | `tests/board-revision.spec.ts:5` ${mode}: Kanban WIP e transições bloqueiam menu e teclado sem perder cards |
| Coverflow | `tests/coverflow.spec.ts:6` Coverflow finite keyboard, controlled identity and explicit activation ${mode}/${width}<br>`tests/coverflow.spec.ts:74` Coverflow drag, cancel and nonactivation ${mode}/${width} |
| SwipeDeck | `tests/deck.spec.ts:49` DecisionDeck controlado avança por posição e reinicia mesmo com IDs repetidos |
| IntentComposer | `tests/composer-interactions.spec.ts:170` ${mode}/${surface}: opções acima do diálogo e Escape em duas etapas<br>`tests/template-inbox-site.spec.ts:29` inbox-01 no site em pt: resposta enviada aparece como foi digitada<br>`tests/template-map-conversation.spec.ts:70` inbox-01: abrir, responder, resolver e telas separadas no celular<br>`tests/template-map-conversation.spec.ts:130` inbox-01: rascunho por conversa e foco entre as telas no celular<br>`tests/template-map-conversation.spec.ts:200` inbox-01: cada conversa abre no fim, sem herdar a rolagem da anterior |
| AppShell | `tests/family-regressions.spec.ts:114` AppShell navigation persists after responsive drawer closes (${context}/${mode}) |
| Item | `tests/template-map-conversation.spec.ts:19` route-01: mapa e lista escolhem a mesma parada, por clique e teclado<br>`tests/template-map-conversation.spec.ts:70` inbox-01: abrir, responder, resolver e telas separadas no celular<br>`tests/template-map-conversation.spec.ts:130` inbox-01: rascunho por conversa e foco entre as telas no celular<br>`tests/template-map-conversation.spec.ts:173` inbox-01: voltar depois de resolver leva o foco a quem ficou na lista<br>`tests/template-map-conversation.spec.ts:200` inbox-01: cada conversa abre no fim, sem herdar a rolagem da anterior |
| MessageScroller | `tests/template-inbox-site.spec.ts:29` inbox-01 no site em pt: resposta enviada aparece como foi digitada<br>`tests/template-map-conversation.spec.ts:70` inbox-01: abrir, responder, resolver e telas separadas no celular<br>`tests/template-map-conversation.spec.ts:200` inbox-01: cada conversa abre no fim, sem herdar a rolagem da anterior |

## Sem teste de interação

ButtonGroup, SplitButton, OAuthButton, GoogleButton, Fab, FabMenu, PropertyActionGroup, Input, Textarea, Multiselect, Checkbox, RadioGroup, ToggleGroup, Range, Slider, Otp, PostalCodeInput, ChoiceCard, FileUpload, GeoAreaPicker, Breadcrumb, Tabs, NavCard, Pagination, SettingsSubnav, TableOfContents, WorkspaceSwitcher, UserMenu, HelpMenu, WizardStepper, Badge, StatusDot, Callout, Skeleton, ProgressBar, UsageMeter, Toast, Snackbar, NotificationBell, Tooltip, Popover, HoverCard, HelpField, GuidedTour, Table, Stat, ScoreGauge, ActivityItem, KanbanCard, ApprovalWorkbench, Avatar, AvatarGroup, BrandLogo, PersonCell, Card, Accordion, CodeBlock, PropertyCard, PropertyMedia, VoiceRecorder, Kbd, Sidebar, Topbar, PageHeader, SectionHeader, Hero, Section, DeviceFrame, SiteFooter, Divider, StickyBar, StickyFooter, SettingRow, PlanCard, BillingCard, ConnectorCard, DangerZone, AlertDialog, AspectRatio, Bubble, Carousel, Collapsible, ContextMenu, DatePicker, Direction, Label, Marker, Menubar, Message, NavigationMenu, Questionnaire, Resizable, ScrollArea, Spinner, Trace, Prose
