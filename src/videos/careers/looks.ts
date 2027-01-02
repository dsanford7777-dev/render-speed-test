// The Bennetts and the four AIs as in the grocery episode; the twins also in the clothes of the jobs the AIs picked.
import type { Outfit } from "../bridge/toon";
import { whoIs as base, AIS, AI_COL, AI_NAME, AI, Who, FAM } from "../grocery/looks";
export { AIS, AI_COL, AI_NAME, FAM };
export type { AI, Who };
const L = base("luke"), Y = base("maya");
const v = (w: Who, key: string, o: Partial<Outfit>): [string, Who] => [key, { o: { ...w.o, ...o } as Outfit, seed: w.seed, key: "ca_" + key }];
const HAT = (cap: string): Partial<Outfit> => ({ hat: "hardhat", cap, hatUp: 0.08 } as Partial<Outfit>);
const T: Record<string, Who> = Object.fromEntries([
  v(L, "lukeE", { jacket: "#e8702a", buttons: "#e8702a", pants: "#3f4a66", boots: "#6a4a30", ...HAT("#f4f1ea") }),
  v(L, "lukeP", { jacket: "#2f6f9a", buttons: "#2f6f9a", pants: "#33405a", boots: "#6a4a30", ...HAT("#f0c02a") }),
  v(L, "lukeD", { jacket: "#3a4a6a", buttons: "#d8dce4", pants: "#3a4a6a", boots: "#2a2420", belt: "#1a1a22" }),
  v(L, "lukeM", { jacket: "#8a8f9a", buttons: "#8a8f9a", pants: "#4a4a58", boots: "#2a2420", glasses: true, ...HAT("#2f8a4c") }),
  v(Y, "mayaC", { jacket: "#c8e03a", dress: undefined, buttons: "#c8e03a", collar: undefined, pants: "#7a4fa8", boots: "#6a4a30", ...HAT("#f4f1ea") }),
  v(Y, "mayaD", { glasses: true }),
  v(Y, "mayaG", { jacket: "#27406e", dress: "#27406e", collar: "#ffd23a", sash: "#ffd23a", buttons: "#27406e" }),
  v(L, "lukeG", { jacket: "#27406e", pants: "#27406e", collar: "#ffd23a", sash: "#ffd23a", buttons: "#27406e" }),
]);
export const whoIs = (who: string): Who => T[who] ?? base(who);
