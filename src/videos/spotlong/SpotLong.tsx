// Long-form 3 (AIRunsEverything, 16:9, about 9 min 15 s): who deserved the last playoff spot, Boise State, USC or Alabama?
// Three tests on saved runs (no new run), the models' reasons checked against the real scores, one narration (Aaron Gerard).
// The wide kit: ../seclongfb, without brand posters or a sponsor spot. Every claim: claims.md.
import React from "react";
import { SecLongVideo, VideoDef, lengthOf } from "../seclongfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const SPOTLONG: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "spotlong/voice.mp3" };
export const SPOTLONG_FRAMES = lengthOf(SPOTLONG);
export const SpotLong: React.FC = () => <SecLongVideo v={SPOTLONG} />;
