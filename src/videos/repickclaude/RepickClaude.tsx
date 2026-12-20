// Second-chance playoff picks (AIRunsEverything): run cfp-repicks-1 next to each AI's official first picks (cfp-picks-1),
// on the football set (pickskit). Story and narration are written by experiments/cfp/repicks_video.py. Every claim: claims.md.
import React from "react";
import { PkVideo, VideoDef, lengthOf } from "../pickskit/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

export const REPICKCLAUDE: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "repickclaude/voice.mp3" };
export const REPICKCLAUDE_FRAMES = lengthOf(REPICKCLAUDE);
export const RepickClaude: React.FC = () => <PkVideo v={REPICKCLAUDE} />;
