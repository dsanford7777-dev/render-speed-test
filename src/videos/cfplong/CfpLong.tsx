// Long-form (AIRunsEverything, 16:9, about 10 min): this season's teams in next season's 24-team playoff. Saved runs only (no
// new run), one narration (Aaron Gerard). The wide kit: ../seclongfb, without brand posters or a sponsor spot. Claims: claims.md.
import React from "react";
import { SecLongVideo, VideoDef, lengthOf } from "../seclongfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const CFPLONG: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "cfplong/voice.mp3" };
export const CFPLONG_FRAMES = lengthOf(CFPLONG);
export const CfpLong: React.FC = () => <SecLongVideo v={CFPLONG} />;
