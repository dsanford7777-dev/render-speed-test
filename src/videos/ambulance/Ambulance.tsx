// Long-form (AIRunsEverything, 16:9): four AIs plan San Francisco's ambulances, tested on a year of real 911 calls. Run
// ambulance-1, one narration (Aaron Gerard, two parts joined). Labels, captions, subscribe card and voice over the sets. Claims: claims.md.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ShortCaptions } from "../shared/Captions";
import { SubscribeTag, subscribeAt } from "../shared/SubscribeTag";
import { whoIs } from "../endcrime/looks";
import { View3D, QA_CLOCK } from "./View3D";
import { Overlays } from "./Overlays";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words, wordAt } from "./timeline";
import type { QaFeed } from "./world";
import type { QaLabel } from "../bridge/checks";

export const AMB_FRAMES = TOTAL;
const CLAUDE = whoIs("claude");
export const Ambulance: React.FC = () => {
  const f = useCurrentFrame();
  const feed = useMemo<QaFeed>(() => ({ labels: ITEMS().filter((i) => i.kind !== "chips" && i.kind !== "tag") as QaLabel[], words: words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), muted: (x) => CAPTION_MUTE.some(([a, b]) => x >= a && x < b) }), []);
  const { voice, bare } = getInputProps() as { voice?: boolean; bare?: boolean };
  QA_CLOCK.f = f;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D story={STORY} feed={feed} f={f} />
      {bare ? null : <Overlays items={ITEMS} />}
      {bare ? null : <ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} top={78} maxWidth={1400} />}
      {bare ? null : <SubscribeTag at={subscribeAt(wordAt(24, "subscribe"))} gap={115} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={CLAUDE.o} seed={CLAUDE.seed} />}
      {bare ? null : <SubscribeTag total={TOTAL} len={96} gap={115} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={CLAUDE.o} seed={CLAUDE.seed} />}
      {voice ? <Audio src={staticFile("ambulance/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
