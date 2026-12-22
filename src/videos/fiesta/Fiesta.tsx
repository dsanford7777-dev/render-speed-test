// "4 AIs Coached Tonight's Fiesta Bowl Before It Happened" (AIRunsEverything, the episode). Run fiesta-1; every claim: claims.md.
import React from "react";
import { FiestaVideo, VideoDef, lengthOf } from "./Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

// No sponsor spot: Daniel, Dec 21 2026: "take aall of the sponsors out from all videos and shorts".
export const FIESTA: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "fiesta/voice.mp3" };
export const FIESTA_FRAMES = lengthOf(FIESTA);
export const Fiesta: React.FC = () => <FiestaVideo v={FIESTA} />;
