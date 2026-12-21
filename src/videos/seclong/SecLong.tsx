// Long-form 2 (AIRunsEverything, 16:9, about 9 min 48 s): the SEC bias, blind and conference-swap runs in one story.
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen built 12-team brackets fair (run cfp-norank-1), with an
// SEC rule (cfp-secbias-1), blind (cfp-blind-1), and rebuilt seasons after three schedule trades (conf-swap-1, conf-swap-1c).
// No new run; one narration (Aaron Gerard, two parts joined). The wide kit: ../seclongfb. Every claim: claims.md.
import React from "react";
import { SecLongVideo, VideoDef, lengthOf } from "../seclongfb/Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"): Axon Learning, before the first reveal (segment 17, "35 spots became 43").
// len from `python3 scripts/sponsor_mix.py SecLong axon 17 1.0` (the voice was joined at its own speed, tempo 1.0), which
// also wrote public/seclong/mix.m4a. Run it again if align rewrites SEG_TIMES.
const SP = sponsorBreak("axon", SEG_TIMES, 17, 254, 1.0);

export const SECLONG: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "seclong/mix.m4a", sponsor: SP };
export const SECLONG_FRAMES = lengthOf(SECLONG);
export const SecLong: React.FC = () => <SecLongVideo v={SECLONG} />;
