// Bowl leaderboard after the Dec 15-26 bowls (AIRunsEverything, the episode, Sun Dec 27 2026): run bowl-picks-1's
// entries (bowls-2026/picks.json) scored against the real results, on the football set (pickskit). Story and narration
// are written by experiments/cfp/bowlboard_video.py. Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

// No sponsor spot (Daniel, Dec 21 2026: sponsors out of all videos and Shorts).
export const BOWLBOARD: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "bowlboard/voice.mp3" };
export const BOWLBOARD_FRAMES = lengthOf(BOWLBOARD);
export const BowlBoard: React.FC = () => <PkVideo v={BOWLBOARD} />;
