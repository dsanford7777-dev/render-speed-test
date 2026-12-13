// FullGpt (AIRunsEverything Short from the full-data bracket run cfp-fulldata-1), on the shared football set (../fullfb).
// Every claim: claims.md and experiments/cfp/check_video_full.py.
import React from "react";
import { FullVideo, VideoDef, lengthOf } from "../fullfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const FULLGPT: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "fullgpt/voice.mp3" };
export const FULLGPT_FRAMES = lengthOf(FULLGPT);
export const FullGpt: React.FC = () => <FullVideo v={FULLGPT} />;
