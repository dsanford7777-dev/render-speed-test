// "4 AIs Seeded the College Football Playoff Twice" (AIRunsEverything long-form, 16:9, about 9:51): both bracket runs in
// one story. Round 1: Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen pick and seed the 12-team playoff
// with the committee's rankings in their file (experiments/runs/cfp-bracket-1). Round 2: the same question with every
// ranking, poll and the real bracket taken out (experiments/runs/cfp-norank-1). Three tries each; the video shows each
// AI's first complete answer and counts all of them. Same kit as the bracket Shorts: a skin per AI's town, a dive at the
// start of each AI's part, the camera travels between shots, the subscribe end card. One sponsor spot (the town board),
// before segment 39. Narration (public/bracketlong/voice.mp3, sponsor line spliced in: mix.m4a) is muxed in by the
// render. Every claim: claims.md.
import React from "react";
import { AbsoluteFill, Audio, Sequence, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { shotAt } from "./story";
import { TOTAL, SEG_TIMES } from "./timeline";
import { Overlays } from "./Overlays";
import { Captions } from "./Captions";
import { SubscribeTag } from "../shared/SubscribeTag";
import { sponsorBreak, TownBoard } from "../shared/SponsorSpot";
import { OUT } from "./world";

/** the sponsor spot: before segment 39 ("All 4 flipped the committee"); 137 = len from scripts/sponsor_mix.py (tempo 1.0) */
export const SP = sponsorBreak("fourpines", SEG_TIMES, 39, 137);
export const BRACKETLONG_FRAMES = TOTAL + SP.len;

/** the portrait town board, scaled to the frame's height and centred, sky and grass to either side */
const WideBoard: React.FC<{ t: number }> = ({ t }) => {
  const k = 1080 / 1920, w = 1080 * k;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#8ccbec 0%, #cde9f4 40%, #e8f2e6 62%)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240 * k, bottom: 0, background: "#7fb35a", borderTop: "4px solid #120c16" }} />
      <div style={{ position: "absolute", left: (1920 - w) / 2, top: 0, width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: "0 0", overflow: "hidden" }}>
        <TownBoard id={SP.id} t={t} len={SP.len} host={{ o: OUT.june.o, seed: OUT.june.seed }} />
      </div>
    </AbsoluteFill>
  );
};

export const BracketLong: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  const voice = (getInputProps() as { voice?: boolean }).voice;
  if (!kit) return null;
  const during = f >= SP.at && f < SP.at + SP.len, after = f >= SP.at + SP.len, t = f - SP.at;
  // the episode's own clock: f before the spot, held at at-1 during it, f-len after it (one Sequence whose offset
  // moves, so the 3D canvas is never remounted); the board is opaque and hard-cut in and out (a held 3D canvas draws black)
  return (
    <AbsoluteFill style={{ background: "#1a1416" }}>
      <Sequence from={after ? SP.len : during ? t + 1 : 0} layout="none">
        <Inner kit={kit} />
      </Sequence>
      {during ? <WideBoard t={t} /> : null}
      {(getInputProps() as { bare?: boolean }).bare ? null : <SubscribeTag total={BRACKETLONG_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.june.o} seed={OUT.june.seed} />}
      {voice ? <Audio src={staticFile("bracketlong/mix.m4a")} /> : null}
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
      {bare ? null : <Captions />}
    </AbsoluteFill>
  );
};
