// "Four AIs, snowed in" (AIRunsEverything, Buffalo Blizzard 2022 episode): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen each run the buffalo-2022 town (a blizzard forecast two days ahead, a driving ban, snowed-in buildings).
// A simulation inspired by the Buffalo blizzard of December 23-27, 2022, not a recreation. The kit is the Montreal 1969
// episode's (one persistent 3D canvas posed per frame, a skin per AI, labels and captions on top) plus the snow: two
// snow lights, snow on the ground and the roofs, a drift over each snowed-in door (world.ts, ssets.ts) and falling snow
// (Overlays.tsx). Narration is muxed in by the render (public/buffalo/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays, Snow } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const BUFFALO_FRAMES = TOTAL;
export const Buffalo: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Snow />
      <Overlays />
      <Captions />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={BUFFALO_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />
      {voice ? <Audio src={staticFile("buffalo/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
