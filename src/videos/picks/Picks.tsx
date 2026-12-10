// "Four AIs pick every game of the playoff" (AIRunsEverything, the episode), on the football set (shared/footballSet.ts)
// with the shared looks (team colours, the real head coaches) and background brand spots: the pickskit video component
// with this episode's story, timeline and sponsor spot. Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"; rotation by publish date: Heisman axon Dec 10, coach of the year
// healthcareready Dec 12, so fourpines): right before the title-game reveal (segment 10). at/len from
// scripts/sponsor_mix.py Picks fourpines 10 1.0861694214285713 (also writes mix.m4a; V3 flowing spot at 104.2-112.7 s, Dec 10).
export const SPONSOR_SEG = 10;
const SP = sponsorBreak("fourpines", SEG_TIMES, SPONSOR_SEG, 255, 1.0861694214285713);

export const PICKS: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "picks/mix.m4a", sponsor: SP };
export const PICKS_FRAMES = lengthOf(PICKS);
export const Picks: React.FC = () => <PkVideo v={PICKS} />;
