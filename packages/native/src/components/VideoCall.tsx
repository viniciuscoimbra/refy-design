import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { VideoCallCoreProps, VideoCallParticipantBase, VideoCallState } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { baseText, renderText } from "../primitives";
import { Avatar } from "./Avatar";

export type { VideoCallParticipantBase, VideoCallState };
/**
 * No celular a pessoa vem só com `video` (o nó do SDK da chamada, ex.: RTCView); não existe `stream`.
 * O refy não transmite vídeo.
 */
export interface VideoCallProps extends VideoCallCoreProps<VideoCallParticipantBase>, Omit<ViewProps, "children"> {}

// Os mesmos textos da web em português (src/lib/messages/pt.ts, videoCall).
const text = {
  label: "Chamada de vídeo",
  controls: "Controles da chamada",
  microphone: "Microfone",
  camera: "Câmera",
  switchCamera: "Trocar câmera",
  settings: "Configurações",
  leave: "Sair",
  leaveCall: "Sair da chamada",
  you: (name: string) => `${name} (você)`,
  micOff: "Microfone desligado",
  cameraOff: "Câmera desligada",
  waiting: "A outra pessoa ainda não entrou",
  reconnecting: "A conexão caiu. Reconectando…",
  ended: "Chamada encerrada",
};

const paths = {
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3",
  micOff: "M15 9.3V6a3 3 0 0 0-5.7-1.3M9 9v3a3 3 0 0 0 4.6 2.5M19 11a7 7 0 0 1-1.2 3.9M5 11a7 7 0 0 0 10.7 6M12 18v3M4 4l16 16",
  camera: "M3 7h12v10H3zM15 10.5 21 7v10l-6-3.5",
  cameraOff: "M9 7h6v6M15 17H3V7h2M15 10.5 21 7v10l-4.5-2.6M3 3l18 18",
  switch: "M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4",
  settings: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM19.4 13a7.6 7.6 0 0 0 0-2l2-1.5-2-3.4-2.3.9a7.4 7.4 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.3-.9-2 3.4 2 1.5a7.6 7.6 0 0 0 0 2l-2 1.5 2 3.4 2.3-.9a7.4 7.4 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 1.7-1l2.3.9 2-3.4Z",
  leave: "M3 13.5c5-4.7 13-4.7 18 0l-2.2 2.6-3.3-1.5v-2.4a10 10 0 0 0-7 0v2.4l-3.3 1.5Z",
};

/** Mesma conta da web (videoCallInitials): primeira letra do primeiro e do último nome. */
export function videoCallInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const first = Array.from(parts[0])[0] ?? "";
  const last = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] ?? "" : "";
  return (first + last).toLocaleUpperCase();
}

/**
 * VideoCall: a outra pessoa grande e a própria imagem pequena no canto, nome e microfone desligado em
 * cada quadro, Avatar com as iniciais quando a câmera está desligada. Microfone e câmera são do app.
 */
export function VideoCall({
  participants,
  state = "inCall",
  label,
  micOn,
  cameraOn,
  onToggleMic,
  onToggleCamera,
  onSwitchCamera,
  onSettings,
  onLeave,
  waitingMessage,
  endedMessage,
  style,
  ...rest
}: VideoCallProps) {
  const t = useRefy();
  const prev = useRef<VideoCallState>(state);
  // O aviso de reconexão e o fim são falados uma vez, aqui (sem região viva, para não ler duas vezes).
  useEffect(() => {
    if (prev.current !== state && (state === "reconnecting" || state === "ended")) {
      AccessibilityInfo.announceForAccessibility?.(state === "reconnecting" ? text.reconnecting : text.ended);
    }
    prev.current = state;
  }, [state]);

  const space = (n: number, fallback: number) => t.pick<number>(`--space-${n}`, fallback);
  const radius = t.pick<number>("--video-call-radius", "--radius-lg", 12);
  const tileRadius = t.pick<number>("--video-call-tile-radius", "--radius-md", 8);
  const stageBg = t.pick<string>("--video-call-stage-background", "--surface-2");
  const tileBg = t.pick<string>("--video-call-tile-background", "--surface-container-high", "--surface-2");
  const ink = t.pick<string>("--ink-1");
  const critical = t.pick<string>("--critical");
  const criticalInk = t.pick<string>("--critical-ink", "--critical");
  const size = t.pick<number>("--video-call-control-size", 44);

  const self = participants.find((p) => p.isSelf);
  const others = participants.filter((p) => !p.isSelf);
  const selfSmall = !!self && state !== "preview" && (state === "waiting" || others.length === 1);
  const cells = state === "preview" ? (self ? [self] : []) : others.length === 1 ? others : self ? [...others, self] : others;

  const glyph = (d: string, color: string, fill = false, box = 20) => (
    <Svg width={box} height={box} viewBox="0 0 24 24">
      <Path d={d} stroke={color} strokeWidth={fill ? 1 : 1.8} strokeLinecap="round" strokeLinejoin="round" fill={fill ? color : "none"} />
    </Svg>
  );

  const tile = (p: VideoCallParticipantBase, small = false) => {
    const camOff = p.cameraOff || (p.isSelf && !cameraOn);
    const micOff = p.muted || (p.isSelf && !micOn);
    const name = p.isSelf ? text.you(p.name) : p.name;
    const a11y = [name, camOff ? text.cameraOff : "", micOff ? text.micOff : ""].filter(Boolean).join(", ");
    return (
      <View
        key={p.id}
        accessible
        accessibilityLabel={a11y}
        style={[
          { overflow: "hidden", backgroundColor: tileBg },
          small
            ? { position: "absolute", end: space(3, 12), bottom: space(3, 12), width: "30%", aspectRatio: 3 / 4, borderRadius: tileRadius, borderWidth: 1, borderColor: t.pick<string>("--border") }
            : { flex: 1, minHeight: 80, borderRadius: cells.length > 1 ? tileRadius : 0 },
        ]}
      >
        {/* O vídeo fica montado com a câmera desligada: o áudio vem nele. Sem vídeo ainda, as iniciais ocupam o quadro. */}
        {p.video != null ? <View style={{ position: "absolute", top: 0, bottom: 0, start: 0, end: 0, transform: p.isSelf ? [{ scaleX: -1 }] : undefined }}>{p.video}</View> : null}
        {(camOff || p.video == null) && (
          <View style={{ position: "absolute", top: 0, bottom: 0, start: 0, end: 0, alignItems: "center", justifyContent: "center", backgroundColor: tileBg }}>
            <Avatar initials={videoCallInitials(p.name)} seed={p.name} size={small ? "lg" : "xl"} />
          </View>
        )}
        <View style={{ position: "absolute", start: space(2, 8), bottom: space(2, 8), maxWidth: "90%", flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: space(2, 8), paddingVertical: 2, borderRadius: 999, backgroundColor: t.pick<string>("--video-call-name-background", "") || t.mix(t.pick<string>("--surface"), 88, "transparent") }}>
          {micOff && glyph(paths.micOff, t.pick<string>("--video-call-muted-color", "--critical-ink", "--critical"), false, 14)}
          <Text numberOfLines={1} style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-1", weight: "--weight-semi" })}>{name}</Text>
        </View>
      </View>
    );
  };

  const control = (labelText: string, d: string, onPress: () => void, pressed?: boolean) => {
    const off = pressed === false;
    return (
      <Pressable
        key={labelText}
        accessibilityRole={pressed === undefined ? "button" : "togglebutton"}
        accessibilityLabel={labelText}
        accessibilityState={pressed === undefined ? undefined : { checked: pressed }}
        onPress={onPress}
        style={({ pressed: down }) => ({
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: off ? critical : t.pick<string>("--border"),
          backgroundColor: off ? t.pick<string>("--critical-soft", "--surface-2") : down ? t.pick<string>("--surface-2") : t.pick<string>("--surface"),
        })}
      >
        {glyph(d, off ? criticalInk : ink)}
      </Pressable>
    );
  };

  // Texto solto vira <Text>; nó pronto (ex.: EmptyState) entra como está.
  const message = (node: ReactNode, fallback: string) =>
    node == null || typeof node === "string" || typeof node === "number"
      ? <Text style={{ ...baseText(t, { color: "--ink-2" }), textAlign: "center" }}>{node ?? fallback}</Text>
      : renderText(node, baseText(t, { color: "--ink-2" }));

  return (
    <View {...rest} accessibilityLabel={label ?? text.label} style={[{ gap: t.pick<number>("--video-call-gap", "--space-3", 12) }, style]}>
      {state === "ended" ? (
        <View style={{ minHeight: 200, alignItems: "center", justifyContent: "center", padding: space(4, 16), borderRadius: radius, backgroundColor: stageBg }}>
          {message(endedMessage, text.ended)}
        </View>
      ) : (
        <View style={{ aspectRatio: 3 / 4, overflow: "hidden", borderRadius: radius, backgroundColor: stageBg }}>
          {state === "waiting" ? (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: space(4, 16), paddingBottom: "45%" }}>{message(waitingMessage, text.waiting)}</View>
          ) : (
            <View style={{ flex: 1, flexDirection: cells.length > 2 ? "row" : "column", flexWrap: cells.length > 2 ? "wrap" : "nowrap", alignContent: "stretch", gap: cells.length > 1 ? space(2, 8) : 0, padding: cells.length > 1 ? space(2, 8) : 0 }}>
              {cells.map((p) => (cells.length > 2 ? <View key={p.id} style={{ width: "48%", flexGrow: 1 }}>{tile(p)}</View> : tile(p)))}
            </View>
          )}
          {self && selfSmall && tile(self, true)}
          {state === "reconnecting" && (
            <View style={{ position: "absolute", top: space(3, 12), start: space(3, 12), end: space(3, 12), padding: space(2, 8), borderRadius: tileRadius, backgroundColor: t.pick<string>("--video-call-notice-background", "--surface") }}>
              <Text style={{ ...baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-1", weight: "--weight-semi" }), textAlign: "center" }}>{text.reconnecting}</Text>
            </View>
          )}
        </View>
      )}
      {state !== "ended" && (
        <View accessibilityLabel={text.controls} style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: t.pick<number>("--video-call-controls-gap", "--space-2", 8) }}>
          {control(text.microphone, micOn ? paths.mic : paths.micOff, () => onToggleMic(!micOn), micOn)}
          {control(text.camera, cameraOn ? paths.camera : paths.cameraOff, () => onToggleCamera(!cameraOn), cameraOn)}
          {onSwitchCamera && control(text.switchCamera, paths.switch, onSwitchCamera)}
          {onSettings && control(text.settings, paths.settings, onSettings)}
          {state !== "preview" && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={text.leaveCall}
              onPress={onLeave}
              style={({ pressed }) => ({ height: size, flexDirection: "row", alignItems: "center", gap: space(2, 8), paddingHorizontal: space(4, 16), borderRadius: size / 2, backgroundColor: pressed ? t.mix(critical, 88, ink) : t.pick<string>("--video-call-leave-background", "--critical") })}
            >
              {glyph(paths.leave, t.pick<string>("--video-call-leave-color", "--on-critical", "--surface"), true)}
              <Text style={baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--on-critical", weight: "--weight-semi" })}>{text.leave}</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}
