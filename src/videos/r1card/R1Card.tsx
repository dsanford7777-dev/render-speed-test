// Round-one scorecard of the playoff picks (AIRunsEverything, the episode): run cfp-picks-1's official picks scored
// against the real first-round results, on the football set (pickskit). Story and narration are written by
// experiments/cfp/scorecard_video.py. Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

// Sponsor spot: added after the voice is aligned (sponsorBreak(id, SEG_TIMES, 2, len, tempo) before segment 2, the first
// game's result; scripts/sponsor_mix.py R1Card <id> 2 <tempo> prints at/len and writes public/r1card/mix.m4a).
export const R1CARD: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "r1card/voice.mp3" };
export const R1CARD_FRAMES = lengthOf(R1CARD);
export const R1Card: React.FC = () => <PkVideo v={R1CARD} />;
