import { useState } from "react";
import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Icons } from "../../_demo/icons";
import { media } from "../../blocks/media";
import { photos } from "../../blocks/photos";
import { BottomNav } from "../BottomNav/BottomNav";
import { MiniPlayer } from "./MiniPlayer";
import type { MiniPlayerTrack } from "./MiniPlayer";

const queue: MiniPlayerTrack[] = [
  { id: "tones", title: "Four tones", artist: "Sound check", artwork: photos.coverPlaylist, src: media.tones, duration: 10 },
  { id: "coast", title: "Morning on the coast", artist: "Field recordings", artwork: photos.coverCoast, duration: 214 },
  { id: "plateau", title: "High plateau", artist: "Field recordings", artwork: photos.coverPlateau, duration: 187 },
];

/** A phone-sized screen: the player sticks to the bottom of the scroll area. */
function Phone({ children, title = "Library" }: { children: ReactNode; title?: string }) {
  return (
    <div style={{ width: "min(100%, 390px)", height: 560, overflow: "auto", border: "1px solid var(--line)", borderRadius: "var(--radius-lg)", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, padding: "var(--space-5)", display: "grid", gap: "var(--space-3)", alignContent: "start", color: "var(--ink-2)" }}>
        <h2 style={{ margin: 0, color: "var(--ink-1)", fontSize: "var(--text-lg)" }}>{title}</h2>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ height: 64, borderRadius: "var(--radius-md)", background: "var(--surface-2)" }} />
        ))}
      </div>
      {children}
    </div>
  );
}

/** A small queue: previous and next move through it, and the expand button opens a sheet. */
function QueueExample({ withNav = false, startPlaying = false }: { withNav?: boolean; startPlaying?: boolean }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(startPlaying);
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState("home");
  return (
    <Phone title={expanded ? "Now playing" : "Library"}>
      <MiniPlayer
        track={queue[index]}
        playing={playing}
        onPlayingChange={setPlaying}
        onPrevious={() => setIndex((i) => (i + queue.length - 1) % queue.length)}
        onNext={() => setIndex((i) => (i + 1) % queue.length)}
        onExpand={() => setExpanded((open) => !open)}
        aboveBottomNav={withNav}
      />
      {withNav && (
        <BottomNav
          value={tab}
          onSelect={setTab}
          items={[
            { id: "home", label: "Home", icon: Icons.dashboard },
            { id: "search", label: "Search", icon: Icons.search },
            { id: "library", label: "Library", icon: Icons.projects },
          ]}
        />
      )}
    </Phone>
  );
}

const meta = {
  id: "components-organisms-miniplayer",
  title: "Components/Organisms/MiniPlayer",
  component: MiniPlayer,
  tags: ["autodocs"],
  args: { track: queue[0] },
} satisfies Meta<typeof MiniPlayer>;
export default meta;
type Story = StoryObj<typeof MiniPlayer>;

/** Queue of three tracks with previous, next and expand. */
export const Padrao: Story = { name: "Default", render: () => <QueueExample /> };

/** Above a BottomNav: offset by the bar height, never covering it. */
export const ComBottomNav: Story = { name: "With BottomNav", render: () => <QueueExample withNav /> };

/** Only play and pause: no queue and no full player. */
export const Simples: Story = {
  name: "Play and pause only",
  render: (args) => (
    <Phone>
      <MiniPlayer {...args} />
    </Phone>
  ),
  args: { track: { id: "note", title: "Voice note", artist: "Bruno", duration: 42 } },
};

/** Your app plays the audio and reports the position with `currentTime`. */
export const PosicaoExterna: Story = {
  name: "Position from your app",
  render: (args) => (
    <Phone>
      <MiniPlayer {...args} />
    </Phone>
  ),
  args: { track: queue[1], playing: true, currentTime: 96, onExpand: () => undefined },
};

/** In the page flow, for a preview or a card. */
export const NoFluxo: Story = {
  name: "In the flow",
  args: { position: "static", track: queue[2], onNext: () => undefined, onPrevious: () => undefined },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
};
