// Second-chance playoff picks (AIRunsEverything): run cfp-repicks-1 next to each AI's official first picks (cfp-picks-1),
// on the football set (pickskit). Story and narration are written by experiments/cfp/repicks_video.py. Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

// No sponsor spot (Daniel, Dec 21 2026: "take aall of the sponsors out from all videos and shorts").

export const REPICK: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "repick/voice.mp3" };
export const REPICK_FRAMES = lengthOf(REPICK);
export const Repick: React.FC = () => <PkVideo v={REPICK} />;
