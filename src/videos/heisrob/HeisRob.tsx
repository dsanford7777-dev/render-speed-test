// "4 AIs Re-Voted the Heisman. Then the Bowls Counted." (AIRunsEverything). Run heisrob-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const HEISROB: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "heisrob/voice.mp3" };
export const HEISROB_FRAMES = lengthOf(HEISROB);
export const HeisRob: React.FC = () => <EasyVideo v={HEISROB} />;
