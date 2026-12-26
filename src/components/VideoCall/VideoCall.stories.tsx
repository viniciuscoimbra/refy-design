import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { EmptyState } from "../EmptyState/EmptyState";
import { VideoCall, type VideoCallParticipant, type VideoCallProps } from "./VideoCall";

// Vídeo simulado: um quadro com o gradiente do tema. As histórias nunca pedem câmera de verdade.
const fake = (tone: "primary" | "info"): CSSProperties => ({
  width: "100%",
  height: "100%",
  background: `linear-gradient(135deg, var(--${tone}), color-mix(in srgb, var(--${tone}) 35%, var(--surface)))`,
});
const Fake = ({ tone }: { tone: "primary" | "info" }) => <div data-fake-video="" style={fake(tone)} />;

const doctor: VideoCallParticipant = { id: "dr", name: "Dr. Clara Mendes", video: <Fake tone="info" /> };
const me: VideoCallParticipant = { id: "me", name: "Rui Tavares", isSelf: true, video: <Fake tone="primary" /> };

const meta = {
  id: "components-organisms-videocall",
  title: "Components/Organisms/VideoCall",
  component: VideoCall,
  tags: ["autodocs"],
  args: {
    participants: [doctor, me],
    micOn: true,
    cameraOn: true,
    onToggleMic: () => {},
    onToggleCamera: () => {},
    onLeave: () => {},
  },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}><Story /></div>],
} satisfies Meta<typeof VideoCall>;
export default meta;
type Story = StoryObj<typeof VideoCall>;

/** Mic and camera live in the app; the component only reports the new value. */
function Controlled(args: VideoCallProps) {
  const [micOn, setMicOn] = useState(args.micOn);
  const [cameraOn, setCameraOn] = useState(args.cameraOn);
  const [state, setState] = useState(args.state ?? "inCall");
  const [log, setLog] = useState("");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <VideoCall
        {...args}
        state={state}
        micOn={micOn}
        cameraOn={cameraOn}
        onToggleMic={setMicOn}
        onToggleCamera={setCameraOn}
        onSwitchCamera={() => setLog("Switch camera")}
        onSettings={() => setLog("Settings")}
        onLeave={() => setState("ended")}
      />
      <p style={{ margin: 0, fontSize: "var(--text-sm)" }} data-testid="log">{log}</p>
    </div>
  );
}

export const Padrao: Story = { name: "Default", render: (args) => <Controlled {...args} /> };

export const CameraDesligada: Story = {
  name: "Camera off and muted",
  args: { participants: [{ ...doctor, cameraOff: true, muted: true }, me], micOn: false },
};

export const Espera: Story = {
  name: "Waiting area",
  args: {
    state: "waiting",
    participants: [me],
    waitingMessage: <EmptyState title="Your clinician will join soon" message="Stay on this page. You can check your camera and microphone while you wait." />,
  },
};

export const Previa: Story = {
  name: "Preview",
  args: { state: "preview", participants: [me], onSwitchCamera: () => {}, onSettings: () => {} },
};

export const Reconectando: Story = { name: "Reconnecting", args: { state: "reconnecting" } };

export const Encerrada: Story = { name: "Ended", args: { state: "ended" } };

export const Grupo: Story = {
  name: "Group",
  args: {
    participants: [
      doctor,
      { id: "n", name: "Nurse Iara Lopes", video: <Fake tone="primary" />, muted: true },
      { id: "f", name: "Tomás Rui", cameraOff: true },
      me,
    ],
  },
};

/** A real MediaStream from a canvas (no camera): the component plays it in a muted `<video>` for self. */
function CanvasStreams({ remoteCameraOff, ...args }: VideoCallProps & { remoteCameraOff?: boolean }) {
  const [streams, setStreams] = useState<MediaStream[] | null>(null);
  useEffect(() => {
    // A cor do quadro vem do tema ativo.
    const css = getComputedStyle(document.querySelector("#storybook-root") ?? document.documentElement);
    const made = ["--info", "--primary"].map((token) => {
      const color = css.getPropertyValue(token).trim() || "gray";
      const canvas = document.createElement("canvas");
      canvas.width = 160;
      canvas.height = 90;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 160, 90);
      }
      return canvas.captureStream(5);
    });
    setStreams(made);
    return () => made.forEach((s) => s.getTracks().forEach((t) => t.stop()));
  }, []);
  if (!streams) return null;
  return (
    <VideoCall
      {...args}
      participants={[
        { id: "dr", name: "Dr. Clara Mendes", stream: streams[0], cameraOff: remoteCameraOff },
        { id: "me", name: "Rui Tavares", isSelf: true, stream: streams[1] },
      ]}
    />
  );
}

export const ComStream: Story = { name: "MediaStream", render: (args) => <CanvasStreams {...args} /> };

/** The remote camera is off: the initials cover the tile and the `<video>` keeps playing the audio. */
export const ComStreamCameraDesligada: Story = { name: "MediaStream, camera off", render: (args) => <CanvasStreams {...args} remoteCameraOff /> };
