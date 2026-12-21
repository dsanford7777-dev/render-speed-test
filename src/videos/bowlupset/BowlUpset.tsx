// Bowl leaderboard Short (AIRunsEverything, Sun Dec 27 2026): the upset specials, from run bowl-picks-1's entries and the
// real results, on the football set (pickskit). Story and narration are written by experiments/cfp/bowlboard_video.py.
// No sponsor spot (Shorts don't get one). Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const BOWLUPSET: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "bowlupset/voice.mp3" };
export const BOWLUPSET_FRAMES = lengthOf(BOWLUPSET);
export const BowlUpset: React.FC = () => <PkVideo v={BOWLUPSET} />;
