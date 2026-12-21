// Bowl leaderboard after the Dec 15-26 bowls (AIRunsEverything, the episode, Sun Dec 27 2026): run bowl-picks-1's
// entries (bowls-2026/picks.json) scored against the real results, on the football set (pickskit). Story and narration
// are written by experiments/cfp/bowlboard_video.py. Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"; Dec 25 axon, Dec 28 healthcareready, so fourpines): before the games
// nobody saw coming (segment 2). at/len/tempo from scripts/sponsor_mix.py BowlBoard fourpines 2 <tempo> after align.
export const SPONSOR_SEG = 2;
const SP = sponsorBreak("fourpines", SEG_TIMES, SPONSOR_SEG, 250, 1.0);

export const BOWLBOARD: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "bowlboard/mix.m4a", sponsor: SP };
export const BOWLBOARD_FRAMES = lengthOf(BOWLBOARD);
export const BowlBoard: React.FC = () => <PkVideo v={BOWLBOARD} />;
