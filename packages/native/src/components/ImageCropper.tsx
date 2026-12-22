import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AccessibilityInfo, Image, PanResponder, Pressable, Text, View } from "react-native";
import type { AccessibilityActionEvent, GestureResponderEvent, LayoutChangeEvent, ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { CropArea, ImageCropperCoreProps, ImageCropperShape } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText } from "../primitives";

export type { CropArea, ImageCropperShape };
export interface ImageCropperProps extends ImageCropperCoreProps, Omit<ViewProps, "children"> {}

// Conta do recorte: cópia de src/components/ImageCropper/crop.ts (sem o canvas, que o RN não tem).
interface CropInput { naturalWidth: number; naturalHeight: number; aspect: number; zoom: number; centerX: number; centerY: number }
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
function cropSize(naturalWidth: number, naturalHeight: number, aspect: number, zoom: number) {
  const ratio = aspect > 0 ? aspect : 1;
  const base = naturalWidth / naturalHeight > ratio ? { width: naturalHeight * ratio, height: naturalHeight } : { width: naturalWidth, height: naturalWidth / ratio };
  const z = Math.max(zoom, 1e-6);
  return { width: Math.min(naturalWidth, base.width / z), height: Math.min(naturalHeight, base.height / z) };
}
function clampCenter(input: CropInput) {
  const { width, height } = cropSize(input.naturalWidth, input.naturalHeight, input.aspect, input.zoom);
  const halfX = width / input.naturalWidth / 2;
  const halfY = height / input.naturalHeight / 2;
  return { centerX: clamp(input.centerX, halfX, 1 - halfX), centerY: clamp(input.centerY, halfY, 1 - halfY) };
}
/** O recorte em pixels inteiros da imagem original, sempre dentro dela (o mesmo da web). */
export function getCropArea(input: CropInput): CropArea {
  const { width, height } = cropSize(input.naturalWidth, input.naturalHeight, input.aspect, input.zoom);
  const { centerX, centerY } = clampCenter(input);
  const w = Math.round(width);
  const h = Math.round(height);
  return {
    x: clamp(Math.round(centerX * input.naturalWidth - width / 2), 0, input.naturalWidth - w),
    y: clamp(Math.round(centerY * input.naturalHeight - height / 2), 0, input.naturalHeight - h),
    width: w,
    height: h,
  };
}
function imageLayout(input: CropInput) {
  const { width, height } = cropSize(input.naturalWidth, input.naturalHeight, input.aspect, input.zoom);
  const { centerX, centerY } = clampCenter(input);
  return {
    width: `${(input.naturalWidth / width) * 100}%` as const,
    height: `${(input.naturalHeight / height) * 100}%` as const,
    left: `${50 - ((centerX * input.naturalWidth) / width) * 100}%` as const,
    top: `${50 - ((centerY * input.naturalHeight) / height) * 100}%` as const,
  };
}

const ZOOM_STEP = 0.1;
const MOVE_STEP = 0.1;
const percent = (value: number) => `${Math.round(value * 100)}%`;
/** "Zoom 140%. Centro a 50% na horizontal e 50% na vertical.": o mesmo texto da web em português. */
export function cropStatus(zoom: number, centerX: number, centerY: number) {
  return `Zoom ${percent(zoom)}. Centro a ${percent(centerX)} na horizontal e ${percent(centerY)} na vertical.`;
}

/**
 * Recorte de foto de perfil: arrastar a foto com um dedo, pinça com dois, botões de 44 pt para zoom e
 * para recomeçar, e ações do leitor de tela (deslizar para cima e para baixo dá zoom; ações "mover"
 * andam a foto). O recorte sai em pixels da imagem original; quem gera o arquivo é o app.
 */
export function ImageCropper({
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
  label = "Recortar foto",
  style,
  ...rest
}: ImageCropperProps) {
  const t = useRefy();
  const ratio = aspect > 0 ? aspect : 1;
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [innerZoom, setInnerZoom] = useState(clamp(defaultZoom, minZoom, maxZoom));
  const zoom = clamp(zoomProp ?? innerZoom, minZoom, maxZoom);
  const [rawCenter, setRawCenter] = useState({ x: 0.5, y: 0.5 });
  const input = natural ? { naturalWidth: natural.width, naturalHeight: natural.height, aspect: ratio, zoom, centerX: rawCenter.x, centerY: rawCenter.y } : null;
  const center = input ? clampCenter(input) : { centerX: 0.5, centerY: 0.5 };
  const area = input ? getCropArea(input) : null;
  const layout = input ? imageLayout(input) : null;

  const latest = useRef({ zoom, center, area, natural, frame });
  latest.current = { zoom, center, area, natural, frame };
  const callbacks = useRef({ onCropChange, onCropComplete, onZoomChange });
  callbacks.current = { onCropChange, onCropComplete, onZoomChange };

  const setZoom = (next: number) => {
    const value = Number(clamp(next, minZoom, maxZoom).toFixed(3));
    if (value === latest.current.zoom) return value;
    if (zoomProp === undefined) setInnerZoom(value);
    callbacks.current.onZoomChange?.(value);
    return value;
  };
  const complete = (nextZoom = latest.current.zoom, nextCenter = latest.current.center) => {
    const size = latest.current.natural;
    if (!size) return;
    const input = { naturalWidth: size.width, naturalHeight: size.height, aspect: ratio, zoom: nextZoom, centerX: nextCenter.centerX, centerY: nextCenter.centerY };
    const fixed = clampCenter(input);
    callbacks.current.onCropComplete?.(getCropArea(input));
    AccessibilityInfo.announceForAccessibility(cropStatus(nextZoom, fixed.centerX, fixed.centerY));
  };
  const setZoomRef = useRef(setZoom);
  setZoomRef.current = setZoom;
  const completeRef = useRef(complete);
  completeRef.current = complete;

  const lastArea = useRef("");
  useEffect(() => {
    if (!area) return;
    const key = `${area.x},${area.y},${area.width},${area.height}`;
    if (key === lastArea.current) return;
    lastArea.current = key;
    callbacks.current.onCropChange?.(area);
  });

  // Um dedo arrasta a foto; dois dedos dão zoom pela distância entre eles.
  const pan = useMemo(() => {
    let start = { centerX: 0.5, centerY: 0.5, zoom: 1, distance: 0 };
    const distance = (event: GestureResponderEvent) => {
      const touches = event.nativeEvent.touches;
      return touches.length > 1 ? Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY) : 0;
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => latest.current.natural !== null,
      onMoveShouldSetPanResponder: () => latest.current.natural !== null,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (event) => {
        const { center: c, zoom: z } = latest.current;
        start = { centerX: c.centerX, centerY: c.centerY, zoom: z, distance: distance(event) };
      },
      onPanResponderMove: (event, gesture) => {
        const size = latest.current.natural;
        const box = latest.current.frame;
        if (!size || !box.width) return;
        let nextZoom = latest.current.zoom;
        const d = distance(event);
        if (d > 0) {
          if (start.distance === 0) start = { ...start, distance: d, zoom: latest.current.zoom };
          nextZoom = setZoomRef.current(start.zoom * (d / start.distance));
        }
        const crop = cropSize(size.width, size.height, ratio, nextZoom);
        setRawCenter({
          x: start.centerX - (gesture.dx / box.width) * (crop.width / size.width),
          y: start.centerY - (gesture.dy / box.height) * (crop.height / size.height),
        });
      },
      onPanResponderRelease: () => {
        setRawCenter({ x: latest.current.center.centerX, y: latest.current.center.centerY });
        completeRef.current();
      },
    });
  }, [ratio]);

  const step = (dx: number, dy: number) => {
    if (!natural) return;
    const crop = cropSize(natural.width, natural.height, ratio, zoom);
    const next = clampCenter({ naturalWidth: natural.width, naturalHeight: natural.height, aspect: ratio, zoom, centerX: center.centerX + dx * (crop.width / natural.width) * MOVE_STEP, centerY: center.centerY + dy * (crop.height / natural.height) * MOVE_STEP });
    setRawCenter({ x: next.centerX, y: next.centerY });
    complete(zoom, next);
  };
  const zoomBy = (delta: number) => { const value = setZoom(zoom + delta); complete(value, center); };
  const reset = () => {
    const value = setZoom(clamp(defaultZoom, minZoom, maxZoom));
    setRawCenter({ x: 0.5, y: 0.5 });
    complete(value, { centerX: 0.5, centerY: 0.5 });
  };
  // As ações "mover" andam a foto, como o arraste: mover para a direita leva a foto para a direita.
  const onAction = (event: AccessibilityActionEvent) => {
    switch (event.nativeEvent.actionName) {
      case "increment": return zoomBy(ZOOM_STEP);
      case "decrement": return zoomBy(-ZOOM_STEP);
      case "moveLeft": return step(1, 0);
      case "moveRight": return step(-1, 0);
      case "moveUp": return step(0, 1);
      case "moveDown": return step(0, -1);
      case "reset": return reset();
    }
  };

  const radius = shape === "circle" ? frame.width / 2 : t.pick<number>("--image-cropper-radius", "--radius-md", 10);
  const ink = t.pick<string>("--ink-1");
  const border = t.pick<string>("--image-cropper-border", "--legacy-white");
  const button = (accessibilityLabel: string, onPress: () => void, child: ReactNode, disabled = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: t.pick<string>("--line"), backgroundColor: t.pick<string>("--surface"), opacity: disabled ? 0.45 : pressed ? 0.7 : 1 })}
    >
      {child}
    </Pressable>
  );
  const icon = (d: string) => (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d={d} /></Svg>
  );
  const picture = (key: string) => (
    <Image
      key={key}
      source={{ uri: src }}
      accessibilityIgnoresInvertColors
      resizeMode="stretch"
      onLoad={key === "main" ? (event) => {
        const source = event.nativeEvent.source;
        if (!source?.width || !source?.height) return;
        setNatural({ width: source.width, height: source.height });
        callbacks.current.onCropComplete?.(getCropArea({ naturalWidth: source.width, naturalHeight: source.height, aspect: ratio, zoom, centerX: 0.5, centerY: 0.5 }));
      } : undefined}
      style={{ position: "absolute", ...(layout ?? { width: "100%", height: "100%", left: 0, top: 0 }), opacity: layout ? 1 : 0 }}
    />
  );

  return (
    <View {...rest} style={[{ width: "100%", maxWidth: t.pick<number>("--image-cropper-size", 320), gap: 12 }, style]}>
      <View
        {...pan.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityHint="Deslize para cima ou para baixo para o zoom; use as ações para mover a foto."
        accessibilityValue={{ text: cropStatus(zoom, center.centerX, center.centerY) }}
        accessibilityActions={[
          { name: "increment", label: "Aumentar zoom" },
          { name: "decrement", label: "Diminuir zoom" },
          { name: "moveLeft", label: "Mover para a esquerda" },
          { name: "moveRight", label: "Mover para a direita" },
          { name: "moveUp", label: "Mover para cima" },
          { name: "moveDown", label: "Mover para baixo" },
          { name: "reset", label: "Recomeçar" },
        ]}
        onAccessibilityAction={onAction}
        onLayout={(event: LayoutChangeEvent) => setFrame({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}
        style={{ width: "100%", minHeight: 160, aspectRatio: ratio, overflow: "hidden", borderRadius: radius, backgroundColor: t.pick<string>("--surface-2", "--surface-container-high"), borderWidth: 2, borderColor: border }}
      >
        {picture("main")}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {button("Diminuir zoom", () => zoomBy(-ZOOM_STEP), icon("M5 12h14"), !natural || zoom <= minZoom)}
        <Text accessibilityElementsHidden importantForAccessibility="no" style={[baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-1", weight: "--weight-semi" }), { minWidth: 48, textAlign: "center" }]}>{percent(zoom)}</Text>
        {button("Aumentar zoom", () => zoomBy(ZOOM_STEP), icon("M12 5v14M5 12h14"), !natural || zoom >= maxZoom)}
        {button("Recomeçar", reset, icon("M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"), !natural)}
        {preview && (
          <View accessible accessibilityRole="image" accessibilityLabel="Prévia" style={{ marginLeft: "auto", width: 56, aspectRatio: ratio, overflow: "hidden", borderRadius: shape === "circle" ? 28 : t.pick<number>("--radius-sm", 6), backgroundColor: t.pick<string>("--surface-2") }}>
            {picture("preview")}
          </View>
        )}
      </View>
    </View>
  );
}
