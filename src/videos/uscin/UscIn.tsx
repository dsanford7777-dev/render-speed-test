// "We Gave USC Boise State's Playoff Spot" (AIRunsEverything). Runs cfp-swapin-usc-1, cfp-picks-1 and cfp-swapin-alabama-1;
// every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../easyfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const USCIN: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "uscin/voice.mp3" };
export const USCIN_FRAMES = lengthOf(USCIN);
export const UscIn: React.FC = () => <EasyVideo v={USCIN} />;
