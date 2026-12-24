// "4 AIs Rank College Football's Most Dominant Seasons" (AIRunsEverything). Run dominant-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const DOMINANT: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "dominant/voice.mp3", card: 64 };
export const DOMINANT_FRAMES = lengthOf(DOMINANT);
export const Dominant: React.FC = () => <EasyVideo v={DOMINANT} />;
