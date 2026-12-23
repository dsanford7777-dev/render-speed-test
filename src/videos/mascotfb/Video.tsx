// The mascot episodes on the football set (copied from the SEC bias kit): the 3D layer, the labels, the captions, the
// subscribe end card, the voice. No sponsor spot.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ShortCaptions } from "../shared/Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { View3D, useReady, QA_CLOCK } from "./View3D";
import { Overlays } from "./Overlays";
import { PhotoLayer, PhotoShot } from "./Photo";
import { OUT, QaFeed } from "./world";
import type { Item, Story } from "./kit";
import type { QaLabel } from "../bridge/checks";

export type VideoDef = { story: Story; items: () => Item[]; /** the real photos, over the set */ photos: () => PhotoShot[]; mute: [number, number][]; words: () => { w: string; s: number; e: number; seg: number }[]; fps: number; total: number;
  /** public/<folder>/voice.mp3 */ audio: string; card?: number };
export const lengthOf = (v: VideoDef) => v.total;
const Scene: React.FC<{ v: VideoDef; feed: QaFeed }> = ({ v, feed }) => {
  const f = useCurrentFrame();
  return (<><View3D story={v.story} feed={feed} f={f} /><PhotoLayer shots={v.photos} /><Overlays items={v.items} /></>);
};
export const feedOf = (v: VideoDef): QaFeed => ({ labels: v.items().filter((i) => i.kind !== "chips" && i.kind !== "tag") as QaLabel[],
  words: v.words().map((w) => ({ w: w.w, f: Math.round(w.s * v.fps) })), muted: (f) => v.mute.some(([a, b]) => f >= a && f < b) });

export const EasyVideo: React.FC<{ v: VideoDef }> = ({ v }) => {
  const f = useCurrentFrame(), ready = useReady();
  const feed = useMemo(() => feedOf(v), [v]);
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!ready) return null;
  QA_CLOCK.f = f; // the framing check names frames on the screen's clock
  const caps = <ShortCaptions words={v.words()} fps={v.fps} mute={v.mute} />;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <Scene v={v} feed={feed} />
      {caps}
      <SubscribeTag total={lengthOf(v)} len={v.card ?? 96} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT["ai:claude"].o} seed={OUT["ai:claude"].seed} />
      {voice ? <Audio src={staticFile(v.audio)} /> : null}
    </AbsoluteFill>
  );
};
