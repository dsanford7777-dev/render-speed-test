// "4 AIs Ran the All-Time Playoff. Then We Hid the Names." (AIRunsEverything). Run alltime-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const ALLTIME: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "alltime/voice.mp3" };
export const ALLTIME_FRAMES = lengthOf(ALLTIME);
export const AllTime: React.FC = () => <EasyVideo v={ALLTIME} />;
