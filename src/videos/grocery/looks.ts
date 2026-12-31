// The four AIs keep the looks viewers know (endcrime/looks.ts). The Bennetts wear what they wear in the house episode.
import type { Outfit } from "../bridge/toon";
import { whoIs as aiWho, AI, AIS, AI_COL, AI_NAME, Who } from "../endcrime/looks";
export { AIS, AI_COL, AI_NAME };
export type { AI, Who };
const B = (o: Partial<Outfit> & { jacket: string }): Outfit => ({ pants: "#3a3f52", boots: "#2a2420", hat: "hair", hair: "#3a2a20", buttons: o.jacket, skin: "#f0d2b0", noDrop: true, browLow: true, hairTop: 0.3, noParting: true, browY: 17, ...o });
const T: Record<string, [Outfit, number]> = {
  mark: [B({ jacket: "#a83a3a", shirt: "#f4f1ea", pants: "#3f5a86", boots: "#6a4a30", hair: "#6a4a2c", moustache: "#6a4a2c", skin: "#eec8a4" }), 1201],
  dana: [B({ jacket: "#e0b33a", dress: "#e0b33a", pants: "#3f5a86", boots: "#7a4a3a", collar: "#ffffff", hair: "#7a2f1c", skin: "#f3d3b4" }), 1213],
  maya: [B({ jacket: "#7a4fa8", dress: "#7a4fa8", pants: "#33384a", boots: "#f4f1ea", collar: "#f0c6de", hair: "#8a3a20", skin: "#f3d3b4" }), 1227],
  luke: [B({ jacket: "#4f7f9a", pants: "#4a4a58", boots: "#f4f1ea", hair: "#5a3e26", skin: "#eec8a4" }), 1231],
  /** the volunteer who photographs price tags, and a store worker: nobody real */
  vol: [B({ jacket: "#3f9a8a", pants: "#4a4238", boots: "#f4f1ea", hair: "#1a1414", skin: "#a87048", glasses: true }), 1301],
  clerk: [B({ jacket: "#f4f1ea", pants: "#33384a", boots: "#2a2420", braces: "#2f8a4c", belt: "#2f8a4c", hair: "#2a2220", skin: "#c99a6c" }), 1307],
};
export const FAM = ["mark", "dana", "maya", "luke"];
export const whoIs = (who: string): Who => (T[who] ? { o: T[who][0], seed: T[who][1], key: "gr_" + who } : aiWho(who));
