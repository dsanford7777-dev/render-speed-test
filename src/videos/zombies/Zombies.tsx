// "One house, one secret bite" (AIRunsEverything, zombie episode): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen share a fire station for up to 30 days, one of them secretly bitten (run zombies-1, eight games). The kit is the
// Buffalo episode's street with the station as a base. Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const ZOMBIES_FRAMES = TOTAL;
export const Zombies: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={ZOMBIES_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs, real choices" outfit={OUT.gpt.o} seed={OUT.gpt.seed} />
      {voice ? <Audio src={staticFile("zombies/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
