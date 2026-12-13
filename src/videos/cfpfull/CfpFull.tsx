// "We gave 4 AIs everything" (AIRunsEverything, the full-data bracket episode): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7
// and Gemini 4 Hydrogen each built a 12-team 2026 playoff bracket from every game by quarter, every team's stats, ten past
// seasons and the award winners (run cfp-fulldata-1), compared with the results-only run (cfp-norank-1) and the committee's
// field. On the shared football set (../fullfb). Every claim: claims.md and experiments/cfp/check_video_full.py.
import React from "react";
import { FullVideo, VideoDef, lengthOf } from "../fullfb/Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"): Healthcare Ready, before the first result (segment 3, "First, the
// champion"). len from `python3 scripts/sponsor_mix.py CfpFull healthcareready 3 1.1109504086956523` (voice tempo in align
// run 49059422005), which also wrote public/cfpfull/mix.m4a. Run it again if align rewrites SEG_TIMES.
const SP = sponsorBreak("healthcareready", SEG_TIMES, 3, 262, 1.1109504086956523);

export const CFPFULL: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "cfpfull/mix.m4a", sponsor: SP, card: 62 };
export const CFPFULL_FRAMES = lengthOf(CFPFULL);
export const CfpFull: React.FC = () => <FullVideo v={CFPFULL} />;
