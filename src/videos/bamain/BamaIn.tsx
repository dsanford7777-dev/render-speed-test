// "We Put Alabama in Boise State's Playoff Spot" (AIRunsEverything). Runs cfp-swapin-alabama-1 and cfp-picks-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../easyfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const BAMAIN: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "bamain/voice.mp3" };
export const BAMAIN_FRAMES = lengthOf(BAMAIN);
export const BamaIn: React.FC = () => <EasyVideo v={BAMAIN} />;
