// "4 AIs pick the Heisman" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were asked
// who should win the 2026 Heisman Trophy, twice: blind, from the season stats of 262 players (name your own top four),
// and then, in a fresh call, from the four real finalists' seasons game by game (three tries per question; the video
// shows each AI's first answer). Run heisman-1. No pick is a real result: the real winner is announced Dec 12, 2026.
// Same format as the playoff episodes: a skin per AI's town, a dive at the start of each AI's part, the camera travels
// between shots, the subscribe end card. One persistent 3D canvas posed per frame (View3D), labels and captions on top.
// Narration is muxed in by the render (public/heisman/mix.m4a: voice.mp3 with the sponsor line spliced in). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL, SEG_TIMES } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { SponsorBreak, sponsorBreak } from "../shared/SponsorSpot";
import { OUT } from "./world";

// Sponsor spot (Daniel, Dec 9 2026: "Lines OK, redo Heisman tonight"; reworked that evening as the town board with June
// in front of it): Axon Learning Co, right before the question-two reveal (segment 9). at/len from
// scripts/sponsor_mix.py Heisman axon 9 1.1194862962962961 (also writes mix.m4a).
const SP = sponsorBreak("axon", SEG_TIMES, 9, 131);
export const HEISMAN_FRAMES = TOTAL + SP.len;
/** the episode on its own clock (SponsorBreak shifts it past the spot) */
const Body: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>> }> = ({ kit }) => {
  const f = useCurrentFrame();
  return <View3D kit={kit} shot={shotAt(f)} f={f} visible />;
};
export const Heisman: React.FC = () => {
  const kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <SponsorBreak {...SP} host={OUT.june}>
        <Body kit={kit} />
        <Overlays />
        <Captions />
      </SponsorBreak>
      <SubscribeTag total={HEISMAN_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("heisman/mix.m4a")} /> : null}
    </AbsoluteFill>
  );
};
