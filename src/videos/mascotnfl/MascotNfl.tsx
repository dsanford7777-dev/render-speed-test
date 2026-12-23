// "4 AIs Pick the NFL's Dumbest Mascot" (AIRunsEverything). Run mascots-nfl-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, PHOTO_SHOTS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const MASCOTNFL: VideoDef = { story: STORY, items: ITEMS, photos: PHOTO_SHOTS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "mascotnfl/voice.mp3", card: 64 };
export const MASCOTNFL_FRAMES = lengthOf(MASCOTNFL);
export const MascotNfl: React.FC = () => <EasyVideo v={MASCOTNFL} />;
