// One SEC bias video on the football set (the dream matchup's Video.tsx): the 3D layer (View3D), the labels (Overlays),
// the captions, the subscribe end card, the voice. The episode (SecBias) and the two Shorts (SecBama, SecBlind) are this
// component with their own story and timeline.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { SponsorBreak, OutsideSpot } from "../shared/SponsorSpot";
import type { SponsorId } from "../shared/sponsors";
import { ShortCaptions } from "../shared/Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { View3D, useReady, QA_CLOCK } from "./View3D";
import { Overlays } from "./Overlays";
import { OUT, QaFeed } from "./world";
import type { Item, Story } from "./kit";
import type { QaLabel } from "../bridge/checks";

export type VideoDef = { story: Story; items: () => Item[]; mute: [number, number][]; words: () => { w: string; s: number; e: number; seg: number }[]; fps: number; total: number;
  /** public/<folder>/voice.mp3 (or mix.m4a when a sponsor line is spliced in) */ audio: string; card?: number;
  /** the sponsor spot (main episodes only): sponsorBreak(...) from shared/SponsorSpot; total stays the episode's own length */
  sponsor?: { id: SponsorId; at: number; len: number; tempo: number } };
/** the video's length on the screen's clock: the episode plus its sponsor spot */
export const lengthOf = (v: VideoDef) => v.total + (v.sponsor?.len ?? 0);
/** the 3D layer and the labels on the episode's own clock (inside SponsorBreak this is the episode clock, slowed during the spot) */
const Scene: React.FC<{ v: VideoDef; feed: QaFeed }> = ({ v, feed }) => {
  const f = useCurrentFrame();
  const bare = (getInputProps() as { bare?: boolean }).bare; // bare: the 3D view alone (thumbnail frames)
  return (<><View3D story={v.story} feed={feed} f={f} />{bare ? null : <Overlays items={v.items} />}</>);
};
export const feedOf = (v: VideoDef): QaFeed => ({ labels: v.items().filter((i) => i.kind !== "chips" && i.kind !== "tag") as QaLabel[],
  words: v.words().map((w) => ({ w: w.w, f: Math.round(w.s * v.fps) })), muted: (f) => v.mute.some(([a, b]) => f >= a && f < b) });

export const SecLongVideo: React.FC<{ v: VideoDef }> = ({ v }) => {
  const f = useCurrentFrame(), ready = useReady();
  const feed = useMemo(() => feedOf(v), [v]);
  const { voice, bare } = getInputProps() as { voice?: boolean; bare?: boolean };
  if (!ready) return null;
  QA_CLOCK.f = f; // the framing check names frames on the screen's clock
  const sp = v.sponsor;
  const caps = <ShortCaptions words={v.words()} fps={v.fps} mute={v.mute} top={78} maxWidth={1400} />;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      {sp ? <SponsorBreak id={sp.id} at={sp.at} len={sp.len} tempo={sp.tempo} wide><Scene v={v} feed={feed} /></SponsorBreak> : <Scene v={v} feed={feed} />}
      {bare ? null : sp ? <OutsideSpot at={sp.at} len={sp.len}>{caps}</OutsideSpot> : caps}
      {bare ? null : <SubscribeTag total={lengthOf(v)} len={v.card ?? 96} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT["ai:claude"].o} seed={OUT["ai:claude"].seed} />}
      {voice ? <Audio src={staticFile(v.audio)} /> : null}
    </AbsoluteFill>
  );
};
