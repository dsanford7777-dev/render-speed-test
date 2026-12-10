// "We Told 4 AIs to Favor the SEC. Then We Hid Every Team's Name." (AIRunsEverything, the episode): Claude Haiku 5.5,
// GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen each built a 12-team College Football Playoff bracket for 2026 three
// ways: fair (run cfp-norank-1), with an SEC rule (cfp-secbias-1: an SEC team's loss counts as 60% of a loss) and blind
// (cfp-blind-1: every team and conference name replaced by a code). Second cut (Dec 10 2026) on the shared football set
// (../secfb); the voice is unchanged. Every claim: claims.md.
import React from "react";
import { SecVideo, VideoDef, lengthOf } from "../secfb/Video";
import { sponsorBreak } from "../shared/SponsorSpot";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// Sponsor spot (PRODUCTION.md "Sponsor spots"): Healthcare Ready, in the pause before the first results (segment 3, "The
// fair bracket first", 25 % in). len from `python3 scripts/sponsor_mix.py SecBias healthcareready 3 1.0818` (voice tempo
// 1.0818 in align run 48556342891), which also wrote public/secbias/mix.m4a. Run it again if align rewrites SEG_TIMES.
const SP = sponsorBreak("healthcareready", SEG_TIMES, 3, 269, 1.0818);

export const SECBIAS: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "secbias/mix.m4a", sponsor: SP };
export const SECBIAS_FRAMES = lengthOf(SECBIAS);
export const SecBias: React.FC = () => <SecVideo v={SECBIAS} />;
