// Long-form 2 (AIRunsEverything, 16:9, about 9 min 40 s): the SEC bias, blind and conference-swap runs in one story.
// Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen built 12-team brackets fair (run cfp-norank-1), with an
// SEC rule (cfp-secbias-1), blind (cfp-blind-1), and rebuilt seasons after three schedule trades (conf-swap-1, conf-swap-1c).
// No new run; one narration (Aaron Gerard, two parts joined). The wide kit: ../seclongfb. Every claim: claims.md.
import React from "react";
import { SecLongVideo, VideoDef, lengthOf } from "../seclongfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words } from "./timeline";

// No sponsor spot (Daniel, Dec 21 2026: "take all of the sponsors out from all videos and shorts"): the voice plays as is.
export const SECLONG: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "seclong/voice.mp3" };
export const SECLONG_FRAMES = lengthOf(SECLONG);
export const SecLong: React.FC = () => <SecLongVideo v={SECLONG} />;
