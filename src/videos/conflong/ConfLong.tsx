// "Which conference is the toughest?" (AIRunsEverything, 16:9, about 10 min): 12 saved AI rankings, checked against the real scores
// and then against the real bowls. No new run, one narration (Aaron Gerard).
// The wide kit: ../seclongfb, without brand posters or a sponsor spot. Every claim: claims.md.
import React from "react";
import { SecLongVideo, VideoDef, lengthOf } from "../seclongfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const CONFLONG: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "conflong/voice.mp3" };
export const CONFLONG_FRAMES = lengthOf(CONFLONG);
export const ConfLong: React.FC = () => <SecLongVideo v={CONFLONG} />;
