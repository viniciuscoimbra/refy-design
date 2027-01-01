import { tr } from "../RefySitePage/i18n";
import conversationExample from "../../_demo/ConversationExample.tsx?raw";
import conversationExampleCSS from "../../_demo/ConversationExample.module.css?raw";
import conversationBlock from "../../blocks/ConversationBlock.tsx?raw";
import conversationCSS from "../../blocks/ConversationBlock.module.css?raw";
import priorities from "../../blocks/PrioritiesBlock.tsx?raw";
import prioritiesCSS from "../../blocks/PrioritiesBlock.module.css?raw";
import visit from "../../blocks/VisitBlock.tsx?raw";
import visitCSS from "../../blocks/VisitBlock.module.css?raw";
import order from "../../blocks/OrderBlock.tsx?raw";
import orderCSS from "../../blocks/OrderBlock.module.css?raw";
import assistant from "../../blocks/AssistantSearchBlock.tsx?raw";
import assistantCSS from "../../blocks/AssistantSearchBlock.module.css?raw";
import areaSearch from "../../blocks/AreaSearchBlock.tsx?raw";
import areaSearchCSS from "../../blocks/AreaSearchBlock.module.css?raw";
import neighborhoods from "../../blocks/neighborhoods.geojson.ts?raw";
import visitRoute from "../../blocks/VisitRouteBlock.tsx?raw";
import visitRouteCSS from "../../blocks/VisitRouteBlock.module.css?raw";
import inbox from "../../blocks/InboxBlock.tsx?raw";
import inboxCSS from "../../blocks/InboxBlock.module.css?raw";
import files from "../../blocks/FilesBlock.tsx?raw";
import filesCSS from "../../blocks/FilesBlock.module.css?raw";
import inspiration from "../../blocks/InspirationBlock.tsx?raw";
import inspirationCSS from "../../blocks/InspirationBlock.module.css?raw";
import staySearch from "../../blocks/StaySearchBlock.tsx?raw";
import staySearchCSS from "../../blocks/StaySearchBlock.module.css?raw";
import checkout from "../../blocks/CheckoutBlock.tsx?raw";
import checkoutCSS from "../../blocks/CheckoutBlock.module.css?raw";
import productPage from "../../blocks/ProductPageBlock.tsx?raw";
import productPageCSS from "../../blocks/ProductPageBlock.module.css?raw";
import statusPage from "../../blocks/StatusPageBlock.tsx?raw";
import statusPageCSS from "../../blocks/StatusPageBlock.module.css?raw";
import roadmap from "../../blocks/RoadmapBlock.tsx?raw";
import roadmapCSS from "../../blocks/RoadmapBlock.module.css?raw";
import seatSelect from "../../blocks/SeatSelectBlock.tsx?raw";
import seatSelectCSS from "../../blocks/SeatSelectBlock.module.css?raw";
import discussion from "../../blocks/DiscussionBlock.tsx?raw";
import discussionCSS from "../../blocks/DiscussionBlock.module.css?raw";
import documentBlock from "../../blocks/DocumentBlock.tsx?raw";
import documentCSS from "../../blocks/DocumentBlock.module.css?raw";
import accountSetup from "../../blocks/AccountSetupBlock.tsx?raw";
import accountSetupCSS from "../../blocks/AccountSetupBlock.module.css?raw";
import accountHome from "../../blocks/AccountHomeBlock.tsx?raw";
import accountHomeCSS from "../../blocks/AccountHomeBlock.module.css?raw";
import issuesSrc from "../../blocks/IssuesBlock.tsx?raw";
import issuesCSS from "../../blocks/IssuesBlock.module.css?raw";
import lessonSrc from "../../blocks/LessonBlock.tsx?raw";
import lessonCSS from "../../blocks/LessonBlock.module.css?raw";
import frontPageSrc from "../../blocks/FrontPageBlock.tsx?raw";
import frontPageCSS from "../../blocks/FrontPageBlock.module.css?raw";
import travelHomeSrc from "../../blocks/TravelHomeBlock.tsx?raw";
import travelHomeCSS from "../../blocks/TravelHomeBlock.module.css?raw";
import storeHomeSrc from "../../blocks/StoreHomeBlock.tsx?raw";
import storeHomeCSS from "../../blocks/StoreHomeBlock.module.css?raw";
import cafeHomeSrc from "../../blocks/CafeHomeBlock.tsx?raw";
import cafeHomeCSS from "../../blocks/CafeHomeBlock.module.css?raw";
import album from "../../blocks/AlbumBlock.tsx?raw";
import albumCSS from "../../blocks/AlbumBlock.module.css?raw";
import race from "../../blocks/RaceBlock.tsx?raw";
import raceCSS from "../../blocks/RaceBlock.module.css?raw";
import bank from "../../blocks/BankBlock.tsx?raw";
import bankCSS from "../../blocks/BankBlock.module.css?raw";
import bankShell from "../../blocks/BankShell.tsx?raw";
import delivery from "../../blocks/DeliveryBlock.tsx?raw";
import deliveryCSS from "../../blocks/DeliveryBlock.module.css?raw";
import deliveryHome from "../../blocks/DeliveryHomeBlock.tsx?raw";
import deliveryHomeCSS from "../../blocks/DeliveryHomeBlock.module.css?raw";
import menuItem from "../../blocks/MenuItemBlock.tsx?raw";
import menuItemCSS from "../../blocks/MenuItemBlock.module.css?raw";
import menuBlock from "../../blocks/MenuBlock.tsx?raw";
import menuBlockCSS from "../../blocks/MenuBlock.module.css?raw";
import pix from "../../blocks/PixBlock.tsx?raw";
import pixCSS from "../../blocks/PixBlock.module.css?raw";
import pixReceipt from "../../blocks/PixReceiptBlock.tsx?raw";
import pixReceiptCSS from "../../blocks/PixReceiptBlock.module.css?raw";
import cardBill from "../../blocks/CardBillBlock.tsx?raw";
import cardBillCSS from "../../blocks/CardBillBlock.module.css?raw";
import investments from "../../blocks/InvestmentsBlock.tsx?raw";
import investmentsCSS from "../../blocks/InvestmentsBlock.module.css?raw";
import contract from "../../blocks/ContractBlock.tsx?raw";
import contractCSS from "../../blocks/ContractBlock.module.css?raw";
import focus from "../../blocks/FocusBlock.tsx?raw";
import focusCSS from "../../blocks/FocusBlock.module.css?raw";
import flightSearch from "../../blocks/FlightSearchBlock.tsx?raw";
import flightSearchCSS from "../../blocks/FlightSearchBlock.module.css?raw";
import reviews from "../../blocks/ReviewsBlock.tsx?raw";
import reviewsCSS from "../../blocks/ReviewsBlock.module.css?raw";
import telehealth from "../../blocks/TelehealthBlock.tsx?raw";
import telehealthCSS from "../../blocks/TelehealthBlock.module.css?raw";
import boardingPass from "../../blocks/BoardingPassBlock.tsx?raw";
import boardingPassCSS from "../../blocks/BoardingPassBlock.module.css?raw";
import labResults from "../../blocks/LabResultsBlock.tsx?raw";
import labResultsCSS from "../../blocks/LabResultsBlock.module.css?raw";
import healthGoals from "../../blocks/HealthGoalsBlock.tsx?raw";
import healthGoalsCSS from "../../blocks/HealthGoalsBlock.module.css?raw";
import doctorSearch from "../../blocks/DoctorSearchBlock.tsx?raw";
import doctorSearchCSS from "../../blocks/DoctorSearchBlock.module.css?raw";
import medications from "../../blocks/MedicationsBlock.tsx?raw";
import medicationsCSS from "../../blocks/MedicationsBlock.module.css?raw";
import week from "../../blocks/WeekBlock.tsx?raw";
import weekCSS from "../../blocks/WeekBlock.module.css?raw";
import spreadsheet from "../../blocks/SpreadsheetBlock.tsx?raw";
import spreadsheetCSS from "../../blocks/SpreadsheetBlock.module.css?raw";
import deploy from "../../blocks/DeployBlock.tsx?raw";
import deployCSS from "../../blocks/DeployBlock.module.css?raw";
import issue from "../../blocks/IssueBlock.tsx?raw";
import issueCSS from "../../blocks/IssueBlock.module.css?raw";
import teamChat from "../../blocks/TeamChatBlock.tsx?raw";
import teamChatCSS from "../../blocks/TeamChatBlock.module.css?raw";
import rideRequest from "../../blocks/RideRequestBlock.tsx?raw";
import rideRequestCSS from "../../blocks/RideRequestBlock.module.css?raw";
import placeSearch from "../../blocks/PlaceSearchBlock.tsx?raw";
import placeSearchCSS from "../../blocks/PlaceSearchBlock.module.css?raw";
import rideTracking from "../../blocks/RideTrackingBlock.tsx?raw";
import rideTrackingCSS from "../../blocks/RideTrackingBlock.module.css?raw";
import rideRating from "../../blocks/RideRatingBlock.tsx?raw";
import rideRatingCSS from "../../blocks/RideRatingBlock.module.css?raw";
import orderRating from "../../blocks/OrderRatingBlock.tsx?raw";
import orderRatingCSS from "../../blocks/OrderRatingBlock.module.css?raw";
import stay from "../../blocks/StayBlock.tsx?raw";
import stayCSS from "../../blocks/StayBlock.module.css?raw";
import trips from "../../blocks/TripsBlock.tsx?raw";
import tripsCSS from "../../blocks/TripsBlock.module.css?raw";
import customer from "../../blocks/CustomerBlock.tsx?raw";
import customerCSS from "../../blocks/CustomerBlock.module.css?raw";
import rideHistory from "../../blocks/RideHistoryBlock.tsx?raw";
import rideHistoryCSS from "../../blocks/RideHistoryBlock.module.css?raw";
import myCourses from "../../blocks/MyCoursesBlock.tsx?raw";
import coursePage from "../../blocks/CoursePageBlock.tsx?raw";
import classroom from "../../blocks/ClassroomBlock.tsx?raw";
import courseDataTS from "../../blocks/courseData.ts?raw";
import eLearningCSS from "../../blocks/ELearningBlocks.module.css?raw";
import schoolBarTSX from "../../blocks/SchoolBar.tsx?raw";
import quiz from "../../blocks/QuizBlock.tsx?raw";
import streamingHome from "../../blocks/StreamingHomeBlock.tsx?raw";
import titleDetail from "../../blocks/TitleDetailBlock.tsx?raw";
import videoPlayer from "../../blocks/VideoPlayerBlock.tsx?raw";
import profilePicker from "../../blocks/ProfilePickerBlock.tsx?raw";
import mediaBlocksCSS from "../../blocks/MediaBlocks.module.css?raw";
import educationCSS from "../../blocks/EducationBlocks.module.css?raw";
import productSearch from "../../blocks/ProductSearchBlock.tsx?raw";
import productSearchCSS from "../../blocks/ProductSearchBlock.module.css?raw";
import listing from "../../blocks/ListingBlock.tsx?raw";
import listingCSS from "../../blocks/ListingBlock.module.css?raw";
import mortgage from "../../blocks/MortgageBlock.tsx?raw";
import mortgageCSS from "../../blocks/MortgageBlock.module.css?raw";
import compareHomes from "../../blocks/CompareHomesBlock.tsx?raw";
import compareHomesCSS from "../../blocks/CompareHomesBlock.module.css?raw";
import rentOffer from "../../blocks/RentOfferBlock.tsx?raw";
import rentOfferCSS from "../../blocks/RentOfferBlock.module.css?raw";
import offerReview from "../../blocks/OfferReviewBlock.tsx?raw";
import offerReviewCSS from "../../blocks/OfferReviewBlock.module.css?raw";
import challenge from "../../blocks/ChallengeBlock.tsx?raw";
import challengeCSS from "../../blocks/ChallengeBlock.module.css?raw";
import workout from "../../blocks/WorkoutBlock.tsx?raw";
import workoutCSS from "../../blocks/WorkoutBlock.module.css?raw";
import activity from "../../blocks/ActivityBlock.tsx?raw";
import activityCSS from "../../blocks/ActivityBlock.module.css?raw";
import bento from "../../blocks/BentoBlock.tsx?raw";
import bentoCSS from "../../blocks/BentoBlock.module.css?raw";
import photoIndex from "../../blocks/photos/index.ts?raw";
import taskBoard from "../../blocks/TaskBoardBlock.tsx?raw";
import taskBoardCSS from "../../blocks/TaskBoardBlock.module.css?raw";
import agenda from "../../blocks/AgendaBlock.tsx?raw";
import agendaCSS from "../../blocks/AgendaBlock.module.css?raw";
import store from "../../blocks/StoreBlock.tsx?raw";
import storeCSS from "../../blocks/StoreBlock.module.css?raw";
import playlist from "../../blocks/PlaylistBlock.tsx?raw";
import playlistCSS from "../../blocks/PlaylistBlock.module.css?raw";
import swipe from "../../blocks/SwipeBlock.tsx?raw";
import swipeCSS from "../../blocks/SwipeBlock.module.css?raw";
import dashboard from "../../blocks/DashboardBlock.tsx?raw";
import charts from "../../blocks/ChartExplorer.tsx?raw";
import library from "../../blocks/LibraryBlock.tsx?raw";
import settings from "../../blocks/SettingsBlock.tsx?raw";
import access from "../../blocks/AccessBlock.tsx?raw";
import accessPage from "../../blocks/AccessPage.tsx?raw";
import accessCSS from "../../blocks/AccessPage.module.css?raw";
import navigation from "../../blocks/NavigationBlock.tsx?raw";
import article from "../../blocks/TextArticleBlock.tsx?raw";
import articleCSS from "../../blocks/TextArticleBlock.module.css?raw";
import setup from "../../blocks/SetupBlock.tsx?raw";
import setupCSS from "../../blocks/SetupBlock.module.css?raw";
import css from "../../blocks/blocks.module.css?raw";
import feed from "../../blocks/FeedBlock.tsx?raw";
import feedCSS from "../../blocks/FeedBlock.module.css?raw";
import profile from "../../blocks/ProfileBlock.tsx?raw";
import profileCSS from "../../blocks/ProfileBlock.module.css?raw";
import notifications from "../../blocks/NotificationsBlock.tsx?raw";
import notificationsCSS from "../../blocks/NotificationsBlock.module.css?raw";
import stories from "../../blocks/StoriesBlock.tsx?raw";
import storiesCSS from "../../blocks/StoriesBlock.module.css?raw";

// Grouped by what the screen is for (decision 05/11): templates are the layer above organisms.
export const blockCategories = [
  { id: "featured", label: tr("Destaques") },
  { id: "media", label: tr("Mídia") },
  { id: "discovery", label: tr("Descoberta") },
  { id: "store", label: tr("Loja") },
  { id: "education", label: tr("Educação") },
  { id: "productivity", label: tr("Produtividade") },
  { id: "dashboards", label: tr("Painéis") },
  { id: "operations", label: tr("Operações") },
  { id: "conversation", label: tr("Conversa") },
  { id: "content", label: tr("Conteúdo") },
  { id: "account", label: tr("Conta e configurações") },
  { id: "access", label: tr("Entrada e cadastro") },
  { id: "navigation", label: tr("Estrutura de app") },
];
// The template photos are not part of the package. Copied code gets a photos.ts with the same keys
// and neutral sample images, so it compiles and runs before the person adds their own pictures.
const photoKeys = [...(photoIndex.match(/export const photos = \{([^}]*)\}/)?.[1] ?? "").matchAll(/(\w+)/g)].map((match) => match[1]);
const samplePhotos = `// Sample images for this template. Replace each entry with your own image URL or import.
const sample = (color: string) =>
  \`data:image/svg+xml;charset=UTF-8,\${encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="\${color}"/></svg>\`,
  )}\`;

export const photos = {
${photoKeys.map((key, index) => `  ${key}: sample("${["#c7d9ce", "#cbd4e4", "#e4d3c7", "#d9cbe4", "#d4e4cb"][index % 5]}"),`).join("\n")}
};
`;
// The template media (video, poster) is not part of the package either: copied code gets a media.ts
// with the same keys, to point at your own files.
const sampleMedia = `// Sample media for this template. Replace each entry with your own video, poster or audio URL.
export const media = {
  gradient: "/media/lesson.webm",
  gradientPoster: \`data:image/svg+xml;charset=UTF-8,\${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#cbd4e4"/></svg>')}\`,
  tones: "/media/tones.mp3",
  previewS1E3: "/media/preview-s1e3.webm",
  previewS1E4: "/media/preview-s1e4.webm",
  previewS2E1: "/media/preview-s2e1.webm",
  previewS2E2: "/media/preview-s2e2.webm",
};
`;
function recipe<P extends object>(
  name: string,
  props: P,
  files: Record<string, string>,
) {
  return {
    // O registro não importa as telas: só o iframe da prévia (src/stories/BlockFrame.tsx) as monta, e
    // baixa só a mostrada, pelo nome e props de blockPreviews.json, gerado daqui por scripts/agent-kit.mjs.
    // Importadas aqui, as 93 telas iam junto para qualquer página do site que lê o registro.
    preview: { name, props },
    files: {
      "page.tsx": `import { ${name} } from './${name}';\n\nexport default function Page() {\n  const props = ${JSON.stringify(props, null, 2)} as const;\n  return <div style={{ minHeight: "100vh" }}><${name} {...props} /></div>;\n}`,
      ...Object.fromEntries(
        Object.entries(files).map(([file, source]) => [
          file,
          source.replace(/from ['"]\.\.\/index['"]/g, "from '@refy-design/web'"),
        ]),
      ),
      ...(Object.values(files).some((source) => /from ['"]\.\/photos['"]/.test(source)) ? { "photos.ts": samplePhotos } : {}),
      ...(Object.values(files).some((source) => /from ['"]\.\/media['"]/.test(source)) ? { "media.ts": sampleMedia } : {}),
    },
  };
}
// The app templates are one product: the menu opens each real page, so each one ships them all.
const workspaceFiles = {
  "NavigationBlock.tsx": navigation,
  "DashboardBlock.tsx": dashboard,
  "ChartExplorer.tsx": charts,
  "LibraryBlock.tsx": library,
  "SettingsBlock.tsx": settings,
  "blocks.module.css": css,
};
const workspace = (defaultSection: "overview" | "analytics" | "library" | "settings", defaultMode: "expanded" | "compact" = "expanded") =>
  recipe("NavigationBlock", { defaultMode, defaultSection }, workspaceFiles);
const accessFiles = {
  "AccessPage.tsx": accessPage,
  "AccessPage.module.css": accessCSS,
  "AccessBlock.tsx": access,
  "blocks.module.css": css,
};
export const blockRegistry = [
  {
    id: "playlist-01",
    title: tr("Playlist de música"),
    category: "media",
    featured: true,
    description:
      tr("Ouvir uma playlist: reordenar faixas, curtir, ajustar o volume e controlar o tocador fixo no rodapé."),
    composition: "SortableList · Button · IconButton · Slider · Badge",
    ...recipe("PlaylistBlock", {}, {
      "PlaylistBlock.tsx": playlist,
      "PlaylistBlock.module.css": playlistCSS,
    }),
  },
  {
    id: "swipe-01",
    title: tr("Cartões deslizáveis"),
    category: "discovery",
    featured: true,
    description:
      tr("Escolher imóveis um cartão por vez: arrastar para a direita marca visita, para a esquerda passa."),
    composition: "SwipeDeck · PageHeader · Item · Badge · EmptyState",
    ...recipe("SwipeBlock", {}, {
      "SwipeBlock.tsx": swipe,
      "SwipeBlock.module.css": swipeCSS,
    }),
  },
  {
    id: "area-01",
    title: tr("Busca de imóveis no mapa"),
    category: "discovery",
    featured: true,
    description:
      tr("Buscar imóveis no mapa de bairros: o raio sugere vizinhos, o toque decide quem entra e a lista responde."),
    composition: "GeoAreaPicker · D3Chart (geo) · PropertyCard · Segmented · PageHeader",
    ...recipe("AreaSearchBlock", {}, {
      "AreaSearchBlock.tsx": areaSearch,
      "AreaSearchBlock.module.css": areaSearchCSS,
      "neighborhoods.geojson.ts": neighborhoods,
    }),
  },
  {
    id: "route-01",
    title: tr("Roteiro de visitas no mapa"),
    category: "discovery",
    description:
      tr("Seguir as visitas do dia no mapa: escolher uma parada no mapa ou na lista e marcar cada visita feita."),
    composition: "D3Chart (geo) · Item · Badge · ProgressBar · Segmented · Avatar · EmptyState · PageHeader",
    ...recipe("VisitRouteBlock", {}, {
      "VisitRouteBlock.tsx": visitRoute,
      "VisitRouteBlock.module.css": visitRouteCSS,
      "neighborhoods.geojson.ts": neighborhoods,
    }),
  },
  {
    id: "assistant-01",
    title: tr("Assistente de busca"),
    category: "conversation",
    featured: true,
    description:
      tr("Pedir imóveis em texto livre e corrigir nas etiquetas o que o assistente entendeu, sem recomeçar."),
    composition: "IntentComposer · MessageScroller · Message · PropertyCard · Badge",
    ...recipe("AssistantSearchBlock", {}, {
      "AssistantSearchBlock.tsx": assistant,
      "AssistantSearchBlock.module.css": assistantCSS,
    }),
  },
  {
    id: "inbox-01",
    title: tr("Caixa de atendimento"),
    category: "conversation",
    description:
      tr("Atender clientes: abrir uma conversa da lista, responder, resolver e reabrir no mesmo lugar."),
    composition: "Item · Avatar · Badge · Segmented · MessageScroller · Message · IntentComposer · IconButton · EmptyState",
    ...recipe("InboxBlock", {}, {
      "InboxBlock.tsx": inbox,
      "InboxBlock.module.css": inboxCSS,
    }),
  },
  {
    id: "visit-01",
    title: tr("Agendar visita"),
    category: "discovery",
    description:
      tr("Marcar todos os horários em que pode visitar o imóvel e revisar o resumo por dia antes de enviar."),
    composition: "VisitSchedulePicker · PropertyMedia · Avatar · Callout · Button",
    ...recipe("VisitBlock", {}, {
      "VisitBlock.tsx": visit,
      "VisitBlock.module.css": visitCSS,
    }),
  },
  {
    id: "store-01",
    title: tr("Vitrine com sacola"),
    category: "store",
    featured: true,
    description:
      tr("Comprar numa loja: filtrar por categoria, pôr na sacola, mudar quantidades e ver frete e total."),
    composition: "PageHeader · Card · Drawer · Segmented · Button · IconButton · Badge · EmptyState",
    ...recipe("StoreBlock", {}, { "StoreBlock.tsx": store, "StoreBlock.module.css": storeCSS }),
  },
  {
    id: "checkout-01",
    title: tr("Checkout"),
    category: "store",
    description:
      tr("Pagar um pedido: conferir itens, frete e total e pagar com cartão ou Pix por QR Code."),
    composition: "PaymentCardInput · QRCode · NumberInput · Segmented · Button · PageHeader · Callout · ToastRegion",
    ...recipe("CheckoutBlock", {}, { "CheckoutBlock.tsx": checkout, "CheckoutBlock.module.css": checkoutCSS }),
  },
  {
    id: "product-page-01",
    title: tr("Página de produto"),
    category: "store",
    description:
      tr("Escolher um produto: ver as fotos, o preço em oferta, cor e tamanho, ler avaliações e pôr na sacola."),
    composition: "ImageGallery · VariantPicker · CompareSlider · Countdown · Rating · Tabs · Accordion · Button · Badge · Avatar · ToastRegion",
    ...recipe("ProductPageBlock", {}, { "ProductPageBlock.tsx": productPage, "ProductPageBlock.module.css": productPageCSS }),
  },
  {
    id: "seat-select-01",
    title: tr("Escolha de assentos"),
    category: "store",
    description:
      tr("Escolher o assento de cada passageiro no mapa do avião, com o preço de cada fileira e o total."),
    composition: "SeatMap · WizardStepper · Button · PageHeader · Callout",
    ...recipe("SeatSelectBlock", {}, { "SeatSelectBlock.tsx": seatSelect, "SeatSelectBlock.module.css": seatSelectCSS }),
  },
  {
    id: "order-01",
    title: tr("Rastreio de pedido"),
    category: "store",
    description:
      tr("Acompanhar um pedido: as etapas da entrega, cada parada, o que veio no pacote e o aviso de chegada."),
    composition: "WizardStepper · ActivityTimeline · Item · Callout · PageHeader",
    ...recipe("OrderBlock", {}, {
      "OrderBlock.tsx": order,
      "OrderBlock.module.css": orderCSS,
    }),
  },
  {
    id: "customer-01",
    title: tr("Ficha do cliente"),
    category: "productivity",
    description:
      tr("Ver a ficha de um cliente: o negócio aberto, o que já pagou, o contato e o histórico, e salvar uma nota."),
    composition: "Tabs · ActivityTimeline · KeyValueList · Stat · Avatar · Badge · Item · Textarea · Button",
    ...recipe("CustomerBlock", {}, { "CustomerBlock.tsx": customer, "CustomerBlock.module.css": customerCSS }),
  },
  {
    id: "board-01",
    title: tr("Quadro kanban"),
    category: "productivity",
    featured: true,
    description:
      tr("Mover tarefas entre as etapas de um projeto arrastando os cartões, abrir detalhes e criar tarefa."),
    composition: "KanbanBoard · PageHeader · Drawer · Modal · AvatarGroup · Segmented · Input · Select · Badge",
    ...recipe("TaskBoardBlock", {}, { "TaskBoardBlock.tsx": taskBoard, "TaskBoardBlock.module.css": taskBoardCSS }),
  },
  {
    id: "priorities-01",
    title: tr("Matriz de prioridades"),
    category: "productivity",
    description:
      tr("Comparar ideias por impacto e esforço, abrir o motivo de cada uma e ver quando o trimestre estoura."),
    composition: "Matrix2x2 · ScoreGauge · Item · Avatar · Badge · Button",
    ...recipe("PrioritiesBlock", {}, {
      "PrioritiesBlock.tsx": priorities,
      "PrioritiesBlock.module.css": prioritiesCSS,
    }),
  },
  {
    id: "agenda-01",
    title: tr("Agenda do dia"),
    category: "productivity",
    featured: false,
    description:
      tr("Escolher um dia no calendário do mês, ver os compromissos e as horas ocupadas e marcar um novo."),
    composition: "Calendar · PageHeader · Item · Modal · EmptyState · Segmented · Input · Badge",
    ...recipe("AgendaBlock", {}, { "AgendaBlock.tsx": agenda, "AgendaBlock.module.css": agendaCSS }),
  },
  {
    id: "dashboard-01",
    title: tr("Dashboard de projetos"),
    category: "dashboards",
    featured: true,
    description:
      tr("Ver métricas, entregas e projetos da equipe na página inicial de um produto e navegar pelo menu."),
    composition: "AppShell · Sidebar · Topbar · PageHeader · StatGroup · AreaChart · Table",
    ...workspace("overview"),
  },
  {
    id: "sidebar-01",
    title: tr("Menu lateral expandido"),
    category: "navigation",
    featured: true,
    description:
      tr("Navegar por um produto com o menu lateral aberto: área de trabalho, conta e páginas. No celular, vira gaveta."),
    composition: "AppShell · Sidebar · Topbar · Drawer · Modal · Input",
    ...workspace("overview", "expanded"),
  },
  {
    id: "sidebar-02",
    title: tr("Menu lateral compacto"),
    category: "navigation",
    featured: false,
    description:
      tr("Navegar com o menu lateral só em ícones e expandir com um clique quando precisar dos nomes."),
    composition: "AppShell · Sidebar · Tooltip · Topbar · Modal",
    ...workspace("overview", "compact"),
  },
  ...(["login", "signup"] as const).flatMap((screen) =>
    (["centered", "split"] as const).map((layout, index) => ({
      id: `${screen}-0${index + 1}`,
      title: {
        login: { centered: tr("Login centralizado"), split: tr("Login em duas colunas") },
        signup: { centered: tr("Cadastro centralizado"), split: tr("Cadastro em duas colunas") },
      }[screen][layout],
      category: "access",
      featured: screen === "login" && layout === "split",
      description: {
        login: { centered: tr("Entrar com e-mail e senha num formulário centralizado, com recuperação e código no mesmo fluxo."), split: tr("Entrar com e-mail e senha ou uma conta externa, com o formulário ao lado da apresentação.") },
        signup: { centered: tr("Criar uma conta num formulário centralizado, com a verificação por código no mesmo fluxo."), split: tr("Criar uma conta com o formulário ao lado da apresentação; no celular, só o formulário.") },
      }[screen][layout],
      composition: "BrandLogo · Input · Checkbox · Button · Otp · Callout",
      ...recipe("AccessPage",
        {
          layout,
          screen,
          ...(layout === "split" && screen === "login"
            ? { providers: ["google", "github", "apple"] as const }
            : {}),
        },
        accessFiles,
      ),
    })),
  ),
  {
    id: "recover-01",
    title: tr("Recuperar senha"),
    category: "access",
    featured: false,
    description:
      tr("Recuperar a senha: informar o e-mail, digitar o código recebido e definir uma senha nova."),
    composition: "Input · Otp · Callout · Button",
    ...recipe("AccessPage", { screen: "recover" as const }, accessFiles),
  },
  {
    id: "verify-01",
    title: tr("Verificação por código"),
    category: "access",
    featured: false,
    description:
      tr("Confirmar o acesso com um código de seis dígitos, ver o erro e pedir um novo código."),
    composition: "Otp · Button · Callout",
    ...recipe("AccessPage", { screen: "otp" as const }, accessFiles),
  },
  {
    id: "setup-01",
    title: tr("Configuração guiada"),
    category: "account",
    featured: false,
    description:
      tr("Criar um espaço de trabalho em três etapas: nome, preferências de acesso e revisão."),
    composition: "WizardStepper · ChoiceCard · Input · Card · Checkbox",
    ...recipe("SetupBlock",
      { layout: "page" as const },
      { "SetupBlock.tsx": setup, "SetupBlock.module.css": setupCSS, "blocks.module.css": css },
    ),
  },
  {
    id: "settings-01",
    title: tr("Configurações de perfil"),
    category: "account",
    featured: false,
    description: tr("Editar o perfil e escolher quais avisos receber na página de conta de um produto."),
    composition: "AppShell · Sidebar · Tabs · SettingRow · Avatar · Input · Switch",
    ...workspace("settings"),
  },
  {
    id: "library-01",
    title: tr("Biblioteca de materiais"),
    category: "content",
    featured: false,
    description:
      tr("Buscar e filtrar materiais, ler um deles numa gaveta e criar um novo num modal."),
    composition: "AppShell · Sidebar · Input · Select · Item · Drawer · Modal",
    ...workspace("library"),
  },
  {
    id: "article-01",
    title: tr("Artigo com sumário"),
    category: "content",
    featured: false,
    description:
      tr("Ler um artigo de ajuda com o sumário ao lado, que marca a seção que está na tela."),
    composition: "Prose · TableOfContents",
    ...recipe("TextArticleBlock",
      {},
      {
        "TextArticleBlock.tsx": article,
        "TextArticleBlock.module.css": articleCSS,
      },
    ),
  },
  {
    id: "charts-01",
    title: tr("Painel de analytics"),
    category: "dashboards",
    featured: false,
    description:
      tr("Analisar a audiência: escolher o período, o tipo de gráfico e as séries, e ler a tabela de dados."),
    composition: "AppShell · Sidebar · AreaChart · Select · Segmented · Switch",
    ...workspace("analytics"),
  },
  {
    id: "files-01",
    title: tr("Gerenciador de arquivos"),
    category: "productivity",
    description:
      tr("Navegar por pastas, marcar arquivos na tabela e agir sobre vários de uma vez."),
    composition: "TreeView · Table · BulkActionBar · Checkbox · Breadcrumb · Button · EmptyState",
    ...recipe("FilesBlock", {}, { "FilesBlock.tsx": files, "FilesBlock.module.css": filesCSS }),
  },
  {
    id: "roadmap-01",
    title: tr("Roadmap de produto"),
    category: "productivity",
    description:
      tr("Acompanhar o trimestre no Gantt por área: responsáveis, marcos, dependências e o detalhe de cada item."),
    composition: "Gantt · Segmented · FilterBar · Drawer · Badge · ProgressBar · PageHeader · EmptyState",
    ...recipe("RoadmapBlock", {}, { "RoadmapBlock.tsx": roadmap, "RoadmapBlock.module.css": roadmapCSS }),
  },
  {
    id: "discussion-01",
    title: tr("Tópico de discussão"),
    category: "productivity",
    description:
      tr("Participar de uma discussão: comentar, responder, reagir, mencionar com @ e editar o título no lugar."),
    composition: "CommentThread · InlineEdit · Mentions · Reactions · EmojiPicker · AvatarGroup · Badge · Button",
    ...recipe("DiscussionBlock", {}, { "DiscussionBlock.tsx": discussion, "DiscussionBlock.module.css": discussionCSS }),
  },
  {
    id: "document-01",
    title: tr("Editor de documentos"),
    category: "productivity",
    description:
      tr("Escrever um documento em equipe: formatar o texto, usar / para títulos e listas e @ para mencionar."),
    composition: "RichTextEditor · SlashMenu · Mentions · AvatarGroup · Badge · Button",
    ...recipe("DocumentBlock", {}, { "DocumentBlock.tsx": documentBlock, "DocumentBlock.module.css": documentCSS }),
  },
  {
    id: "account-setup-01",
    title: tr("Checklist de onboarding"),
    category: "account",
    description:
      tr("Completar os primeiros passos de uma conta nova: perfil, equipe, pagamento, domínio e convites."),
    composition: "SetupChecklist · ProgressBar · Card · Button",
    ...recipe("AccountSetupBlock", {}, { "AccountSetupBlock.tsx": accountSetup, "AccountSetupBlock.module.css": accountSetupCSS }),
  },
  {
    id: "bank-01",
    title: tr("App de banco"),
    category: "dashboards",
    description:
      tr("Ver saldo, fatura e movimentações, ocultar os valores com um toque e transferir, pagar ou cobrar."),
    composition: "AppShell · MaskedValueGroup · MaskedValue · ProgressBar · ActivityItem · Card · Button",
    ...recipe("BankBlock", {}, { "BankBlock.tsx": bank, "BankBlock.module.css": bankCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "account-home-01",
    title: tr("Conta digital"),
    category: "dashboards",
    description: tr("Ver o saldo da conta em número grande, agir com quatro botões e acompanhar a meta de economia."),
    composition: "MaskedValueGroup · MaskedValue · IconButton · ActivityItem · ProgressBar · Avatar · Card",
    ...recipe("AccountHomeBlock", {}, { "AccountHomeBlock.tsx": accountHome, "AccountHomeBlock.module.css": accountHomeCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "issues-01",
    title: tr("Lista de tarefas da equipe"),
    category: "productivity",
    description: tr("Ver as tarefas do time agrupadas por status, buscar pela barra de comando e abrir uma ao lado."),
    composition: "AppShell · Sidebar · Kbd · Segmented · Avatar · Button · IconButton",
    ...recipe("IssuesBlock", {}, { "IssuesBlock.tsx": issuesSrc, "IssuesBlock.module.css": issuesCSS }),
  },
  {
    id: "lesson-01",
    title: tr("Exercício de idiomas"),
    category: "education",
    description: tr("Ouvir uma frase, montar a resposta tocando nas palavras e saber na hora se acertou."),
    composition: "ProgressBar · Avatar · Button · IconButton",
    ...recipe("LessonBlock", {}, { "LessonBlock.tsx": lessonSrc, "LessonBlock.module.css": lessonCSS }),
  },
  {
    id: "front-01",
    title: tr("Capa de revista digital"),
    category: "content",
    description: tr("Ler a capa de uma revista: a matéria principal, as mais lidas numeradas e as últimas publicadas."),
    composition: "Toast",
    ...recipe("FrontPageBlock", {}, { "FrontPageBlock.tsx": frontPageSrc, "FrontPageBlock.module.css": frontPageCSS }),
  },
  {
    id: "cafe-home-01",
    title: tr("App de cafeteria"),
    category: "store",
    description: tr("Pedir o café de sempre com um toque, ver o cartão de selos até o café grátis e escolher a loja de retirada."),
    composition: "Button · IconButton",
    ...recipe("CafeHomeBlock", {}, { "CafeHomeBlock.tsx": cafeHomeSrc, "CafeHomeBlock.module.css": cafeHomeCSS }),
  },
  {
    id: "store-home-01",
    title: tr("Início da loja virtual"),
    category: "store",
    description: tr("Ver a coleção da loja, entrar por categoria e pôr na sacola as peças novas da semana, cada uma com quem fez."),
    composition: "Button · IconButton · Toast",
    ...recipe("StoreHomeBlock", {}, { "StoreHomeBlock.tsx": storeHomeSrc, "StoreHomeBlock.module.css": storeHomeCSS }),
  },
  {
    id: "travel-home-01",
    title: tr("Início do app de reservas"),
    category: "store",
    description: tr("Buscar hospedagem por lugar, datas e hóspedes, retomar a última busca e comparar estadias pela nota, pelo preço e pelo cancelamento."),
    composition: "Input · Button · IconButton · Toast",
    ...recipe("TravelHomeBlock", {}, { "TravelHomeBlock.tsx": travelHomeSrc, "TravelHomeBlock.module.css": travelHomeCSS }),
  },
  {
    id: "album-01",
    title: tr("Álbum de música"),
    category: "media",
    description: tr("Abrir um álbum, tocar e ver a faixa atual marcada na lista e no player embaixo."),
    composition: "IconButton · MiniPlayer",
    ...recipe("AlbumBlock", {}, { "AlbumBlock.tsx": album, "AlbumBlock.module.css": albumCSS }),
  },
  {
    id: "race-01",
    title: tr("Contagem regressiva da prova"),
    category: "dashboards",
    description: tr("Ver quanto falta para a prova, o número de peito para levar e o treino que sobra na semana."),
    composition: "Countdown · Button · Stat · ProgressBar · Item · Card",
    ...recipe("RaceBlock", {}, { "RaceBlock.tsx": race, "RaceBlock.module.css": raceCSS }),
  },
  {
    id: "delivery-01",
    title: tr("Rastreio de entrega"),
    category: "store",
    description:
      tr("Acompanhar a entrega no mapa: o entregador, a previsão de chegada, a etapa atual e o pedido."),
    composition: "DeliveryTracker · D3Chart (geo) · Card · Avatar · Button",
    ...recipe("DeliveryBlock", {}, { "DeliveryBlock.tsx": delivery, "DeliveryBlock.module.css": deliveryCSS }),
  },
  {
    id: "delivery-home-01",
    title: tr("Início do app de delivery"),
    category: "store",
    description:
      tr("Tela inicial de um app de comida: endereço de entrega, busca, categorias com foto, filtros rápidos e as lojas perto, cada uma com nota, tempo e taxa. Categoria, filtros e busca estreitam a mesma lista; a loja fechada fica na lista, apagada, com a hora em que abre."),
    composition: "Input · ChipGroup · Chip · IconButton · Badge · EmptyState · Button",
    ...recipe("DeliveryHomeBlock", {}, { "DeliveryHomeBlock.tsx": deliveryHome, "DeliveryHomeBlock.module.css": deliveryHomeCSS }),
  },
  {
    id: "order-rating-01",
    title: tr("Avaliar pedido"),
    category: "store",
    description:
      tr("Avaliar a comida e cada item do pedido, avaliar o entregador à parte e deixar uma observação."),
    composition: "Rating · ChipGroup · Chip · IconButton · Textarea · Avatar · Card · Badge · Button",
    ...recipe("OrderRatingBlock", {}, { "OrderRatingBlock.tsx": orderRating, "OrderRatingBlock.module.css": orderRatingCSS }),
  },
  {
    id: "menu-item-01",
    title: tr("Item com adicionais"),
    category: "store",
    description:
      tr("Montar um item do cardápio: escolher os adicionais obrigatórios e extras, a quantidade e adicionar."),
    composition: "ModifierGroup · NumberInput · Textarea · StickyFooter · Callout · Skeleton · Button",
    ...recipe("MenuItemBlock", {}, { "MenuItemBlock.tsx": menuItem, "MenuItemBlock.module.css": menuItemCSS }),
  },
  {
    id: "menu-01",
    title: tr("Cardápio digital"),
    category: "store",
    description:
      tr("Navegar pelo cardápio de uma loja por categoria, buscar um prato e ver a sacola no rodapé."),
    composition: "TableOfContents · Input · EmptyState · Callout · Badge · IconButton · Skeleton · StickyFooter · Button",
    ...recipe("MenuBlock", {}, { "MenuBlock.tsx": menuBlock, "MenuBlock.module.css": menuBlockCSS }),
  },
  {
    id: "pix-01",
    title: tr("Transferência Pix"),
    category: "account",
    description:
      tr("Enviar um Pix: digitar a chave, conferir quem recebe, informar o valor e confirmar com senha."),
    composition: "AppShell · Input · PersonCell · NumberInput · MaskedValue · Textarea · KeyValueList · Segmented · Callout · Skeleton · Button",
    ...recipe("PixBlock", {}, { "PixBlock.tsx": pix, "PixBlock.module.css": pixCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "pix-receipt-01",
    title: tr("Comprovante Pix"),
    category: "account",
    description:
      tr("Conferir o comprovante de um Pix: quem pagou, quem recebeu, valor, identificador e hora, e compartilhar."),
    composition: "Card · KeyValueList · Button",
    ...recipe("PixReceiptBlock", {}, { "PixReceiptBlock.tsx": pixReceipt, "PixReceiptBlock.module.css": pixReceiptCSS }),
  },
  {
    id: "card-bill-01",
    title: tr("Fatura do cartão"),
    category: "account",
    description:
      tr("Ver a fatura do cartão por categoria, pagar o total ou o mínimo e bloquear o cartão."),
    composition: "IconButton · ProgressBar · Button · ActivityItem · Drawer · ChoiceCard",
    ...recipe("CardBillBlock", {}, { "CardBillBlock.tsx": cardBill, "CardBillBlock.module.css": cardBillCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "investments-01",
    title: tr("Carteira de investimentos"),
    category: "account",
    description:
      tr("Acompanhar a carteira: o rendimento por período, a divisão por tipo e cada investimento, e investir mais."),
    composition: "IconButton · Segmented · Charts · Drawer · ChoiceCard · NumberInput · Button",
    ...recipe("InvestmentsBlock", {}, { "InvestmentsBlock.tsx": investments, "InvestmentsBlock.module.css": investmentsCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "contract-01",
    title: tr("Assinatura de contrato"),
    category: "account",
    description:
      tr("Ler um contrato de aluguel, confirmar a leitura e assinar desenhando ou digitando o nome."),
    composition: "KeyValueList · Checkbox · SignaturePad · Callout · Button",
    ...recipe("ContractBlock", {}, { "ContractBlock.tsx": contract, "ContractBlock.module.css": contractCSS }),
  },
  {
    id: "focus-01",
    title: tr("Timer Pomodoro"),
    category: "productivity",
    description:
      tr("Começar uma sessão de foco ou pausa com timer, com a lista de tarefas do dia ao lado."),
    composition: "Timer · Segmented · Badge · Checkbox · Button",
    ...recipe("FocusBlock", {}, { "FocusBlock.tsx": focus, "FocusBlock.module.css": focusCSS }),
  },
  {
    id: "flight-search-01",
    title: tr("Busca de voos"),
    category: "discovery",
    description:
      tr("Buscar voos de ida: filtrar paradas e bagagem, comparar a tarifa de cada dia e ordenar pelo melhor."),
    composition: "FilterBar · Segmented · Select · Calendar · LineChart · EntityCard · Drawer · Checkbox · EmptyState",
    ...recipe("FlightSearchBlock", {}, { "FlightSearchBlock.tsx": flightSearch, "FlightSearchBlock.module.css": flightSearchCSS }),
  },
  {
    id: "reviews-01",
    title: tr("Avaliações de produto"),
    category: "store",
    description:
      tr("Ler as avaliações de um produto, filtrar por estrela ou compra verificada e ordenar."),
    composition: "Rating · FilterBar · Select · Badge · EmptyState · Button",
    ...recipe("ReviewsBlock", {}, { "ReviewsBlock.tsx": reviews, "ReviewsBlock.module.css": reviewsCSS }),
  },
  {
    id: "telehealth-01",
    title: tr("Teleconsulta"),
    category: "conversation",
    description:
      tr("Entrar numa teleconsulta: liberar câmera e microfone, esperar o profissional e falar por vídeo."),
    composition: "VideoCall · EmptyState · Callout · KeyValueList · Button",
    ...recipe("TelehealthBlock", {}, { "TelehealthBlock.tsx": telehealth, "TelehealthBlock.module.css": telehealthCSS }),
  },
  {
    id: "boarding-pass-01",
    title: tr("Cartão de embarque"),
    category: "account",
    description:
      tr("Mostrar o cartão de embarque: rota, portão, assento e o código para ler no portão."),
    composition: "Ticket · QRCode · Badge · Button",
    ...recipe("BoardingPassBlock", {}, { "BoardingPassBlock.tsx": boardingPass, "BoardingPassBlock.module.css": boardingPassCSS }),
  },
  {
    id: "lab-results-01",
    title: tr("Resultado de exames"),
    category: "dashboards",
    description:
      tr("Ver o resultado de um exame com a faixa de referência, o histórico e o comentário do médico."),
    composition: "Item · Badge · ReferenceRange · D3Chart · Callout · EmptyState · Skeleton",
    ...recipe("LabResultsBlock", {}, { "LabResultsBlock.tsx": labResults, "LabResultsBlock.module.css": labResultsCSS }),
  },
  {
    id: "doctor-search-01",
    title: tr("Busca de médico"),
    category: "discovery",
    description:
      tr("Encontrar um médico por especialidade e plano, comparar notas e horários e escolher um horário."),
    composition: "Combobox · ChipGroup · Card · Avatar · Badge · Chip · Segmented · KeyValueList · Callout · EmptyState",
    ...recipe("DoctorSearchBlock", {}, { "DoctorSearchBlock.tsx": doctorSearch, "DoctorSearchBlock.module.css": doctorSearchCSS }),
  },
  {
    id: "medications-01",
    title: tr("Lembrete de remédios"),
    category: "dashboards",
    description:
      tr("Marcar os remédios do dia como tomados ou pulados, ver a dose atrasada e pedir reposição."),
    composition: "Item · ProgressBar · Badge · Button · Card",
    ...recipe("MedicationsBlock", {}, { "MedicationsBlock.tsx": medications, "MedicationsBlock.module.css": medicationsCSS }),
  },
  {
    id: "health-goals-01",
    title: tr("Metas de saúde"),
    category: "dashboards",
    description:
      tr("Acompanhar passos, água, sono e minutos ativos contra a meta, contar água e ajustar cada meta."),
    composition: "Card · ProgressBar · Slider · Button · IconButton",
    ...recipe("HealthGoalsBlock", {}, { "HealthGoalsBlock.tsx": healthGoals, "HealthGoalsBlock.module.css": healthGoalsCSS }),
  },
  {
    id: "feed-01",
    title: tr("Feed de fotos"),
    category: "content",
    description:
      tr("Rolar um feed de fotos, curtir, salvar e comentar nos posts e descobrir quem seguir."),
    composition: "Card · Avatar · IconButton · CommentThread · Segmented · Button",
    ...recipe("FeedBlock", {}, { "FeedBlock.tsx": feed, "FeedBlock.module.css": feedCSS }),
  },
  {
    id: "profile-01",
    title: tr("Perfil de usuário"),
    category: "content",
    description:
      tr("Ver um perfil público com as fotos em grade, seguir a pessoa ou mandar mensagem."),
    composition: "Avatar · Stat · Tabs · Button",
    ...recipe("ProfileBlock", {}, { "ProfileBlock.tsx": profile, "ProfileBlock.module.css": profileCSS }),
  },
  {
    id: "notifications-01",
    title: tr("Central de notificações"),
    category: "content",
    description:
      tr("Ler as notificações agrupadas por data, filtrar menções, marcar como lidas e seguir de volta."),
    composition: "ActivityItem · Segmented · Button",
    ...recipe("NotificationsBlock", {}, { "NotificationsBlock.tsx": notifications, "NotificationsBlock.module.css": notificationsCSS }),
  },
  {
    id: "stories-01",
    title: tr("Stories"),
    category: "content",
    description:
      tr("Stories de rede social, no escuro: as fotos de uma pessoa em quadro vertical, uma barra por story que enche enquanto ele passa, tocar à esquerda volta e à direita avança, pausar, curtir e responder. Escrever a resposta pausa o story. Depois do último, um cartão oferece ver de novo. Na tela larga o quadro fica no meio, em 9:16, com setas ao lado."),
    composition: "Avatar · IconButton · Input · Button · ThemeProvider",
    ...recipe("StoriesBlock", {}, { "StoriesBlock.tsx": stories, "StoriesBlock.module.css": storiesCSS }),
  },
  {
    id: "week-01",
    title: tr("Calendário semanal"),
    category: "productivity",
    description:
      tr("Ver a semana no calendário, mostrar ou esconder agendas, arrastar eventos e criar num horário vazio."),
    composition: "WeekCalendar · Checkbox · IconButton · Button",
    ...recipe("WeekBlock", {}, { "WeekBlock.tsx": week, "WeekBlock.module.css": weekCSS }),
  },
  {
    id: "spreadsheet-01",
    title: tr("Planilha editável"),
    category: "operations",
    description:
      tr("Editar uma planilha de compras célula a célula, filtrar, adicionar linhas e ver os totais."),
    composition: "DataGrid · Input · Badge · Button",
    ...recipe("SpreadsheetBlock", {}, { "SpreadsheetBlock.tsx": spreadsheet, "SpreadsheetBlock.module.css": spreadsheetCSS }),
  },
  {
    id: "deploy-01",
    title: tr("Logs de deploy"),
    category: "operations",
    description:
      tr("Acompanhar um deploy: o estado, as etapas com duração, o log ao vivo e as variáveis de ambiente."),
    composition: "LogViewer · KeyValueEditor · Tabs · StatusDot · Badge · Button",
    ...recipe("DeployBlock", {}, { "DeployBlock.tsx": deploy, "DeployBlock.module.css": deployCSS }),
  },
  {
    id: "issue-01",
    title: tr("Rastreador de issues"),
    category: "productivity",
    description:
      tr("Trabalhar numa issue: descrever com @menções, mudar estado, prioridade e prazo e comentar."),
    composition: "PropertyPicker · RichTextEditor · CommentThread",
    ...recipe("IssueBlock", {}, { "IssueBlock.tsx": issue, "IssueBlock.module.css": issueCSS }),
  },
  {
    id: "team-chat-01",
    title: tr("Chat de equipe"),
    category: "conversation",
    description:
      tr("Conversar com o time por canais: ver as não lidas, quem está online e escrever com formatação."),
    composition: "Message · MessageScroller · RichTextEditor · PresenceAvatars · Divider · Badge",
    ...recipe("TeamChatBlock", {}, { "TeamChatBlock.tsx": teamChat, "TeamChatBlock.module.css": teamChatCSS }),
  },
  {
    id: "ride-01",
    title: tr("Pedir corrida"),
    category: "discovery",
    description:
      tr("Pedir uma corrida no mapa: escolher o destino, comparar as opções, confirmar e ver o motorista chegar."),
    composition: "Drawer · ChoiceCard · Badge · Input · KeyValueList · Avatar · Skeleton · Spinner · Callout · Button",
    ...recipe("RideRequestBlock", {}, { "RideRequestBlock.tsx": rideRequest, "RideRequestBlock.module.css": rideRequestCSS }),
  },
  {
    id: "place-search-01",
    title: tr("Busca de endereço"),
    category: "discovery",
    description:
      tr("Escolher embarque e destino entre lugares salvos e recentes e ver a rota, a distância e o tempo."),
    composition: "Combobox · Item · IconButton · Button",
    ...recipe("PlaceSearchBlock", {}, { "PlaceSearchBlock.tsx": placeSearch, "PlaceSearchBlock.module.css": placeSearchCSS }),
  },
  {
    id: "ride-tracking-01",
    title: tr("Motorista a caminho"),
    category: "discovery",
    description:
      tr("Acompanhar o motorista a caminho: minutos até o embarque, carro, placa e o código para entrar."),
    composition: "Card · Avatar · Badge · KeyValueList · Callout · Button",
    ...recipe("RideTrackingBlock", {}, { "RideTrackingBlock.tsx": rideTracking, "RideTrackingBlock.module.css": rideTrackingCSS }),
  },
  {
    id: "ride-rating-01",
    title: tr("Avaliação e gorjeta"),
    category: "discovery",
    description:
      tr("Avaliar o motorista com estrelas, escolher a gorjeta e conferir o recibo da corrida."),
    composition: "Rating · ChipGroup · Chip · NumberInput · Avatar · Card · Badge · Button",
    ...recipe("RideRatingBlock", {}, { "RideRatingBlock.tsx": rideRating, "RideRatingBlock.module.css": rideRatingCSS }),
  },
  {
    id: "ride-history-01",
    title: tr("Histórico de viagens"),
    category: "discovery",
    description:
      tr("Rever as viagens por mês, com o total gasto, e abrir uma para ver a rota, a tarifa e o recibo."),
    composition: "Item · Segmented · KeyValueList · Avatar · Badge · Button",
    ...recipe("RideHistoryBlock", {}, { "RideHistoryBlock.tsx": rideHistory, "RideHistoryBlock.module.css": rideHistoryCSS }),
  },
  {
    id: "listing-01",
    title: tr("Anúncio de imóvel"),
    category: "discovery",
    description:
      tr("Avaliar um imóvel para alugar: fotos, quartos, o custo do mês somado e marcar a visita."),
    composition: "MediaGallery · PageHeader · KeyValueList · Badge · Card · StickyFooter · Drawer · Segmented · ChoiceCard · Callout · Button",
    ...recipe("ListingBlock", {}, { "ListingBlock.tsx": listing, "ListingBlock.module.css": listingCSS }),
  },
  {
    id: "mortgage-01",
    title: tr("Simulador de financiamento"),
    category: "discovery",
    description:
      tr("Simular um financiamento: preço, entrada, prazo e juros, com as parcelas e o saldo ano a ano."),
    composition: "NumberInput · Slider · Segmented · Stat · LineChart · Callout · Card · PageHeader",
    ...recipe("MortgageBlock", {}, { "MortgageBlock.tsx": mortgage, "MortgageBlock.module.css": mortgageCSS }),
  },
  {
    id: "compare-homes-01",
    title: tr("Comparar imóveis"),
    category: "discovery",
    description:
      tr("Comparar imóveis salvos lado a lado: custo do mês, área, vagas e prédio, com o melhor de cada linha marcado."),
    composition: "PageHeader · Switch · IconButton · Callout · Button",
    ...recipe("CompareHomesBlock", {}, { "CompareHomesBlock.tsx": compareHomes, "CompareHomesBlock.module.css": compareHomesCSS }),
  },
  {
    id: "rent-offer-01",
    title: tr("Proposta de aluguel"),
    category: "discovery",
    description:
      tr("Fazer uma proposta de aluguel: quem vai morar, o valor proposto, a data de mudança e o que mudar no imóvel."),
    composition: "PageHeader · Segmented · NumberInput · Input · Switch · Checkbox · Textarea · KeyValueList · Card · StickyFooter · Callout · Badge · Button",
    ...recipe("RentOfferBlock", {}, { "RentOfferBlock.tsx": rentOffer, "RentOfferBlock.module.css": rentOfferCSS }),
  },
  {
    id: "offer-review-01",
    title: tr("Propostas de aluguel recebidas"),
    category: "discovery",
    description:
      tr("Responder às propostas de aluguel de um imóvel: aceitar, pedir outro valor ou recusar com o motivo."),
    composition: "ChoiceCard · Avatar · Badge · KeyValueList · Quote · Drawer · NumberInput · Checkbox · Textarea · Callout · PageHeader · Button",
    ...recipe("OfferReviewBlock", {}, { "OfferReviewBlock.tsx": offerReview, "OfferReviewBlock.module.css": offerReviewCSS }),
  },
  {
    id: "workout-01",
    title: tr("Treino de corrida"),
    category: "dashboards",
    description:
      tr("Acompanhar uma corrida ao vivo: tempo, distância e ritmo, marcar volta, pausar e encerrar."),
    composition: "Timer · IconButton · Badge · ProgressBar · Callout · Card · Button",
    ...recipe("WorkoutBlock", {}, { "WorkoutBlock.tsx": workout, "WorkoutBlock.module.css": workoutCSS }),
  },  {
    id: "challenge-01",
    title: tr("Ranking de desafio de corrida"),
    category: "dashboards",
    description:
      tr("Ranking de um desafio em grupo num app de corrida: seis pessoas, 100 km em dezembro. Os três primeiros ficam no pódio, o resto vem em lista, e a sua linha fica marcada onde cair. Distância e dias ativos ordenam as mesmas pessoas de outro jeito. O cartão do seu progresso diz quanto falta por dia até o fim do mês, e aplaudir alguém tem confirmação ao lado da lista."),
    composition: "PageHeader · ProgressBar · Segmented · Avatar · Badge · IconButton",
    ...recipe("ChallengeBlock", {}, { "ChallengeBlock.tsx": challenge, "ChallengeBlock.module.css": challengeCSS }),
  },

  {
    id: "activity-01",
    title: tr("Atividade de corrida"),
    category: "dashboards",
    description:
      tr("Rever uma corrida gravada: o percurso no mapa, o ritmo de cada quilômetro, a altimetria e o ranking."),
    composition: "Stat · Card · Table · LineChart · Segmented · Avatar · Button",
    ...recipe("ActivityBlock", {}, { "ActivityBlock.tsx": activity, "ActivityBlock.module.css": activityCSS }),
  },
  {
    id: "product-search-01",
    title: tr("Busca de produtos com filtros"),
    category: "store",
    description:
      tr("Filtrar os resultados de uma loja por estoque, frete, marca e preço e ordenar a grade de produtos."),
    composition: "FilterBar · Checkbox · Range · Select · EntityCard · EmptyState · Button",
    ...recipe("ProductSearchBlock", {}, { "ProductSearchBlock.tsx": productSearch, "ProductSearchBlock.module.css": productSearchCSS }),
  },
  {
    id: "course-01",
    title: tr("Meus cursos"),
    category: "education",
    description:
      tr("Início de uma escola on-line para o aluno: a aula onde parou em destaque, com a foto, o tempo que falta e o progresso do curso, os cursos em andamento com quantas aulas faltam e o catálogo da escola filtrado por tema, com nota, aulas e preço. Os estados carregando e vazio vêm da prop state."),
    composition: "Topbar · ProgressBar · Badge · Button · ChipGroup · EntityCard · Rating · EmptyState · Skeleton · PageHeader",
    ...recipe("MyCoursesBlock", {}, { "MyCoursesBlock.tsx": myCourses, "SchoolBar.tsx": schoolBarTSX, "courseData.ts": courseDataTS, "ELearningBlocks.module.css": eLearningCSS }),
  },
  {
    id: "quiz-01",
    title: tr("Quiz de múltipla escolha"),
    category: "education",
    description:
      tr("Teste no fim de um módulo do curso: uma pergunta por vez, com a foto do passo de que ela fala e as respostas em cartões grandes. Conferir marca a resposta certa e a escolhida, e a barra de baixo diz se acertou e por quê. No fim, quantas acertou."),
    composition: "ChoiceCard · StickyFooter · Badge · ProgressBar · EmptyState · Button",
    ...recipe("QuizBlock", {}, { "QuizBlock.tsx": quiz, "EducationBlocks.module.css": educationCSS }),
  },
  {
    id: "modules-01",
    title: tr("Página do curso"),
    category: "education",
    description:
      tr("Página de venda de um curso: a capa com o vídeo de apresentação, a nota e quantos alunos, o que vai aprender, o conteúdo por módulos com as aulas grátis marcadas e a professora. Na tela larga o preço e Comprar ficam numa caixa de compra fixa ao lado; no celular, no rodapé."),
    composition: "Accordion · Rating · Avatar · Badge · Button · StickyFooter · PageHeader",
    ...recipe("CoursePageBlock", {}, { "CoursePageBlock.tsx": coursePage, "courseData.ts": courseDataTS, "ELearningBlocks.module.css": eLearningCSS }),
  },
  {
    id: "video-lesson-01",
    title: tr("Área do aluno"),
    category: "education",
    description:
      tr("Sala de aula do curso: o vídeo da aula em tamanho grande, a visão geral com a próxima aula e os materiais para baixar, e ao lado os módulos com as aulas, a atual marcada e as feitas com check. Concluir marca a aula e abre a próxima; o progresso do curso anda junto."),
    composition: "Topbar · Video · Tabs · Prose · ProgressBar · Badge · Button",
    ...recipe("ClassroomBlock", {}, { "ClassroomBlock.tsx": classroom, "SchoolBar.tsx": schoolBarTSX, "courseData.ts": courseDataTS, "ELearningBlocks.module.css": eLearningCSS }),
  },
  {
    id: "streaming-home-01",
    title: tr("Início do app de streaming"),
    category: "media",
    description:
      tr("Tela inicial de um app de vídeo, no escuro: o destaque sobre a foto com assistir e minha lista, o filtro por tipo, continuar assistindo em quadros largos com a barra do que foi visto, e pôsteres em alta e na minha lista. Os estados carregando e vazio vêm da prop state."),
    composition: "MediaRail · ChipGroup · Badge · Button · Skeleton · EmptyState · ThemeProvider",
    ...recipe("StreamingHomeBlock", {}, { "StreamingHomeBlock.tsx": streamingHome, "MediaBlocks.module.css": mediaBlocksCSS }),
  },
  {
    id: "title-01",
    title: tr("Página de série com episódios"),
    category: "media",
    description:
      tr("Página de uma série: a capa com a classificação, retomar de onde parou, minha lista, a temporada escolhida e os episódios com duração e quanto já foi visto, e os detalhes de áudio e legendas."),
    composition: "Tabs · Select · ProgressBar · Badge · Button · ThemeProvider",
    ...recipe("TitleDetailBlock", {}, { "TitleDetailBlock.tsx": titleDetail, "MediaBlocks.module.css": mediaBlocksCSS }),
  },
  {
    id: "player-01",
    title: tr("Player de vídeo"),
    category: "media",
    description:
      tr("Assistir a um episódio: o vídeo, o resumo e a lista do que vem depois, que troca o vídeo e anda a fila."),
    composition: "Video · PageHeader · Badge · ThemeProvider",
    ...recipe("VideoPlayerBlock", {}, { "VideoPlayerBlock.tsx": videoPlayer, "MediaBlocks.module.css": mediaBlocksCSS }),
  },
  {
    id: "profiles-01",
    title: tr("Escolha de perfil de streaming"),
    category: "media",
    description:
      tr("Escolha de perfil de um app de vídeo: cada perfil é um botão com o nome, o perfil infantil tem selo, adicionar perfil e o modo de gerenciar."),
    composition: "Avatar · Badge · Button · ThemeProvider",
    ...recipe("ProfilePickerBlock", {}, { "ProfilePickerBlock.tsx": profilePicker, "MediaBlocks.module.css": mediaBlocksCSS }),
  },
  {
    id: "inspiration-01",
    title: tr("Galeria masonry"),
    category: "discovery",
    description:
      tr("Explorar um mural de fotos em colunas, filtrar por tema, salvar com um toque e carregar mais."),
    composition: "Masonry · Segmented · IconButton · Avatar",
    ...recipe("InspirationBlock", {}, { "InspirationBlock.tsx": inspiration, "InspirationBlock.module.css": inspirationCSS }),
  },
  {
    id: "stay-search-01",
    title: tr("Busca de hospedagem"),
    category: "discovery",
    description:
      tr("Buscar hospedagem por datas e preço, ver as estadias no mapa e comparar nota e total das noites."),
    composition: "FilterBar · Calendar · D3Chart (geo) · EntityCard · Range · Drawer · Segmented · Checkbox",
    ...recipe("StaySearchBlock", {}, {
      "StaySearchBlock.tsx": staySearch,
      "StaySearchBlock.module.css": staySearchCSS,
      "neighborhoods.geojson.ts": neighborhoods,
    }),
  },
  {
    id: "stay-01",
    title: tr("Anúncio de temporada"),
    category: "discovery",
    description:
      tr("Reservar uma estadia: ver as fotos e a casa, escolher as datas e os hóspedes e conferir o preço."),
    composition: "ImageGallery · Calendar · GuestPicker · Rating · Avatar · Card · Callout · StickyFooter · Button",
    ...recipe("StayBlock", {}, { "StayBlock.tsx": stay, "StayBlock.module.css": stayCSS }),
  },
  {
    id: "trips-01",
    title: tr("Minhas viagens"),
    category: "discovery",
    description:
      tr("Ver as próximas viagens e as passadas, com o roteiro de cada dia, e avaliar uma estadia."),
    composition: "Segmented · Rating · Badge · Button",
    ...recipe("TripsBlock", {}, { "TripsBlock.tsx": trips, "TripsBlock.module.css": tripsCSS }),
  },
  {
    id: "bento-01",
    title: tr("Grade bento"),
    category: "dashboards",
    description:
      tr("Ver os números de um site de dados numa grade bento: destaque, número grande, indicadores e análise."),
    composition: "Card · Hero · Stat · Sparkline · Segmented · Button · Badge",
    ...recipe("BentoBlock", {}, {
      "BentoBlock.tsx": bento,
      "BentoBlock.module.css": bentoCSS,
    }),
  },
  {
    id: "status-page-01",
    title: tr("Página de status"),
    category: "dashboards",
    description:
      tr("Ver se um serviço está no ar: disponibilidade de 90 dias por sistema, incidentes e aviso por e-mail."),
    composition: "UptimeBar · ActivityTimeline · Callout · PageHeader · Badge · Input · Button",
    ...recipe("StatusPageBlock", {}, { "StatusPageBlock.tsx": statusPage, "StatusPageBlock.module.css": statusPageCSS }),
  },
  ...(["inline", "drawer"] as const).map((presentation, index) => ({
    id: `conversation-0${index + 1}`,
    title: presentation === "inline" ? tr("Chat com contexto") : tr("Chat em painel lateral"),
    category: "conversation",
    description: tr(presentation === "inline"
      ? "Conversar sobre um projeto com o contexto ao lado, cancelar um envio e manter o rascunho no erro."
      : "Abrir uma conversa num painel lateral sem sair da página do projeto e voltar ao botão ao fechar."),
    composition: "Message · MessageScroller · IntentComposer · Callout · Item · Badge · Drawer",
    ...recipe("ConversationExample", { presentation }, {
      "ConversationExample.tsx": conversationExample.replace(/from ['"]\.\.\/blocks\/ConversationBlock['"]/g, "from './ConversationBlock'"),
      "ConversationBlock.tsx": conversationBlock,
      "ConversationBlock.module.css": conversationCSS,
      "ConversationExample.module.css": conversationExampleCSS,
    }),
  })),
];
export type BlockEntry = (typeof blockRegistry)[number];
