// A Short from run fiesta-1 (see story.ts); the episode's kit (../fiesta). Every claim: ../fiesta/claims.md.
import React from "react";
import { FiestaVideo, VideoDef } from "../fiesta/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const FIESTAGEM: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "fiestagem/voice.mp3" };
export const FIESTAGEM_FRAMES = TOTAL;
export const FiestaGem: React.FC = () => <FiestaVideo v={FIESTAGEM} />;
