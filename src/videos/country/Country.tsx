// "We gave 4 AIs the same country to build" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4
// Hydrogen each got the same made-up country (Halvern), built a government and three laws borrowed from real countries,
// governed it through a year-3 recession under their own constitution, and scored the other three blind. Run country-1,
// three tries per stage; the video shows each AI's first valid try (try 1 everywhere). The laws were fact-checked by hand.
// Same format as the other episodes: a skin per AI's country, a dive at the start of the crisis and of Grok's part, the
// camera travels between shots, the subscribe end card. One persistent 3D canvas posed per frame (View3D), labels and
// captions on top.
// Narration is muxed in by the render (public/country/mix.m4a: voice.mp3 with the sponsor line spliced in). Every claim: claims.md.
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
import { SPONSOR_SEG, SPONSOR_LEN } from "./story";

// Sponsor spot (every new main episode gets one; ROTATION in shared/sponsors.ts), right before the scores.
// at/len from scripts/sponsor_mix.py Country axon 9 <tempo> (also writes mix.m4a). Check the rotation log before rendering.
const SP = sponsorBreak("healthcareready", SEG_TIMES, SPONSOR_SEG, SPONSOR_LEN);
export const COUNTRY_FRAMES = TOTAL + SP.len;
/** the episode on its own clock (SponsorBreak shifts it past the spot) */
const Body: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>> }> = ({ kit }) => {
  const f = useCurrentFrame();
  return <View3D kit={kit} shot={shotAt(f)} f={f} visible />;
};
export const Country: React.FC = () => {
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
      <SubscribeTag total={COUNTRY_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("country/mix.m4a")} /> : null}
    </AbsoluteFill>
  );
};
