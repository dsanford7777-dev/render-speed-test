// A Short from run fiesta-1 (see story.ts); the episode's kit (../fiesta). Every claim: ../fiesta/claims.md.
import React from "react";
import { FiestaVideo, VideoDef } from "../fiesta/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const FIESTAGROK: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "fiestagrok/voice.mp3" };
export const FIESTAGROK_FRAMES = TOTAL;
export const FiestaGrok: React.FC = () => <FiestaVideo v={FIESTAGROK} />;
