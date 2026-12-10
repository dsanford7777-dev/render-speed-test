// "4 AIs rank the conferences" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were
// each given every game of the 2026 college football season (results only: no polls, rankings or playoff picks) and
// asked to rank the ten conferences from toughest to least tough, to defend their number 1 and to argue against it.
// Three tries each (runs conf-toughest-1 and conf-toughest-1b); the video shows each AI's first answer. A ranking here
// is an AI's opinion from the results, not an official standing.
// Same format as the playoff episodes: a skin per AI's town, a dive at the start of each AI's part, the camera travels
// between shots, the subscribe end card. One persistent 3D canvas posed per frame (View3D), labels and captions on top.
// Narration is muxed in by the render (public/conf/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const BOWLSCLAUDE_FRAMES = TOTAL;
export const BowlsClaude: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={BOWLSCLAUDE_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("bowlsclaude/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
