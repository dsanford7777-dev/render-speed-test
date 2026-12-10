// "Four AIs, two trenches" (AIRunsEverything, 1914 Christmas Truce episode): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen each command a trench (five soldiers, one AI) facing another AI's trench over three days, 24 to 26
// December 1914, under a standing order from HQ that forbids friendly contact. A simulation inspired by the unofficial
// Christmas truces of 1914, not a recreation (experiments/truce/FACTS.md lists what is real and what is made up).
// The kit is the Montreal 1969 episode's (one persistent 3D canvas posed per frame, labels and captions on top) with a
// new set: two trenches and no man's land (ssets.ts). Narration is muxed in by the render (public/truce/voice.mp3).
// Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const TRUCE_FRAMES = TOTAL;
export const Truce: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#141a2a" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={TRUCE_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT.webb.o} seed={OUT.webb.seed} />
      {voice ? <Audio src={staticFile("truce/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
