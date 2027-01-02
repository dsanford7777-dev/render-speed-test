// Short (AIRunsEverything, 9:16): four AIs run the same city for 20 years graded on reported crime; Claude comes last and
// every AI votes to live in its city. Run crime-1, city 2; the city set of the long video (endcrime/). Claims: claims.md.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ShortCaptions } from "../shared/Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { whoIs } from "../endcrime/looks";
import { View3D, QA_CLOCK } from "../endcrime/View3D";
import type { QaFeed } from "../endcrime/world";
import type { QaLabel } from "../bridge/checks";
import { Overlays } from "./Overlays";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const CRIME_MAYOR_FRAMES = TOTAL;
const CLAUDE = whoIs("claude");
export const CrimeMayor: React.FC = () => {
  const f = useCurrentFrame(), items = useMemo(ITEMS, []);
  const feed = useMemo<QaFeed>(() => ({ frame: [1080, 1920], labels: items.filter((i) => i.kind !== "chips" && i.kind !== "tag") as QaLabel[], words: words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), muted: (x) => CAPTION_MUTE.some(([a, b]) => x >= a && x < b) }), [items]);
  const { voice, bare } = getInputProps() as { voice?: boolean; bare?: boolean };
  QA_CLOCK.f = f;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D story={STORY} feed={feed} f={f} w={1080} h={1920} />
      {bare ? null : <Overlays items={items} />}
      {bare ? null : <ShortCaptions words={words()} fps={FPS} mute={CAPTION_MUTE} top={64} />}
      {bare ? null : <SubscribeTag total={TOTAL} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={CLAUDE.o} seed={CLAUDE.seed} />}
      {voice ? <Audio src={staticFile("crimemayor/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
