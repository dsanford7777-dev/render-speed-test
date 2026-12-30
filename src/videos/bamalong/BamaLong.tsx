// "Did Alabama get robbed?" (AIRunsEverything long-form, 16:9): six saved bracket runs and the swap run, no new run,
// one narration (Aaron Gerard).
// The wide kit: ../seclongfb, without brand posters or a sponsor spot. Every claim: claims.md.
import React from "react";
import { getInputProps } from "remotion";
import { SubscribeTag, subscribeAt } from "../shared/SubscribeTag";
import { OUT } from "../seclongfb/world";
import { SecLongVideo, VideoDef, lengthOf } from "../seclongfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words, wordAt } from "./timeline";

export const BAMALONG: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "bamalong/voice.mp3" };
export const BAMALONG_FRAMES = lengthOf(BAMALONG);
/** line 42 asks viewers to subscribe: the same card as at the end, its slap on the word (scripts/slap_times.py adds the sound) */
const ASK = subscribeAt(wordAt(42, "subscribe"));
export const BamaLong: React.FC = () => (<>
  <SecLongVideo v={BAMALONG} />
  {(getInputProps() as { bare?: boolean }).bare ? null : <SubscribeTag at={ASK} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT["ai:claude"].o} seed={OUT["ai:claude"].seed} />}
</>);
