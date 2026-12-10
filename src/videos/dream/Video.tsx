// One dream matchup video: the 3D layer (View3D), the labels (Overlays), the captions, the subscribe end card, the voice.
// The episode (Dream) and the two Shorts (DreamLead, DreamWall) are this component with their own story and timeline.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ShortCaptions } from "../shared/Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { View3D, useReady } from "./View3D";
import { Overlays } from "./Overlays";
import { OUT, QaFeed } from "./world";
import type { Item, Story } from "./kit";
import type { QaLabel } from "../bridge/checks";

export type VideoDef = { story: Story; items: () => Item[]; mute: [number, number][]; words: () => { w: string; s: number; e: number; seg: number }[]; fps: number; total: number;
  /** public/<folder>/voice.mp3 (or mix.m4a when a sponsor line is spliced in) */ audio: string; card?: number };
export const feedOf = (v: VideoDef): QaFeed => ({ labels: v.items().filter((i) => i.kind !== "chips" && i.kind !== "tag") as QaLabel[],
  words: v.words().map((w) => ({ w: w.w, f: Math.round(w.s * v.fps) })), muted: (f) => v.mute.some(([a, b]) => f >= a && f < b) });

export const DreamVideo: React.FC<{ v: VideoDef }> = ({ v }) => {
  const f = useCurrentFrame(), ready = useReady();
  const feed = useMemo(() => feedOf(v), [v]);
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D story={v.story} feed={feed} f={f} />
      <Overlays items={v.items} />
      <ShortCaptions words={v.words()} fps={v.fps} mute={v.mute} />
      <SubscribeTag total={v.total} len={v.card ?? 96} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT["ai:claude"].o} seed={OUT["ai:claude"].seed} />
      {voice ? <Audio src={staticFile(v.audio)} /> : null}
    </AbsoluteFill>
  );
};
