// "AI ranked college football uniforms, then we covered the logos" (AIRunsEverything). Run uniforms-1; every claim: claims.md.
import React from "react";
import { EasyVideo, VideoDef, lengthOf } from "../mascotfb/Video";
import { STORY, ITEMS, PHOTO_SHOTS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const UNIFORMS: VideoDef = { story: STORY, items: ITEMS, photos: PHOTO_SHOTS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "uniforms/voice.mp3" };
export const UNIFORMS_FRAMES = lengthOf(UNIFORMS);
export const Uniforms: React.FC = () => <EasyVideo v={UNIFORMS} />;
