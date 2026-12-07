// "Four AIs pick the playoff" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were each
// given the whole 2026 college football season and asked to build their own 12-team playoff bracket (three tries each;
// the video shows each AI's first complete answer). Same format as the pandemic episode: a skin per AI's town, a dive at
// the start of each AI's part, the camera travels between shots, the subscribe end card. One persistent 3D canvas posed
// per frame (View3D), labels and captions on top. Narration is muxed in by the render (public/cfp/voice.mp3).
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

export const CFP_FRAMES = TOTAL;
export const Cfp: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={CFP_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("cfp/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
