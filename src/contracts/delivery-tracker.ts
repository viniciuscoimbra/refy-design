// Contrato do DeliveryTracker (curadoria lote 5, 20/12/2026): acompanhamento de entrega com etapas,
// previsão de chegada e mapa opcional, como nos apps de comida e encomendas. Sem rede: coordenadas e
// rota chegam por prop. Web e Mobile implementam o mesmo contrato.

/** Ids that get a ready-made label when a stage has no `label`. Any other id works with its own label. */
export type DeliveryStageId = "placed" | "preparing" | "out-for-delivery" | "arriving" | "delivered";

/** One stage of the delivery, such as "Order placed" or "Out for delivery". */
export interface DeliveryStage {
  /** Id used by `current`. The ids in `DeliveryStageId` get a translated label when `label` is empty. */
  id: string;
  /** Text of the stage. Default: the ready-made label of a known id, or the id itself. */
  label?: string;
  /** When the stage happened. Shown as the hour in the page language. Leave empty for stages still ahead. */
  time?: Date | string;
}

/** State of the whole delivery. "active" is on schedule. */
export type DeliveryTrackerStatus = "active" | "delayed" | "cancelled" | "delivered";

/** Arrival window, such as "between 7:40 and 7:50 PM". */
export interface DeliveryEta {
  /** Earliest arrival time. */
  from: Date | string;
  /** Latest arrival time. */
  to: Date | string;
}

/** A point on the map as [longitude, latitude], in degrees. */
export type DeliveryCoordinate = [number, number];

/** Kind of a map area, which picks its fill: green for a park, blue for water, a darker block for a building. */
export type DeliveryAreaKind = "park" | "water" | "building";

/** An area drawn under the streets, such as a park or a lake. */
export interface DeliveryArea {
  /** Outline of the area, in order. The last point joins the first. */
  shape: DeliveryCoordinate[];
  /** What the area is. Default "building". */
  kind?: DeliveryAreaKind;
}

/** What the map shows. Everything comes from props; the component never fetches tiles or routes. */
export interface DeliveryMapData {
  /** Where the order goes. */
  destination: DeliveryCoordinate;
  /** Where the courier is now. Hidden once the order is delivered or cancelled. */
  courier?: DeliveryCoordinate;
  /** Path from the store to the destination, drawn as a line. */
  route?: DeliveryCoordinate[];
  /** Streets drawn under the route, each one a line of coordinates. They do not change the framing, which follows the route and the markers. */
  streets?: DeliveryCoordinate[][];
  /** Areas drawn under the streets, such as parks and water. They do not change the framing either. */
  areas?: DeliveryArea[];
  /** Name of the destination read by screen readers, such as the street address. Default "Destination". */
  destinationLabel?: string;
  /** Name of the courier read by screen readers, such as their first name. Default "Courier". */
  courierLabel?: string;
}

/** Marker of the map that was pressed. */
export type DeliveryMarker = "courier" | "destination";

/** Props for the DeliveryTracker component. */
export interface DeliveryTrackerCoreProps {
  /** The stages, in order. */
  stages: DeliveryStage[];
  /** Id of the stage the delivery is in now. A change is announced once to screen readers. */
  current: string;
  /** State of the delivery. "delivered" closes every stage and hides the courier; "cancelled" stops at the stage reached. Default "active". */
  status?: DeliveryTrackerStatus;
  /** Arrival window. Shown while the order is on its way, also when it is delayed. */
  eta?: DeliveryEta;
  /** Short reason shown under the headline, such as why it is late or cancelled. */
  note?: string;
  /** Map with the courier and the destination. Without it there is no map. */
  map?: DeliveryMapData;
  /** Called when a map marker is pressed. */
  onMarkerSelect?: (marker: DeliveryMarker) => void;
  /** Accessible name of the tracker. Default "Delivery tracking". */
  label?: string;
  /** BCP 47 tag for hours and distances. Default: the page language. */
  locale?: string;
  /** IANA time zone of the hours, such as "America/Sao_Paulo". Default: the device zone. */
  timeZone?: string;
  /** `Intl.DateTimeFormat` options for the time of each stage, such as `{ day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }` for a delivery over several days. Default: hour and minute. */
  stageTimeFormat?: Intl.DateTimeFormatOptions;
}
