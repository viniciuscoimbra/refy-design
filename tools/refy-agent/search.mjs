// Busca por intenção no catálogo. O catálogo descreve as famílias em inglês e as coleções em
// português; quem pergunta escreve em qualquer das três línguas do site. Por isso a consulta passa
// por um glossário fechado (pt/es → termos do catálogo) antes do BM25. Sem modelo, sem rede:
// a mesma consulta devolve sempre a mesma ordem.

const STOP = new Set(
  (
    "a o as os um uma uns umas de do da dos das no na nos nas em para pra pro por com sem que " +
    "e ou se ao aos à às meu minha seu sua isso esse essa este esta quero preciso precisa " +
    "tela componente componentes algo coisa onde como qual quais mostrar usar " +
    "el la los las un una unos unas del al en y o con sin para por que mi su esto ese esa " +
    "quiero necesito pantalla componente " +
    "the an of to in on for with without and or is are be that this my your i we need want " +
    "show use using component components screen page something some which how where"
  ).split(/\s+/),
);

// Termo de consulta (sem acento, minúsculo) → termos que o catálogo usa. Lista fechada e revisada à
// mão: termo que falta aqui cai no casamento literal, nunca em adivinhação.
const GLOSSARY = {
  botao: ["button", "action"], boton: ["button", "action"], acao: ["action"], acoes: ["action"], accion: ["action"],
  clicar: ["click", "button"], clique: ["click"], enviar: ["send", "submit", "button"], salvar: ["save", "button"],
  guardar: ["save"], confirmar: ["confirm", "confirmation"], confirmacao: ["confirm", "confirmation"], confirmacion: ["confirm", "confirmation"],
  cancelar: ["cancel"], excluir: ["delete", "danger"], apagar: ["delete", "danger"], exclusao: ["delete", "danger"], exclusion: ["delete", "danger"], eliminar: ["delete", "danger"],
  borrar: ["delete", "danger"], perigo: ["danger", "sensitive"], peligro: ["danger"], irreversivel: ["undone", "danger"],
  icone: ["icon"], icono: ["icon"], flutuante: ["floating"], flotante: ["floating"],
  entrar: ["sign", "login"], login: ["sign", "login"], logar: ["sign"], acesso: ["sign", "access"],
  sesion: ["sign", "login"], inicio_de_sesion: ["sign", "login"],
  google: ["google"], social: ["oauth", "sign"],
  campo: ["input", "field"], campos: ["input", "field"], texto: ["text"], digitar: ["input", "text", "typing"],
  digitacao: ["input", "text", "typing"],
  escrever: ["text", "input"], formulario: ["form", "input", "field"], form: ["form", "input", "field"],
  senha: ["password", "input"], contrasena: ["password", "input"], email: ["email", "input"], nome: ["name", "input"],
  multilinha: ["multi", "line"], comentario: ["textarea", "multi", "line"], descricao: ["textarea", "description"],
  selecionar: ["select", "selection", "choice"], selecao: ["selection", "select"], seleccionar: ["select", "selection"],
  escolher: ["choice", "select"], escolha: ["choice"], elegir: ["choice", "select"], opcao: ["option"], opcoes: ["option"],
  opcion: ["option"], opciones: ["option"], suspensa: ["select", "dropdown"], dropdown: ["select", "menu"],
  desplegable: ["select", "dropdown"], autocompletar: ["combobox", "search"], autocomplete: ["combobox", "search"],
  varios: ["multiple"], varias: ["multiple"], multipla: ["multiple"], multiplos: ["multiple"], multiplas: ["multiple"],
  marcar: ["checkbox", "choice"], caixa: ["checkbox"], casilla: ["checkbox"], alternar: ["toggle", "switch"],
  ligar: ["switch", "on"], desligar: ["switch", "off"], interruptor: ["switch", "toggle"], preferencia: ["preference", "setting"],
  exclusiva: ["exclusive", "radio"], exclusivo: ["exclusive", "radio"], unica: ["single"], unico: ["single"],
  deslizar: ["slider", "drag"], faixa: ["range"], intervalo: ["range"], rango: ["range"], numero: ["numeric", "number"],
  codigo: ["code"], verificacao: ["verification", "code"], verificacion: ["verification"],
  telefone: ["phone"], celular: ["phone", "mobile"], telefono: ["phone"], cep: ["postal", "code"], endereco: ["postal", "address"],
  direccion: ["address", "postal"], data: ["date", "calendar"], datas: ["date", "calendar"], fecha: ["date", "calendar"],
  calendario: ["calendar", "date"], agenda: ["schedule", "calendar"], agendar: ["schedule", "visit"], horario: ["time", "schedule"],
  visita: ["visit", "schedule"], arquivo: ["file", "upload"], arquivos: ["file", "upload"], archivo: ["file", "upload"],
  anexo: ["file", "upload"], anexar: ["file", "upload"], subir: ["upload"], enviar_arquivo: ["upload"],
  mapa: ["map", "geographic", "area"], regiao: ["region", "area"], bairro: ["neighborhood", "region", "area"],
  raio: ["radius", "area"], localizacao: ["location", "map"], ubicacion: ["location", "map"],
  navegacao: ["navigation"], navegar: ["navigation"], navegacion: ["navigation"], caminho: ["path", "breadcrumb"],
  trilha: ["breadcrumb", "path"], migalha: ["breadcrumb"], abas: ["tabs"], aba: ["tabs"], pestanas: ["tabs"],
  paginacao: ["pagination", "pages"], paginacion: ["pagination"], proxima: ["next"], anterior: ["previous"],
  indice: ["table", "contents", "anchor"], sumario: ["table", "contents"], passos: ["steps", "stepper"], etapas: ["steps", "stepper"],
  pasos: ["steps"], assistente: ["wizard", "steps", "assistant"], wizard: ["wizard", "steps"],
  menu: ["menu"], lateral: ["side", "sidebar"], barra: ["bar"], topo: ["top", "topbar"],
  pie: ["footer"], conta: ["account", "user"], usuario: ["user", "account"],
  perfil: ["profile", "account", "avatar"], ajuda: ["help"], ayuda: ["help"], atalho: ["shortcut", "command"], atajo: ["shortcut"],
  comando: ["command"], comandos: ["command"], paleta: ["palette", "command"],
  etiqueta: ["badge", "label", "tag"], tag: ["chip", "badge", "tag"], filtro: ["filter", "chip"], filtros: ["filter", "chip"],
  status: ["state", "status"], estado: ["state", "status"], situacao: ["state"], aviso: ["callout", "alert", "warning", "notice"],
  alerta: ["callout", "alert", "warning"], erro: ["error", "critical"], error: ["error", "critical"], sucesso: ["success", "result"],
  exito: ["success"], mensagem: ["message"], mensaje: ["message"], vazio: ["empty"], vacio: ["empty"], nada: ["empty"],
  carregando: ["loading", "loads", "progress"], cargando: ["loading", "progress"], carregamento: ["loading"],
  esqueleto: ["skeleton", "loading"], progresso: ["progress"], progreso: ["progress"], uso: ["usage", "limit"], cota: ["quota", "usage"],
  notificacao: ["notification", "toast"], notificacoes: ["notification"], notificacion: ["notification"], sino: ["bell", "notification"],
  dica: ["tooltip", "hint"], explicacao: ["explanation", "tooltip", "help"], balao: ["popover", "tooltip", "bubble"],
  janela: ["modal", "dialog"], dialogo: ["dialog", "modal"], ventana: ["modal", "dialog"], popup: ["modal", "popover"],
  painel: ["panel", "drawer"], panel: ["panel", "drawer"], gaveta: ["drawer", "panel"], tour: ["tour", "guidance"],
  tabela: ["table", "data"], tabla: ["table", "data"], planilha: ["table"], linhas: ["rows", "table"], colunas: ["columns", "table"],
  ordenar: ["sorting", "table"], grafico: ["chart", "d3"], graficos: ["chart", "d3"], grafica: ["chart", "d3"],
  grafico_de_barras: ["chart", "d3"], grafica_de_barras: ["chart", "d3"], bar_chart: ["chart", "d3"], dashboard: ["chart", "stat", "indicator"],
  indicador: ["stat", "value", "indicator"], metrica: ["stat", "value"], kpi: ["stat", "value"], numero_grande: ["stat"],
  pontuacao: ["score", "gauge"], nota: ["score"], quadrante: ["quadrants", "matrix"], linha_do_tempo: ["timeline"],
  historico: ["history", "activity", "timeline"], historia: ["history"], atividade: ["activity"], actividad: ["activity"],
  tempo: ["time", "timeline"], kanban: ["kanban", "board"], quadro: ["board", "kanban"], tablero: ["board", "kanban"],
  tarefa: ["work", "card", "kanban"], tarefas: ["work", "kanban"], aprovacao: ["approval", "review", "decision"],
  aprovar: ["approval", "decision"], revisao: ["review"], decisao: ["decision"],
  foto: ["image", "avatar", "media"], fotos: ["image", "media", "gallery"], imagem: ["image", "media"], imagen: ["image", "media"],
  galeria: ["gallery", "media", "carousel"], video: ["video", "media"], audio: ["audio", "media"], musica: ["music", "media"],
  capa: ["cover", "coverflow"], capas: ["cover", "coverflow"], album: ["album", "coverflow"], albuns: ["album", "coverflow"],
  carrossel: ["carousel", "sequence"], carrusel: ["carousel"], pessoa: ["person", "avatar"], pessoas: ["person", "avatar"],
  persona: ["person", "avatar"], logo: ["logo", "brand"], marca: ["brand", "logo"], cartao: ["card"], tarjeta: ["card"],
  card: ["card"], acordeao: ["accordion", "expandable"], acordeon: ["accordion"], expandir: ["expandable", "expand", "collapsible"],
  recolher: ["collapsible"], sanfona: ["accordion"], tecla: ["key", "kbd", "keyboard"], teclado: ["keyboard", "key"],
  divisor: ["divider", "separation"], separador: ["divider", "separation"], fixo: ["sticky"], fija: ["sticky"],
  configuracao: ["settings", "setting"], ajustes: ["settings"], configuracion: ["settings"],
  plano: ["plan", "price"], planos: ["plan", "price"], preco: ["price", "plan"], precio: ["price"], assinatura: ["plan", "billing"],
  cobranca: ["billing", "payment"], pagamento: ["payment", "billing", "checkout"], pago: ["payment", "checkout"], fatura: ["billing"],
  integracao: ["integration", "connector"], integracion: ["integration"], conectar: ["connect", "connector"],
  chat: ["chat", "conversation", "message"], conversa: ["conversation", "message", "chat"], conversacion: ["conversation"],
  ia: ["ai", "conversation", "assistant"], assistente_ia: ["assistant"], voz: ["voice", "recording"], gravar: ["recording", "voice"],
  pedido: ["request", "intent"], prompt: ["request", "intent", "composer"], sugestoes: ["suggestions"],
  pergunta: ["question", "questionnaire"], perguntas: ["question", "questionnaire"], questionario: ["questionnaire"],
  encuesta: ["questionnaire"], pesquisa: ["search", "questionnaire"], busca: ["search"], buscar: ["search"], procurar: ["search"],
  rolagem: ["scrolling", "scroll"], rolar: ["scrolling"], scroll: ["scrolling", "scroll"], redimensionar: ["resizable", "panels"],
  proporcao: ["aspect", "ratio"], destacar: ["marker", "highlight"], marcador: ["marker"], spinner: ["spinner", "progress"],
  etapa: ["step", "trace"], operacao: ["operation"], artigo: ["prose", "editorial", "typography"], blog: ["prose", "editorial"],
  tipografia: ["typography", "prose"], documento: ["document", "prose"], hero: ["hero", "fold"], secao: ["section"],
  seccion: ["section"], site: ["site", "page"], aplicativo: ["app", "application"], app: ["app", "application"],
  estrutura: ["structure", "shell"], layout: ["structure", "shell", "layout"], dispositivo: ["device", "frame"],
  imovel: ["property", "card"], imoveis: ["property"], produto: ["product", "card"], loja: ["store", "card", "price"],
  deslizar_cartas: ["swipe"], swipe: ["swipe", "deck", "gestures"], arrastar: ["drag", "slider", "kanban"],
  direcao: ["direction"], pagina: ["page"], paginas: ["page"], ir: ["going", "go"], outra: ["another"], outro: ["another"], otra: ["another"],
  dados: ["data", "table"], datos: ["data", "table"], dado: ["data"], registros: ["records", "table"],
  tabela_de_dados: ["table", "data"], tabla_de_datos: ["table", "data"], data_table: ["table", "data"], data_grid: ["table", "data"],
  tela_de_login: ["sign", "login", "oauth"], pantalla_de_login: ["sign", "login"], sign_in: ["sign", "login"],
  lista: ["list"], listas: ["list"], upload: ["upload", "file"], some: ["temporary", "dismissal"],
  // Página pública: a IA que pede "landing" ou "página inicial" montava cabeçalho, topo e seções
  // à mão, cada rodada de um jeito (benchmark de 24/12). Estes termos levam a Hero, Section e SiteFooter.
  landing: ["hero", "fold", "site", "section"], landing_page: ["hero", "fold", "site", "section"], home: ["hero", "fold", "site", "section"],
  pagina_inicial: ["hero", "fold", "site", "section"], pagina_de_inicio: ["hero", "fold", "site", "section"], site_institucional: ["hero", "site", "section"],
  sitio: ["site", "page"], sitio_web: ["site", "page"], website: ["site", "page"],
  rodape: ["footer", "site"], pie_de_pagina: ["footer", "site"], footer: ["footer", "site"],
  cabecalho: ["header"], encabezado: ["header"], cabecalho_do_site: ["navigation", "site", "header"],
  encabezado_del_sitio: ["navigation", "site", "header"], site_header: ["navigation", "site", "header"],
  conteiner: ["container", "width", "section"], contenedor: ["container", "width", "section"], container: ["container", "width", "section"],
  largura: ["width"], ancho: ["width"], max_width: ["container", "width", "section"],
  // Seções de site institucional (camada de tradução, 24/12): "depoimentos" e "perguntas frequentes"
  // voltavam vazio ou em Questionnaire, e a IA montava cada uma à mão.
  extrato: ["activity", "balance", "bank"], saldo: ["balance", "bank"], banco: ["bank", "balance"], gastos: ["spending", "chart"],
  copia_e_cola: ["pix", "checkout", "qr", "payment"], comprovante: ["receipt"], comprovantes: ["receipt"], recibo: ["receipt"], antes_e_depois: ["compare", "before", "after"], antes_y_despues: ["compare", "before", "after"],
  agendamento: ["schedule", "visit", "calendar"], agendamentos: ["schedule", "visit", "calendar"], reserva: ["schedule", "booking"], reservas: ["schedule", "booking"], booking: ["schedule", "booking"],
  depoimento: ["quote", "testimonial"], depoimentos: ["quote", "testimonial"], testemunho: ["quote", "testimonial"],
  testimonio: ["quote", "testimonial"], testimonios: ["quote", "testimonial"], testimonial: ["quote", "testimonial"], testimonials: ["quote", "testimonial"],
  avaliacao: ["rating", "review"], avaliacoes: ["rating", "review", "quote"], resena: ["rating", "review"], resenas: ["rating", "review", "quote"],
  faq: ["accordion", "expandable"], perguntas_frequentes: ["accordion", "expandable"], preguntas_frecuentes: ["accordion", "expandable"],
  duvidas: ["accordion", "expandable"], duvidas_frequentes: ["accordion", "expandable"], frequently_asked: ["accordion", "expandable"],
  servicos: ["card", "section"], servicios: ["card", "section"], services: ["card", "section"],
  equipe: ["person", "avatar", "card"], nosso_time: ["person", "avatar", "card"], equipo: ["person", "avatar", "card"], team: ["person", "avatar", "card"],
  whatsapp: ["floating", "fab", "action"], trello: ["kanban", "board"], chatgpt: ["assistant", "conversation", "ai"], recuperar: ["recovery", "recover"], recuperar_senha: ["recovery", "password"], esqueci_a_senha: ["recovery", "password"], olvide_mi_contrasena: ["recovery", "password"], forgot_password: ["recovery", "password"],
  configuracoes: ["settings", "preferences"], configuraciones: ["settings", "preferences"], preferencias: ["preferences", "settings"],
  cursos: ["course", "card", "plan"], curso: ["course", "card"], professores: ["person", "avatar", "card"], profesores: ["person", "avatar", "card"], teachers: ["person", "avatar", "card"],
  chat_com_ia: ["conversation", "assistant", "intent"], chat_com_a_ia: ["conversation", "assistant", "intent"], chat_con_ia: ["conversation", "assistant", "intent"], chat_con_la_ia: ["conversation", "assistant", "intent"], ai_chat: ["conversation", "assistant", "intent"],
  vendas: ["revenue", "stat", "value"], ventas: ["revenue", "stat", "value"], sales: ["revenue", "stat"], faturamento: ["revenue", "stat", "value"],
  cartao_de_credito: ["payment", "card", "input"], tarjeta_de_credito: ["payment", "card", "input"], credit_card: ["payment", "card", "input"], contato: ["form", "input", "field"], contacto: ["form", "input", "field"],
  precos: ["plan", "price"], precios: ["plan", "price"], pricing: ["plan", "price"],
  // Retorno da #23 (01/01/2027): citação, cotação, variação, menu suspenso e número em destaque não
  // achavam a família; "fonte" virava "font". Fonte sozinha é a origem do dado (Citation); o sentido
  // de tipografia vem nas expressões abaixo.
  citacao: ["citation", "source"], citacoes: ["citation", "source"], citar: ["citation", "source"], citacion: ["citation", "source"],
  fonte: ["source", "citation"], fontes: ["source", "citation"], fuente: ["source", "citation"], fuentes: ["source", "citation"],
  cita_bibliografica: ["citation", "source"], cita_con_fuente: ["citation", "source"], citar_la_fuente: ["citation", "source"],
  bibliografia: ["citation", "source"], bibliography: ["citation", "source"], bibliographic: ["citation", "source"],
  referencia_bibliografica: ["citation", "source"], referencias_bibliograficas: ["citation", "source"], bibliographic_reference: ["citation", "source"], data_source: ["source", "citation"],
  fonte_para_dislexia: ["font", "dyslexia"], fuente_para_dislexia: ["font", "dyslexia"], tamanho_da_fonte: ["font", "text", "size"],
  tamano_de_fuente: ["font", "text", "size"], tamano_de_la_fuente: ["font", "text", "size"], tipo_de_fonte: ["font", "typography"],
  familia_da_fonte: ["font", "typography"], fonte_do_texto: ["font", "text"], tipo_de_letra: ["font", "typography"],
  cotacao: ["stat", "value", "trend"], cotacoes: ["stat", "value", "trend"], cotizacion: ["stat", "value", "trend"], stock_quote: ["stat", "value", "trend"],
  variacao: ["change", "trend", "stat"], variacion: ["change", "trend", "stat"], variacao_percentual: ["stat", "change", "trend"],
  variacion_porcentual: ["stat", "change", "trend"], percent_change: ["stat", "change", "trend"],
  numero_em_destaque: ["stat", "value", "kpi"], numero_destacado: ["stat", "value", "kpi"],
  highlighted_number: ["stat", "value", "kpi"], big_number: ["stat", "value"],
  menu_suspenso: ["select", "dropdown"], menu_desplegable: ["select", "dropdown"],
  tabela_comparativa: ["comparison", "side", "options"], tabla_comparativa: ["comparison", "side", "options"], comparison_table: ["comparison", "side", "options"],
  comparativo: ["comparison", "side"], comparativa: ["comparison", "side"],
  migalhas_de_pao: ["breadcrumb", "path"], migas_de_pan: ["breadcrumb", "path"], linea_de_tiempo: ["timeline"],
  valor_em_reais: ["money", "currency", "amount"], valor_en_pesos: ["money", "currency", "amount"], money_amount: ["money", "currency", "amount"],
  sozinho: ["duration", "temporary"], temporario: ["temporary"], breve: ["brief", "temporary"], submit: ["submit", "button"], send: ["send", "button"], rtl: ["direction", "reversed"], contexto: ["context", "contextual"], direito: ["right", "context"],
};

export function normalize(value) {
  return String(value).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("en");
}

function words(value) {
  return normalize(
    String(value)
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2"),
  )
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

// Raiz curta para casar "loading"/"loads", "selection"/"select", "cards"/"card".
export function stem(word) {
  if (word.length <= 3) return word;
  for (const suffix of ["ations", "ation", "ions", "ion", "ings", "ing", "ies", "ed", "es", "s"])
    if (word.endsWith(suffix) && word.length - suffix.length >= 3) {
      if (suffix === "ies") return word.slice(0, -3) + "y";
      word = word.slice(0, -suffix.length);
      break;
    }
  return word.length > 4 && word.endsWith("e") ? word.slice(0, -1) : word;
}

// Frase que nega ("no submenus", "instead of hiding the table", "not only in the color") cita o
// termo para dizer que a família NÃO serve para ele. As palavras depois da negação, até a próxima
// pontuação, ficam fora do índice: senão a família sobe justamente para o que ela recusa.
const NEGATION = /\b(?:no|not|never|without|instead of|rather than|avoid)\b[^.,;:!?()]*/gi;
function affirmed(value) {
  return String(value).replace(NEGATION, " ");
}
// A tabela de escolha de controles é em português: "Escolher data sem digitação livre" não pode subir
// o DatePicker para "digitação livre". "no" fica de fora, porque em português é "em + o".
const PORTUGUESE_NEGATION = /(?<![\p{L}])(?:não|sem|nunca|em vez de)(?![\p{L}])[^.,;:!?()]*/giu;
function affirmedPortuguese(value) {
  return String(value).replace(PORTUGUESE_NEGATION, " ");
}
const PROSE = new Set(["description", "howTo"]);

const FIELDS = { name: 6, collection: 1.5, description: 2, area: 1, howTo: 1, api: 0.5 };

function familyFields(component, document, collections) {
  const own = (component.collections ?? []).map((id) => collections.find((c) => c.id === id)).filter(Boolean);
  return {
    name: [component.id, component.publicName, component.label],
    collection: own.filter((c) => c.kind !== "core").flatMap((c) => [c.label, c.description, ...(c.keywords ?? [])]),
    description: [component.description],
    area: [component.area, component.level],
    howTo: component.howToUse ?? [],
    api: (document?.api ?? []).flatMap((member) => [member.name, ...(member.props ?? []).map((p) => p.name)]),
  };
}

// Cada linha de alternatives é "situação: Família ...". Quando a consulta descreve a situação,
// a família citada sobe, com a frase como razão.
function parseAlternatives(component, ids) {
  return (component.alternatives ?? []).map((line) => {
    const cut = line.indexOf(":");
    const situation = cut > 0 ? line.slice(0, cut) : line;
    const advice = cut > 0 ? line.slice(cut + 1) : line;
    const targets = [...new Set((advice.match(/\b[A-Z][A-Za-z0-9]+\b/g) ?? []).filter((name) => ids.has(name)))];
    return { from: component.id, line, situation, terms: new Set(words(affirmed(situation)).filter((w) => !STOP.has(w)).map(stem)), targets };
  });
}

// Tabela "Necessidade | Componente | Razão" de control-choices.md: mesma forma das alternatives.
export function parseChoices(markdown, ids) {
  return String(markdown ?? "")
    .split("\n")
    .map((line) => line.split("|").map((cell) => cell.trim()))
    .filter((cells) => cells.length >= 5 && cells[1] && !/^-+$/.test(cells[1]) && cells[1] !== "Necessidade")
    .map(([, need, family, reason]) => ({
      from: "control-choices",
      line: `${need}: ${family} (${reason})`,
      situation: need,
      terms: new Set(words(affirmedPortuguese(need)).filter((w) => !STOP.has(w)).map(stem)),
      targets: [...new Set((family.match(/\b[A-Z][A-Za-z0-9]+\b/g) ?? []).filter((name) => ids.has(name)))],
    }))
    .filter((entry) => entry.targets.length);
}

export function buildIndex(catalog, documentFor, choicesMarkdown) {
  const ids = new Set(catalog.components.map((c) => c.id));
  const families = catalog.components.map((component) => {
    const fields = familyFields(component, documentFor?.(component), catalog.collections ?? []);
    const terms = {};
    for (const [field, values] of Object.entries(fields)) {
      const bag = new Map();
      for (const word of values.flatMap((value) => words(PROSE.has(field) ? affirmed(value) : value))) {
        if (STOP.has(word)) continue;
        const key = stem(word);
        bag.set(key, (bag.get(key) ?? 0) + 1);
      }
      terms[field] = bag;
    }
    const length = Object.values(terms).reduce((sum, bag) => sum + [...bag.values()].reduce((a, b) => a + b, 0), 0);
    return { component, terms, length };
  });
  const df = new Map();
  for (const family of families) {
    const seen = new Set(Object.values(family.terms).flatMap((bag) => [...bag.keys()]));
    for (const term of seen) df.set(term, (df.get(term) ?? 0) + 1);
  }
  const averageLength = families.reduce((sum, f) => sum + f.length, 0) / families.length;
  const alternatives = [
    ...catalog.components.flatMap((component) => parseAlternatives(component, ids)),
    ...parseChoices(choicesMarkdown, ids),
  ];
  return { families, df, averageLength, alternatives, total: families.length, templates: buildTemplateIndex(catalog.templates ?? []) };
}

// Templates: tela inteira por finalidade. O título e a descrição vão nas três línguas, porque a
// pessoa pede "comprovante pix" ou "pantalla de pago" e o texto em inglês sozinho perde a palavra.
const TEMPLATE_FIELDS = { title: 5, description: 1.5, category: 1, families: 0.6 };
function buildTemplateIndex(templates) {
  const entries = templates.map((template) => {
    const locales = Object.values(template.locales ?? {});
    const fields = {
      title: [template.title, ...locales.map((l) => l.title)],
      description: [template.description, ...locales.map((l) => l.description)],
      category: [template.category],
      families: template.families ?? [],
    };
    const terms = {};
    for (const [field, values] of Object.entries(fields)) {
      const bag = new Map();
      for (const word of values.flatMap((value) => words(field === "description" ? affirmed(value) : value))) {
        if (STOP.has(word)) continue;
        const key = stem(word);
        bag.set(key, (bag.get(key) ?? 0) + 1);
      }
      terms[field] = bag;
    }
    const length = Object.values(terms).reduce((sum, bag) => sum + [...bag.values()].reduce((a, b) => a + b, 0), 0);
    return { template, terms, length };
  });
  const df = new Map();
  for (const entry of entries)
    for (const term of new Set(Object.values(entry.terms).flatMap((bag) => [...bag.keys()]))) df.set(term, (df.get(term) ?? 0) + 1);
  const averageLength = entries.reduce((sum, e) => sum + e.length, 0) / Math.max(1, entries.length);
  return { entries, df, averageLength, total: entries.length };
}

// Templates para a consulta. Só entra o que casa no título ou em dois termos da descrição: um
// template que só cita "botão" não responde por "botão".
export function searchTemplates(index, query, { limit = 3, families = [] } = {}) {
  const templates = index.templates;
  if (!templates?.total) return [];
  const terms = query instanceof Map ? query : expandQuery(query);
  const k1 = 1.2, b = 0.4;
  const wanted = new Set(families);
  // Palavra que já entrou numa expressão ("perguntas frequentes") não casa sozinha com um título
  // ("Perguntas sobre o projeto").
  const inPhrase = new Set([...terms.values()].filter(({ from }) => from.includes(" ")).flatMap(({ from }) => from.split(" ")));
  const scored = [];
  for (const entry of templates.entries) {
    let score = 0, titleHit = false;
    const matched = new Set();
    for (const [term, { weight, from }] of terms) {
      if (inPhrase.has(from)) continue;
      let tf = 0;
      for (const [field, bag] of Object.entries(entry.terms)) tf += (bag.get(term) ?? 0) * TEMPLATE_FIELDS[field];
      if (!tf) continue;
      const n = templates.df.get(term) ?? 0;
      const idf = Math.log(1 + (templates.total - n + 0.5) / (n + 0.5));
      score += weight * idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * entry.length) / templates.averageLength)));
      if (entry.terms.title.has(term)) titleHit = true;
      matched.add(from);
    }
    const shared = (entry.template.families ?? []).filter((id) => wanted.has(id));
    if (wanted.size) score += 4 * (shared.length / Math.max(3, entry.template.families.length));
    if (!titleHit && matched.size < 2 && shared.length < 3) continue;
    if (score > 0) scored.push({ entry, score, matched, shared, titleHit });
  }
  scored.sort((x, y) => y.score - x.score || x.entry.template.id.localeCompare(y.entry.template.id));
  // Muito abaixo do primeiro é ruído de uma palavra comum, não outra tela que serve.
  const floor = (scored[0]?.score ?? 0) * 0.5;
  return scored
    .filter(({ score }) => score >= floor)
    .slice(0, limit)
    .map(({ entry: { template }, score, matched, shared, titleHit }) => ({
      id: template.id,
      title: template.title,
      description: template.description,
      category: template.category,
      families: template.families,
      score: Math.round(score * 100) / 100,
      matched: [...matched],
      titleHit,
      ...(shared.length ? { sharedFamilies: shared } : {}),
      url: template.url,
      code: `refy_template({ id: "${template.id}" })`,
    }));
}

const AMBIGUOUS = new Set(["fonte", "fontes", "fuente", "fuentes"]);

export function expandQuery(query) {
  const raw = normalize(query);
  const tokens = raw.split(/[^a-z0-9]+/).filter(Boolean);
  const terms = new Map(); // termo → { weight, from }
  const add = (term, weight, from) => {
    const key = stem(term);
    const current = terms.get(key);
    if (!current || current.weight < weight) terms.set(key, { weight, from });
  };
  // Expressões de duas palavras primeiro ("linha do tempo" vira linha_do_tempo no glossário).
  // A palavra que já entrou numa expressão não é expandida sozinha: "data table" é tabela, e o
  // "data" dela não pode virar a data do calendário em português.
  const joined = `_${tokens.join("_")}_`;
  const consumed = new Set();
  for (const phrase of Object.keys(GLOSSARY).filter((k) => k.includes("_")))
    if (joined.includes(`_${phrase}_`)) {
      for (const term of GLOSSARY[phrase]) add(term, 1, phrase.replace(/_/g, " "));
      phrase.split("_").forEach((part) => consumed.add(part));
    }
  for (const token of tokens) {
    if (STOP.has(token)) continue;
    const mapped = Object.hasOwn(GLOSSARY, token) && !consumed.has(token) ? GLOSSARY[token] : undefined;
    if (mapped) mapped.forEach((term, i) => add(term, i === 0 ? 1 : 0.7, token));
    // A palavra crua de um termo ambíguo não entra: "fonte" viraria "font" pelo radical e levaria a
    // busca de citação para a tipografia.
    if (AMBIGUOUS.has(token)) continue;
    // Palavra que já entrou numa expressão pesa pouco sozinha: em "menu suspenso" quem manda é o Select.
    add(token, consumed.has(token) ? 0.4 : mapped ? 0.6 : 1, token);
  }
  return terms;
}

// Consulta inteira (sem acento, palavras unidas por _) que nomeia uma família em pt ou es, ou a peça
// que responde sozinha por ela. Vale como o nome exato digitado. Lista fechada e revisada à mão: o
// primeiro termo do glossário não serve, porque "índice" e "sumário" virariam Table.
const FAMILY_NAMES = {
  botao: "Button", boton: "Button", tabela: "Table", tabla: "Table", planilha: "Table",
  formulario: "Input", form: "Input", campo: "Input", campos: "Input", nome: "Input",
  senha: "PasswordInput", contrasena: "PasswordInput", password: "PasswordInput",
  cartao: "Card", tarjeta: "Card", secao: "Section", seccion: "Section", mensaje: "Message",
  login: "OAuthButton", sign_in: "OAuthButton", inicio_de_sesion: "OAuthButton",
  entrar: "OAuthButton", logar: "OAuthButton", sesion: "OAuthButton",
};

function exactNames(query) {
  const key = normalize(query).split(/[^a-z0-9]+/).filter(Boolean).join("_");
  const named = Object.hasOwn(FAMILY_NAMES, key) ? normalize(FAMILY_NAMES[key]) : "";
  return new Set([normalize(query).replace(/\s+/g, ""), named].filter(Boolean));
}

export function searchCatalog(index, query, { limit = 8, collection } = {}) {
  const terms = expandQuery(query);
  if (!terms.size) return { query, terms: [], results: [] };
  const k1 = 1.2, b = 0.4;
  const scores = new Map();
  for (const family of index.families) {
    const { component } = family;
    if (collection && !(component.collections ?? []).includes(collection)) continue;
    let score = 0;
    const matched = new Set();
    for (const [term, { weight, from }] of terms) {
      let tf = 0;
      for (const [field, bag] of Object.entries(family.terms)) tf += (bag.get(term) ?? 0) * FIELDS[field];
      if (!tf) continue;
      const n = index.df.get(term) ?? 0;
      const idf = Math.log(1 + (index.total - n + 0.5) / (n + 0.5));
      score += weight * idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * family.length) / index.averageLength)));
      matched.add(from);
      // O termo principal que bate no nome da família vale mais que mil menções no texto.
      if (weight === 1 && family.terms.name.has(term)) score += 2 * idf;
    }
    if (score > 0) scores.set(component.id, { score, matched, reasons: [] });
  }
  // Situação descrita em alternatives: a família indicada ganha o peso da situação.
  for (const alternative of index.alternatives) {
    const hit = [...terms.keys()].filter((term) => alternative.terms.has(term));
    if (hit.length < 2 && !(hit.length === 1 && terms.size === 1)) continue;
    const strength = hit.length / Math.max(2, alternative.terms.size);
    for (const target of alternative.targets) {
      const component = index.families.find((f) => f.component.id === target)?.component;
      if (!component || (collection && !(component.collections ?? []).includes(collection))) continue;
      const entry = scores.get(target) ?? { score: 0, matched: new Set(), reasons: [] };
      entry.score += 6 * strength;
      entry.reasons.push(`${alternative.from}: ${alternative.line}`);
      scores.set(target, entry);
    }
  }
  const exact = exactNames(query);
  const ranked = [...scores.entries()]
    .map(([id, entry]) => {
      const component = index.families.find((f) => f.component.id === id).component;
      if (exact.has(normalize(component.id)) || exact.has(normalize(component.publicName ?? ""))) entry.score += 100;
      return { component, ...entry };
    })
    .sort((a, b) => b.score - a.score || a.component.id.localeCompare(b.component.id))
    .slice(0, limit);
  const templates = collection ? [] : searchTemplates(index, terms);
  // A IA barata sempre chama a busca e pula a instrução de traduzir a tela inteira. Quando o pedido
  // descreve uma página (tipo de página, várias partes ou um template que casa pelo título), a própria
  // resposta da busca diz o próximo passo.
  const plain = normalize(query);
  const pageWords = /\b(site|landing|pagina|page|tela de|pantalla de|screen for|app|aplicativo|dashboard|painel|panel|sitio|home ?page|portal|loja|tienda|store)\b/;
  const parts = plain.split(/,|;|\s(?:com|con|with|e|y|and)\s/).filter((x) => x.trim()).length;
  // Lista de palavras sem vírgula ("hotel fazenda quartos atividades avaliacoes reserva") também é
  // tela inteira: nas rodadas do Haiku, 3 das sessões que escaparam do tradutor buscaram assim.
  const words = new Set([...terms.values()].map(({ from }) => from)).size;
  // Pedido que começa nomeando um controle ("campo de data com intervalo e atalhos") é uma peça só,
  // mesmo com várias partes.
  const control = /^(campo|botao|boton|seletor|selector|input|field|button|picker|select|menu|modal|dialogo|tabela|tabla|table|lista|list|filtro|filter|aviso|toast|grafico|chart)\b/.test(plain);
  const wholeScreen = !collection && (pageWords.test(plain) || (!control && (parts >= 3 || words >= 5)) || templates.some((t) => t.titleHit && t.score >= 7));
  return {
    query,
    ...(wholeScreen ? { next: `This describes a whole screen, not one control. Before choosing families one by one, run refy_translate with this description (CLI: npx -p @refy-design/web refy translate "${String(query).replace(/"/g, "'")}"). It returns the template to start from, the piece for each region and what to ask the person.` } : {}),
    terms: [...terms.entries()].map(([term, { weight, from }]) => ({ term, weight, from })),
    templates,
    results: ranked.map(({ component, score, matched, reasons }) => ({
      id: component.id,
      publicName: component.publicName,
      level: component.level,
      area: component.area,
      collections: component.collections,
      maturity: component.maturity,
      description: component.description,
      score: Math.round(score * 100) / 100,
      matched: [...matched],
      reasons,
      howToUse: component.howToUse,
      alternatives: component.alternatives,
      import: `import { ${component.publicName} } from '@refy-design/web';`,
    })),
  };
}
