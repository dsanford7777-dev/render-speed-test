// "4 AIs Seeded the College Football Playoff Twice" (AIRunsEverything long-form, 16:9, about 9:51): both bracket runs in
// one story. Round 1: Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen pick and seed the 12-team playoff
// with the committee's rankings in their file (experiments/runs/cfp-bracket-1). Round 2: the same question with every
// ranking, poll and the real bracket taken out (experiments/runs/cfp-norank-1). Three tries each; the video shows each
// AI's first complete answer and counts all of them. Same kit as the bracket Shorts: a skin per AI's town, a dive at the
// start of each AI's part, the camera travels between shots, the subscribe end card. One sponsor spot (v3, Dec 10: the narrator
// reads the line straight on, the flyer is pinned over the slowed scene), before segment 39. Narration (public/bracketlong/voice.mp3, sponsor line spliced in: mix.m4a) is muxed in by the
// render. Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL, SEG_TIMES } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { sponsorBreak, SponsorBreak, OutsideSpot } from "../shared/SponsorSpot";
import { OUT } from "./world";

/** the sponsor spot (v3): before segment 39 ("All 4 flipped the committee"); 275 = len from scripts/sponsor_mix.py (tempo 1.0) */
export const SP = sponsorBreak("fourpinesDec10", SEG_TIMES, 39, 275, 1.0);
export const BRACKETLONG_FRAMES = TOTAL + SP.len;

export const BracketLong: React.FC = () => {
  const kit = useKit();
  const inp = getInputProps() as { voice?: boolean; bare?: boolean };
  if (!kit) return null;
  // the episode clock runs inside SponsorBreak (slow motion under the flyer during the spot); the episode's captions
  // sit outside it in OutsideSpot so no caption freezes during the spot (PRODUCTION.md, "Sponsor spots")
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <SponsorBreak {...SP} wide>
        <Inner kit={kit} />
      </SponsorBreak>
      {inp.bare ? null : <OutsideSpot at={SP.at} len={SP.len}><Captions /></OutsideSpot>}
      {inp.bare ? null : <SubscribeTag total={BRACKETLONG_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />}
      {inp.voice ? <Audio src={staticFile("bracketlong/mix.m4a")} /> : null}
    </AbsoluteFill>
  );
};
const Inner: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>> }> = ({ kit }) => {
  const f = useCurrentFrame(), bare = (getInputProps() as { bare?: boolean }).bare;
  // bare: the 3D view alone (thumbnail frames)
  return (
    <AbsoluteFill>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible w={1920} h={1080} />
      {bare ? null : <Overlays />}
    </AbsoluteFill>
  );
};
