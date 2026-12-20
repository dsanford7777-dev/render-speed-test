// Round-one scorecard of the playoff picks (AIRunsEverything, the episode): run cfp-picks-1's official picks scored
// against the real first-round results, on the football set (pickskit). Story and narration are written by
// experiments/cfp/scorecard_video.py. Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"; rotation by publish date: draft axon Dec 21, dream matchup fourpines
// Dec 22, so healthcareready): right before the first game's result (segment 2). at/len from
// scripts/sponsor_mix.py R1Card healthcareready 2 1.1815253846153846 (also writes mix.m4a; spot 18.40-26.63 s, Dec 20).
export const SPONSOR_SEG = 2;
const SP = sponsorBreak("healthcareready", SEG_TIMES, SPONSOR_SEG, 247, 1.1815253846153846);

export const R1CARD: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "r1card/mix.m4a", sponsor: SP };
export const R1CARD_FRAMES = lengthOf(R1CARD);
export const R1Card: React.FC = () => <PkVideo v={R1CARD} />;
