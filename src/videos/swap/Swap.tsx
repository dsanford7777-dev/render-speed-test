// "Conference swap" (AIRunsEverything, the episode): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen call
// every game of three conference trades (runs conf-swap-1 and conf-swap-1c) and rebuild the playoff. On the shared football
// set (../swapfb). Every claim: claims.md.
import React from "react";
import { SecVideo, VideoDef, lengthOf } from "../swapfb/Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"): Axon Learning, before the first trade's results (segment 3, "Trade 1").
// len from `python3 scripts/sponsor_mix.py Swap axon 3 1.0779470986842106` (voice tempo in align run 48703205982), which
// also wrote public/swap/mix.m4a (spot 992, 237 frames). Run it again if align rewrites SEG_TIMES.
const SP = sponsorBreak("axon", SEG_TIMES, 3, 237, 1.0779470986842106);

export const SWAP: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "swap/mix.m4a", sponsor: SP };
export const SWAP_FRAMES = lengthOf(SWAP);
export const Swap: React.FC = () => <SecVideo v={SWAP} />;
