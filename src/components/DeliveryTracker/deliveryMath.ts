import type { DeliveryCoordinate } from "../../contracts/delivery-tracker";

/** Distance in kilometres between two [longitude, latitude] points (haversine). */
export function distanceKm(a: DeliveryCoordinate, b: DeliveryCoordinate) {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const toDate = (value: Date | string | undefined) => {
  if (value === undefined) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

/**
 * SVG path of a line or outline, point by point through the projection. Areas are drawn this way and
 * not through geoPath because d3-geo reads a polygon on the sphere: an outline given counterclockwise
 * would fill the whole world instead of the park.
 */
export function projectedPath(
  points: readonly DeliveryCoordinate[],
  project: (point: DeliveryCoordinate) => [number, number] | null,
  closed: boolean,
) {
  const xy = points.map(project).filter((point): point is [number, number] => point !== null && Number.isFinite(point[0]) && Number.isFinite(point[1]));
  if (xy.length < (closed ? 3 : 2)) return "";
  const d = xy.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  return closed ? `${d}Z` : d;
}
