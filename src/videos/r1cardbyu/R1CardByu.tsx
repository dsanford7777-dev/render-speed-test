// Round-one scorecard Short of the playoff picks (AIRunsEverything): run cfp-picks-1's official picks against the real
// first-round results, on the football set (pickskit). Story and narration are written by
// experiments/cfp/scorecard_video.py. No sponsor spot (Shorts don't get one). Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const R1CARDBYU: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "r1cardbyu/voice.mp3" };
export const R1CARDBYU_FRAMES = lengthOf(R1CARDBYU);
export const R1CardByu: React.FC = () => <PkVideo v={R1CARDBYU} />;
