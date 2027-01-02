// Short (AIRunsEverything, 9:16): four AIs agree on one $100,000 house in tornado country; the winner drops the storm shelter
// and its own designer votes against it. Run house-1, try 1; the lot of the long video (house/). Claims: claims.md.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ShortCaptions } from "../shared/Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { whoIs } from "../house/looks";
import { View3D, QA_CLOCK } from "../house/View3D";
import type { QaFeed } from "../house/world";
import type { QaLabel } from "../bridge/checks";
import { Overlays } from "../crimemayor/Overlays";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const SHELTER_FRAMES = TOTAL;
const CLAUDE = whoIs("claude");
export const Shelter: React.FC = () => {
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
      {voice ? <Audio src={staticFile("shelter/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
