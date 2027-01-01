import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { serveBuiltSite } from "./support/builtSite";

// Correção da 1.15.1: no site em português, o mural (inspiration-01) mostrava o subtítulo em inglês
// e a tabela de arquivos (files-01) mostrava "Dec 12" e "4.2 MB". O código dos templates é escrito
// em inglês (aba Código); a prévia segue o idioma da página: textos pelo dicionário de demo
// (scripts/vite-demo-text.mjs) e datas, tamanhos e preços pelo Intl no idioma em vigor.
// Lê o site montado (npm run build:site), como sai para o ar.

let site: Awaited<ReturnType<typeof serveBuiltSite>>;
test.beforeAll(async () => { site = await serveBuiltSite(); });
test.afterAll(async () => { await site?.close(); });

// Palavras e formatos que só aparecem se um texto ficou em inglês. Nomes próprios e de arquivo
// (já traduzidos) não casam com nenhum deles.
const english = [
  /\b(the|and|you|your|with|from|by|of|saved|file|files|folder)\b/i,
  /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}\b/,
  /\d\.\d ?(KB|MB|GB)\b/,
];

/** Texto visível e rótulos acessíveis da prévia do template, que roda num iframe. */
async function previewText(page: Page, path: string) {
  await page.goto(new URL(path, site.url).href);
  const frame = page.locator("iframe").first().contentFrame();
  await expect(frame.locator("[data-refy-scope]").first()).toBeVisible({ timeout: 15000 });
  const root = frame.locator("body");
  const text = await root.innerText();
  const labels = await root.evaluate((body) =>
    [...body.querySelectorAll("[aria-label], [title], img[alt], caption")].map((el) =>
      el.tagName === "CAPTION" ? el.textContent ?? "" : el.getAttribute("aria-label") ?? el.getAttribute("title") ?? el.getAttribute("alt") ?? "",
    ),
  );
  return `${text}\n${labels.join("\n")}`;
}

function englishLeft(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && english.some((pattern) => pattern.test(line)));
}

for (const [path, expected] of [
  ["templates/files-01", ["12 de dez.", "4,2 MB"]],
  ["templates/inspiration-01", ["Casas, objetos e lugares salvos pela comunidade. 1 salvo por você."]],
  ["templates/store-01", [/R\$\s59,00/]],
  ["templates/stay-search-01", ["Onde ficar", "Datas: 12 de fev. – 15 de fev.", /R\$\s1\.420 por 3 noites/, /R\$\s473 por noite/]],
  ["templates/checkout-01", ["Resumo do pedido", /Pagar R\$\s402,30/, /R\$\s59,00 cada/]],
  // A oferta conta a partir da abertura da página; o teste confere só textos e datas fixas.
  ["templates/product-page-01", ["Luminária de mesa Lume", "Acabamento", "Tamanho", /Adicionar à sacola · R\$\s\d{3},00/, "Carvalho natural, acesa"]],
  ["templates/status-page-01", ["Status do serviço", "Atualizado em 18 de dez. de 2026, 14:20", "Incidente parcial: webhooks com atraso", "4 de 5 sistemas operam normalmente.", "Correção no ar", "Receba avisos de incidentes"]],
  ["templates/roadmap-01", ["Time de produto · roadmap", "Atualizado em 29 de dezembro de 2026", "9 itens · 2 pedem atenção", "Roadmap do produto"]],
  ["templates/seat-select-01", ["Escolha um assento para cada passageiro", "Sem assento ainda", /Total dos assentos/, /R\$\s0,00/, /Assento 2B, Fileiras da frente, R\$\s119,00, disponível/]],
  // Relógio fixo no template (18/12/2026): "há 3 dias" sai do Intl no idioma da página.
  ["templates/discussion-01", ["Exportar para CSV esgota o tempo em espaços grandes", "Bruno Lima abriu esta discussão há 3 dias", "5 comentários", "Fechar discussão", "Detalhes da discussão", "4 pessoas", "Adicionar comentário"]],
  ["templates/playlist-01", ["Foco de sexta", "6 faixas", "Reordenar Maré baixa", "Tocar", "Lia Duarte"]],
  // Data e hora fixas no template, no fuso de São Paulo; o HTML inicial do editor também é traduzido.
  ["templates/document-01", ["Lançamento da página de relatórios", "Salvo", "Editado em 18 de dez. de 2026, 16:20", "Conteúdo da página", "Responsáveis", "Compartilhar"]],
  ["templates/account-setup-01", ["Boas-vindas, Clara", "Configure sua conta", "1 de 5 concluídos", "Crie sua equipe", "Criar equipe", "Dispensar guia"]],
  // Os valores começam à mostra; o olho do grupo leva o nome traduzido.
  ["templates/bank-01", ["Saldo disponível", "Fatura do cartão", /R\$\s8\.421,37/, /\+R\$\s6\.850,00/, /-R\$\s184,32/, "Mostrar saldos", "Transferir", "Cobrar", "Movimentações recentes"]],
  ["templates/delivery-01", ["Seu pedido está a caminho", "Saiu para entrega", "Chega entre 19:40 e 19:50", /Rafael está a [\d,]+ (km|m) de Rua das Acácias, 120\./, "Resumo do pedido", /R\$\s116,29/]],
  // Lote 6. Semana e relógio fixos; o deploy só confere o que já está na primeira pintura (o log continua chegando).
  ["templates/week-01", ["Janeiro de 2027", /\d+ de jan\. – \d+ de jan\./, "Meus calendários", "Trabalho", "Hoje", /Semana anterior|Dias anteriores/, "Entrevista", "Calendário da semana"]],
  ["templates/spreadsheet-01", ["Compras do escritório", "6 linhas", "Fornecedor", "Preço unitário", "Cadeira de escritório", "Recebido", /R\$\s899,00/, /R\$\s31\.243,00/, "Pedidos pagos", "3 de 6", "Adicionar linha"]],
  ["templates/deploy-01", ["Deploy 4f2a9c1", "shop-web · Produção", "Detalhes do deploy", "13 de jan. de 2027, 14:02", "Etapas", "Clonar repositório", "Log do build", "Variáveis de ambiente"]],
  ["templates/issue-01", ["Total do carrinho demora a mudar depois do cupom", "Propriedades da issue", "Em andamento", "Prioridade", "Alta", "Bug, Celular", "Descrição", "Passos", "Atividade", "Consigo ver numa conexão lenta."]],
  ["templates/team-chat-01", ["Canais", "Revisões, críticas e o novo checkout", "Novas mensagens", "não lidas", "Mensagem para #design", "Ficou ótimo. Dá para testar um total maior no celular?", "Enviar"]],
  // Lote 9. Datas fixas no template, no fuso de São Paulo.
  ["templates/contract-01", ["Contrato de aluguel", "Assinar contrato", "Resumo", "Aluguel mensal", /R\$\s2\.800,00/, "1 de fevereiro de 2027", "Texto completo", "Li o texto completo e concordo"]],
  ["templates/focus-01", ["Foco", "2 sessões hoje", "Sessão", "Duração", "Pular para a pausa", "Hoje", "Revisar o texto do onboarding"]],
  // Lote 10. Dia de ida fixo (quarta, 10/02/2027): as tarifas saem do Intl no idioma da página.
  ["templates/flight-search-01", ["Só ida · 1 adulto", "De Porto Lume a Vale Aurora", "Ida: qua., 10 de fev.", "8 voos", "Melhores", "Mais baratos", "Ordenar por", "Mala despachada inclusa", "1 parada em Campo Sereno", /R\$\s500/, "Menor tarifa por dia"]],
  ["templates/reviews-01", ["Luminária de mesa Lume", "Avaliações de clientes", "Média de 10 avaliações", "10 avaliações", "Compra verificada", "Mais recentes", "Luz quente, não cansa a vista", "4 pessoas acharam útil"]],
  // Lote 10. O vídeo é simulado; a prévia começa pedindo câmera e microfone.
  ["templates/telehealth-01", ["Teleconsulta · Hoje, 15h30", "Dra. Clara Mendes, medicina de família", "Câmera e microfone", "Permitir câmera e microfone", "Rui Tavares (você)"]],
  // Lote 10. Cada hora no fuso do seu aeroporto (Porto Claro UTC-3, Vale Norte UTC-4).
  ["templates/boarding-pass-01", ["Cartão de embarque", "Voo VL 482 · domingo, 14 de março", "No horário", "Embarque", "07:20", "Chegada", "10:30", "Portão", "Assento", "Cadeira de rodas no portão", "Código do cartão de embarque", "Adicionar à carteira", "Compartilhar"]],
  // Lote 10. Data da coleta fixa, no fuso de São Paulo; o potássio crítico abre escolhido.
  ["templates/lab-results-01", ["Resultados de exames", "Exame de sangue colhido em 18 de dezembro de 2026", "Glicose em jejum", "Potássio", "Crítico alto", "Ainda não liberado", "Normal: 3,5 a 5,1 mmol/L", "Resultado crítico", "Área sombreada: faixa normal, 3,5 a 5,1 mmol/L", "Comentário da Dra. Helena Ramos", "Saiba mais sobre este exame"]],
  // Imóveis por indústria. Os dias da visita são fixos (11 a 15 de janeiro de 2027).
  ["templates/listing-01", ["Apartamento para alugar · Pinheiros", "Dois quartos com vista para as árvores", "Rua das Tílias, 214, São Paulo", "Total por mês", /R\$\s4\.000/, "Condomínio", "IPTU", "Seguro incêndio", "Agendar visita", "O apartamento", "No prédio", "Fotos do apartamento"]],
  ["templates/mortgage-01", ["Financiamento imobiliário", "Simule seu financiamento", "Preço do imóvel", "Entrada", "Prazo", "Juros ao ano", "Decrescentes", "Fixas", "Primeira parcela", /R\$\s5\.410/, "27% da sua renda", "Em 360 parcelas", "Saldo devedor por ano"]],
  ["templates/compare-homes-01", ["Imóveis salvos · para alugar", "Compare lado a lado", "Só mostrar as diferenças", "Custo do mês", "Total por mês", /R\$\s3\.854/, "Menor", "Condomínio", "A pé até o metrô", "Mais perto", "Fazer proposta"]],
  ["templates/rent-offer-01", ["Faça sua proposta", "Quem vai morar", "Casal ou família", "Pessoas, contando você", "Aluguel que você propõe", "Data de mudança", "O que você pede no imóvel", "Pintar as paredes", "Recado ao dono", "Seu total por mês", /R\$\s3\.800/, "Enviar proposta"]],
  ["templates/offer-review-01", ["Propostas recebidas", "Marina Alves", "Arquiteta", "Aluguel oferecido", "Quem vai morar", "Casal, 2 pessoas", "Data de mudança", "Pedido no imóvel", "Aceitar", "Responder com outro valor", "Recusar"]],
  // Fitness por indústria. A corrida gravada e a semana são inventadas.
  ["templates/workout-01", ["5 km leve", "Distância", "Ritmo médio", "Último km", "Iniciar", "Ritmo alvo", "Parciais", "Aperte Volta a cada marco de quilômetro.", "Nesta semana", "Falta: 12 km"]],
  ["templates/activity-01", ["Longão de domingo", "Beira-rio e Morro do Parque", "Tempo em movimento", "1:02:12", "Ganho de altitude", "Altimetria", "Mais rápido", "Subida do Morro do Parque · 1,2 km", "Você ficou em 6º de 8 em 5:01.", "Quem você segue"]],
  // Mobilidade por indústria. Lugares, motorista e preços são inventados.
  ["templates/place-search-01", ["Planeje a corrida", "Embarque", "Destino", "Lugares salvos", "Casa", "Rua das Oliveiras, 88", "Recentes", "Estação Central"]],
  ["templates/ride-tracking-01", ["A caminho", "A Marta chega em 4 min", "Embarque na Rua das Acácias, 120, entrada principal", "Hatch cinza", "Seu código", "Mensagem para a Marta", "Estou na entrada principal", "Cartão final 4242", "Cancelar a corrida"]],
  ["templates/ride-rating-01", ["Hoje · Econômico com a Marta", "Como foi a corrida?", "Toque nas estrelas", "Dar gorjeta", "Sem gorjeta", "Outro valor", "Enviar", "Tarifa", "Taxa de serviço", "21h14"]],
  ["templates/ride-history-01", ["Suas corridas", "Todas", "Pessoal", "Trabalho", "Dezembro de 2026", "4 corridas", "27 de dez · 21h14 · Econômico", "Cancelada", "Novembro de 2026"]],
  // Saúde por indústria. Médicos, remédios e números são inventados.
  ["templates/doctor-search-01", ["Encontrar médico", "Especialidade", "Clínica geral", "Aceita Bosque Health", "Consulta por vídeo", "Esta semana", "4 médicos", "Dra. Clara Mendes", "Clínica Bosque", "Escolha um horário"]],
  ["templates/medications-01", ["Segunda-feira, 28 de dezembro", "Remédios de hoje", "2 de 5 doses tomadas", "Manhã", "Losartana 50 mg", "Atrasada", "Tomar", "Hora de repor", "Pedir reposição", "das doses tomadas"]],
  ["templates/health-goals-01", ["Suas metas", "1 de 4 alcançadas hoje", "Passos", "Água", "5 copos", "Mudar meta", "Mais um copo", "Passos da semana", "3 dias seguidos na meta"]],
  ["templates/feed-01", ["Início", "Para você", "Seguindo", "Litoral de Lisboa", "1.204 curtidas", "Maré baixa na volta do litoral.", "Ver 2 comentários", "Sugestões para você", "Seguida por Clara"]],
  ["templates/profile-01", ["Publicações", "Seguidores", "Seguindo", "12.480", "Seguir", "Mensagem", "Fotógrafa em Lisboa.", "Marcações"]],
  ["templates/notifications-01", ["Notificações", "Marcar todas como lidas", "Menções", "Meus posts", "Hoje", "Nesta semana", "curtiu sua foto.", "Que praia é essa?", "Seguir de volta", "2 sem"]],
  ["templates/card-bill-01", ["Fatura de dezembro", "Vence em", "Pagar", "Dados", "Bloquear", "Crédito", "do limite usado", "Limite disponível", "Para onde foi", "Mercado", "compras", "Mercado Verde", "Empório Lima"]],
  ["templates/investments-01", ["Total investido", "em 6 meses", "Investir", "Esconder", "Rendimento", "Tudo", "Onde está seu dinheiro", "Renda fixa", "Seus investimentos", "Tesouro Direto"]],
  ["templates/order-rating-01", ["Como foi o seu pedido?", "A comida", "Escolha de 1 a 5 estrelas", "Chá para dois", "Café coado", "Entrega do Bruno", "Observação para a loja", "Enviar avaliação", "Itens", "Entrega"]],
  ["templates/stay-01", ["Casa inteira · Itapoã", "Cobertura com terraço de frente para o mar", "6 hóspedes · 3 quartos · 2 banheiros", "Anfitriã: Clara", "Sobre o lugar", "O que o lugar tem", "5 noites em Itapoã", "noite", "Datas", "Reservar", "Limpeza", "Serviço"]],
  ["templates/trips-01", ["Viagens", "Próximas (2)", "Passadas (3)", "Em 45 dias", "Voo 4721, São Paulo para Salvador", "Entrada a partir das 15h", "Saída até as 11h", "Mandar mensagem à Clara", "Ver reserva", "Depois", "Chalé ao lado do parque", "Confirmada"]],
  ["templates/customer-01", ["Clientes", "Responsável por compras na Padaria Fermento · São Paulo", "Em negociação", "Escrever nota", "Negócio aberto", "Pago até hoje", "Último contato", "Atividade", "Negócios", "Notas", "ligou para a Ana, 12 min", "Contato", "Dono da conta", "Empresa"]],
  ["templates/delivery-home-01", ["Entregar em", "Buscar lojas e pratos", "Japonesa", "Entrega grátis", "Até 30 min", "Lojas perto de você", "6 lojas", "Fechada · abre às 6h", "20% off na segunda pizza"]],
  ["templates/stories-01", ["Lia", "Primeiro mergulho do ano", "Pausar"]],
  ["templates/challenge-01", ["Desafio de dezembro", "100 km em dezembro", "Faltam 3 dias · 6 pessoas", "Você está em 3º em distância", "Distância", "Dias ativos", "Meta batida", "Você"]],
  ["templates/streaming-home-01", ["O faroleiro", "Filme da semana", "faltam 62 min de 1 h 52 min", "Continuar", "Minha lista", "Continuar assistindo", "Em alta", "Ar rarefeito", "Documentários"]],
  ["templates/title-01", ["A costa distante", "Continuar T1:E3", "Episódios", "Detalhes", "Temporada 1", "1. Dois barcos", "Lia volta para a vila na semana em que o barco do pai é posto à venda."]],
  ["templates/player-01", ["A escadaria", "A seguir", "Redes", "Mar aberto", "Maré baixa"]],
  ["templates/profiles-01", ["Quem está assistindo?", "Crianças", "Adicionar perfil", "Gerenciar perfis"]],
] as [string, (string | RegExp)[]][]) {
  test(`${path} em português não deixa texto em inglês`, async ({ page }) => {
    const text = await previewText(page, path);
    expect(englishLeft(text), "linhas em inglês na prévia em português").toEqual([]);
    for (const value of expected) expect(text).toMatch(value);
  });
}

test("files-01 escreve data e tamanho no idioma de cada página", async ({ page }) => {
  const en = await previewText(page, "en/templates/files-01");
  expect(en).toContain("Dec 12");
  expect(en).toContain("4.2 MB");
  const es = await previewText(page, "es/plantillas/files-01");
  expect(es).toMatch(/12 dic/);
  expect(es).toContain("4,2 MB");
  expect(englishLeft(es), "linhas em inglês na prévia em espanhol").toEqual([]);
});

// Correção da 1.37.0: em inglês e espanhol os templates mostravam R$ fixo, e o checkout oferecia
// Pix, que só existe no Brasil. A moeda segue o idioma (useCurrency) e o Pix só aparece em reais.
test("moeda e pagamento seguem o idioma da página: dólar em inglês, euro em espanhol, Pix só em português", async ({ page }) => {
  const en = await previewText(page, "en/templates/checkout-01");
  expect(en).toMatch(/Pay \$402\.30/);
  expect(en).not.toMatch(/R\$|Pix/);
  expect(en).toContain("Wallet");
  const es = await previewText(page, "es/plantillas/checkout-01");
  expect(es).toMatch(/402,30\s€/);
  expect(es).not.toMatch(/R\$|Pix/);
  expect(es).toContain("Billetera");
  const pt = await previewText(page, "templates/checkout-01");
  expect(pt).toMatch(/Pagar R\$\s402,30/);
  expect(pt).toContain("Pix");
  for (const [path, money] of [["en/templates/store-01", /\$300\.00/], ["es/plantillas/store-01", /300,00\s€/]] as const) {
    const text = await previewText(page, path);
    expect(text, path).toMatch(money);
    expect(text, path).not.toMatch(/R\$/);
  }
});
