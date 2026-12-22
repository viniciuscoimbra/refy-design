// Contrato do ImageCropper (curadoria lote 6, 20/12/2026): recortar a foto de perfil com arraste, zoom e teclado.
// Web e Mobile implementam o mesmo contrato; o Mobile não gera a imagem recortada (DIVERGENCIAS.md).

export type ImageCropperShape = "circle" | "rect";

/** The cropped region, in pixels of the original image. */
export interface CropArea {
  /** Left edge, in image pixels. */
  x: number;
  /** Top edge, in image pixels. */
  y: number;
  /** Width, in image pixels. */
  width: number;
  /** Height, in image pixels. */
  height: number;
}

/** Props for the ImageCropper component. */
export interface ImageCropperCoreProps {
  /** Image to crop. To make a file with `cropImage`, it must come from the same origin or allow CORS. */
  src: string;
  /** Width divided by height of the crop. Default 1 (square). */
  aspect?: number;
  /** "circle" shows a round frame, as for profile photos; "rect" a rectangle. The crop area is a rectangle either way. Default "circle". */
  shape?: ImageCropperShape;
  /** Zoom, where 1 fits the image to the frame. Use with `onZoomChange`. */
  zoom?: number;
  /** Starting zoom when `zoom` is not controlled. Default 1. */
  defaultZoom?: number;
  /** Smallest zoom. Default 1. */
  minZoom?: number;
  /** Largest zoom. Default 3. */
  maxZoom?: number;
  /** Called when the zoom changes, by the slider, the wheel, a pinch or the keyboard. */
  onZoomChange?: (zoom: number) => void;
  /** Called on every move and zoom with the crop area. */
  onCropChange?: (area: CropArea) => void;
  /** Called when a gesture or key press ends, and once when the image loads, with the crop area. */
  onCropComplete?: (area: CropArea) => void;
  /** Shows a small preview of the result beside the frame, in the same shape. Default `false`. */
  preview?: boolean;
  /** Accessible name of the crop area. Default from the locale messages ("Crop photo"). */
  label?: string;
}
