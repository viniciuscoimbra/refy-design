# Qualidade e manutenção

## Responsabilidade e maturidade

Cada família registra finalidade, responsável, camada, maturidade e evidências.
O mantenedor inicial é Vinícius Coimbra; uma tarefa/PR pode designar outro responsável.
Átomo é uma unidade de interface, molécula combina unidades em uma tarefa curta,
organismo tem responsabilidade reutilizável composta. Uma página de negócio usa
essas peças e continua sendo página. A camada não determina maturidade.

| Estado | Critério |
|---|---|
| Não avaliado | Família nova, ainda fora do cálculo de evidência |
| Beta | Em uso, com a lista do que falta para estável: teste de interação, axe no teste, ficha com como usar e alternativas ou teste de IA |
| Estável | Teste de interação marcado, axe no mesmo teste, contraste conferido nos temas, ficha com como usar e alternativas e teste de IA com 9 de 9 telas certas no modelo forte, calculado por scripts/maturity-evidence.mjs |
| Depreciado | Alternativa, migração, consumidores e condição/versão de remoção documentados |

Teste de IA (decisão do mantenedor, 23/12/2026): três pedidos fixos por família, um modelo
forte e um leve, três rodadas cada, ou 9 telas por modelo. A IA escreve só com o catálogo, sem
compilar; a tela conta como certa sem erro de `tsc`, sem achado do `refy check` e sem quebra ao
renderizar. O registro fica em `src/catalog/ai-tests/<Família>.json` (`node scripts/ai-tests.mjs
--check`) e aparece na ficha, na seção Teste com IA, e no `refy_component`, em `aiTests`. Família sem
registro mostra "Ainda não medido". O teste roda numa sessão de agente, não no CI, porque escrever a
tela pede um modelo. As estáveis de antes da regra estão em `aiTestGrandfathered` de
`src/catalog/maturity.json`: não perdem o selo por falta de teste, mas perdem se um teste registrado
falhar, e não voltam à lista. Prop nova e opcional (item Added do CHANGELOG) não tira a dispensa,
porque o uso de antes continua igual. Família citada num item Changed, Deprecated ou Removed da
versão que vai sair, fora dos itens de Docs, do kit de IA e da CLI, mudou comportamento ou nome: só
fica estável com 9 de 9 medido nessa versão (decisão de 23/12/2026).

A maturidade é calculada, não declarada (decisão do mantenedor, 22/12/2026):
`node scripts/maturity-evidence.mjs` grava `src/catalog/maturity.json` a partir dos
testes e da ficha, e `--check` reprova registro que não bate com a evidência. Beta
(`experimental` no registro) lista o que falta. Depreciado continua declarado à mão,
com alternativa, migração e versão de remoção.

## Evidência por tarefa

No `evidence.md` da mudança, registre:

- requisito e tarefa; baseline/versões e arquivos afetados;
- autorização humana aplicável e limites;
- comando ou procedimento, resultado observado, limitações e evidência;
- autor/revisor, data e commit/PR; decisão do gate.

Exemplo ilustrativo, **não é execução**: `TOK-01 / 2.3; node check-tokens;
aliases válidos aceitos e fixture com token ausente recusada; responsável:
contribuidor do PR; revisão no PR correspondente`. Uma captura isolada não prova
interação nem revisão visual. Um teste não executado não permite marcar a tarefa.

## Exceções

Registro mínimo: escopo/requisito, motivo e risco, responsável, prazo de revisão,
condição de encerramento, impacto nas alegações e decisão. Uma exceção vencida
mantém o gate aberto. Nunca substitui critério necessário para alegar conformidade.

Exemplo ilustrativo, **não é exceção aceita**: `CORE-03; sem máquina Windows;
risco: anúncio NVDA não verificado; responsável: mantenedor; revisar até
2026-11-04; encerrar com execução NVDA/Chrome; componente continua experimental`.

## Ensaio de revisão da governança

Em 21/10/2026, revisão do agente Codex, sem revisão independente:

| Caso sintético | Decisão e razão |
|---|---|
| Correção de alias, mudança autorizada, teste positivo/negativo executado e de–para | Aceitável para o escopo comprovado; não promove toda a família |
| Mesmos artefatos, sem autorização humana | Recusar início da implementação |
| Nova família que apenas renomeia Button | Recusar; usar variante/composição existente |
| Página inteira classificada como organismo | Recusar; decompor responsabilidades reutilizáveis |
| Pedido de estabilidade com build, sem teste manual necessário | Recusar promoção; registrar lacuna |
| Exceção vencida ou usada para alegar WCAG | Manter gate aberto e retirar alegação |

Esses ensaios verificam as regras do processo; não são testes de acessibilidade ou
homologação de componentes. O CI valida a estrutura OpenSpec e verifica que uma
spec inválida é recusada. A revisão substantiva continua necessária.
