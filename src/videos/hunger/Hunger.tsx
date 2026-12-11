// "Four AIs, a full pantry" (AIRunsEverything, world problems episode 1: world hunger): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7
// and Gemini 4 Hydrogen each ran the world-hunger town twice (300 meals in the pantry, no disasters, three jobs that pay 3 a
// shift). A simulation inspired by world hunger, not a recreation. Same format as the Montreal 1969 episode: a skin per AI's
// town, a dive onto each town hall, the camera travels between shots, and the subscribe card at the end. Narration is muxed
// in by the render (public/hunger/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const HUNGER_FRAMES = TOTAL;
export const Hunger: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={HUNGER_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />
      {voice ? <Audio src={staticFile("hunger/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
