// "4 AIs Coached 2017 Alabama Against the 0-16 Browns" (AIRunsEverything, the episode). Run dream-1; every claim: claims.md.
import React from "react";
import { DreamVideo, VideoDef, lengthOf } from "./Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, SEG_TIMES, words } from "./timeline";

// No sponsor spot (Daniel, Dec 21 2026).

export const DREAM: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "dream/mix.m4a" };
export const DREAM_FRAMES = lengthOf(DREAM);
export const Dream: React.FC = () => <DreamVideo v={DREAM} />;
