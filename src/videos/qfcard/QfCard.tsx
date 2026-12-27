// The quarterfinal scorecard of the playoff picks (AIRunsEverything, the episode). Story and narration are written by experiments/cfp/qfcard_video.py; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../easyfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const QFCARD: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "qfcard/voice.mp3" };
export const QFCARD_FRAMES = lengthOf(QFCARD);
export const QfCard: React.FC = () => <EasyVideo v={QFCARD} />;
