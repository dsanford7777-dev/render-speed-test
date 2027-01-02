// Long-form (AIRunsEverything, 16:9, about 11 min): all 16 players of the "most electrifying" bracket, counted down.
// The saved run electric-1, one narration (Aaron Gerard, two parts). The wide kit without brand posters. Claims: claims.md.
import React from "react";
import { SecLongVideo, VideoDef, lengthOf } from "../seclongfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const ELECLONG: VideoDef = { story: STORY as unknown as VideoDef["story"], items: ITEMS as unknown as VideoDef["items"], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "eleclong/voice.mp3" };
export const ELECLONG_FRAMES = lengthOf(ELECLONG);
export const ElecLong: React.FC = () => <SecLongVideo v={ELECLONG} />;
