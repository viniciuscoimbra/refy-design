// Conta do recorte, sem React e sem DOM (menos `cropImage`, que usa um canvas). O teste importa daqui.
import type { CropArea } from "../../contracts/image-cropper";

export type { CropArea };

/** What the cropper knows about the image and the frame. `centerX`/`centerY` go from 0 to 1 across the image. */
export interface CropInput {
  naturalWidth: number;
  naturalHeight: number;
  aspect: number;
  zoom: number;
  centerX: number;
  centerY: number;
}

/** The largest rectangle with the crop aspect that fits in the image: the crop at zoom 1. */
export function baseCropSize(naturalWidth: number, naturalHeight: number, aspect: number) {
  const ratio = aspect > 0 ? aspect : 1;
  return naturalWidth / naturalHeight > ratio
    ? { width: naturalHeight * ratio, height: naturalHeight }
    : { width: naturalWidth, height: naturalWidth / ratio };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Size of the crop at a zoom, in image pixels (not rounded). */
export function cropSize(naturalWidth: number, naturalHeight: number, aspect: number, zoom: number) {
  const base = baseCropSize(naturalWidth, naturalHeight, aspect);
  const z = Math.max(zoom, 1e-6);
  return { width: Math.min(naturalWidth, base.width / z), height: Math.min(naturalHeight, base.height / z) };
}

/** Keeps the center where the crop still covers only image: the frame never shows an empty edge. */
export function clampCenter(input: CropInput): { centerX: number; centerY: number } {
  const { width, height } = cropSize(input.naturalWidth, input.naturalHeight, input.aspect, input.zoom);
  const halfX = width / input.naturalWidth / 2;
  const halfY = height / input.naturalHeight / 2;
  return { centerX: clamp(input.centerX, halfX, 1 - halfX), centerY: clamp(input.centerY, halfY, 1 - halfY) };
}

/** The crop area in whole image pixels, always inside the image. */
export function getCropArea(input: CropInput): CropArea {
  const { width, height } = cropSize(input.naturalWidth, input.naturalHeight, input.aspect, input.zoom);
  const { centerX, centerY } = clampCenter(input);
  const w = Math.round(width);
  const h = Math.round(height);
  const x = clamp(Math.round(centerX * input.naturalWidth - width / 2), 0, input.naturalWidth - w);
  const y = clamp(Math.round(centerY * input.naturalHeight - height / 2), 0, input.naturalHeight - h);
  return { x, y, width: w, height: h };
}

/**
 * Where the image sits inside the frame, as percentages of the frame: no measuring needed, the
 * frame can change size and the image follows.
 */
export function imageLayout(input: CropInput) {
  const { width, height } = cropSize(input.naturalWidth, input.naturalHeight, input.aspect, input.zoom);
  const { centerX, centerY } = clampCenter(input);
  return {
    width: (input.naturalWidth / width) * 100,
    height: (input.naturalHeight / height) * 100,
    left: 50 - ((centerX * input.naturalWidth) / width) * 100,
    top: 50 - ((centerY * input.naturalHeight) / height) * 100,
  };
}

/** Options for `cropImage` and `cropImageToDataURL`. */
export interface CropImageOptions {
  /** File type. Default "image/png", which keeps the corners transparent with `shape: "circle"`. */
  type?: string;
  /** Quality from 0 to 1, for "image/jpeg" and "image/webp". */
  quality?: number;
  /** Width of the result in pixels; the height follows the crop. Default: the crop width. */
  width?: number;
  /** "circle" clears what is outside the circle (transparent in PNG and WebP). Default "rect". */
  shape?: "circle" | "rect";
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });
}

async function drawCrop(source: CanvasImageSource | string, area: CropArea, options: CropImageOptions) {
  const image = typeof source === "string" ? await loadImage(source) : source;
  const width = Math.max(1, Math.round(options.width ?? area.width));
  const height = Math.max(1, Math.round((width * area.height) / area.width));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is not available");
  if (options.shape === "circle") {
    context.beginPath();
    context.ellipse(width / 2, height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
    context.clip();
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, width, height);
  return canvas;
}

/**
 * Makes the cropped image as a Blob, ready to upload. Takes the image element or its URL and the
 * area from `onCropComplete`. Runs in the browser; the image must be same-origin or allow CORS.
 */
export async function cropImage(source: CanvasImageSource | string, area: CropArea, options: CropImageOptions = {}): Promise<Blob> {
  const canvas = await drawCrop(source, area, options);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not encode the image"))), options.type ?? "image/png", options.quality),
  );
}

/** The same as `cropImage`, as a data URL, for an `<img>` preview. */
export async function cropImageToDataURL(source: CanvasImageSource | string, area: CropArea, options: CropImageOptions = {}): Promise<string> {
  const canvas = await drawCrop(source, area, options);
  return canvas.toDataURL(options.type ?? "image/png", options.quality);
}
