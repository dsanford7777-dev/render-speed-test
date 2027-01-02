// The four designers keep the looks viewers know (endcrime/looks.ts). New here: the made-up Bennett family, the contractor and
// one of the contractor's crew. Nobody else on this lot wears an AI's hat or colours.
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
  boss: [B({ jacket: "#e86a1c", pants: "#5a4a3a", boots: "#6a4a30", braces: "#f2e24a", belt: "#4a3424", hat: "visor", cap: "#f2ead8", band: "#8a6a4a", hatLevel: true, browUnderBrim: true, hair: "#4a4a4a", moustache: "#4a4a4a", skin: "#d9a67c" }), 1249],
  crew: [B({ jacket: "#8a8a7a", pants: "#4a4238", boots: "#6a4a30", braces: "#e86a1c", hat: "visor", cap: "#e86a1c", band: "#5a2a10", hatLevel: true, browUnderBrim: true, hair: "#1a1414", skin: "#8a5a3c" }), 1259],
};
export const whoIs = (who: string): Who => (T[who] ? { o: T[who][0], seed: T[who][1], key: "hs_" + who } : aiWho(who));
