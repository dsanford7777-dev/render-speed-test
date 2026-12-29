// "4 AIs Gave Lamar 2005 USC and Vick 2020 Alabama" (AIRunsEverything). Run dreamoff-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const DREAMOFF: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "dreamoff/voice.mp3" };
export const DREAMOFF_FRAMES = lengthOf(DREAMOFF);
export const DreamOff: React.FC = () => <EasyVideo v={DREAMOFF} />;
