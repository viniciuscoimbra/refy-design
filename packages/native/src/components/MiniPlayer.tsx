import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { AccessibilityInfo, Image, Linking, Pressable, Text, View } from "react-native";
import type { ViewProps } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { MiniPlayerCoreProps, MiniPlayerPosition, MiniPlayerTrack } from "@refy-design/web/contracts";
import { useRefy } from "../theme";
import { useControllable } from "../hooks";
import { baseText } from "../primitives";
import { formatClock } from "./AudioPlayer";
import type { AudioPlayerController, AudioPlayerState } from "./AudioPlayer";

export type { MiniPlayerPosition, MiniPlayerTrack };

export interface MiniPlayerProps extends MiniPlayerCoreProps, Omit<ViewProps, "children"> {
  /** Só no nativo: ponte com o player do app (a mesma do AudioPlayer). Sem ela e sem `onPlayingChange`, tocar abre `track.src` no app do sistema. */
  controller?: AudioPlayerController;
  /** Só no nativo: espaço da área segura embaixo (barra de gestos), como no BottomNav. */
  bottomInset?: number;
}

/** "Tocando agora: Título, Artista": o mesmo texto da web em português. */
export function miniPlayerAnnouncement(track: MiniPlayerTrack) {
  return track.artist ? `Tocando agora: ${track.title}, ${track.artist}` : `Tocando agora: ${track.title}`;
}

/**
 * Player fixo no rodapé: capa, título e artista, anterior, tocar/pausar, próxima, barra fina de
 * progresso e botão de abrir o player inteiro. Quem toca é o app (`controller` ou `playing` +
 * `currentTime`); o refy desenha. A troca de faixa é anunciada ao leitor de tela.
 */
export function MiniPlayer({
  track,
  playing: playingProp,
  defaultPlaying = false,
  onPlayingChange,
  currentTime,
  onPrevious,
  onNext,
  onExpand,
  label = "Player",
  position = "sticky",
  aboveBottomNav = false,
  controller,
  bottomInset = 0,
  style,
  ...rest
}: MiniPlayerProps) {
  const t = useRefy();
  const [playing, setPlaying] = useControllable<boolean>(playingProp, defaultPlaying, onPlayingChange);
  const [state, setState] = useState<AudioPlayerState>({ playing: false, position: 0 });
  const first = useRef(track.id);
  useEffect(() => controller?.subscribe((next) => setState((prev) => ({ ...prev, ...next }))), [controller]);
  useEffect(() => {
    if (first.current === track.id) return;
    first.current = "";
    AccessibilityInfo.announceForAccessibility(miniPlayerAnnouncement(track));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track.id]);

  const isPlaying = controller ? state.playing : playing;
  const now = currentTime ?? (controller ? state.position : 0);
  const duration = (controller ? state.duration : undefined) ?? track.duration ?? 0;
  const progress = duration ? Math.min(1, Math.max(0, now / duration)) : 0;
  const toggle = () => {
    if (controller) return isPlaying ? controller.pause() : controller.play();
    if (playingProp === undefined && !onPlayingChange && track.src) return void Linking.openURL(track.src);
    setPlaying(!isPlaying);
  };

  const ink = t.pick<string>("--ink-1");
  const navHeight = t.pick<number>("--bottom-nav-height", 64);
  const icon = (d: string, color = ink, stroke = false) => (
    <Svg width={20} height={20} viewBox="0 0 24 24" {...(stroke ? { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const } : { fill: color })}>
      <Path d={d} />
    </Svg>
  );
  const button = (accessibilityLabel: string, onPress: () => void, child: ReactNode, primary = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1, backgroundColor: primary ? t.pick<string>("--mini-player-play-background", "--primary") : "transparent" })}
    >
      {child}
    </Pressable>
  );

  return (
    <View
      {...rest}
      accessibilityLabel={label}
      style={[
        { backgroundColor: t.pick<string>("--mini-player-background", "--surface"), borderTopWidth: 1, borderTopColor: t.pick<string>("--mini-player-border", "--line"), paddingBottom: aboveBottomNav ? 0 : bottomInset },
        position === "static" ? null : { position: "absolute", left: 0, right: 0, bottom: aboveBottomNav ? navHeight + bottomInset : 0 },
        style,
      ]}
    >
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Posição da reprodução"
        accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(now), text: `${formatClock(now)} de ${duration ? formatClock(duration) : "--:--"}` }}
        style={{ height: t.pick<number>("--mini-player-progress-height", 2), backgroundColor: t.pick<string>("--mini-player-track-color", "--surface-container-high", "--line") }}
      >
        <View style={{ width: `${progress * 100}%`, height: "100%", backgroundColor: t.pick<string>("--mini-player-progress-color", "--primary") }} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: t.pick<number>("--mini-player-height", 64), paddingVertical: 8, paddingHorizontal: 12 }}>
        <Pressable onPress={onExpand} disabled={!onExpand} accessible={false} style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 12 }}>
          {track.artwork
            ? <Image source={{ uri: track.artwork }} accessibilityIgnoresInvertColors style={{ width: 44, height: 44, borderRadius: t.pick<number>("--mini-player-artwork-radius", "--radius-sm", 6) }} />
            : <View style={{ width: 44, height: 44, borderRadius: t.pick<number>("--radius-sm", 6), backgroundColor: t.pick<string>("--surface-2") }} />}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numberOfLines={1} style={baseText(t, { size: t.pick<number>("--text-sm", 13), color: "--ink-1", weight: "--weight-semi" })}>{track.title}</Text>
            {track.artist ? <Text numberOfLines={1} style={baseText(t, { size: t.pick<number>("--text-xs", 12), color: "--ink-3" })}>{track.artist}</Text> : null}
          </View>
        </Pressable>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          {onPrevious && button("Faixa anterior", onPrevious, icon("M6 5h2v14H6zM9.5 12 19 5.5v13z"))}
          {button(isPlaying ? `Pausar ${track.title}` : `Tocar ${track.title}`, toggle, icon(isPlaying ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5.5v13l11-6.5z", t.pick<string>("--mini-player-play-ink", "--on-primary")), true)}
          {onNext && button("Próxima faixa", onNext, icon("M16 5h2v14h-2zM14.5 12 5 5.5v13z"))}
          {onExpand && button(`Abrir player: ${track.title}`, onExpand, icon("m6 15 6-6 6 6", ink, true))}
        </View>
      </View>
    </View>
  );
}
