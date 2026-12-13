// FullGrok (AIRunsEverything Short from the full-data bracket run cfp-fulldata-1), on the shared football set (../fullfb).
// Every claim: claims.md and experiments/cfp/check_video_full.py.
import React from "react";
import { FullVideo, VideoDef, lengthOf } from "../fullfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const FULLGROK: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "fullgrok/voice.mp3", card: 70 };
export const FULLGROK_FRAMES = lengthOf(FULLGROK);
export const FullGrok: React.FC = () => <FullVideo v={FULLGROK} />;
