// "BYU Beat Notre Dame. Every AI Took Notre Dame." (AIRunsEverything Short). Runs cfp-easywins-1 and cfp-norank-1; claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../easyfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const EASYBYU: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "easybyu/voice.mp3" };
export const EASYBYU_FRAMES = lengthOf(EASYBYU);
export const EasyByu: React.FC = () => <EasyVideo v={EASYBYU} />;
