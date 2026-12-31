// "8 undefeated champions, the losers keep playing" (AIRunsEverything long-form, 16:9): one run (undefeated-1a and -1b), one
// narration (Aaron Gerard). The wide kit: ../seclongfb, without brand posters or a sponsor spot. Every claim: claims.md.
import React from "react";
import { getInputProps } from "remotion";
import { SubscribeTag, subscribeAt } from "../shared/SubscribeTag";
import { coachOutfit } from "../shared/looks";
import { OUT } from "../seclongfb/world";
import { SecLongVideo, VideoDef, lengthOf } from "../seclongfb/Video";
import { STORY, ITEMS, CAPTION_MUTE } from "./story";
import { FPS, TOTAL, words, wordAt } from "./timeline";

// the past teams' coaches are plain coaches in team colours (coach@Miami would dress today's coach)
["Miami", "LSU", "Texas", "Auburn", "Clemson", "Florida State"].forEach((t, i) => { OUT["past:" + t] = { o: coachOutfit(t, undefined, { headset: true }), seed: 961 + i, key: "past:" + t }; });

export const UNDEFLONG: VideoDef = { story: STORY, items: ITEMS, mute: CAPTION_MUTE, words, fps: FPS, total: TOTAL, audio: "undeflong/voice.mp3" };
export const UNDEFLONG_FRAMES = lengthOf(UNDEFLONG);
/** line 45 asks viewers to subscribe: the same card as at the end, its slap on the word (scripts/slap_times.py adds the sound) */
const ASK = subscribeAt(wordAt(45, "subscribe"));
export const UndefLong: React.FC = () => (<>
  <SecLongVideo v={UNDEFLONG} />
  {(getInputProps() as { bare?: boolean }).bare ? null : <SubscribeTag at={ASK} name="AIRunsEverything" badge="AI" line="real AIs, real experiments" outfit={OUT["ai:claude"].o} seed={OUT["ai:claude"].seed} />}
</>);
