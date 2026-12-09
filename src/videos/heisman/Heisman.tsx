// "4 AIs pick the Heisman" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were asked
// who should win the 2026 Heisman Trophy, twice: blind, from the season stats of 262 players (name your own top four),
// and then, in a fresh call, from the four real finalists' seasons game by game (three tries per question; the video
// shows each AI's first answer). Run heisman-1. No pick is a real result: the real winner is announced Dec 12, 2026.
// Same format as the playoff episodes: a skin per AI's town, a dive at the start of each AI's part, the camera travels
// between shots, the subscribe end card. One persistent 3D canvas posed per frame (View3D), labels and captions on top.
// Narration is muxed in by the render (public/heisman/voice.mp3). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "./world";

export const HEISMAN_FRAMES = TOTAL;
export const Heisman: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Overlays />
      <Captions />
      <SubscribeTag total={HEISMAN_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("heisman/voice.mp3")} /> : null}
    </AbsoluteFill>
  );
};
