// GPT had Texas in the Rose Bowl, then changed its mind (AIRunsEverything, the Short of the quarterfinal scorecard). Story and narration are written by experiments/cfp/qfcard_video.py; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../easyfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const QFFLIP: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "qfflip/voice.mp3" };
export const QFFLIP_FRAMES = lengthOf(QFFLIP);
export const QfFlip: React.FC = () => <EasyVideo v={QFFLIP} />;
