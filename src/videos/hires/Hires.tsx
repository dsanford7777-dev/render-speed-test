// "We asked four AIs to grade every new college football head coach" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen were each given the same sheet of the 14 FBS head-coach hires announced by December 10, 2026 and asked
// for a letter grade for each hire's fit, plus the best hire, the worst hire and the biggest gamble. Three tries each (run
// hires-1); the video shows each AI's first answer. A grade here is an AI's opinion on the sheet, not the channel's.
// One persistent 3D canvas posed per frame (View3D), labels and captions on top, the subscribe end card. Narration is
// muxed in by the render (public/hires/mix.m4a: voice.mp3 with the sponsor line spliced in). Every claim: claims.md.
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

// Sponsor spot (every new main episode gets one; rotation: Axon follows Four Pines), in the pause before segment 5
// ("So who got the top grades?"). len from `python3 scripts/sponsor_mix.py Hires axon 5 <tempo>` (also writes mix.m4a;
// tempo 1.1829427636363636 from the align run). Run it again whenever align rewrites SEG_TIMES.
const SP = sponsorBreak("axon", SEG_TIMES, 5, 217, 1.1829427636363636);
export const HIRES_FRAMES = TOTAL + SP.len;
/** the episode on its own clock (SponsorBreak shifts it past the spot) */
const Body: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>> }> = ({ kit }) => {
  const f = useCurrentFrame();
  return <View3D kit={kit} shot={shotAt(f)} f={f} visible />;
};
export const Hires: React.FC = () => {
  const kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <SponsorBreak {...SP}>
        <Body kit={kit} />
        <Overlays />
      </SponsorBreak>
      {/* the episode's captions stay outside the spot, so no caption freezes under the sponsor line's own */}
      <OutsideSpot at={SP.at} len={SP.len}><Captions /></OutsideSpot>
      {/* len 88: the card comes up only once the last board shot (the four Rivers grades) has gone */}
      <SubscribeTag total={HIRES_FRAMES} len={88} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("hires/mix.m4a")} /> : null}
    </AbsoluteFill>
  );
};
