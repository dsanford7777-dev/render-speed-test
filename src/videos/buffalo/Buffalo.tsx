// "Four AIs, snowed in" (AIRunsEverything, Buffalo Blizzard 2022 episode): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and
// Gemini 4 Hydrogen each run the buffalo-2022 town (a blizzard forecast two days ahead, a driving ban, snowed-in buildings).
// A simulation inspired by the Buffalo blizzard of December 23-27, 2022, not a recreation. The kit is the Montreal 1969
// episode's (one persistent 3D canvas posed per frame, a skin per AI, labels and captions on top) plus the snow: two
// snow lights, snow on the ground and the roofs, a drift over each snowed-in door (world.ts, ssets.ts) and falling snow
// (Overlays.tsx). Soundtrack: public/buffalo/mix.m4a (voice + sponsor line). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL, SEG_TIMES } from "./timeline";
import { Overlays, Snow } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { SponsorBreak, OutsideSpot, sponsorBreak } from "../shared/SponsorSpot";
import { OUT } from "./world";

// Sponsor spot (PRODUCTION.md "Sponsor spots"): Axon Learning, in the pause before Grok's part (segment 5, 26 % in).
// len from `python3 scripts/sponsor_mix.py Buffalo axon 5 1.1239368035714286` (voice tempo from align run 48694286465),
// which also wrote public/buffalo/mix.m4a. Run it again if align rewrites SEG_TIMES.
const SP = sponsorBreak("axon", SEG_TIMES, 5, 228, 1.1239368035714286);

export const BUFFALO_FRAMES = TOTAL + SP.len;

/** the 3D view, snow and labels on the episode's own clock (inside SponsorBreak: slowed during the spot) */
const Scene: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>> }> = ({ kit }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <View3D kit={kit} shot={shotAt(f)} f={f} visible />
      <Snow />
      <Overlays />
    </AbsoluteFill>
  );
};

export const Buffalo: React.FC = () => {
  const kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <SponsorBreak {...SP}><Scene kit={kit} /></SponsorBreak>
      <OutsideSpot at={SP.at} len={SP.len}><Captions /></OutsideSpot>
      {/* the subscribe end card, as Paradox Town does (Daniel, Dec 6) */}
      <SubscribeTag total={BUFFALO_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.cora.o} seed={OUT.cora.seed} />
      {voice ? <Audio src={staticFile("buffalo/mix.m4a")} /> : null}
    </AbsoluteFill>
  );
};
