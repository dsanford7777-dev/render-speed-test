// "4 AIs Drafted College Football Dream Teams, Then Played for a Title" (AIRunsEverything, the episode). Run draft-2;
// every claim: claims.md.
import React from "react";
import { DraftVideo, VideoDef, lengthOf } from "./Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"): Axon Learning, in the pause before semifinal 1 (segment 5, the first
// result, 48 % in). len from `python3 scripts/sponsor_mix.py Draft axon 5 1.075348678082192` (the voice tempo of align
// run 48607928560), which also wrote public/draft/mix.m4a. Run it again if align rewrites SEG_TIMES.
const SP = sponsorBreak("axon", SEG_TIMES, 5, 238, 1.075348678082192);

export const DRAFT: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "draft/mix.m4a", sponsor: SP };
export const DRAFT_FRAMES = lengthOf(DRAFT);
export const Draft: React.FC = () => <DraftVideo v={DRAFT} />;
