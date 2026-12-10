// "Eat immediately next turn" (AIRunsEverything Short): the mayor of GPT-6.1 Terra's second town with no police powers
// (run montreal-2/gpt-6-1-terra), from the runs' own logs. Its own script, shots and voice (public/mtlmayor/voice.mp3);
// nothing is cut from the Montreal 1969 episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const MTL_MAYOR_FRAMES = TOTAL;
export const MtlMayor: React.FC = () => (
  <Solo story={STORY} voice="mtlmayor/voice.mp3"
    card={<SubscribeTag total={MTL_MAYOR_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
