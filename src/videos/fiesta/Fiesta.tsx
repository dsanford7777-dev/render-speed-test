// "4 AIs Coached Tonight's Fiesta Bowl Before It Happened" (AIRunsEverything, the episode). Run fiesta-1; every claim: claims.md.
import React from "react";
import { FiestaVideo, VideoDef, lengthOf } from "./Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"): Axon Learning (rotation: Crossing Dec 25 axon, Country Dec 28
// healthcareready, Repick Dec 29 fourpines), in the pause before game 1 (segment 3). len and tempo from
// `python3 scripts/sponsor_mix.py Fiesta axon 3 1.0736877481481482` (tempo from align run 50595918225: at 1180, len 238), which also writes public/fiesta/mix.m4a. Run it again if align rewrites SEG_TIMES.
export const SPONSOR_SEG = 3;
const SP = sponsorBreak("axon", SEG_TIMES, SPONSOR_SEG, 238, 1.0736877481481482);

export const FIESTA: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "fiesta/mix.m4a", sponsor: SP };
export const FIESTA_FRAMES = lengthOf(FIESTA);
export const Fiesta: React.FC = () => <FiestaVideo v={FIESTA} />;
