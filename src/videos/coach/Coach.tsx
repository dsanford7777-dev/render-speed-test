// "4 AIs pick the coach of the year" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen
// were asked who should be the 2026 coach of the year in college football, twice: blind, from the records and every game
// of all 138 head coaches (name your own top five), and then, in a fresh call, from the 11 real finalists for the Eddie
// Robinson Coach of the Year Award (rank all 11). Three tries per question; the video shows each AI's first answer.
// Run coach-1. No pick is a real result: the real winner is announced Dec 17, 2026.
// On the football set (Dec 10 2026: football episodes get their own place): the four AIs are hosts at the analyst desk,
// each coach stands on the far sideline in his team's colours (fbkit.ts). A dive at the start of each AI's part, the
// camera travels between shots, the subscribe end card. One persistent 3D canvas posed per frame (View3D), labels and captions on top.
// Narration is muxed in by the render (public/coach/mix.m4a: voice.mp3 with the sponsor line spliced in). Every claim: claims.md.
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
import { SPONSOR_SEG, SPONSOR_LEN, SPONSOR_TEMPO } from "./story";

// Sponsor spot (every new main episode gets one; rotation: Healthcare Ready follows Axon), right before the reveal.
// len from scripts/sponsor_mix.py Coach healthcareready <k> <tempo> (also writes mix.m4a); the tempo times the line's captions.
const SP = sponsorBreak("healthcareready", SEG_TIMES, SPONSOR_SEG, SPONSOR_LEN, SPONSOR_TEMPO);
export const COACH_FRAMES = TOTAL + SP.len;
/** the episode on its own clock (SponsorBreak shifts it past the spot) */
const Body: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>> }> = ({ kit }) => {
  const f = useCurrentFrame();
  return <View3D kit={kit} shot={shotAt(f)} f={f} visible />;
};
export const Coach: React.FC = () => {
  const kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  // the episode's own captions step aside for the sponsor line's captions: the scene replays its last frames in
  // slow motion under the flyer, and the last caption before the spot ("pick.") would hang there for the whole line
  const f = useCurrentFrame();
  const inSpot = f >= SP.at && f < SP.at + SP.len;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <SponsorBreak {...SP}>
        <Body kit={kit} />
        <Overlays />
        {inSpot ? null : <Captions />}
      </SponsorBreak>
      <SubscribeTag total={COACH_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT["ai:claude"].o} seed={OUT["ai:claude"].seed} />
      {voice ? <Audio src={staticFile("coach/mix.m4a")} /> : null}
    </AbsoluteFill>
  );
};
