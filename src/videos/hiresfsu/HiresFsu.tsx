// "Florida State hired a 36-year-old who has never been a head coach. Best hire or biggest gamble?" (AIRunsEverything, a Short): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen were each given the same sheet of the 14 FBS head-coach hires announced by December 10, 2026 and asked
// for a letter grade for each hire's fit, plus the best hire, the worst hire and the biggest gamble. Three tries each (run
// hires-1); the video shows each AI's first answer. A grade here is an AI's opinion on the sheet, not the channel's.
// One persistent 3D canvas posed per frame (View3D), labels and captions on top, the subscribe end card. Narration is
// muxed in by the render (public/hiresfsu/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const HIRESFSU_FRAMES = TOTAL;
export const HiresFsu: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={HIRESFSU_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("hiresfsu/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
