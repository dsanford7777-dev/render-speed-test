// "4 AIs Ranked the Greatest QBs. Then Rings Didn't Count." (AIRunsEverything). Run qbtiers-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const QBTIERS: VideoDef = { story: STORY, items: ITEMS, photos: () => [], mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "qbtiers/voice.mp3" };
export const QBTIERS_FRAMES = lengthOf(QBTIERS);
export const QbTiers: React.FC = () => <EasyVideo v={QBTIERS} />;
