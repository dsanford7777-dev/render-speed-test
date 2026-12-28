// Long-form (AIRunsEverything, 16:9, about 10 min): 16 of the greatest college football coaches, counted down.
// The saved run greatcoach-1 (no new run), one narration (Aaron Gerard). The wide kit: ../seclongfb, without brand posters
// or a sponsor spot. Every claim: claims.md.
import React from "react";
import { SecLongVideo, VideoDef, lengthOf } from "../seclongfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const GREATLONG: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "greatlong/voice.mp3" };
export const GREATLONG_FRAMES = lengthOf(GREATLONG);
export const GreatLong: React.FC = () => <SecLongVideo v={GREATLONG} />;
