// Os temas da galeria e a tela onde cada um se mostra melhor. Fica sem React para o build do site
// (scripts/site-seo.mjs) gerar a página estática de cada tema a partir da mesma lista.
import type { Locale } from "./i18n";
import { galleryIds, themeName, themeSlug } from "./themeRoutes";
import type { GalleryId } from "./themeRoutes";

export { themeName, themeSlug };

export type Mode = "light" | "dark";
type Words = Record<Locale, string>;
export interface Entry {
  id: string; block: string; mode: Mode; cut: [number, number]; segment: Words; text: Words;
  /** Outras telas do mesmo ramo, mostradas na página do tema já vestidas com ele. */
  screens: string[];
  /** A indústria em /templates/categorias/<slug>, com o slug de cada idioma (o endereço é da arquitetura do site). */
  industry: Words;
}

// A ordem vem de galleryIds; o tipo recusa tema a mais ou a menos.
const byId: Record<GalleryId, Omit<Entry, "id">> = {
  "refy-site": { block: "dashboard-01", mode: "light", cut: [560, 440], screens: ["charts-01", "board-01", "spreadsheet-01", "settings-01"], industry: { pt: "saas-e-dados", en: "saas-and-data", es: "saas-y-datos" },
    segment: { pt: "Produto", en: "Product", es: "Producto" },
    text: { pt: "O tema padrão do refy. Bom para painel, sistema interno e produto de trabalho.", en: "refy's default theme. Good for dashboards, internal tools and work products.", es: "El tema por defecto de refy. Bueno para paneles, sistemas internos y productos de trabajo." } },
  "reserve": { block: "account-home-01", mode: "light", cut: [320, 220], screens: ["bank-01", "pix-01", "pix-receipt-01", "checkout-01"], industry: { pt: "financas", en: "finance", es: "finanzas" },
    segment: { pt: "Banco", en: "Banking", es: "Banco" },
    text: { pt: "Saldo em destaque e botões redondos de ação. Bom para banco, carteira e app de pagamento.", en: "The balance up front and round action buttons. Good for banking, wallets and payment apps.", es: "El saldo al frente y botones redondos de acción. Bueno para banco, billetera y app de pagos." } },
  "pace": { block: "race-01", mode: "light", cut: [470, 380], screens: ["workout-01", "activity-01", "health-goals-01"], industry: { pt: "fitness", en: "fitness", es: "fitness" },
    segment: { pt: "Esporte", en: "Sports", es: "Deporte" },
    text: { pt: "Preto e branco, título alto e foto de ponta a ponta. Bom para esporte, corrida e evento.", en: "Black and white, tall headlines and edge-to-edge photos. Good for sports, races and events.", es: "Blanco y negro, títulos altos y foto de borde a borde. Bueno para deporte, carreras y eventos." } },
  "nocturne": { block: "album-01", mode: "dark", cut: [600, 480], screens: ["playlist-01", "library-01", "video-lesson-01", "profile-01"], industry: { pt: "midia-e-streaming", en: "media-and-streaming", es: "medios-y-streaming" },
    segment: { pt: "Música", en: "Music", es: "Música" },
    text: { pt: "Fundo escuro e verde só no que está tocando. Bom para música, podcast e vídeo.", en: "A dark background with green only on what is playing. Good for music, podcasts and video.", es: "Fondo oscuro y verde solo en lo que suena. Bueno para música, podcast y video." } },
  "onyx": { block: "issues-01", mode: "dark", cut: [320, 220], screens: ["issue-01", "roadmap-01", "deploy-01", "status-page-01"], industry: { pt: "produtividade", en: "productivity", es: "productividad" },
    segment: { pt: "Ferramenta", en: "Tools", es: "Herramienta" },
    text: { pt: "Escuro e compacto, cabe muita coisa na tela. Bom para ferramenta de equipe e lista de tarefas.", en: "Dark and compact, it fits a lot on screen. Good for team tools and task lists.", es: "Oscuro y compacto, cabe mucho en la pantalla. Bueno para herramientas de equipo y listas de tareas." } },
  "recess": { block: "lesson-01", mode: "light", cut: [282, 200], screens: ["course-01", "quiz-01", "modules-01", "video-lesson-01"], industry: { pt: "educacao", en: "education", es: "educacion" },
    segment: { pt: "Ensino", en: "Learning", es: "Educación" },
    text: { pt: "Laranja vivo, botões grandes e cantos redondos. Bom para curso, lição e app de aprender.", en: "Bright orange, big buttons and round corners. Good for courses, lessons and learning apps.", es: "Naranja vivo, botones grandes y esquinas redondas. Bueno para cursos, lecciones y apps para aprender." } },
  "newsprint": { block: "front-01", mode: "light", cut: [320, 220], screens: ["article-01", "feed-01", "discussion-01", "document-01"], industry: { pt: "conteudo-e-editorial", en: "publishing", es: "contenido-y-editorial" },
    segment: { pt: "Editorial", en: "Editorial", es: "Editorial" },
    text: { pt: "Papel branco, tinta preta e títulos de jornal. Bom para revista, blog e notícia.", en: "White paper, black ink and newspaper headlines. Good for magazines, blogs and news.", es: "Papel blanco, tinta negra y títulos de periódico. Bueno para revistas, blogs y noticias." } },
  "roast": { block: "cafe-home-01", mode: "light", cut: [320, 220], screens: ["menu-01", "menu-item-01", "order-01", "delivery-01"], industry: { pt: "delivery-e-restaurantes", en: "food-and-delivery", es: "comida-y-delivery" },
    segment: { pt: "Café", en: "Café", es: "Café" },
    text: { pt: "Fundo creme, verde escuro e títulos acolhedores. Bom para café, padaria e restaurante.", en: "A cream background, deep green and warm headlines. Good for cafés, bakeries and restaurants.", es: "Fondo crema, verde oscuro y títulos cálidos. Bueno para cafeterías, panaderías y restaurantes." } },
  "terracota": { block: "store-home-01", mode: "light", cut: [700, 680], screens: ["product-page-01", "product-search-01", "checkout-01", "store-01"], industry: { pt: "e-commerce", en: "ecommerce", es: "ecommerce" },
    segment: { pt: "Loja", en: "Store", es: "Tienda" },
    text: { pt: "Títulos com serifa, fotos grandes e um laranja de barro. Bom para loja de objetos, decoração e artesanato.", en: "Serif headlines, large photos and a clay orange. Good for object stores, home decor and crafts.", es: "Títulos con serifa, fotos grandes y un naranja de barro. Bueno para tiendas de objetos, decoración y artesanía." } },
  "cobalto": { block: "travel-home-01", mode: "light", cut: [790, 770], screens: ["stay-search-01", "flight-search-01", "boarding-pass-01", "seat-select-01"], industry: { pt: "viagem", en: "travel", es: "viajes" },
    segment: { pt: "Viagem", en: "Travel", es: "Viajes" },
    text: { pt: "Busca numa faixa azul, fotos grandes e nota com estrela ao lado do preço. Bom para reserva, viagem e serviço.", en: "Search on a blue band, large photos and a star score beside the price. Good for bookings, travel and services.", es: "Búsqueda en una franja azul, fotos grandes y nota con estrella junto al precio. Bueno para reservas, viajes y servicios." } },
  "vidro": { block: "bento-01", mode: "light", cut: [590, 450], screens: ["listing-01", "mortgage-01", "area-01", "place-search-01"], industry: { pt: "imoveis", en: "real-estate", es: "inmobiliaria" },
    segment: { pt: "Imóveis", en: "Real estate", es: "Inmuebles" },
    text: { pt: "Painéis e botões de vidro sobre foto, que deixam ver o fundo. Bom para imóveis, turismo e apresentação.", en: "Glass panels and buttons over photos that let the background show. Good for real estate, travel and showcases.", es: "Paneles y botones de vidrio sobre foto que dejan ver el fondo. Bueno para inmuebles, turismo y presentaciones." } },
};
export const entries: Entry[] = galleryIds.map((id) => ({ id, ...byId[id] }));

export const entryBySlug = (slug: string | undefined) => entries.find((entry) => themeSlug(entry.id) === slug);
/** Endereço da página da indústria do tema, no idioma de quem lê. */
export const industryHref = (entry: Entry, locale: Locale) =>
  ({ pt: "/templates/categorias/", en: "/en/templates/categories/", es: "/es/plantillas/categorias/" })[locale] + entry.industry[locale];
