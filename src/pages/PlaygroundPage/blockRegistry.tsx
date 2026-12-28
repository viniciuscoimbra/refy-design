import { tr } from "../RefySitePage/i18n";
import { ConversationExample } from "../../_demo/ConversationExample";
import conversationExample from "../../_demo/ConversationExample.tsx?raw";
import conversationExampleCSS from "../../_demo/ConversationExample.module.css?raw";
import conversationBlock from "../../blocks/ConversationBlock.tsx?raw";
import conversationCSS from "../../blocks/ConversationBlock.module.css?raw";
import type { ComponentType } from "react";
import {
  SetupBlock,
} from "../../index";
import { AccessPage } from "../../blocks/AccessPage";
import { NavigationBlock } from "../../blocks/NavigationBlock";
import { TextArticleBlock } from "../../blocks/TextArticleBlock";
import { PlaylistBlock } from "../../blocks/PlaylistBlock";
import { SwipeBlock } from "../../blocks/SwipeBlock";
import { TaskBoardBlock } from "../../blocks/TaskBoardBlock";
import { AgendaBlock } from "../../blocks/AgendaBlock";
import { StoreBlock } from "../../blocks/StoreBlock";
import { AreaSearchBlock } from "../../blocks/AreaSearchBlock";
import { PrioritiesBlock } from "../../blocks/PrioritiesBlock";
import priorities from "../../blocks/PrioritiesBlock.tsx?raw";
import prioritiesCSS from "../../blocks/PrioritiesBlock.module.css?raw";
import { VisitBlock } from "../../blocks/VisitBlock";
import visit from "../../blocks/VisitBlock.tsx?raw";
import visitCSS from "../../blocks/VisitBlock.module.css?raw";
import { OrderBlock } from "../../blocks/OrderBlock";
import order from "../../blocks/OrderBlock.tsx?raw";
import orderCSS from "../../blocks/OrderBlock.module.css?raw";
import { AssistantSearchBlock } from "../../blocks/AssistantSearchBlock";
import assistant from "../../blocks/AssistantSearchBlock.tsx?raw";
import assistantCSS from "../../blocks/AssistantSearchBlock.module.css?raw";
import areaSearch from "../../blocks/AreaSearchBlock.tsx?raw";
import areaSearchCSS from "../../blocks/AreaSearchBlock.module.css?raw";
import neighborhoods from "../../blocks/neighborhoods.geojson.ts?raw";
import { VisitRouteBlock } from "../../blocks/VisitRouteBlock";
import visitRoute from "../../blocks/VisitRouteBlock.tsx?raw";
import visitRouteCSS from "../../blocks/VisitRouteBlock.module.css?raw";
import { InboxBlock } from "../../blocks/InboxBlock";
import inbox from "../../blocks/InboxBlock.tsx?raw";
import inboxCSS from "../../blocks/InboxBlock.module.css?raw";
import { BentoBlock } from "../../blocks/BentoBlock";
import { FilesBlock } from "../../blocks/FilesBlock";
import files from "../../blocks/FilesBlock.tsx?raw";
import filesCSS from "../../blocks/FilesBlock.module.css?raw";
import { InspirationBlock } from "../../blocks/InspirationBlock";
import inspiration from "../../blocks/InspirationBlock.tsx?raw";
import inspirationCSS from "../../blocks/InspirationBlock.module.css?raw";
import { StaySearchBlock } from "../../blocks/StaySearchBlock";
import staySearch from "../../blocks/StaySearchBlock.tsx?raw";
import staySearchCSS from "../../blocks/StaySearchBlock.module.css?raw";
import { CheckoutBlock } from "../../blocks/CheckoutBlock";
import checkout from "../../blocks/CheckoutBlock.tsx?raw";
import checkoutCSS from "../../blocks/CheckoutBlock.module.css?raw";
import { ProductPageBlock } from "../../blocks/ProductPageBlock";
import productPage from "../../blocks/ProductPageBlock.tsx?raw";
import productPageCSS from "../../blocks/ProductPageBlock.module.css?raw";
import { StatusPageBlock } from "../../blocks/StatusPageBlock";
import statusPage from "../../blocks/StatusPageBlock.tsx?raw";
import statusPageCSS from "../../blocks/StatusPageBlock.module.css?raw";
import { RoadmapBlock } from "../../blocks/RoadmapBlock";
import roadmap from "../../blocks/RoadmapBlock.tsx?raw";
import roadmapCSS from "../../blocks/RoadmapBlock.module.css?raw";
import { SeatSelectBlock } from "../../blocks/SeatSelectBlock";
import seatSelect from "../../blocks/SeatSelectBlock.tsx?raw";
import seatSelectCSS from "../../blocks/SeatSelectBlock.module.css?raw";
import { DiscussionBlock } from "../../blocks/DiscussionBlock";
import discussion from "../../blocks/DiscussionBlock.tsx?raw";
import discussionCSS from "../../blocks/DiscussionBlock.module.css?raw";
import { DocumentBlock } from "../../blocks/DocumentBlock";
import documentBlock from "../../blocks/DocumentBlock.tsx?raw";
import documentCSS from "../../blocks/DocumentBlock.module.css?raw";
import { AccountSetupBlock } from "../../blocks/AccountSetupBlock";
import accountSetup from "../../blocks/AccountSetupBlock.tsx?raw";
import accountSetupCSS from "../../blocks/AccountSetupBlock.module.css?raw";
import { BankBlock } from "../../blocks/BankBlock";
import bank from "../../blocks/BankBlock.tsx?raw";
import bankCSS from "../../blocks/BankBlock.module.css?raw";
import bankShell from "../../blocks/BankShell.tsx?raw";
import { DeliveryBlock } from "../../blocks/DeliveryBlock";
import delivery from "../../blocks/DeliveryBlock.tsx?raw";
import deliveryCSS from "../../blocks/DeliveryBlock.module.css?raw";
import { MenuItemBlock } from "../../blocks/MenuItemBlock";
import menuItem from "../../blocks/MenuItemBlock.tsx?raw";
import menuItemCSS from "../../blocks/MenuItemBlock.module.css?raw";
import { MenuBlock } from "../../blocks/MenuBlock";
import menuBlock from "../../blocks/MenuBlock.tsx?raw";
import menuBlockCSS from "../../blocks/MenuBlock.module.css?raw";
import { PixBlock } from "../../blocks/PixBlock";
import pix from "../../blocks/PixBlock.tsx?raw";
import pixCSS from "../../blocks/PixBlock.module.css?raw";
import { PixReceiptBlock } from "../../blocks/PixReceiptBlock";
import pixReceipt from "../../blocks/PixReceiptBlock.tsx?raw";
import pixReceiptCSS from "../../blocks/PixReceiptBlock.module.css?raw";
import { ContractBlock } from "../../blocks/ContractBlock";
import contract from "../../blocks/ContractBlock.tsx?raw";
import contractCSS from "../../blocks/ContractBlock.module.css?raw";
import { FocusBlock } from "../../blocks/FocusBlock";
import focus from "../../blocks/FocusBlock.tsx?raw";
import focusCSS from "../../blocks/FocusBlock.module.css?raw";
import { FlightSearchBlock } from "../../blocks/FlightSearchBlock";
import flightSearch from "../../blocks/FlightSearchBlock.tsx?raw";
import flightSearchCSS from "../../blocks/FlightSearchBlock.module.css?raw";
import { ReviewsBlock } from "../../blocks/ReviewsBlock";
import reviews from "../../blocks/ReviewsBlock.tsx?raw";
import reviewsCSS from "../../blocks/ReviewsBlock.module.css?raw";
import { TelehealthBlock } from "../../blocks/TelehealthBlock";
import telehealth from "../../blocks/TelehealthBlock.tsx?raw";
import telehealthCSS from "../../blocks/TelehealthBlock.module.css?raw";
import { BoardingPassBlock } from "../../blocks/BoardingPassBlock";
import boardingPass from "../../blocks/BoardingPassBlock.tsx?raw";
import boardingPassCSS from "../../blocks/BoardingPassBlock.module.css?raw";
import { LabResultsBlock } from "../../blocks/LabResultsBlock";
import labResults from "../../blocks/LabResultsBlock.tsx?raw";
import labResultsCSS from "../../blocks/LabResultsBlock.module.css?raw";
import { MedicationsBlock } from "../../blocks/MedicationsBlock";
import { DoctorSearchBlock } from "../../blocks/DoctorSearchBlock";
import { HealthGoalsBlock } from "../../blocks/HealthGoalsBlock";
import healthGoals from "../../blocks/HealthGoalsBlock.tsx?raw";
import healthGoalsCSS from "../../blocks/HealthGoalsBlock.module.css?raw";
import doctorSearch from "../../blocks/DoctorSearchBlock.tsx?raw";
import doctorSearchCSS from "../../blocks/DoctorSearchBlock.module.css?raw";
import medications from "../../blocks/MedicationsBlock.tsx?raw";
import medicationsCSS from "../../blocks/MedicationsBlock.module.css?raw";
import { WeekBlock } from "../../blocks/WeekBlock";
import week from "../../blocks/WeekBlock.tsx?raw";
import weekCSS from "../../blocks/WeekBlock.module.css?raw";
import { SpreadsheetBlock } from "../../blocks/SpreadsheetBlock";
import spreadsheet from "../../blocks/SpreadsheetBlock.tsx?raw";
import spreadsheetCSS from "../../blocks/SpreadsheetBlock.module.css?raw";
import { DeployBlock } from "../../blocks/DeployBlock";
import deploy from "../../blocks/DeployBlock.tsx?raw";
import deployCSS from "../../blocks/DeployBlock.module.css?raw";
import { IssueBlock } from "../../blocks/IssueBlock";
import issue from "../../blocks/IssueBlock.tsx?raw";
import issueCSS from "../../blocks/IssueBlock.module.css?raw";
import { TeamChatBlock } from "../../blocks/TeamChatBlock";
import teamChat from "../../blocks/TeamChatBlock.tsx?raw";
import teamChatCSS from "../../blocks/TeamChatBlock.module.css?raw";
import { RideRequestBlock } from "../../blocks/RideRequestBlock";
import rideRequest from "../../blocks/RideRequestBlock.tsx?raw";
import rideRequestCSS from "../../blocks/RideRequestBlock.module.css?raw";
import { PlaceSearchBlock } from "../../blocks/PlaceSearchBlock";
import placeSearch from "../../blocks/PlaceSearchBlock.tsx?raw";
import placeSearchCSS from "../../blocks/PlaceSearchBlock.module.css?raw";
import { RideTrackingBlock } from "../../blocks/RideTrackingBlock";
import rideTracking from "../../blocks/RideTrackingBlock.tsx?raw";
import rideTrackingCSS from "../../blocks/RideTrackingBlock.module.css?raw";
import { RideRatingBlock } from "../../blocks/RideRatingBlock";
import rideRating from "../../blocks/RideRatingBlock.tsx?raw";
import rideRatingCSS from "../../blocks/RideRatingBlock.module.css?raw";
import { RideHistoryBlock } from "../../blocks/RideHistoryBlock";
import rideHistory from "../../blocks/RideHistoryBlock.tsx?raw";
import rideHistoryCSS from "../../blocks/RideHistoryBlock.module.css?raw";
import { CourseTrailBlock } from "../../blocks/CourseTrailBlock";
import courseTrail from "../../blocks/CourseTrailBlock.tsx?raw";
import { QuizBlock } from "../../blocks/QuizBlock";
import quiz from "../../blocks/QuizBlock.tsx?raw";
import { CourseModulesBlock } from "../../blocks/CourseModulesBlock";
import courseModules from "../../blocks/CourseModulesBlock.tsx?raw";
import { VideoLessonBlock } from "../../blocks/VideoLessonBlock";
import videoLesson from "../../blocks/VideoLessonBlock.tsx?raw";
import educationCSS from "../../blocks/EducationBlocks.module.css?raw";
import { ProductSearchBlock } from "../../blocks/ProductSearchBlock";
import productSearch from "../../blocks/ProductSearchBlock.tsx?raw";
import productSearchCSS from "../../blocks/ProductSearchBlock.module.css?raw";
import { ListingBlock } from "../../blocks/ListingBlock";
import listing from "../../blocks/ListingBlock.tsx?raw";
import listingCSS from "../../blocks/ListingBlock.module.css?raw";
import { MortgageBlock } from "../../blocks/MortgageBlock";
import mortgage from "../../blocks/MortgageBlock.tsx?raw";
import mortgageCSS from "../../blocks/MortgageBlock.module.css?raw";
import { WorkoutBlock } from "../../blocks/WorkoutBlock";
import workout from "../../blocks/WorkoutBlock.tsx?raw";
import workoutCSS from "../../blocks/WorkoutBlock.module.css?raw";
import { ActivityBlock } from "../../blocks/ActivityBlock";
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
import { FeedBlock } from "../../blocks/FeedBlock";
import feed from "../../blocks/FeedBlock.tsx?raw";
import feedCSS from "../../blocks/FeedBlock.module.css?raw";
import { ProfileBlock } from "../../blocks/ProfileBlock";
import profile from "../../blocks/ProfileBlock.tsx?raw";
import profileCSS from "../../blocks/ProfileBlock.module.css?raw";
import { NotificationsBlock } from "../../blocks/NotificationsBlock";
import notifications from "../../blocks/NotificationsBlock.tsx?raw";
import notificationsCSS from "../../blocks/NotificationsBlock.module.css?raw";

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
};
`;
function recipe<P extends object>(
  Component: ComponentType<P>,
  name: string,
  props: P,
  files: Record<string, string>,
) {
  // Every template sets its own edge (16 px on the phone). A padded wrapper here would add a second margin around it.
  return {
    component: () => (
      <div style={{ minHeight: "100vh" }}>
        <Component {...props} />
      </div>
    ),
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
  recipe(NavigationBlock, "NavigationBlock", { defaultMode, defaultSection }, workspaceFiles);
const accessFiles = {
  "AccessPage.tsx": accessPage,
  "AccessPage.module.css": accessCSS,
  "AccessBlock.tsx": access,
  "blocks.module.css": css,
};
export const blockRegistry = [
  {
    id: "playlist-01",
    title: tr("Playlist"),
    category: "media",
    featured: true,
    description:
      tr("Capa, faixas que se reordenam e tocador fixo no rodapé, com curtir e volume."),
    composition: "SortableList · Button · IconButton · Slider · Badge",
    ...recipe(PlaylistBlock, "PlaylistBlock", {}, {
      "PlaylistBlock.tsx": playlist,
      "PlaylistBlock.module.css": playlistCSS,
    }),
  },
  {
    id: "swipe-01",
    title: tr("Escolha por cartões"),
    category: "discovery",
    featured: true,
    description:
      tr("Um cartão por vez: arraste para a direita para marcar visita, para a esquerda para passar. As escolhas vão para as listas ao lado."),
    composition: "SwipeDeck · PageHeader · Item · Badge · EmptyState",
    ...recipe(SwipeBlock, "SwipeBlock", {}, {
      "SwipeBlock.tsx": swipe,
      "SwipeBlock.module.css": swipeCSS,
    }),
  },
  {
    id: "area-01",
    title: tr("Busca por região"),
    category: "discovery",
    featured: true,
    description:
      tr("Mapa real de bairros de Belo Horizonte. O raio sugere vizinhos, o toque no mapa decide quem entra, e a lista de imóveis responde na hora."),
    composition: "GeoAreaPicker · D3Chart (geo) · PropertyCard · Segmented · PageHeader",
    ...recipe(AreaSearchBlock, "AreaSearchBlock", {}, {
      "AreaSearchBlock.tsx": areaSearch,
      "AreaSearchBlock.module.css": areaSearchCSS,
      "neighborhoods.geojson.ts": neighborhoods,
    }),
  },
  {
    id: "route-01",
    title: tr("Roteiro de visitas"),
    category: "discovery",
    description:
      tr("Cinco visitas do dia no mapa de bairros de Belo Horizonte. Escolher no mapa ou na lista destaca a parada nos dois, e cada visita feita muda a cor do bairro."),
    composition: "D3Chart (geo) · Item · Badge · ProgressBar · Segmented · Avatar · EmptyState · PageHeader",
    ...recipe(VisitRouteBlock, "VisitRouteBlock", {}, {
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
      tr("A pessoa pede em texto livre e a lista ao lado responde. O que o assistente entendeu aparece em etiquetas, para corrigir sem recomeçar."),
    composition: "IntentComposer · MessageScroller · Message · PropertyCard · Badge",
    ...recipe(AssistantSearchBlock, "AssistantSearchBlock", {}, {
      "AssistantSearchBlock.tsx": assistant,
      "AssistantSearchBlock.module.css": assistantCSS,
    }),
  },
  {
    id: "inbox-01",
    title: tr("Caixa de atendimento"),
    category: "conversation",
    description:
      tr("Lista de conversas, conversa aberta e resposta no mesmo lugar. Responder, resolver e reabrir funcionam; no celular, lista e conversa viram duas telas."),
    composition: "Item · Avatar · Badge · Segmented · MessageScroller · Message · IntentComposer · IconButton · EmptyState",
    ...recipe(InboxBlock, "InboxBlock", {}, {
      "InboxBlock.tsx": inbox,
      "InboxBlock.module.css": inboxCSS,
    }),
  },
  {
    id: "visit-01",
    title: tr("Agendar visita"),
    category: "discovery",
    description:
      tr("A pessoa marca todos os horários em que pode ir, e o resumo ao lado agrupa por dia antes de enviar."),
    composition: "VisitSchedulePicker · PropertyMedia · Avatar · Callout · Button",
    ...recipe(VisitBlock, "VisitBlock", {}, {
      "VisitBlock.tsx": visit,
      "VisitBlock.module.css": visitCSS,
    }),
  },
  {
    id: "store-01",
    title: tr("Loja com sacola"),
    category: "store",
    featured: true,
    description:
      tr("Vitrine com filtro por categoria e sacola lateral: quantidades, frete grátis a partir de R$ 300 e total."),
    composition: "PageHeader · Card · Drawer · Segmented · Button · IconButton · Badge · EmptyState",
    ...recipe(StoreBlock, "StoreBlock", {}, { "StoreBlock.tsx": store, "StoreBlock.module.css": storeCSS }),
  },
  {
    id: "checkout-01",
    title: tr("Checkout"),
    category: "store",
    description:
      tr("Pagamento de pedido como Stripe e Mercado Pago: resumo com quantidades, subtotal, frete e total, e escolha entre cartão e Pix com QR Code e copiar código. Pagar só habilita com o cartão completo; nada é cobrado nem enviado."),
    composition: "PaymentCardInput · QRCode · NumberInput · Segmented · Button · PageHeader · Callout · ToastRegion",
    ...recipe(CheckoutBlock, "CheckoutBlock", {}, { "CheckoutBlock.tsx": checkout, "CheckoutBlock.module.css": checkoutCSS }),
  },
  {
    id: "product-page-01",
    title: tr("Página de produto"),
    category: "store",
    description:
      tr("Página de um produto como Amazon e Shopify: fotos, preço em oferta com contagem regressiva, acabamento com amostra de cor e tamanho com opção esgotada, antes e depois do dimmer, sacola, detalhes e avaliações."),
    composition: "ImageGallery · VariantPicker · CompareSlider · Countdown · Rating · Tabs · Accordion · Button · Badge · Avatar · ToastRegion",
    ...recipe(ProductPageBlock, "ProductPageBlock", {}, { "ProductPageBlock.tsx": productPage, "ProductPageBlock.module.css": productPageCSS }),
  },
  {
    id: "seat-select-01",
    title: tr("Escolher assento"),
    category: "store",
    description:
      tr("Escolha de assento de voo como nas companhias aéreas: mapa com fileiras de preços diferentes, ocupados e corredor, um assento por passageiro, resumo com o total e etapas da reserva. Continuar só habilita com todos os assentos escolhidos."),
    composition: "SeatMap · WizardStepper · Button · PageHeader · Callout",
    ...recipe(SeatSelectBlock, "SeatSelectBlock", {}, { "SeatSelectBlock.tsx": seatSelect, "SeatSelectBlock.module.css": seatSelectCSS }),
  },
  {
    id: "order-01",
    title: tr("Acompanhar pedido"),
    category: "store",
    description:
      tr("Etapas da entrega no topo, histórico de cada parada e o que veio no pacote. Um toque liga o aviso de chegada."),
    composition: "WizardStepper · ActivityTimeline · Item · Callout · PageHeader",
    ...recipe(OrderBlock, "OrderBlock", {}, {
      "OrderBlock.tsx": order,
      "OrderBlock.module.css": orderCSS,
    }),
  },
  {
    id: "board-01",
    title: tr("Quadro de tarefas"),
    category: "productivity",
    featured: true,
    description:
      tr("Etapas de um projeto em colunas. Arrastar muda a etapa, clicar abre os detalhes e o modal cria tarefa."),
    composition: "KanbanBoard · PageHeader · Drawer · Modal · AvatarGroup · Segmented · Input · Select · Badge",
    ...recipe(TaskBoardBlock, "TaskBoardBlock", {}, { "TaskBoardBlock.tsx": taskBoard, "TaskBoardBlock.module.css": taskBoardCSS }),
  },
  {
    id: "priorities-01",
    title: tr("Prioridades do trimestre"),
    category: "productivity",
    description:
      tr("Ideias em impacto e esforço. Cada ponto abre o motivo, a confiança e quem puxa; o contador avisa quando o trimestre estoura."),
    composition: "Matrix2x2 · ScoreGauge · Item · Avatar · Badge · Button",
    ...recipe(PrioritiesBlock, "PrioritiesBlock", {}, {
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
      tr("Calendário do mês e compromissos do dia escolhido, com horas ocupadas e marcação de compromisso."),
    composition: "Calendar · PageHeader · Item · Modal · EmptyState · Segmented · Input · Badge",
    ...recipe(AgendaBlock, "AgendaBlock", {}, { "AgendaBlock.tsx": agenda, "AgendaBlock.module.css": agendaCSS }),
  },
  {
    id: "dashboard-01",
    title: tr("Painel de projetos"),
    category: "dashboards",
    featured: true,
    description:
      tr("Página inicial de um produto: menu, topo, métricas, entregas e projetos da equipe. O menu abre as outras páginas."),
    composition: "AppShell · Sidebar · Topbar · PageHeader · StatGroup · AreaChart · Table",
    ...workspace("overview"),
  },
  {
    id: "sidebar-01",
    title: tr("Menu lateral expandido"),
    category: "navigation",
    featured: true,
    description:
      tr("Menu lateral aberto com área de trabalho, conta e páginas reais. No celular, vira drawer."),
    composition: "AppShell · Sidebar · Topbar · Drawer · Modal · Input",
    ...workspace("overview", "expanded"),
  },
  {
    id: "sidebar-02",
    title: tr("Menu lateral compacto"),
    category: "navigation",
    featured: false,
    description:
      tr("O mesmo produto com o menu só em ícones. Um clique expande."),
    composition: "AppShell · Sidebar · Tooltip · Topbar · Modal",
    ...workspace("overview", "compact"),
  },
  ...(["login", "signup"] as const).flatMap((screen) =>
    (["centered", "split"] as const).map((layout, index) => ({
      id: `${screen}-0${index + 1}`,
      title: {
        login: { centered: tr("Entrada centralizada"), split: tr("Entrada em duas colunas") },
        signup: { centered: tr("Cadastro centralizado"), split: tr("Cadastro em duas colunas") },
      }[screen][layout],
      category: "access",
      featured: screen === "login" && layout === "split",
      description:
        layout === "split"
          ? tr("Formulário e apresentação lado a lado. No celular, foco no formulário.")
          : tr("Formulário centralizado com recuperação e verificação no mesmo fluxo."),
      composition: "BrandLogo · Input · Checkbox · Button · Otp · Callout",
      ...recipe(
        AccessPage,
        "AccessPage",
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
    title: tr("Recuperação de acesso"),
    category: "access",
    featured: false,
    description:
      tr("E-mail, código e redefinição de senha com validação demonstrativa."),
    composition: "Input · Otp · Callout · Button",
    ...recipe(AccessPage, "AccessPage", { screen: "recover" as const }, accessFiles),
  },
  {
    id: "verify-01",
    title: tr("Verificação por código"),
    category: "access",
    featured: false,
    description:
      tr("Código de seis dígitos, erro e reenvio local. Use 123456 para testar."),
    composition: "Otp · Button · Callout",
    ...recipe(AccessPage, "AccessPage", { screen: "otp" as const }, accessFiles),
  },
  {
    id: "setup-01",
    title: tr("Configuração guiada"),
    category: "account",
    featured: false,
    description:
      tr("Criação do espaço, preferências de acesso e revisão em três etapas."),
    composition: "WizardStepper · ChoiceCard · Input · Card · Checkbox",
    ...recipe(
      SetupBlock,
      "SetupBlock",
      { layout: "page" as const },
      { "SetupBlock.tsx": setup, "SetupBlock.module.css": setupCSS, "blocks.module.css": css },
    ),
  },
  {
    id: "settings-01",
    title: tr("Perfil e preferências"),
    category: "account",
    featured: false,
    description: tr("Página de conta dentro do produto: perfil e avisos, salvos nesta sessão."),
    composition: "AppShell · Sidebar · Tabs · SettingRow · Avatar · Input · Switch",
    ...workspace("settings"),
  },
  {
    id: "library-01",
    title: tr("Biblioteca de materiais"),
    category: "content",
    featured: false,
    description:
      tr("Página de materiais dentro do produto: busca, filtro, leitura em drawer e criação em modal."),
    composition: "AppShell · Sidebar · Input · Select · Item · Drawer · Modal",
    ...workspace("library"),
  },
  {
    id: "article-01",
    title: tr("Artigo com sumário"),
    category: "content",
    featured: false,
    description:
      tr("Artigo de ajuda com sumário lateral que acompanha a leitura."),
    composition: "Prose · TableOfContents",
    ...recipe(
      TextArticleBlock,
      "TextArticleBlock",
      {},
      {
        "TextArticleBlock.tsx": article,
        "TextArticleBlock.module.css": articleCSS,
      },
    ),
  },
  {
    id: "charts-01",
    title: tr("Análise de audiência"),
    category: "dashboards",
    featured: false,
    description:
      tr("Página de análise dentro do produto: período, tipo de gráfico, séries e tabela de dados."),
    composition: "AppShell · Sidebar · AreaChart · Select · Segmented · Switch",
    ...workspace("analytics"),
  },
  {
    id: "files-01",
    title: tr("Arquivos com pastas"),
    category: "productivity",
    description:
      tr("Gerenciador de arquivos como Drive e GitHub: árvore de pastas à esquerda, tabela com caixas de seleção e barra de ações em massa quando há arquivos marcados. Excluir tira da lista; o resto só avisa."),
    composition: "TreeView · Table · BulkActionBar · Checkbox · Breadcrumb · Button · EmptyState",
    ...recipe(FilesBlock, "FilesBlock", {}, { "FilesBlock.tsx": files, "FilesBlock.module.css": filesCSS }),
  },
  {
    id: "roadmap-01",
    title: tr("Roadmap"),
    category: "productivity",
    description:
      tr("Roadmap de produto de um trimestre como Linear e Jira: Gantt por área com responsável, progresso, marcos e dependências, filtros por área e por situação, e gaveta com o detalhe do item aberto."),
    composition: "Gantt · Segmented · FilterBar · Drawer · Badge · ProgressBar · PageHeader · EmptyState",
    ...recipe(RoadmapBlock, "RoadmapBlock", {}, { "RoadmapBlock.tsx": roadmap, "RoadmapBlock.module.css": roadmapCSS }),
  },
  {
    id: "discussion-01",
    title: tr("Discussão"),
    category: "productivity",
    description:
      tr("Página de discussão de um repositório: título que se edita no lugar, estado aberto ou fechado, rótulos, comentários com respostas, edição, exclusão e reações, campo novo com @menções e coluna de participantes e avisos, que desce para baixo no celular."),
    composition: "CommentThread · InlineEdit · Mentions · Reactions · EmojiPicker · AvatarGroup · Badge · Button",
    ...recipe(DiscussionBlock, "DiscussionBlock", {}, { "DiscussionBlock.tsx": discussion, "DiscussionBlock.module.css": discussionCSS }),
  },
  {
    id: "document-01",
    title: tr("Documento"),
    category: "productivity",
    description:
      tr("Página de documento como nos editores de equipe: título, barra com o estado Salvo e quem participa, texto com negrito, listas e links, \"/\" no começo da linha para títulos, listas e citações, e @ para mencionar pessoas."),
    composition: "RichTextEditor · SlashMenu · Mentions · AvatarGroup · Badge · Button",
    ...recipe(DocumentBlock, "DocumentBlock", {}, { "DocumentBlock.tsx": documentBlock, "DocumentBlock.module.css": documentCSS }),
  },
  {
    id: "account-setup-01",
    title: tr("Configurar conta"),
    category: "account",
    description:
      tr("Primeiros passos de uma conta nova: perfil, equipe, pagamento, domínio e convites, com progresso, a ação de cada passo e o próximo passo aberto ao concluir. A lista se recolhe ou se dispensa."),
    composition: "SetupChecklist · ProgressBar · Card · Button",
    ...recipe(AccountSetupBlock, "AccountSetupBlock", {}, { "AccountSetupBlock.tsx": accountSetup, "AccountSetupBlock.module.css": accountSetupCSS }),
  },
  {
    id: "bank-01",
    title: tr("Banco"),
    category: "dashboards",
    description:
      tr("Tela inicial de conta bancária: saldo e fatura do cartão que um só olho oculta junto com as movimentações, atalhos para transferir, pagar e cobrar, e lista de movimentações com valores no idioma da página e sinal de entrada ou saída."),
    composition: "AppShell · MaskedValueGroup · MaskedValue · ProgressBar · ActivityItem · Card · Button",
    ...recipe(BankBlock, "BankBlock", {}, { "BankBlock.tsx": bank, "BankBlock.module.css": bankCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "delivery-01",
    title: tr("Acompanhar entrega"),
    category: "store",
    description:
      tr("Acompanhamento de pedido como nos apps de comida: mapa com entregador e destino, previsão de chegada, etapas com a atual destacada, contato do entregador e resumo do pedido com o total."),
    composition: "DeliveryTracker · D3Chart (geo) · Card · Avatar · Button",
    ...recipe(DeliveryBlock, "DeliveryBlock", {}, { "DeliveryBlock.tsx": delivery, "DeliveryBlock.module.css": deliveryCSS }),
  },
  {
    id: "menu-item-01",
    title: tr("Item com adicionais"),
    category: "store",
    description:
      tr("Item de cardápio como nos apps de entrega: foto, descrição e preço, grupos de adicionais com os obrigatórios primeiro (o chá, o que acompanha com o tipo de leite dentro, extras até 3, adoçantes com 2 grátis), observação para a cozinha, quantidade e botão Adicionar com o total; ao tentar adicionar sem um obrigatório, rola até o grupo e mostra o erro."),
    composition: "ModifierGroup · NumberInput · Textarea · StickyFooter · Callout · Skeleton · Button",
    ...recipe(MenuItemBlock, "MenuItemBlock", {}, { "MenuItemBlock.tsx": menuItem, "MenuItemBlock.module.css": menuItemCSS }),
  },
  {
    id: "menu-01",
    title: tr("Cardápio"),
    category: "store",
    description:
      tr("Cardápio de loja como nos apps de entrega: capa com o estado da loja, busca, uma seção por categoria e a sacola no rodapé. No celular as categorias viram uma faixa que rola de lado e gruda no topo; na tela larga, um trilho ao lado. As duas acompanham a seção na tela. Categoria esgotada some; busca sem resultado, loja fechada e carregamento têm estado próprio."),
    composition: "TableOfContents · Input · EmptyState · Callout · Badge · IconButton · Skeleton · StickyFooter · Button",
    ...recipe(MenuBlock, "MenuBlock", {}, { "MenuBlock.tsx": menuBlock, "MenuBlock.module.css": menuBlockCSS }),
  },
  {
    id: "pix-01",
    title: tr("Pix"),
    category: "account",
    description:
      tr("Enviar um Pix como o Banco Central pede: um só campo para qualquer chave, quem recebe com nome completo, CPF mascarado e a chave, sem agência nem conta; valor, descrição e saldo; conferência com a opção de agendar; senha ou biometria. Os erros usam os textos do Banco Central, e o saldo insuficiente só aparece no fim."),
    composition: "AppShell · Input · PersonCell · NumberInput · MaskedValue · Textarea · KeyValueList · Segmented · Callout · Skeleton · Button",
    ...recipe(PixBlock, "PixBlock", {}, { "PixBlock.tsx": pix, "PixBlock.module.css": pixCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "pix-receipt-01",
    title: tr("Comprovante Pix"),
    category: "account",
    description:
      tr("Comprovante de Pix: confirmado, agendado ou em análise, com quem pagou e quem recebeu (nome, CPF mascarado e instituição), valor, descrição, o identificador EndToEndID com botão de copiar e data e hora com segundos no horário de Brasília. Só o botão Compartilhar, sem anúncios nem links."),
    composition: "Card · KeyValueList · Button",
    ...recipe(PixReceiptBlock, "PixReceiptBlock", {}, { "PixReceiptBlock.tsx": pixReceipt, "PixReceiptBlock.module.css": pixReceiptCSS }),
  },
  {
    id: "contract-01",
    title: tr("Assinar contrato"),
    category: "account",
    description:
      tr("Assinar um contrato de aluguel: o resumo com endereço, valor e início no topo, o texto inteiro numa caixa que rola, a confirmação de que leu e a assinatura desenhada ou digitada. O botão Assinar fica sempre ativo e diz o que falta; depois de assinar, aparece o recibo com data e hora."),
    composition: "KeyValueList · Checkbox · SignaturePad · Callout · Button",
    ...recipe(ContractBlock, "ContractBlock", {}, { "ContractBlock.tsx": contract, "ContractBlock.module.css": contractCSS }),
  },
  {
    id: "focus-01",
    title: tr("Foco"),
    category: "productivity",
    description:
      tr("Sessão de foco: escolha foco ou pausa e a duração, comece o timer e deixe a lista do dia ao lado. Quando o foco acaba, conta a sessão e sugere a pausa; quando a pausa acaba, volta ao foco. No celular a lista fica embaixo do timer."),
    composition: "Timer · Segmented · Badge · Checkbox · Button",
    ...recipe(FocusBlock, "FocusBlock", {}, { "FocusBlock.tsx": focus, "FocusBlock.module.css": focusCSS }),
  },
  {
    id: "flight-search-01",
    title: tr("Busca de voos"),
    category: "discovery",
    description:
      tr("Busca de voos só de ida: pílulas de filtro para paradas, companhias, horário e bagagem, atalhos Melhores e Mais baratos ligados à ordem, calendário com a menor tarifa de cada dia e gráfico das duas semanas em volta. Cada voo mostra horários, duração, paradas e preço; o dia escolhido muda as tarifas."),
    composition: "FilterBar · Segmented · Select · Calendar · LineChart · EntityCard · Drawer · Checkbox · EmptyState",
    ...recipe(FlightSearchBlock, "FlightSearchBlock", {}, { "FlightSearchBlock.tsx": flightSearch, "FlightSearchBlock.module.css": flightSearchCSS }),
  },
  {
    id: "reviews-01",
    title: tr("Avaliações"),
    category: "store",
    description:
      tr("Avaliações de um produto: média e total no topo, filtro por estrela e por compra verificada, ordem por mais recentes ou mais úteis. A contagem acompanha os filtros, e o estado vazio oferece limpar."),
    composition: "Rating · FilterBar · Select · Badge · EmptyState · Button",
    ...recipe(ReviewsBlock, "ReviewsBlock", {}, { "ReviewsBlock.tsx": reviews, "ReviewsBlock.module.css": reviewsCSS }),
  },
  {
    id: "telehealth-01",
    title: tr("Teleconsulta"),
    category: "conversation",
    description:
      tr("Teleconsulta por vídeo: a prévia pede acesso à câmera e ao microfone, a sala de espera mostra a própria imagem enquanto o profissional não entra, a chamada tem microfone, câmera e sair, e o fim mostra o resumo. Tem também o acesso bloqueado, com o passo para liberar no navegador, a falta de câmera e a conexão caindo."),
    composition: "VideoCall · EmptyState · Callout · KeyValueList · Button",
    ...recipe(TelehealthBlock, "TelehealthBlock", {}, { "TelehealthBlock.tsx": telehealth, "TelehealthBlock.module.css": telehealthCSS }),
  },
  {
    id: "boarding-pass-01",
    title: tr("Cartão de embarque"),
    category: "account",
    description:
      tr("Cartão de embarque de um voo: a companhia e o status em palavra, a rota com as horas no fuso de cada aeroporto, portão e assento em destaque, o selo de cadeira de rodas por último e o código para ler no portão. Embaixo, Adicionar à carteira, botão do próprio app, e Compartilhar."),
    composition: "Ticket · QRCode · Badge · Button",
    ...recipe(BoardingPassBlock, "BoardingPassBlock", {}, { "BoardingPassBlock.tsx": boardingPass, "BoardingPassBlock.module.css": boardingPassCSS }),
  },
  {
    id: "lab-results-01",
    title: tr("Resultado de exame"),
    category: "dashboards",
    description:
      tr("Resultado de exame como nos portais de paciente: a lista dos exames com o selo do status e, no exame escolhido, a faixa de referência, o histórico com a faixa normal de fundo, o comentário do médico e um link para saber mais. Exame ainda não liberado mostra a data prevista e nenhum valor; resultado crítico traz um aviso para procurar atendimento. Carregando e sem resultados têm estado próprio."),
    composition: "Item · Badge · ReferenceRange · D3Chart · Callout · EmptyState · Skeleton",
    ...recipe(LabResultsBlock, "LabResultsBlock", {}, { "LabResultsBlock.tsx": labResults, "LabResultsBlock.module.css": labResultsCSS }),
  },
  {
    id: "doctor-search-01",
    title: tr("Encontrar médico"),
    category: "discovery",
    description:
      tr("Busca de médico como nos apps de plano de saúde: a especialidade, filtros de plano, consulta por vídeo e esta semana, cada médico com a nota, onde atende e os próximos horários livres, e o horário escolhido ao lado da lista, ou como tela seguinte no celular, com quanto a consulta custa."),
    composition: "Combobox · ChipGroup · Card · Avatar · Badge · Chip · Segmented · KeyValueList · Callout · EmptyState",
    ...recipe(DoctorSearchBlock, "DoctorSearchBlock", {}, { "DoctorSearchBlock.tsx": doctorSearch, "DoctorSearchBlock.module.css": doctorSearchCSS }),
  },
  {
    id: "medications-01",
    title: tr("Remédios do dia"),
    category: "dashboards",
    description:
      tr("Remédios do dia como nos apps de lembrete: as doses da manhã, da tarde e da noite com a dose e como tomar, tomar ou pular com um toque e desfazer, a dose atrasada marcada, o remédio que está acabando com o pedido de reposição e a semana em barras."),
    composition: "Item · ProgressBar · Badge · Button · Card",
    ...recipe(MedicationsBlock, "MedicationsBlock", {}, { "MedicationsBlock.tsx": medications, "MedicationsBlock.module.css": medicationsCSS }),
  },
  {
    id: "health-goals-01",
    title: tr("Metas de saúde"),
    category: "dashboards",
    description:
      tr("Metas de saúde como nos apps de acompanhamento: passos, água, sono e minutos ativos de hoje, cada um contra a sua meta, água contada com um toque, meta trocada no lugar com um controle deslizante, e os passos da semana em barras com a linha da meta e os dias seguidos."),
    composition: "Card · ProgressBar · Slider · Button · IconButton",
    ...recipe(HealthGoalsBlock, "HealthGoalsBlock", {}, { "HealthGoalsBlock.tsx": healthGoals, "HealthGoalsBlock.module.css": healthGoalsCSS }),
  },
  {
    id: "feed-01",
    title: tr("Feed de fotos"),
    category: "content",
    description:
      tr("Feed social: posts com foto, curtir (também com dois cliques na foto), salvar e comentários abertos no próprio post, a troca entre Para você e Seguindo, e sugestões de quem seguir ao lado. No celular os posts encostam nas bordas da tela e as sugestões vêm depois deles."),
    composition: "Card · Avatar · IconButton · CommentThread · Segmented · Button",
    ...recipe(FeedBlock, "FeedBlock", {}, { "FeedBlock.tsx": feed, "FeedBlock.module.css": feedCSS }),
  },
  {
    id: "profile-01",
    title: tr("Perfil com grade"),
    category: "content",
    description:
      tr("Perfil público: foto, publicações, seguidores e seguindo, os botões de seguir e de mensagem, a bio com link e as fotos numa grade de três colunas em retrato, com a aba das fotos em que a pessoa foi marcada. Seguir soma um seguidor. No celular a foto fica ao lado dos números e os botões ocupam a largura."),
    composition: "Avatar · Stat · Tabs · Button",
    ...recipe(ProfileBlock, "ProfileBlock", {}, { "ProfileBlock.tsx": profile, "ProfileBlock.module.css": profileCSS }),
  },
  {
    id: "notifications-01",
    title: tr("Notificações"),
    category: "content",
    description:
      tr("Notificações de rede social: curtidas, comentários, menções e novos seguidores agrupados em hoje, nesta semana e antes, com filtro de menções e de atividade nos seus posts. As não lidas ficam marcadas até Marcar todas como lidas, e seguir de volta acontece na própria linha."),
    composition: "ActivityItem · Segmented · Button",
    ...recipe(NotificationsBlock, "NotificationsBlock", {}, { "NotificationsBlock.tsx": notifications, "NotificationsBlock.module.css": notificationsCSS }),
  },
  {
    id: "week-01",
    title: tr("Semana"),
    category: "productivity",
    description:
      tr("Agenda da semana como nos calendários de trabalho: mês e semana no topo com anterior, próxima e hoje, calendários para mostrar ou esconder, eventos lado a lado quando se sobrepõem, arrastar para mover e clicar num horário vazio para criar."),
    composition: "WeekCalendar · Checkbox · IconButton · Button",
    ...recipe(WeekBlock, "WeekBlock", {}, { "WeekBlock.tsx": week, "WeekBlock.module.css": weekCSS }),
  },
  {
    id: "spreadsheet-01",
    title: tr("Planilha"),
    category: "operations",
    description:
      tr("Planilha de compras editável célula a célula: filtro por item ou fornecedor, adicionar linha, colunas de texto, preço em moeda do idioma da página, quantidade, estado numa lista, data e pago, com totais no rodapé."),
    composition: "DataGrid · Input · Badge · Button",
    ...recipe(SpreadsheetBlock, "SpreadsheetBlock", {}, { "SpreadsheetBlock.tsx": spreadsheet, "SpreadsheetBlock.module.css": spreadsheetCSS }),
  },
  {
    id: "deploy-01",
    title: tr("Deploy"),
    category: "operations",
    description:
      tr("Página de um deploy como nas plataformas de hospedagem: estado Compilando ou Pronto, etapas com duração, log que chega linha a linha (de uma vez com movimento reduzido) e aba de variáveis de ambiente com valores ocultos."),
    composition: "LogViewer · KeyValueEditor · Tabs · StatusDot · Badge · Button",
    ...recipe(DeployBlock, "DeployBlock", {}, { "DeployBlock.tsx": deploy, "DeployBlock.module.css": deployCSS }),
  },
  {
    id: "issue-01",
    title: tr("Issue"),
    category: "productivity",
    description:
      tr("Página de uma issue como nos rastreadores de tarefas: título, descrição em texto formatado com @menções, propriedades na lateral (estado, prioridade, responsável, prazo e etiquetas) com atalhos de teclado e comentários com respostas e reações. No celular, as propriedades sobem para o topo."),
    composition: "PropertyPicker · RichTextEditor · CommentThread",
    ...recipe(IssueBlock, "IssueBlock", {}, { "IssueBlock.tsx": issue, "IssueBlock.module.css": issueCSS }),
  },
  {
    id: "team-chat-01",
    title: tr("Chat de equipe"),
    category: "conversation",
    description:
      tr("Chat de equipe com canais: lista com não lidas, canal aberto com quem está online, divisória de novas mensagens e campo com negrito, links e @menções. No celular, a lista de canais é a tela anterior, com botão de voltar."),
    composition: "Message · MessageScroller · RichTextEditor · PresenceAvatars · Divider · Badge",
    ...recipe(TeamChatBlock, "TeamChatBlock", {}, { "TeamChatBlock.tsx": teamChat, "TeamChatBlock.module.css": teamChatCSS }),
  },
  {
    id: "ride-01",
    title: tr("Pedir corrida"),
    category: "discovery",
    description:
      tr("Pedir corrida sobre o mapa em tela cheia: o destino com a lista de lugares, as opções num painel que para em três alturas (resumo, lista e tudo) com a mais rápida marcada, a confirmação do embarque, a busca com cancelar, o aviso quando não há motorista e o motorista a caminho com carro e placa. O mapa atrás continua respondendo."),
    composition: "Drawer · ChoiceCard · Badge · Input · KeyValueList · Avatar · Skeleton · Spinner · Callout · Button",
    ...recipe(RideRequestBlock, "RideRequestBlock", {}, { "RideRequestBlock.tsx": rideRequest, "RideRequestBlock.module.css": rideRequestCSS }),
  },
  {
    id: "place-search-01",
    title: tr("Buscar endereço"),
    category: "discovery",
    description:
      tr("Planejar a corrida: embarque e destino em dois campos de busca ligados, com lugares salvos, recentes e a distância de cada um, e o botão de trocar os dois. Escolhido o destino, a viagem mostra distância e tempo, e o mapa ao lado desenha a rota. No celular a busca ocupa a tela, e o mapa volta numa faixa no alto quando há destino."),
    composition: "Combobox · Item · IconButton · Button",
    ...recipe(PlaceSearchBlock, "PlaceSearchBlock", {}, { "PlaceSearchBlock.tsx": placeSearch, "PlaceSearchBlock.module.css": placeSearchCSS }),
  },
  {
    id: "ride-tracking-01",
    title: tr("Motorista a caminho"),
    category: "discovery",
    description:
      tr("O motorista a caminho: o carro no mapa com os minutos até o embarque, quem vem, a nota, o carro e a placa em destaque, o código para dizer antes de entrar, mensagens prontas, a viagem e o cancelamento com a taxa dita antes. No celular o mapa abre a tela de ponta a ponta."),
    composition: "Card · Avatar · Badge · KeyValueList · Callout · Button",
    ...recipe(RideTrackingBlock, "RideTrackingBlock", {}, { "RideTrackingBlock.tsx": rideTracking, "RideTrackingBlock.module.css": rideTrackingCSS }),
  },
  {
    id: "ride-rating-01",
    title: tr("Avaliar e dar gorjeta"),
    category: "discovery",
    description:
      tr("Fim da corrida: estrelas para o motorista com a palavra de cada nota, o que foi bom ou ruim (a lista troca de lado em quatro estrelas), gorjeta em valores prontos ou outro valor, o total que acompanha e o recibo ao lado com rota, horários e tarifa."),
    composition: "Rating · ChipGroup · Chip · NumberInput · Avatar · Card · Badge · Button",
    ...recipe(RideRatingBlock, "RideRatingBlock", {}, { "RideRatingBlock.tsx": rideRating, "RideRatingBlock.module.css": rideRatingCSS }),
  },
  {
    id: "ride-history-01",
    title: tr("Histórico de viagens"),
    category: "discovery",
    description:
      tr("Viagens passadas por mês, com o total gasto, o perfil pessoal ou de trabalho e as canceladas marcadas. A viagem escolhida abre ao lado na tela larga e como a tela seguinte no celular, com a rota, o motorista e a nota dada, a tarifa, o recibo por e-mail e pedir de novo."),
    composition: "Item · Segmented · KeyValueList · Avatar · Badge · Button",
    ...recipe(RideHistoryBlock, "RideHistoryBlock", {}, { "RideHistoryBlock.tsx": rideHistory, "RideHistoryBlock.module.css": rideHistoryCSS }),
  },
  {
    id: "listing-01",
    title: tr("Anúncio do imóvel"),
    category: "discovery",
    description:
      tr("Anúncio de aluguel: fotos, o que decide (área, quartos, vaga, pets), o custo do mês aberto em aluguel, condomínio, IPTU e seguro com o total, a descrição e o prédio, e a visita marcada num painel lateral com dia e horário. Na tela larga o custo fica num cartão ao lado; no celular, o total e o botão da visita ficam no rodapé."),
    composition: "MediaGallery · PageHeader · KeyValueList · Badge · Card · StickyFooter · Drawer · Segmented · ChoiceCard · Callout · Button",
    ...recipe(ListingBlock, "ListingBlock", {}, { "ListingBlock.tsx": listing, "ListingBlock.module.css": listingCSS }),
  },
  {
    id: "mortgage-01",
    title: tr("Simular financiamento"),
    category: "discovery",
    description:
      tr("Simulação de financiamento imobiliário: preço do imóvel, entrada, prazo e juros ao ano, com parcelas que caem com o tempo ou iguais todo mês. Mostra a primeira e a última parcela, o valor financiado, o total de juros, o saldo devedor ano a ano e um aviso quando a primeira parcela passa de 30% da renda."),
    composition: "NumberInput · Slider · Segmented · Stat · LineChart · Callout · Card · PageHeader",
    ...recipe(MortgageBlock, "MortgageBlock", {}, { "MortgageBlock.tsx": mortgage, "MortgageBlock.module.css": mortgageCSS }),
  },
  {
    id: "workout-01",
    title: tr("Treino em andamento"),
    category: "dashboards",
    description:
      tr("Corrida em andamento: um painel escuro com o tempo grande, distância, ritmo médio e do último quilômetro, e botões redondos de volta, pausa e encerrar; ao lado, o ritmo alvo, as parciais em barras e a meta da semana. Sem GPS: cada volta conta um quilômetro, como na pista ou na esteira."),
    composition: "Timer · IconButton · Badge · ProgressBar · Callout · Card · Button",
    ...recipe(WorkoutBlock, "WorkoutBlock", {}, { "WorkoutBlock.tsx": workout, "WorkoutBlock.module.css": workoutCSS }),
  },
  {
    id: "activity-01",
    title: tr("Atividade com mapa e parciais"),
    category: "dashboards",
    description:
      tr("Corrida já gravada: o percurso no mapa com os quilômetros e a subida marcados, os três números que resumem a corrida, o ritmo de cada quilômetro em barras com o mais rápido em destaque, a altimetria e o ranking da subida entre todos ou só quem você segue. No celular o mapa abre a tela de ponta a ponta."),
    composition: "Stat · Card · Table · LineChart · Segmented · Avatar · Button",
    ...recipe(ActivityBlock, "ActivityBlock", {}, { "ActivityBlock.tsx": activity, "ActivityBlock.module.css": activityCSS }),
  },
  {
    id: "product-search-01",
    title: tr("Busca com filtros"),
    category: "store",
    description:
      tr("Resultado de busca de uma loja: pílulas para estoque, frete grátis, promoção, marca e preço, o painel com todos os filtros e o botão que diz quantos produtos sobram, a ordem por preço ou avaliação e a grade de produtos com selo de promoção e de esgotado. Sem contagem por opção de filtro."),
    composition: "FilterBar · Checkbox · Range · Select · EntityCard · EmptyState · Button",
    ...recipe(ProductSearchBlock, "ProductSearchBlock", {}, { "ProductSearchBlock.tsx": productSearch, "ProductSearchBlock.module.css": productSearchCSS }),
  },
  {
    id: "course-01",
    title: tr("Trilha de lições"),
    category: "education",
    description:
      tr("Tela inicial de um curso: a barra com a porcentagem feita, o resumo da última atividade com as habilidades que subiram e a que caiu, e a trilha de unidades e passos com o passo atual marcado. Os estados carregando, vazio e concluído vêm da prop state."),
    composition: "LessonPath · ProgressBar · Badge · Card · Callout · Skeleton · EmptyState · PageHeader",
    ...recipe(CourseTrailBlock, "CourseTrailBlock", {}, { "CourseTrailBlock.tsx": courseTrail, "EducationBlocks.module.css": educationCSS }),
  },
  {
    id: "quiz-01",
    title: tr("Exercício com certo ou errado"),
    category: "education",
    description:
      tr("Um exercício por vez: a situação, a pergunta em destaque, a foto da cena quando há uma e as respostas em cartões grandes. Conferir marca a resposta certa e a escolhida, e a barra de baixo diz se acertou. No fim, quantas acertou."),
    composition: "ChoiceCard · StickyFooter · Badge · ProgressBar · EmptyState · Button",
    ...recipe(QuizBlock, "QuizBlock", {}, { "QuizBlock.tsx": quiz, "EducationBlocks.module.css": educationCSS }),
  },
  {
    id: "modules-01",
    title: tr("Módulos e aulas"),
    category: "education",
    description:
      tr("Curso dividido em módulos que abrem e fecham, cada um com o seu progresso e as aulas com duração e estado; abrir uma aula marca como feita e move o progresso do módulo e do curso."),
    composition: "Accordion · ProgressBar · Item · Badge · PageHeader",
    ...recipe(CourseModulesBlock, "CourseModulesBlock", {}, { "CourseModulesBlock.tsx": courseModules, "EducationBlocks.module.css": educationCSS }),
  },
  {
    id: "video-lesson-01",
    title: tr("Aula em vídeo"),
    category: "education",
    description:
      tr("Aula com o vídeo, a lista de capítulos logo abaixo dele (ao lado, na tela larga), que acompanha a leitura e leva a cada trecho, e a transcrição dividida em capítulos."),
    composition: "Video · Prose · TableOfContents · PageHeader",
    ...recipe(VideoLessonBlock, "VideoLessonBlock", {}, { "VideoLessonBlock.tsx": videoLesson, "EducationBlocks.module.css": educationCSS }),
  },
  {
    id: "inspiration-01",
    title: tr("Mural de inspiração"),
    category: "discovery",
    description:
      tr("Mural de fotos em colunas como Pinterest e Unsplash: alturas diferentes, filtro por tema, salvar com um toque e carregar mais no fim. Tab segue a ordem das fotos."),
    composition: "Masonry · Segmented · IconButton · Avatar",
    ...recipe(InspirationBlock, "InspirationBlock", {}, { "InspirationBlock.tsx": inspiration, "InspirationBlock.module.css": inspirationCSS }),
  },
  {
    id: "stay-search-01",
    title: tr("Busca de estadia"),
    category: "discovery",
    description:
      tr("Busca de hospedagem como Airbnb e Booking: pílulas de filtro com faixa de preço e gaveta de mais filtros, calendário com preço por noite, mapa com o preço de cada estadia e cartões com nota e total das noites escolhidas. Cartão e marcador se destacam juntos."),
    composition: "FilterBar · Calendar · D3Chart (geo) · EntityCard · Range · Drawer · Segmented · Checkbox",
    ...recipe(StaySearchBlock, "StaySearchBlock", {}, {
      "StaySearchBlock.tsx": staySearch,
      "StaySearchBlock.module.css": staySearchCSS,
      "neighborhoods.geojson.ts": neighborhoods,
    }),
  },
  {
    id: "bento-01",
    title: tr("Home de dados em bento"),
    category: "dashboards",
    description:
      tr("Página inicial de um site de dados em grade de 12 colunas: menu em pílula flutuante, destaque, número grande, três indicadores e análise. No Tema Vidro, os blocos e o menu ficam de vidro; no celular, uma coluna só."),
    composition: "Card · Hero · Stat · Sparkline · Segmented · Button · Badge",
    ...recipe(BentoBlock, "BentoBlock", {}, {
      "BentoBlock.tsx": bento,
      "BentoBlock.module.css": bentoCSS,
    }),
  },
  {
    id: "status-page-01",
    title: tr("Status do serviço"),
    category: "dashboards",
    description:
      tr("Página de status como as do GitHub e da Atlassian: resumo no topo, disponibilidade de 90 dias por sistema (30 ou 60 no celular), incidente em andamento com as atualizações e inscrição por e-mail para avisos."),
    composition: "UptimeBar · ActivityTimeline · Callout · PageHeader · Badge · Input · Button",
    ...recipe(StatusPageBlock, "StatusPageBlock", {}, { "StatusPageBlock.tsx": statusPage, "StatusPageBlock.module.css": statusPageCSS }),
  },
  ...(["inline", "drawer"] as const).map((presentation, index) => ({
    id: `conversation-0${index + 1}`,
    title: tr(presentation === "inline" ? "Perguntas sobre o projeto" : "Conversa em painel lateral"),
    category: "conversation",
    description: tr(presentation === "inline"
      ? "Conversa ao lado do contexto do projeto. Envio pode ser cancelado, e um erro preserva o rascunho para tentar de novo."
      : "A página do projeto continua visível; a conversa abre num painel lateral e devolve o foco ao botão quando fecha."),
    composition: "Message · MessageScroller · IntentComposer · Callout · Item · Badge · Drawer",
    ...recipe(ConversationExample, "ConversationExample", { presentation }, {
      "ConversationExample.tsx": conversationExample.replace(/from ['"]\.\.\/blocks\/ConversationBlock['"]/g, "from './ConversationBlock'"),
      "ConversationBlock.tsx": conversationBlock,
      "ConversationBlock.module.css": conversationCSS,
      "ConversationExample.module.css": conversationExampleCSS,
    }),
  })),
];
export type BlockEntry = (typeof blockRegistry)[number];
