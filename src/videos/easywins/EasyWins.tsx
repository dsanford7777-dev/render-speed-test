// "We Erased Every Easy Win. Utah Fell." (AIRunsEverything). Runs cfp-easywins-1 and cfp-norank-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../easyfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const EASYWINS: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "easywins/voice.mp3" };
export const EASYWINS_FRAMES = lengthOf(EASYWINS);
export const EasyWins: React.FC = () => <EasyVideo v={EASYWINS} />;
