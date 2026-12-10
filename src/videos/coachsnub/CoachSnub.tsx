// "The coaches the AIs picked that the finalist list left off" (AIRunsEverything), a Short from the coach of the year episode (run coach-1: Claude Haiku 5.5, GPT-6.1 Terra,
// Grok 4.7 and Gemini 4 Hydrogen asked who should be the 2026 coach of the year in college football, blind from all 138
// head coaches and then from the 11 real finalists; three tries per question). This Short: the five non-finalists in the blind top fives.
// No pick is a real result: the real winner is announced Dec 17, 2026.
// Same format as the episode: one persistent 3D canvas posed per frame (View3D), labels and captions on top, the
// subscribe end card. Narration is muxed in by the render (public/coachsnub/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const COACHSNUB_FRAMES = TOTAL;
export const CoachSnub: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={COACHSNUB_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT["ai:claude"].o} seed={OUT["ai:claude"].seed} />
      {voice ? <Audio src={staticFile("coachsnub/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
