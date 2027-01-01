// "4 AIs Ranked the Greatest Coaches Ever. One Ranking Makes No Sense." (AIRunsEverything). Run greatcoach-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const GREATCOACH: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "greatcoach/voice.mp3" };
export const GREATCOACH_FRAMES = lengthOf(GREATCOACH);
export const GreatCoach: React.FC = () => <EasyVideo v={GREATCOACH} />;
