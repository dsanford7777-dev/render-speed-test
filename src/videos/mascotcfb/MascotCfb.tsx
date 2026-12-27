// "All 4 AIs Picked the Same Dumbest Mascot" (AIRunsEverything). Runs mascots-college-1 and -2; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, PHOTO_SHOTS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const MASCOTCFB: VideoDef = { story: STORY, items: ITEMS, photos: PHOTO_SHOTS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "mascotcfb/voice.mp3" };
export const MASCOTCFB_FRAMES = lengthOf(MASCOTCFB);
export const MascotCfb: React.FC = () => <EasyVideo v={MASCOTCFB} />;
