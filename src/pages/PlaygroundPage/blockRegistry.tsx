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
import { AccountHomeBlock } from "../../blocks/AccountHomeBlock";
import accountHome from "../../blocks/AccountHomeBlock.tsx?raw";
import accountHomeCSS from "../../blocks/AccountHomeBlock.module.css?raw";
import { IssuesBlock } from "../../blocks/IssuesBlock";
import issuesSrc from "../../blocks/IssuesBlock.tsx?raw";
import issuesCSS from "../../blocks/IssuesBlock.module.css?raw";
import { LessonBlock } from "../../blocks/LessonBlock";
import lessonSrc from "../../blocks/LessonBlock.tsx?raw";
import lessonCSS from "../../blocks/LessonBlock.module.css?raw";
import { FrontPageBlock } from "../../blocks/FrontPageBlock";
import frontPageSrc from "../../blocks/FrontPageBlock.tsx?raw";
import frontPageCSS from "../../blocks/FrontPageBlock.module.css?raw";
import { CafeHomeBlock } from "../../blocks/CafeHomeBlock";
import { StoreHomeBlock } from "../../blocks/StoreHomeBlock";
import { TravelHomeBlock } from "../../blocks/TravelHomeBlock";
import travelHomeSrc from "../../blocks/TravelHomeBlock.tsx?raw";
import travelHomeCSS from "../../blocks/TravelHomeBlock.module.css?raw";
import storeHomeSrc from "../../blocks/StoreHomeBlock.tsx?raw";
import storeHomeCSS from "../../blocks/StoreHomeBlock.module.css?raw";
import cafeHomeSrc from "../../blocks/CafeHomeBlock.tsx?raw";
import cafeHomeCSS from "../../blocks/CafeHomeBlock.module.css?raw";
import { AlbumBlock } from "../../blocks/AlbumBlock";
import album from "../../blocks/AlbumBlock.tsx?raw";
import albumCSS from "../../blocks/AlbumBlock.module.css?raw";
import { RaceBlock } from "../../blocks/RaceBlock";
import race from "../../blocks/RaceBlock.tsx?raw";
import raceCSS from "../../blocks/RaceBlock.module.css?raw";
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
import { CardBillBlock } from "../../blocks/CardBillBlock";
import cardBill from "../../blocks/CardBillBlock.tsx?raw";
import cardBillCSS from "../../blocks/CardBillBlock.module.css?raw";
import { InvestmentsBlock } from "../../blocks/InvestmentsBlock";
import investments from "../../blocks/InvestmentsBlock.tsx?raw";
import investmentsCSS from "../../blocks/InvestmentsBlock.module.css?raw";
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
import { OrderRatingBlock } from "../../blocks/OrderRatingBlock";
import orderRating from "../../blocks/OrderRatingBlock.tsx?raw";
import orderRatingCSS from "../../blocks/OrderRatingBlock.module.css?raw";
import { StayBlock } from "../../blocks/StayBlock";
import stay from "../../blocks/StayBlock.tsx?raw";
import stayCSS from "../../blocks/StayBlock.module.css?raw";
import { TripsBlock } from "../../blocks/TripsBlock";
import trips from "../../blocks/TripsBlock.tsx?raw";
import tripsCSS from "../../blocks/TripsBlock.module.css?raw";
import { CustomerBlock } from "../../blocks/CustomerBlock";
import customer from "../../blocks/CustomerBlock.tsx?raw";
import customerCSS from "../../blocks/CustomerBlock.module.css?raw";
import { RideHistoryBlock } from "../../blocks/RideHistoryBlock";
import rideHistory from "../../blocks/RideHistoryBlock.tsx?raw";
import rideHistoryCSS from "../../blocks/RideHistoryBlock.module.css?raw";
import { MyCoursesBlock } from "../../blocks/MyCoursesBlock";
import myCourses from "../../blocks/MyCoursesBlock.tsx?raw";
import { CoursePageBlock } from "../../blocks/CoursePageBlock";
import coursePage from "../../blocks/CoursePageBlock.tsx?raw";
import { ClassroomBlock } from "../../blocks/ClassroomBlock";
import classroom from "../../blocks/ClassroomBlock.tsx?raw";
import courseDataTS from "../../blocks/courseData.ts?raw";
import eLearningCSS from "../../blocks/ELearningBlocks.module.css?raw";
import schoolBarTSX from "../../blocks/SchoolBar.tsx?raw";
import { QuizBlock } from "../../blocks/QuizBlock";
import quiz from "../../blocks/QuizBlock.tsx?raw";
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
      tr("Ouvir uma playlist: reordenar faixas, curtir, ajustar o volume e controlar o tocador fixo no rodapé."),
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
      tr("Escolher imóveis um cartão por vez: arrastar para a direita marca visita, para a esquerda passa."),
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
      tr("Buscar imóveis no mapa de bairros: o raio sugere vizinhos, o toque decide quem entra e a lista responde."),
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
      tr("Seguir as visitas do dia no mapa: escolher uma parada no mapa ou na lista e marcar cada visita feita."),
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
      tr("Pedir imóveis em texto livre e corrigir nas etiquetas o que o assistente entendeu, sem recomeçar."),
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
      tr("Atender clientes: abrir uma conversa da lista, responder, resolver e reabrir no mesmo lugar."),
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
      tr("Marcar todos os horários em que pode visitar o imóvel e revisar o resumo por dia antes de enviar."),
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
      tr("Comprar numa loja: filtrar por categoria, pôr na sacola, mudar quantidades e ver frete e total."),
    composition: "PageHeader · Card · Drawer · Segmented · Button · IconButton · Badge · EmptyState",
    ...recipe(StoreBlock, "StoreBlock", {}, { "StoreBlock.tsx": store, "StoreBlock.module.css": storeCSS }),
  },
  {
    id: "checkout-01",
    title: tr("Checkout"),
    category: "store",
    description:
      tr("Pagar um pedido: conferir itens, frete e total e pagar com cartão ou Pix por QR Code."),
    composition: "PaymentCardInput · QRCode · NumberInput · Segmented · Button · PageHeader · Callout · ToastRegion",
    ...recipe(CheckoutBlock, "CheckoutBlock", {}, { "CheckoutBlock.tsx": checkout, "CheckoutBlock.module.css": checkoutCSS }),
  },
  {
    id: "product-page-01",
    title: tr("Página de produto"),
    category: "store",
    description:
      tr("Escolher um produto: ver as fotos, o preço em oferta, cor e tamanho, ler avaliações e pôr na sacola."),
    composition: "ImageGallery · VariantPicker · CompareSlider · Countdown · Rating · Tabs · Accordion · Button · Badge · Avatar · ToastRegion",
    ...recipe(ProductPageBlock, "ProductPageBlock", {}, { "ProductPageBlock.tsx": productPage, "ProductPageBlock.module.css": productPageCSS }),
  },
  {
    id: "seat-select-01",
    title: tr("Escolher assento"),
    category: "store",
    description:
      tr("Escolher o assento de cada passageiro no mapa do avião, com o preço de cada fileira e o total."),
    composition: "SeatMap · WizardStepper · Button · PageHeader · Callout",
    ...recipe(SeatSelectBlock, "SeatSelectBlock", {}, { "SeatSelectBlock.tsx": seatSelect, "SeatSelectBlock.module.css": seatSelectCSS }),
  },
  {
    id: "order-01",
    title: tr("Acompanhar pedido"),
    category: "store",
    description:
      tr("Acompanhar um pedido: as etapas da entrega, cada parada, o que veio no pacote e o aviso de chegada."),
    composition: "WizardStepper · ActivityTimeline · Item · Callout · PageHeader",
    ...recipe(OrderBlock, "OrderBlock", {}, {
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
    ...recipe(CustomerBlock, "CustomerBlock", {}, { "CustomerBlock.tsx": customer, "CustomerBlock.module.css": customerCSS }),
  },
  {
    id: "board-01",
    title: tr("Quadro de tarefas"),
    category: "productivity",
    featured: true,
    description:
      tr("Mover tarefas entre as etapas de um projeto arrastando os cartões, abrir detalhes e criar tarefa."),
    composition: "KanbanBoard · PageHeader · Drawer · Modal · AvatarGroup · Segmented · Input · Select · Badge",
    ...recipe(TaskBoardBlock, "TaskBoardBlock", {}, { "TaskBoardBlock.tsx": taskBoard, "TaskBoardBlock.module.css": taskBoardCSS }),
  },
  {
    id: "priorities-01",
    title: tr("Prioridades do trimestre"),
    category: "productivity",
    description:
      tr("Comparar ideias por impacto e esforço, abrir o motivo de cada uma e ver quando o trimestre estoura."),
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
      tr("Escolher um dia no calendário do mês, ver os compromissos e as horas ocupadas e marcar um novo."),
    composition: "Calendar · PageHeader · Item · Modal · EmptyState · Segmented · Input · Badge",
    ...recipe(AgendaBlock, "AgendaBlock", {}, { "AgendaBlock.tsx": agenda, "AgendaBlock.module.css": agendaCSS }),
  },
  {
    id: "dashboard-01",
    title: tr("Painel de projetos"),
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
        login: { centered: tr("Entrada centralizada"), split: tr("Entrada em duas colunas") },
        signup: { centered: tr("Cadastro centralizado"), split: tr("Cadastro em duas colunas") },
      }[screen][layout],
      category: "access",
      featured: screen === "login" && layout === "split",
      description: {
        login: { centered: tr("Entrar com e-mail e senha num formulário centralizado, com recuperação e código no mesmo fluxo."), split: tr("Entrar com e-mail e senha ou uma conta externa, com o formulário ao lado da apresentação.") },
        signup: { centered: tr("Criar uma conta num formulário centralizado, com a verificação por código no mesmo fluxo."), split: tr("Criar uma conta com o formulário ao lado da apresentação; no celular, só o formulário.") },
      }[screen][layout],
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
      tr("Recuperar a senha: informar o e-mail, digitar o código recebido e definir uma senha nova."),
    composition: "Input · Otp · Callout · Button",
    ...recipe(AccessPage, "AccessPage", { screen: "recover" as const }, accessFiles),
  },
  {
    id: "verify-01",
    title: tr("Verificação por código"),
    category: "access",
    featured: false,
    description:
      tr("Confirmar o acesso com um código de seis dígitos, ver o erro e pedir um novo código."),
    composition: "Otp · Button · Callout",
    ...recipe(AccessPage, "AccessPage", { screen: "otp" as const }, accessFiles),
  },
  {
    id: "setup-01",
    title: tr("Configuração guiada"),
    category: "account",
    featured: false,
    description:
      tr("Criar um espaço de trabalho em três etapas: nome, preferências de acesso e revisão."),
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
      tr("Analisar a audiência: escolher o período, o tipo de gráfico e as séries, e ler a tabela de dados."),
    composition: "AppShell · Sidebar · AreaChart · Select · Segmented · Switch",
    ...workspace("analytics"),
  },
  {
    id: "files-01",
    title: tr("Arquivos com pastas"),
    category: "productivity",
    description:
      tr("Navegar por pastas, marcar arquivos na tabela e agir sobre vários de uma vez."),
    composition: "TreeView · Table · BulkActionBar · Checkbox · Breadcrumb · Button · EmptyState",
    ...recipe(FilesBlock, "FilesBlock", {}, { "FilesBlock.tsx": files, "FilesBlock.module.css": filesCSS }),
  },
  {
    id: "roadmap-01",
    title: tr("Roadmap"),
    category: "productivity",
    description:
      tr("Acompanhar o trimestre no Gantt por área: responsáveis, marcos, dependências e o detalhe de cada item."),
    composition: "Gantt · Segmented · FilterBar · Drawer · Badge · ProgressBar · PageHeader · EmptyState",
    ...recipe(RoadmapBlock, "RoadmapBlock", {}, { "RoadmapBlock.tsx": roadmap, "RoadmapBlock.module.css": roadmapCSS }),
  },
  {
    id: "discussion-01",
    title: tr("Discussão"),
    category: "productivity",
    description:
      tr("Participar de uma discussão: comentar, responder, reagir, mencionar com @ e editar o título no lugar."),
    composition: "CommentThread · InlineEdit · Mentions · Reactions · EmojiPicker · AvatarGroup · Badge · Button",
    ...recipe(DiscussionBlock, "DiscussionBlock", {}, { "DiscussionBlock.tsx": discussion, "DiscussionBlock.module.css": discussionCSS }),
  },
  {
    id: "document-01",
    title: tr("Documento"),
    category: "productivity",
    description:
      tr("Escrever um documento em equipe: formatar o texto, usar / para títulos e listas e @ para mencionar."),
    composition: "RichTextEditor · SlashMenu · Mentions · AvatarGroup · Badge · Button",
    ...recipe(DocumentBlock, "DocumentBlock", {}, { "DocumentBlock.tsx": documentBlock, "DocumentBlock.module.css": documentCSS }),
  },
  {
    id: "account-setup-01",
    title: tr("Configurar conta"),
    category: "account",
    description:
      tr("Completar os primeiros passos de uma conta nova: perfil, equipe, pagamento, domínio e convites."),
    composition: "SetupChecklist · ProgressBar · Card · Button",
    ...recipe(AccountSetupBlock, "AccountSetupBlock", {}, { "AccountSetupBlock.tsx": accountSetup, "AccountSetupBlock.module.css": accountSetupCSS }),
  },
  {
    id: "bank-01",
    title: tr("Banco"),
    category: "dashboards",
    description:
      tr("Ver saldo, fatura e movimentações, ocultar os valores com um toque e transferir, pagar ou cobrar."),
    composition: "AppShell · MaskedValueGroup · MaskedValue · ProgressBar · ActivityItem · Card · Button",
    ...recipe(BankBlock, "BankBlock", {}, { "BankBlock.tsx": bank, "BankBlock.module.css": bankCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "account-home-01",
    title: tr("Conta"),
    category: "dashboards",
    description: tr("Ver o saldo da conta em número grande, agir com quatro botões e acompanhar a meta de economia."),
    composition: "MaskedValueGroup · MaskedValue · IconButton · ActivityItem · ProgressBar · Avatar · Card",
    ...recipe(AccountHomeBlock, "AccountHomeBlock", {}, { "AccountHomeBlock.tsx": accountHome, "AccountHomeBlock.module.css": accountHomeCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "issues-01",
    title: tr("Minhas tarefas"),
    category: "productivity",
    description: tr("Ver as tarefas do time agrupadas por status, buscar pela barra de comando e abrir uma ao lado."),
    composition: "AppShell · Sidebar · Kbd · Segmented · Avatar · Button · IconButton",
    ...recipe(IssuesBlock, "IssuesBlock", {}, { "IssuesBlock.tsx": issuesSrc, "IssuesBlock.module.css": issuesCSS }),
  },
  {
    id: "lesson-01",
    title: tr("Exercício de lição"),
    category: "education",
    description: tr("Ouvir uma frase, montar a resposta tocando nas palavras e saber na hora se acertou."),
    composition: "ProgressBar · Avatar · Button · IconButton",
    ...recipe(LessonBlock, "LessonBlock", {}, { "LessonBlock.tsx": lessonSrc, "LessonBlock.module.css": lessonCSS }),
  },
  {
    id: "front-01",
    title: tr("Capa de revista"),
    category: "content",
    description: tr("Ler a capa de uma revista: a matéria principal, as mais lidas numeradas e as últimas publicadas."),
    composition: "Toast",
    ...recipe(FrontPageBlock, "FrontPageBlock", {}, { "FrontPageBlock.tsx": frontPageSrc, "FrontPageBlock.module.css": frontPageCSS }),
  },
  {
    id: "cafe-home-01",
    title: tr("Início do café"),
    category: "store",
    description: tr("Pedir o café de sempre com um toque, ver o cartão de selos até o café grátis e escolher a loja de retirada."),
    composition: "Button · IconButton",
    ...recipe(CafeHomeBlock, "CafeHomeBlock", {}, { "CafeHomeBlock.tsx": cafeHomeSrc, "CafeHomeBlock.module.css": cafeHomeCSS }),
  },
  {
    id: "store-home-01",
    title: tr("Início da loja"),
    category: "store",
    description: tr("Ver a coleção da loja, entrar por categoria e pôr na sacola as peças novas da semana, cada uma com quem fez."),
    composition: "Button · IconButton · Toast",
    ...recipe(StoreHomeBlock, "StoreHomeBlock", {}, { "StoreHomeBlock.tsx": storeHomeSrc, "StoreHomeBlock.module.css": storeHomeCSS }),
  },
  {
    id: "travel-home-01",
    title: tr("Início da viagem"),
    category: "store",
    description: tr("Buscar hospedagem por lugar, datas e hóspedes, retomar a última busca e comparar estadias pela nota, pelo preço e pelo cancelamento."),
    composition: "Input · Button · IconButton · Toast",
    ...recipe(TravelHomeBlock, "TravelHomeBlock", {}, { "TravelHomeBlock.tsx": travelHomeSrc, "TravelHomeBlock.module.css": travelHomeCSS }),
  },
  {
    id: "album-01",
    title: tr("Álbum"),
    category: "media",
    description: tr("Abrir um álbum, tocar e ver a faixa atual marcada na lista e no player embaixo."),
    composition: "IconButton · MiniPlayer",
    ...recipe(AlbumBlock, "AlbumBlock", {}, { "AlbumBlock.tsx": album, "AlbumBlock.module.css": albumCSS }),
  },
  {
    id: "race-01",
    title: tr("Semana da prova"),
    category: "dashboards",
    description: tr("Ver quanto falta para a prova, o número de peito para levar e o treino que sobra na semana."),
    composition: "Countdown · Button · Stat · ProgressBar · Item · Card",
    ...recipe(RaceBlock, "RaceBlock", {}, { "RaceBlock.tsx": race, "RaceBlock.module.css": raceCSS }),
  },
  {
    id: "delivery-01",
    title: tr("Acompanhar entrega"),
    category: "store",
    description:
      tr("Acompanhar a entrega no mapa: o entregador, a previsão de chegada, a etapa atual e o pedido."),
    composition: "DeliveryTracker · D3Chart (geo) · Card · Avatar · Button",
    ...recipe(DeliveryBlock, "DeliveryBlock", {}, { "DeliveryBlock.tsx": delivery, "DeliveryBlock.module.css": deliveryCSS }),
  },
  {
    id: "order-rating-01",
    title: tr("Avaliar pedido"),
    category: "store",
    description:
      tr("Avaliar a comida e cada item do pedido, avaliar o entregador à parte e deixar uma observação."),
    composition: "Rating · ChipGroup · Chip · IconButton · Textarea · Avatar · Card · Badge · Button",
    ...recipe(OrderRatingBlock, "OrderRatingBlock", {}, { "OrderRatingBlock.tsx": orderRating, "OrderRatingBlock.module.css": orderRatingCSS }),
  },
  {
    id: "menu-item-01",
    title: tr("Item com adicionais"),
    category: "store",
    description:
      tr("Montar um item do cardápio: escolher os adicionais obrigatórios e extras, a quantidade e adicionar."),
    composition: "ModifierGroup · NumberInput · Textarea · StickyFooter · Callout · Skeleton · Button",
    ...recipe(MenuItemBlock, "MenuItemBlock", {}, { "MenuItemBlock.tsx": menuItem, "MenuItemBlock.module.css": menuItemCSS }),
  },
  {
    id: "menu-01",
    title: tr("Cardápio"),
    category: "store",
    description:
      tr("Navegar pelo cardápio de uma loja por categoria, buscar um prato e ver a sacola no rodapé."),
    composition: "TableOfContents · Input · EmptyState · Callout · Badge · IconButton · Skeleton · StickyFooter · Button",
    ...recipe(MenuBlock, "MenuBlock", {}, { "MenuBlock.tsx": menuBlock, "MenuBlock.module.css": menuBlockCSS }),
  },
  {
    id: "pix-01",
    title: tr("Pix"),
    category: "account",
    description:
      tr("Enviar um Pix: digitar a chave, conferir quem recebe, informar o valor e confirmar com senha."),
    composition: "AppShell · Input · PersonCell · NumberInput · MaskedValue · Textarea · KeyValueList · Segmented · Callout · Skeleton · Button",
    ...recipe(PixBlock, "PixBlock", {}, { "PixBlock.tsx": pix, "PixBlock.module.css": pixCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "pix-receipt-01",
    title: tr("Comprovante Pix"),
    category: "account",
    description:
      tr("Conferir o comprovante de um Pix: quem pagou, quem recebeu, valor, identificador e hora, e compartilhar."),
    composition: "Card · KeyValueList · Button",
    ...recipe(PixReceiptBlock, "PixReceiptBlock", {}, { "PixReceiptBlock.tsx": pixReceipt, "PixReceiptBlock.module.css": pixReceiptCSS }),
  },
  {
    id: "card-bill-01",
    title: tr("Fatura do cartão"),
    category: "account",
    description:
      tr("Ver a fatura do cartão por categoria, pagar o total ou o mínimo e bloquear o cartão."),
    composition: "IconButton · ProgressBar · Button · ActivityItem · Drawer · ChoiceCard",
    ...recipe(CardBillBlock, "CardBillBlock", {}, { "CardBillBlock.tsx": cardBill, "CardBillBlock.module.css": cardBillCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "investments-01",
    title: tr("Investimentos"),
    category: "account",
    description:
      tr("Acompanhar a carteira: o rendimento por período, a divisão por tipo e cada investimento, e investir mais."),
    composition: "IconButton · Segmented · Charts · Drawer · ChoiceCard · NumberInput · Button",
    ...recipe(InvestmentsBlock, "InvestmentsBlock", {}, { "InvestmentsBlock.tsx": investments, "InvestmentsBlock.module.css": investmentsCSS, "BankShell.tsx": bankShell }),
  },
  {
    id: "contract-01",
    title: tr("Assinar contrato"),
    category: "account",
    description:
      tr("Ler um contrato de aluguel, confirmar a leitura e assinar desenhando ou digitando o nome."),
    composition: "KeyValueList · Checkbox · SignaturePad · Callout · Button",
    ...recipe(ContractBlock, "ContractBlock", {}, { "ContractBlock.tsx": contract, "ContractBlock.module.css": contractCSS }),
  },
  {
    id: "focus-01",
    title: tr("Foco"),
    category: "productivity",
    description:
      tr("Começar uma sessão de foco ou pausa com timer, com a lista de tarefas do dia ao lado."),
    composition: "Timer · Segmented · Badge · Checkbox · Button",
    ...recipe(FocusBlock, "FocusBlock", {}, { "FocusBlock.tsx": focus, "FocusBlock.module.css": focusCSS }),
  },
  {
    id: "flight-search-01",
    title: tr("Busca de voos"),
    category: "discovery",
    description:
      tr("Buscar voos de ida: filtrar paradas e bagagem, comparar a tarifa de cada dia e ordenar pelo melhor."),
    composition: "FilterBar · Segmented · Select · Calendar · LineChart · EntityCard · Drawer · Checkbox · EmptyState",
    ...recipe(FlightSearchBlock, "FlightSearchBlock", {}, { "FlightSearchBlock.tsx": flightSearch, "FlightSearchBlock.module.css": flightSearchCSS }),
  },
  {
    id: "reviews-01",
    title: tr("Avaliações"),
    category: "store",
    description:
      tr("Ler as avaliações de um produto, filtrar por estrela ou compra verificada e ordenar."),
    composition: "Rating · FilterBar · Select · Badge · EmptyState · Button",
    ...recipe(ReviewsBlock, "ReviewsBlock", {}, { "ReviewsBlock.tsx": reviews, "ReviewsBlock.module.css": reviewsCSS }),
  },
  {
    id: "telehealth-01",
    title: tr("Teleconsulta"),
    category: "conversation",
    description:
      tr("Entrar numa teleconsulta: liberar câmera e microfone, esperar o profissional e falar por vídeo."),
    composition: "VideoCall · EmptyState · Callout · KeyValueList · Button",
    ...recipe(TelehealthBlock, "TelehealthBlock", {}, { "TelehealthBlock.tsx": telehealth, "TelehealthBlock.module.css": telehealthCSS }),
  },
  {
    id: "boarding-pass-01",
    title: tr("Cartão de embarque"),
    category: "account",
    description:
      tr("Mostrar o cartão de embarque: rota, portão, assento e o código para ler no portão."),
    composition: "Ticket · QRCode · Badge · Button",
    ...recipe(BoardingPassBlock, "BoardingPassBlock", {}, { "BoardingPassBlock.tsx": boardingPass, "BoardingPassBlock.module.css": boardingPassCSS }),
  },
  {
    id: "lab-results-01",
    title: tr("Resultado de exame"),
    category: "dashboards",
    description:
      tr("Ver o resultado de um exame com a faixa de referência, o histórico e o comentário do médico."),
    composition: "Item · Badge · ReferenceRange · D3Chart · Callout · EmptyState · Skeleton",
    ...recipe(LabResultsBlock, "LabResultsBlock", {}, { "LabResultsBlock.tsx": labResults, "LabResultsBlock.module.css": labResultsCSS }),
  },
  {
    id: "doctor-search-01",
    title: tr("Encontrar médico"),
    category: "discovery",
    description:
      tr("Encontrar um médico por especialidade e plano, comparar notas e horários e escolher um horário."),
    composition: "Combobox · ChipGroup · Card · Avatar · Badge · Chip · Segmented · KeyValueList · Callout · EmptyState",
    ...recipe(DoctorSearchBlock, "DoctorSearchBlock", {}, { "DoctorSearchBlock.tsx": doctorSearch, "DoctorSearchBlock.module.css": doctorSearchCSS }),
  },
  {
    id: "medications-01",
    title: tr("Remédios do dia"),
    category: "dashboards",
    description:
      tr("Marcar os remédios do dia como tomados ou pulados, ver a dose atrasada e pedir reposição."),
    composition: "Item · ProgressBar · Badge · Button · Card",
    ...recipe(MedicationsBlock, "MedicationsBlock", {}, { "MedicationsBlock.tsx": medications, "MedicationsBlock.module.css": medicationsCSS }),
  },
  {
    id: "health-goals-01",
    title: tr("Metas de saúde"),
    category: "dashboards",
    description:
      tr("Acompanhar passos, água, sono e minutos ativos contra a meta, contar água e ajustar cada meta."),
    composition: "Card · ProgressBar · Slider · Button · IconButton",
    ...recipe(HealthGoalsBlock, "HealthGoalsBlock", {}, { "HealthGoalsBlock.tsx": healthGoals, "HealthGoalsBlock.module.css": healthGoalsCSS }),
  },
  {
    id: "feed-01",
    title: tr("Feed de fotos"),
    category: "content",
    description:
      tr("Rolar um feed de fotos, curtir, salvar e comentar nos posts e descobrir quem seguir."),
    composition: "Card · Avatar · IconButton · CommentThread · Segmented · Button",
    ...recipe(FeedBlock, "FeedBlock", {}, { "FeedBlock.tsx": feed, "FeedBlock.module.css": feedCSS }),
  },
  {
    id: "profile-01",
    title: tr("Perfil com grade"),
    category: "content",
    description:
      tr("Ver um perfil público com as fotos em grade, seguir a pessoa ou mandar mensagem."),
    composition: "Avatar · Stat · Tabs · Button",
    ...recipe(ProfileBlock, "ProfileBlock", {}, { "ProfileBlock.tsx": profile, "ProfileBlock.module.css": profileCSS }),
  },
  {
    id: "notifications-01",
    title: tr("Notificações"),
    category: "content",
    description:
      tr("Ler as notificações agrupadas por data, filtrar menções, marcar como lidas e seguir de volta."),
    composition: "ActivityItem · Segmented · Button",
    ...recipe(NotificationsBlock, "NotificationsBlock", {}, { "NotificationsBlock.tsx": notifications, "NotificationsBlock.module.css": notificationsCSS }),
  },
  {
    id: "week-01",
    title: tr("Semana"),
    category: "productivity",
    description:
      tr("Ver a semana no calendário, mostrar ou esconder agendas, arrastar eventos e criar num horário vazio."),
    composition: "WeekCalendar · Checkbox · IconButton · Button",
    ...recipe(WeekBlock, "WeekBlock", {}, { "WeekBlock.tsx": week, "WeekBlock.module.css": weekCSS }),
  },
  {
    id: "spreadsheet-01",
    title: tr("Planilha"),
    category: "operations",
    description:
      tr("Editar uma planilha de compras célula a célula, filtrar, adicionar linhas e ver os totais."),
    composition: "DataGrid · Input · Badge · Button",
    ...recipe(SpreadsheetBlock, "SpreadsheetBlock", {}, { "SpreadsheetBlock.tsx": spreadsheet, "SpreadsheetBlock.module.css": spreadsheetCSS }),
  },
  {
    id: "deploy-01",
    title: tr("Deploy"),
    category: "operations",
    description:
      tr("Acompanhar um deploy: o estado, as etapas com duração, o log ao vivo e as variáveis de ambiente."),
    composition: "LogViewer · KeyValueEditor · Tabs · StatusDot · Badge · Button",
    ...recipe(DeployBlock, "DeployBlock", {}, { "DeployBlock.tsx": deploy, "DeployBlock.module.css": deployCSS }),
  },
  {
    id: "issue-01",
    title: tr("Issue"),
    category: "productivity",
    description:
      tr("Trabalhar numa issue: descrever com @menções, mudar estado, prioridade e prazo e comentar."),
    composition: "PropertyPicker · RichTextEditor · CommentThread",
    ...recipe(IssueBlock, "IssueBlock", {}, { "IssueBlock.tsx": issue, "IssueBlock.module.css": issueCSS }),
  },
  {
    id: "team-chat-01",
    title: tr("Chat de equipe"),
    category: "conversation",
    description:
      tr("Conversar com o time por canais: ver as não lidas, quem está online e escrever com formatação."),
    composition: "Message · MessageScroller · RichTextEditor · PresenceAvatars · Divider · Badge",
    ...recipe(TeamChatBlock, "TeamChatBlock", {}, { "TeamChatBlock.tsx": teamChat, "TeamChatBlock.module.css": teamChatCSS }),
  },
  {
    id: "ride-01",
    title: tr("Pedir corrida"),
    category: "discovery",
    description:
      tr("Pedir uma corrida no mapa: escolher o destino, comparar as opções, confirmar e ver o motorista chegar."),
    composition: "Drawer · ChoiceCard · Badge · Input · KeyValueList · Avatar · Skeleton · Spinner · Callout · Button",
    ...recipe(RideRequestBlock, "RideRequestBlock", {}, { "RideRequestBlock.tsx": rideRequest, "RideRequestBlock.module.css": rideRequestCSS }),
  },
  {
    id: "place-search-01",
    title: tr("Buscar endereço"),
    category: "discovery",
    description:
      tr("Escolher embarque e destino entre lugares salvos e recentes e ver a rota, a distância e o tempo."),
    composition: "Combobox · Item · IconButton · Button",
    ...recipe(PlaceSearchBlock, "PlaceSearchBlock", {}, { "PlaceSearchBlock.tsx": placeSearch, "PlaceSearchBlock.module.css": placeSearchCSS }),
  },
  {
    id: "ride-tracking-01",
    title: tr("Motorista a caminho"),
    category: "discovery",
    description:
      tr("Acompanhar o motorista a caminho: minutos até o embarque, carro, placa e o código para entrar."),
    composition: "Card · Avatar · Badge · KeyValueList · Callout · Button",
    ...recipe(RideTrackingBlock, "RideTrackingBlock", {}, { "RideTrackingBlock.tsx": rideTracking, "RideTrackingBlock.module.css": rideTrackingCSS }),
  },
  {
    id: "ride-rating-01",
    title: tr("Avaliar e dar gorjeta"),
    category: "discovery",
    description:
      tr("Avaliar o motorista com estrelas, escolher a gorjeta e conferir o recibo da corrida."),
    composition: "Rating · ChipGroup · Chip · NumberInput · Avatar · Card · Badge · Button",
    ...recipe(RideRatingBlock, "RideRatingBlock", {}, { "RideRatingBlock.tsx": rideRating, "RideRatingBlock.module.css": rideRatingCSS }),
  },
  {
    id: "ride-history-01",
    title: tr("Histórico de viagens"),
    category: "discovery",
    description:
      tr("Rever as viagens por mês, com o total gasto, e abrir uma para ver a rota, a tarifa e o recibo."),
    composition: "Item · Segmented · KeyValueList · Avatar · Badge · Button",
    ...recipe(RideHistoryBlock, "RideHistoryBlock", {}, { "RideHistoryBlock.tsx": rideHistory, "RideHistoryBlock.module.css": rideHistoryCSS }),
  },
  {
    id: "listing-01",
    title: tr("Anúncio do imóvel"),
    category: "discovery",
    description:
      tr("Avaliar um imóvel para alugar: fotos, quartos, o custo do mês somado e marcar a visita."),
    composition: "MediaGallery · PageHeader · KeyValueList · Badge · Card · StickyFooter · Drawer · Segmented · ChoiceCard · Callout · Button",
    ...recipe(ListingBlock, "ListingBlock", {}, { "ListingBlock.tsx": listing, "ListingBlock.module.css": listingCSS }),
  },
  {
    id: "mortgage-01",
    title: tr("Simular financiamento"),
    category: "discovery",
    description:
      tr("Simular um financiamento: preço, entrada, prazo e juros, com as parcelas e o saldo ano a ano."),
    composition: "NumberInput · Slider · Segmented · Stat · LineChart · Callout · Card · PageHeader",
    ...recipe(MortgageBlock, "MortgageBlock", {}, { "MortgageBlock.tsx": mortgage, "MortgageBlock.module.css": mortgageCSS }),
  },
  {
    id: "workout-01",
    title: tr("Treino em andamento"),
    category: "dashboards",
    description:
      tr("Acompanhar uma corrida ao vivo: tempo, distância e ritmo, marcar volta, pausar e encerrar."),
    composition: "Timer · IconButton · Badge · ProgressBar · Callout · Card · Button",
    ...recipe(WorkoutBlock, "WorkoutBlock", {}, { "WorkoutBlock.tsx": workout, "WorkoutBlock.module.css": workoutCSS }),
  },
  {
    id: "activity-01",
    title: tr("Atividade com mapa e parciais"),
    category: "dashboards",
    description:
      tr("Rever uma corrida gravada: o percurso no mapa, o ritmo de cada quilômetro, a altimetria e o ranking."),
    composition: "Stat · Card · Table · LineChart · Segmented · Avatar · Button",
    ...recipe(ActivityBlock, "ActivityBlock", {}, { "ActivityBlock.tsx": activity, "ActivityBlock.module.css": activityCSS }),
  },
  {
    id: "product-search-01",
    title: tr("Busca com filtros"),
    category: "store",
    description:
      tr("Filtrar os resultados de uma loja por estoque, frete, marca e preço e ordenar a grade de produtos."),
    composition: "FilterBar · Checkbox · Range · Select · EntityCard · EmptyState · Button",
    ...recipe(ProductSearchBlock, "ProductSearchBlock", {}, { "ProductSearchBlock.tsx": productSearch, "ProductSearchBlock.module.css": productSearchCSS }),
  },
  {
    id: "course-01",
    title: tr("Meus cursos"),
    category: "education",
    description:
      tr("Início de uma escola on-line para o aluno: a aula onde parou em destaque, com a foto, o tempo que falta e o progresso do curso, os cursos em andamento com quantas aulas faltam e o catálogo da escola filtrado por tema, com nota, aulas e preço. Os estados carregando e vazio vêm da prop state."),
    composition: "Topbar · ProgressBar · Badge · Button · ChipGroup · EntityCard · Rating · EmptyState · Skeleton · PageHeader",
    ...recipe(MyCoursesBlock, "MyCoursesBlock", {}, { "MyCoursesBlock.tsx": myCourses, "SchoolBar.tsx": schoolBarTSX, "courseData.ts": courseDataTS, "ELearningBlocks.module.css": eLearningCSS }),
  },
  {
    id: "quiz-01",
    title: tr("Teste do módulo"),
    category: "education",
    description:
      tr("Teste no fim de um módulo do curso: uma pergunta por vez, com a foto do passo de que ela fala e as respostas em cartões grandes. Conferir marca a resposta certa e a escolhida, e a barra de baixo diz se acertou e por quê. No fim, quantas acertou."),
    composition: "ChoiceCard · StickyFooter · Badge · ProgressBar · EmptyState · Button",
    ...recipe(QuizBlock, "QuizBlock", {}, { "QuizBlock.tsx": quiz, "EducationBlocks.module.css": educationCSS }),
  },
  {
    id: "modules-01",
    title: tr("Página do curso"),
    category: "education",
    description:
      tr("Página de venda de um curso: a capa com o vídeo de apresentação, a nota e quantos alunos, o que vai aprender, o conteúdo por módulos com as aulas grátis marcadas e a professora. Na tela larga o preço e Comprar ficam numa caixa de compra fixa ao lado; no celular, no rodapé."),
    composition: "Accordion · Rating · Avatar · Badge · Button · StickyFooter · PageHeader",
    ...recipe(CoursePageBlock, "CoursePageBlock", {}, { "CoursePageBlock.tsx": coursePage, "courseData.ts": courseDataTS, "ELearningBlocks.module.css": eLearningCSS }),
  },
  {
    id: "video-lesson-01",
    title: tr("Área do aluno"),
    category: "education",
    description:
      tr("Sala de aula do curso: o vídeo da aula em tamanho grande, a visão geral com a próxima aula e os materiais para baixar, e ao lado os módulos com as aulas, a atual marcada e as feitas com check. Concluir marca a aula e abre a próxima; o progresso do curso anda junto."),
    composition: "Topbar · Video · Tabs · Prose · ProgressBar · Badge · Button",
    ...recipe(ClassroomBlock, "ClassroomBlock", {}, { "ClassroomBlock.tsx": classroom, "SchoolBar.tsx": schoolBarTSX, "courseData.ts": courseDataTS, "ELearningBlocks.module.css": eLearningCSS }),
  },
  {
    id: "inspiration-01",
    title: tr("Mural de inspiração"),
    category: "discovery",
    description:
      tr("Explorar um mural de fotos em colunas, filtrar por tema, salvar com um toque e carregar mais."),
    composition: "Masonry · Segmented · IconButton · Avatar",
    ...recipe(InspirationBlock, "InspirationBlock", {}, { "InspirationBlock.tsx": inspiration, "InspirationBlock.module.css": inspirationCSS }),
  },
  {
    id: "stay-search-01",
    title: tr("Busca de estadia"),
    category: "discovery",
    description:
      tr("Buscar hospedagem por datas e preço, ver as estadias no mapa e comparar nota e total das noites."),
    composition: "FilterBar · Calendar · D3Chart (geo) · EntityCard · Range · Drawer · Segmented · Checkbox",
    ...recipe(StaySearchBlock, "StaySearchBlock", {}, {
      "StaySearchBlock.tsx": staySearch,
      "StaySearchBlock.module.css": staySearchCSS,
      "neighborhoods.geojson.ts": neighborhoods,
    }),
  },
  {
    id: "stay-01",
    title: tr("Anúncio da estadia"),
    category: "discovery",
    description:
      tr("Reservar uma estadia: ver as fotos e a casa, escolher as datas e os hóspedes e conferir o preço."),
    composition: "ImageGallery · Calendar · GuestPicker · Rating · Avatar · Card · Callout · StickyFooter · Button",
    ...recipe(StayBlock, "StayBlock", {}, { "StayBlock.tsx": stay, "StayBlock.module.css": stayCSS }),
  },
  {
    id: "trips-01",
    title: tr("Minhas viagens"),
    category: "discovery",
    description:
      tr("Ver as próximas viagens e as passadas, com o roteiro de cada dia, e avaliar uma estadia."),
    composition: "Segmented · Rating · Badge · Button",
    ...recipe(TripsBlock, "TripsBlock", {}, { "TripsBlock.tsx": trips, "TripsBlock.module.css": tripsCSS }),
  },
  {
    id: "bento-01",
    title: tr("Home de dados em bento"),
    category: "dashboards",
    description:
      tr("Ver os números de um site de dados numa grade bento: destaque, número grande, indicadores e análise."),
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
      tr("Ver se um serviço está no ar: disponibilidade de 90 dias por sistema, incidentes e aviso por e-mail."),
    composition: "UptimeBar · ActivityTimeline · Callout · PageHeader · Badge · Input · Button",
    ...recipe(StatusPageBlock, "StatusPageBlock", {}, { "StatusPageBlock.tsx": statusPage, "StatusPageBlock.module.css": statusPageCSS }),
  },
  ...(["inline", "drawer"] as const).map((presentation, index) => ({
    id: `conversation-0${index + 1}`,
    title: tr(presentation === "inline" ? "Perguntas sobre o projeto" : "Conversa em painel lateral"),
    category: "conversation",
    description: tr(presentation === "inline"
      ? "Conversar sobre um projeto com o contexto ao lado, cancelar um envio e manter o rascunho no erro."
      : "Abrir uma conversa num painel lateral sem sair da página do projeto e voltar ao botão ao fechar."),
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
