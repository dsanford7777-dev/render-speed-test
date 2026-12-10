// "4 AIs pick every bowl game" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each
// picked a winner and a score for the 36 bowl games outside the playoff, from both teams' 2026 seasons (results only: no
// rankings, polls or betting lines), and listed them from surest to shakiest. Run bowl-picks-1, three tries each; each AI's
// entry is its first valid answer (experiments/cfp/bowls-2026/picks.json). No pick is a result.
// Same format as the playoff episodes: a skin per AI's town, the camera travels between shots, the subscribe end card.
// One persistent 3D canvas posed per frame (View3D), labels and captions on top.
// Narration is muxed in by the render (public/bowls/mix.m4a: voice.mp3 with the sponsor line spliced in). Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, Sequence, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL, SEG_TIMES } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { SponsorBreak, sponsorBreak } from "../shared/SponsorSpot";
import { OUT } from "./world";

// Sponsor spot (Daniel, Dec 9 2026; flowing version Dec 10): Four Pines Digital, right before the picks are revealed
// (segment 3, "Now the picks."; the line opens "Before we reveal the results"). at/len from
// scripts/sponsor_mix.py Bowls fourpines 3 1.101254457142857 (also writes mix.m4a).
const TEMPO = 1.101254457142857;
const SP = sponsorBreak("fourpines", SEG_TIMES, 3, 251, TEMPO);
export const BOWLS_FRAMES = TOTAL + SP.len;
/** the episode on its own clock (SponsorBreak shifts it past the spot) */
const Body: React.FC<{ kit: NonNullable<ReturnType<typeof useKit>> }> = ({ kit }) => {
  const f = useCurrentFrame();
  return <View3D kit={kit} shot={shotAt(f)} f={f} visible />;
};
/** the episode's captions on the episode clock, hidden during the spot (else the last caption before it stays up,
 *  frozen by the slow motion, above the sponsor line's own captions) */
const EpCaptions: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= SP.at && f < SP.at + SP.len) return null;
  return <Sequence from={f >= SP.at + SP.len ? SP.len : 0} layout="none"><Captions /></Sequence>;
};
export const Bowls: React.FC = () => {
  const kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <SponsorBreak {...SP}>
        <Body kit={kit} />
        <Overlays />
      </SponsorBreak>
      <EpCaptions />
      <SubscribeTag total={BOWLS_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />
      {voice ? <Audio src={staticFile("bowls/mix.m4a")} /> : null}
    </AbsoluteFill>
  );
};
