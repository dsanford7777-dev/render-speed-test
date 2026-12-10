// "Four AIs pick every game of the playoff" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen were each given the 2026 season file (the one from the first playoff bracket video) and the real 12-team
// bracket, and asked to pick the winner and score of all 11 games, with how sure they are (three tries each; the first
// try is the official pick, scored as the real games are played). Run cfp-picks-1. Every score is an AI's pick, not a
// result. Same format as the playoff episodes: a skin per AI's town, the camera travels between shots, the subscribe end
// card. One persistent 3D canvas posed per frame (View3D), labels and captions on top. Narration is muxed in by the
// render (public/picks/mix.m4a: voice.mp3 with the sponsor line spliced in). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL, SEG_TIMES } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OutsideSpot, SponsorBreak, sponsorBreak } from "../shared/SponsorSpot";
import { OUT } from "./world";

// Sponsor spot (PRODUCTION.md "Sponsor spots"; rotation by publish date: Heisman axon Dec 10, coach of the year
// healthcareready Dec 12, so fourpines): right before the title-game reveal (segment 10). at/len from
// scripts/sponsor_mix.py Picks fourpines 10 1.0861694214285713 (also writes mix.m4a; V3 flowing spot at 104.2-112.7 s, Dec 10).
export const SPONSOR_SEG = 10;
const SP = sponsorBreak("fourpines", SEG_TIMES, SPONSOR_SEG, 255, 1.0861694214285713);
export const PICKS_FRAMES = TOTAL + SP.len;
/** the episode on its own clock (SponsorBreak shifts it past the spot) */
const Body: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>> }> = ({ kit }) => {
  const f = useCurrentFrame();
  return <View3D kit={kit} shot={shotAt(f)} f={f} visible />;
};
export const Picks: React.FC = () => {
  const kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <SponsorBreak {...SP}>
        <Body kit={kit} />
        <Overlays />
      </SponsorBreak>
      {/* the episode's captions sit outside the spot (PR 159), else the last word freezes under the flyer */}
      <OutsideSpot at={SP.at} len={SP.len}><Captions /></OutsideSpot>
      <SubscribeTag total={PICKS_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("picks/mix.m4a")} /> : null}
    </AbsoluteFill>
  );
};
