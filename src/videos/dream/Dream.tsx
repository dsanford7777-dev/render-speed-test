// "4 AIs Coached 2017 Alabama Against the 0-16 Browns" (AIRunsEverything, the episode). Run dream-1; every claim: claims.md.
import React from "react";
import { DreamVideo, VideoDef } from "./Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const DREAM: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "dream/voice.mp3" };
export const DREAM_FRAMES = TOTAL;
export const Dream: React.FC = () => <DreamVideo v={DREAM} />;
