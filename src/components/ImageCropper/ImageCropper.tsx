"use client";
import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import type { CropArea, ImageCropperCoreProps, ImageCropperShape } from "../../contracts/image-cropper";
import { cn } from "../../lib/cn";
import { useComponentMessages, useLocale } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
import { Slider } from "../Slider";
import { clampCenter, cropSize, getCropArea, imageLayout } from "./crop";
import styles from "./ImageCropper.module.css";

export type { CropArea, ImageCropperShape };

/** Props for the ImageCropper component. */
export interface ImageCropperProps extends ImageCropperCoreProps, Omit<HTMLAttributes<HTMLDivElement>, "children"> {}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const ZOOM_STEP = 0.1;
const SETTLE_MS = 300;
const ANNOUNCE_MS = 600;

/**
 * ImageCropper: recorte de foto de perfil. A pessoa arrasta a foto dentro da moldura (redonda ou
 * retangular, na proporção de `aspect`), dá zoom pelo Slider, pela roda do mouse ou com pinça, e usa
 * o teclado inteiro: setas movem, +/- e PageUp/PageDown dão zoom, Home volta ao começo. O recorte sai
 * em pixels da imagem original (`onCropChange` a cada passo, `onCropComplete` no fim do gesto) e
 * `cropImage` gera o arquivo. Zoom e posição são anunciados de forma resumida numa região viva.
 */
export const ImageCropper = forwardRef<HTMLDivElement, ImageCropperProps>(function ImageCropper(
  {
    src,
    aspect = 1,
    shape = "circle",
    zoom: zoomProp,
    defaultZoom = 1,
    minZoom = 1,
    maxZoom = 3,
    onZoomChange,
    onCropChange,
    onCropComplete,
    preview = false,
    label,
    className,
    style,
    ...rest
  },
  ref,
) {
  const m = useComponentMessages("imageCropper", enMessages.imageCropper);
  const locale = useLocale();
  const percent = useMemo(() => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }), [locale]);
  const helpId = useId();
  const frameRef = useRef<HTMLDivElement>(null);
  const ratio = aspect > 0 ? aspect : 1;
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);
  const [innerZoom, setInnerZoom] = useState(clamp(defaultZoom, minZoom, maxZoom));
  const zoom = clamp(zoomProp ?? innerZoom, minZoom, maxZoom);
  const [rawCenter, setRawCenter] = useState({ x: 0.5, y: 0.5 });
  const [announcement, setAnnouncement] = useState("");
  const [dragging, setDragging] = useState(false);

  const input = natural ? { naturalWidth: natural.width, naturalHeight: natural.height, aspect: ratio, zoom, centerX: rawCenter.x, centerY: rawCenter.y } : null;
  const center = input ? clampCenter(input) : { centerX: 0.5, centerY: 0.5 };
  const area = input ? getCropArea(input) : null;
  const layout = input ? imageLayout(input) : null;

  // O último estado para os temporizadores e os ouvintes nativos (roda), sem recriá-los a cada render.
  const latest = useRef({ zoom, center, area, natural });
  latest.current = { zoom, center, area, natural };
  const callbacks = useRef({ onCropChange, onCropComplete, onZoomChange });
  callbacks.current = { onCropChange, onCropComplete, onZoomChange };
  const settleTimer = useRef<number | undefined>(undefined);
  const announceTimer = useRef<number | undefined>(undefined);

  const settle = (immediate = false) => {
    window.clearTimeout(settleTimer.current);
    const fire = () => { const current = latest.current.area; if (current) callbacks.current.onCropComplete?.(current); };
    if (immediate) fire();
    else settleTimer.current = window.setTimeout(fire, SETTLE_MS);
    window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => {
      const { zoom: z, center: c } = latest.current;
      setAnnouncement(m.status(percent.format(z), percent.format(c.centerX), percent.format(c.centerY)));
    }, ANNOUNCE_MS);
  };
  useEffect(() => () => { window.clearTimeout(settleTimer.current); window.clearTimeout(announceTimer.current); }, []);

  const setZoom = (next: number) => {
    const value = Number(clamp(next, minZoom, maxZoom).toFixed(3));
    if (value === latest.current.zoom) return;
    if (zoomProp === undefined) setInnerZoom(value);
    callbacks.current.onZoomChange?.(value);
  };
  const setCenter = (x: number, y: number) => setRawCenter({ x, y });

  // Cada mudança do recorte vai para `onCropChange`, uma vez por área nova.
  const lastArea = useRef("");
  useEffect(() => {
    if (!area) return;
    const key = `${area.x},${area.y},${area.width},${area.height}`;
    if (key === lastArea.current) return;
    lastArea.current = key;
    callbacks.current.onCropChange?.(area);
  });

  // Imagem nova: volta ao centro e espera carregar de novo.
  const shownSrc = useRef(src);
  useEffect(() => {
    if (shownSrc.current === src) return;
    shownSrc.current = src;
    setNatural(null);
    setRawCenter({ x: 0.5, y: 0.5 });
  }, [src]);

  // A roda do React é passiva: sem preventDefault a página rolaria junto. O ouvinte nativo pode impedir.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const onWheel = (event: WheelEvent) => {
      if (!latest.current.natural) return;
      event.preventDefault();
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      setZoomRef.current(latest.current.zoom * Math.exp(-delta * 0.0015));
      settleRef.current();
    };
    frame.addEventListener("wheel", onWheel, { passive: false });
    return () => frame.removeEventListener("wheel", onWheel);
  }, []);
  const setZoomRef = useRef(setZoom);
  setZoomRef.current = setZoom;
  const settleRef = useRef(() => settle());
  settleRef.current = () => settle();

  // Arraste com um dedo ou mouse; pinça com dois dedos.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ x: number; y: number; centerX: number; centerY: number; distance: number; zoom: number } | null>(null);
  const startGesture = () => {
    const points = [...pointers.current.values()];
    const mid = points.reduce((acc, p) => ({ x: acc.x + p.x / points.length, y: acc.y + p.y / points.length }), { x: 0, y: 0 });
    const distance = points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0;
    const { center: c, zoom: z } = latest.current;
    gesture.current = { x: mid.x, y: mid.y, centerX: c.centerX, centerY: c.centerY, distance, zoom: z };
  };
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!natural || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    setDragging(true);
    startGesture();
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId) || !gesture.current || !natural) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointers.current.values()];
    const mid = points.reduce((acc, p) => ({ x: acc.x + p.x / points.length, y: acc.y + p.y / points.length }), { x: 0, y: 0 });
    const g = gesture.current;
    let nextZoom = g.zoom;
    if (points.length > 1 && g.distance > 0) {
      nextZoom = clamp(g.zoom * (Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) / g.distance), minZoom, maxZoom);
      setZoom(nextZoom);
    }
    // Um pixel na tela vale (largura do recorte / largura da moldura) pixels da imagem.
    const rect = event.currentTarget.getBoundingClientRect();
    const crop = cropSize(natural.width, natural.height, ratio, nextZoom);
    setCenter(
      g.centerX - ((mid.x - g.x) / rect.width) * (crop.width / natural.width),
      g.centerY - ((mid.y - g.y) / rect.height) * (crop.height / natural.height),
    );
  };
  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(event.pointerId)) return;
    if (pointers.current.size > 0) { startGesture(); return; }
    gesture.current = null;
    setDragging(false);
    // Grava o centro já ajustado: o próximo gesto parte do que se vê.
    setRawCenter({ x: latest.current.center.centerX, y: latest.current.center.centerY });
    settle(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!natural) return;
    const crop = cropSize(natural.width, natural.height, ratio, zoom);
    const stepX = (crop.width / natural.width) * (event.shiftKey ? 0.2 : 0.05);
    const stepY = (crop.height / natural.height) * (event.shiftKey ? 0.2 : 0.05);
    // As setas movem a foto, como o arraste: seta para a direita leva a foto para a direita.
    const moves: Record<string, [number, number]> = { ArrowLeft: [stepX, 0], ArrowRight: [-stepX, 0], ArrowUp: [0, stepY], ArrowDown: [0, -stepY] };
    if (moves[event.key]) {
      const [dx, dy] = moves[event.key];
      setCenter(center.centerX + dx, center.centerY + dy);
    } else if (event.key === "+" || event.key === "=" || event.key === "PageUp") {
      setZoom(zoom + ZOOM_STEP);
    } else if (event.key === "-" || event.key === "_" || event.key === "PageDown") {
      setZoom(zoom - ZOOM_STEP);
    } else if (event.key === "Home") {
      setZoom(clamp(defaultZoom, minZoom, maxZoom));
      setCenter(0.5, 0.5);
    } else return;
    event.preventDefault();
    settle();
  };

  const imageStyle: CSSProperties | undefined = layout
    ? { width: `${layout.width}%`, height: `${layout.height}%`, left: `${layout.left}%`, top: `${layout.top}%` }
    : undefined;

  return (
    <div ref={ref} className={cn(styles.cropper, preview && styles.withPreview, className)} style={{ "--image-cropper-aspect": String(ratio), ...style } as CSSProperties} {...rest}>
      <div className={styles.main}>
        <div
          ref={frameRef}
          role="application"
          aria-roledescription={m.roleDescription}
          aria-label={label ?? m.label}
          aria-describedby={helpId}
          aria-busy={!natural || undefined}
          tabIndex={0}
          className={cn(styles.frame, dragging && styles.dragging)}
          data-shape={shape}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onKeyDown={onKeyDown}
        >
          <img
            className={styles.image}
            src={src}
            alt=""
            draggable={false}
            style={imageStyle ?? { opacity: 0 }}
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              if (!naturalWidth || !naturalHeight) return;
              setNatural({ width: naturalWidth, height: naturalHeight });
              const first = getCropArea({ naturalWidth, naturalHeight, aspect: ratio, zoom, centerX: 0.5, centerY: 0.5 });
              callbacks.current.onCropComplete?.(first);
            }}
          />
          <span className={styles.mask} aria-hidden="true" />
        </div>
        <Slider
          className={styles.zoom}
          label={m.zoom}
          min={minZoom}
          max={maxZoom}
          step={0.01}
          value={zoom}
          onChange={(value) => { setZoom(value); settle(); }}
          formatValue={(value) => percent.format(value)}
          disabled={!natural}
        />
        <p id={helpId} className={styles.help}>{m.instructions}</p>
      </div>
      {preview && (
        <div className={styles.previewBox}>
          <div className={styles.preview} data-shape={shape} role="img" aria-label={m.preview}>
            <img className={styles.image} src={src} alt="" draggable={false} style={imageStyle ?? { opacity: 0 }} />
          </div>
          <span className={styles.previewLabel} aria-hidden="true">{m.preview}</span>
        </div>
      )}
      <span className={styles.live} aria-live="polite" aria-atomic="true">{announcement}</span>
    </div>
  );
});
