// The playoff picks Short (PicksGrok), on the football set (shared/footballSet.ts) with the shared looks (team colours, the real
// head coaches) and background brand spots: the pickskit video component with this Short's story and timeline. Every
// score is an AI's pick, not a result. No sponsor spot (Shorts don't get one). Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const PICKSGROK: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "picksgrok/voice.mp3" };
export const PICKSGROK_FRAMES = lengthOf(PICKSGROK);
export const PicksGrok: React.FC = () => <PkVideo v={PICKSGROK} />;
