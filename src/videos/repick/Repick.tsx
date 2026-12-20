// Second-chance playoff picks (AIRunsEverything): run cfp-repicks-1 next to each AI's official first picks (cfp-picks-1),
// on the football set (pickskit). Story and narration are written by experiments/cfp/repicks_video.py. Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"): fourpines, least used and furthest away (last: R1Card Dec 20, Dream Dec 22;
// axon Crossing Dec 25, healthcareready Country Dec 28). Right before "So, did anyone change its mind?" (segment 4).
// at/len from scripts/sponsor_mix.py Repick fourpines 4 1.1083865181818182 (align run 50586169137; also writes mix.m4a).
export const SPONSOR_SEG = 4;
const SP = sponsorBreak("fourpines", SEG_TIMES, SPONSOR_SEG, 241, 1.1083865181818182);

export const REPICK: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "repick/mix.m4a", sponsor: SP };
export const REPICK_FRAMES = lengthOf(REPICK);
export const Repick: React.FC = () => <PkVideo v={REPICK} />;
