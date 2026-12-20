// "4 AIs Coached 2017 Alabama Against the 0-16 Browns" (AIRunsEverything, the episode). Run dream-1; every claim: claims.md.
import React from "react";
import { DreamVideo, VideoDef, lengthOf } from "./Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"): Four Pines Digital, in the pause before game 1 (segment 3, the first
// result, 34 % in). len from `python3 scripts/sponsor_mix.py Dream fourpines 3 1.0` (voice tempo 1.0 in align run
// 48596081425), which also wrote public/dream/mix.m4a. Run it again if align rewrites SEG_TIMES.
const SP = sponsorBreak("fourpinesDec10", SEG_TIMES, 3, 275, 1.0);

export const DREAM: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "dream/mix.m4a", sponsor: SP };
export const DREAM_FRAMES = lengthOf(DREAM);
export const Dream: React.FC = () => <DreamVideo v={DREAM} />;
