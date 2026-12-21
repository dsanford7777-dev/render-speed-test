// "What was the biggest story of 2026? We asked 4 AIs" (AIRunsEverything, episode for Thu 31 December 2026, 10 AM CT):
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were each given the same fact sheet (32 stories,
// each named on the year-end lists of at least two publishers, frozen 20 December) and asked for a top five, the story
// hardest to leave out, the one that will matter most in 2036 and the one that least belongs. Three tries each (run
// story-2026-1, 12 of 12 valid). Same kit as the Christmas episode: one persistent 3D canvas posed per frame (View3D),
// labels and captions on top, the subscribe end card. Narration is muxed in by the render (public/yearstory/mix.m4a:
// the voice with the sponsor's line). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL, SEG_TIMES } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { SponsorBreak, OutsideSpot, sponsorBreak } from "../shared/SponsorSpot";
import { OUT } from "./world";

// The sponsor spot (rotation: Healthcare Ready; Dec 27 and 29 carry Four Pines, Dec 30 Axon): the narrator's line goes
// in the pause before segment 3, after the three-way tie and before third place. LEN = len printed by
// scripts/sponsor_mix.py, TEMPO = the voice's tempo in the Align log; run sponsor_mix.py again after every align.
const LEN = 261, TEMPO = 1.1151329785714286;
const SP = sponsorBreak("healthcareready", SEG_TIMES, 3, LEN, TEMPO);

/** the 3D film and its labels on the episode's own clock (inside SponsorBreak the frame is the episode's, slowed under
 *  the spot); `outer` is the video's frame, which the framing check logs */
const Body: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>>; outer: number }> = ({ kit, outer }) => {
  const f = useCurrentFrame();
  return (
    <>
      <View3D kit={kit} shot={shotAt(Math.floor(f))} f={f} qf={outer} visible />
      <Overlays />
    </>
  );
};

export const YEARSTORY_FRAMES = TOTAL + SP.len;
export const YearStory: React.FC = () => {
  const outer = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <SponsorBreak {...SP}><Body kit={kit} outer={outer} /></SponsorBreak>
      <OutsideSpot at={SP.at} len={SP.len}><Captions /></OutsideSpot>
      <SubscribeTag total={YEARSTORY_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT.host.o} seed={OUT.host.seed} top={27.5} cardScale={0.86} feet={62} scale={0.9} reach={280} hop solid />
      {voice ? <Audio src={staticFile("yearstory/mix.m4a")} /> : null}
    </AbsoluteFill>
  );
};
