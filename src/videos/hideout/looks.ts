// The survival tournament's cast: four humans, one per AI, in that AI's colours; neutral townspeople (never a judge's look).
import type { Outfit } from "../bridge/toon";
export type AI = "claude" | "gpt" | "grok" | "gemini";
export const AIS: AI[] = ["claude", "gpt", "grok", "gemini"];
export const AI_COL: Record<AI, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
/** the colour of an AI's drones, beams and rings: Grok's black would vanish at night, so its lights are white */
export const AI_LIT: Record<AI, string> = { claude: "#ff8a3c", gpt: "#2fe0a8", grok: "#f2f2fa", gemini: "#58a0ff" };
export const AI_NAME: Record<AI, string> = { claude: "CLAUDE", gpt: "GPT", grok: "GROK", gemini: "GEMINI" };
export const HUMAN: Record<AI, string> = { claude: "RUTH", gpt: "THEO", grok: "WADE", gemini: "IRIS" };
export type Dist = "harbor" | "oldtown" | "riverside" | "hilltop" | "millyard" | "airport";
export const DISTS: Dist[] = ["harbor", "oldtown", "riverside", "hilltop", "millyard", "airport"];
export const D_NAME: Record<Dist, string> = { harbor: "HARBOR", oldtown: "OLD TOWN", riverside: "RIVERSIDE", hilltop: "HILLTOP", millyard: "MILL YARD", airport: "AIRPORT" };
export type Kind = "apartment" | "house" | "bunker";
export type Who = { o: Outfit; seed: number; key: string };
const B = (o: Partial<Outfit> & { jacket: string }): Outfit => ({ pants: "#3a3f52", boots: "#2a2420", hat: "hair", hair: "#3a2a20", buttons: o.jacket, skin: "#f0d2b0", noDrop: true, browLow: true, hairTop: 0.3, noParting: true, browY: 17, ...o });
const T: Record<string, Outfit> = {
  // Ruth: rust field coat, cream scarf, silver hair
  claude: B({ jacket: "#cf6a38", pants: "#5a4636", boots: "#3a2a20", collar: "#fbeccb", buttons: "#fbeccb", belt: "#5a3420", hair: "#cfc8c0", skin: "#e2b48c" }),
  // Theo: green work jacket, brown skin, beard, spectacles
  gpt: B({ jacket: "#128a68", pants: "#4a4e42", boots: "#2a2420", shirt: "#eef4e6", buttons: "#f0c83c", hair: "#1a1414", goatee: "#1a1414", moustache: "#1a1414", skin: "#8a5a3c", glasses: true }),
  // Wade: black coat, orange braces, a wide dark hat
  grok: B({ jacket: "#26262e", pants: "#4a4a56", boots: "#101014", braces: "#ff7a2a", collar: "#ff7a2a", buttons: "#ff7a2a", hat: "fedora", cap: "#34343e", band: "#ff7a2a", hatLevel: true, browUnderBrim: true, hair: "#8a5a34", skin: "#f0d2b0" }),
  // Iris: blue jacket, gold collar, red hair
  gemini: B({ jacket: "#2f66d8", pants: "#26305a", boots: "#e8e4f4", collar: "#f0c83c", buttons: "#f0c83c", sash: "#f0c83c", hair: "#b8482a", skin: "#f4d8ba" }),
  "folk:1": B({ jacket: "#9a8f80", pants: "#5a5a66", hair: "#6a4a2c" }),
  "folk:2": B({ jacket: "#7a7f8a", pants: "#4a4a58", hair: "#1a1414", skin: "#a87048" }),
  "folk:3": B({ jacket: "#b0a48c", pants: "#5a4a3a", hair: "#c9a050", skin: "#e2b48c" }),
};
const seeds: Record<string, number> = { claude: 1451, gpt: 1461, grok: 1471, gemini: 1481 };
export const whoIs = (who: string): Who => ({ o: T[who] ?? T.claude, seed: seeds[who] ?? 1490 + Number(who.split(":")[1] ?? 0), key: "ho_" + who });
