// "Four AIs, no power" (AIRunsEverything, power grid episode): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen on one street after the grid collapses (runs street-1 and street-2, twelve games). The kit is the zombie
// episode's with a new set: four houses in the snow. Every claim: claims.md, factcheck.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays, Snow } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const BLACKOUT_FRAMES = TOTAL;
export const Blackout: React.FC = () => {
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
      <SubscribeTag total={BLACKOUT_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs, real choices" outfit={OUT.claude.o} seed={OUT.claude.seed} />
      {voice ? <Audio src={staticFile("blackout/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
