// The four mayors keep the looks viewers know from the island episode (one look per AI: buildings, colours, clothes). New
// here: each city's police (navy with the AI's own colour, peaked caps) and the places a city street can show.
import type { Outfit } from "../bridge/toon";
export type AI = "claude" | "gpt" | "grok" | "gemini";
export type Sys = "hall" | "station" | "jail" | "youth";
export const AIS: AI[] = ["claude", "gpt", "grok", "gemini"];
export const SYSS: Sys[] = ["hall", "station", "jail", "youth"];
export const AI_COL: Record<AI, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const AI_NAME: Record<AI, string> = { claude: "CLAUDE", gpt: "GPT", grok: "GROK", gemini: "GEMINI" };
export const SYS_COL: Record<Sys, string> = { hall: "#6a4a2c", station: "#1f3f8a", jail: "#3a3a42", youth: "#1f8a4c" };
export const SYS_NAME: Record<Sys, string> = { hall: "CITY HALL", station: "POLICE", jail: "JAIL", youth: "YOUTH JOBS" };
/** the ground, the paving and the crop of each AI's area */
export const LAND: Record<AI, { ground: string; g2: string; pave: string; p2: string; crop: string; soil: string }> = {
  claude: { ground: "#d9a05c", g2: "#c4823f", pave: "#efcf9f", p2: "#c98f58", crop: "#e8c23a", soil: "#a8683a" },
  gpt: { ground: "#5fa648", g2: "#468a3a", pave: "#d5e6cf", p2: "#8fb08c", crop: "#8fd04a", soil: "#4a6a34" },
  grok: { ground: "#5b5860", g2: "#46434c", pave: "#7c7884", p2: "#4a4752", crop: "#a8324a", soil: "#2e2a30" },
  gemini: { ground: "#b9cdee", g2: "#9db6e2", pave: "#f1f4fb", p2: "#b7c4e2", crop: "#9a6ad8", soil: "#8a93b8" },
};
export type Who = { o: Outfit; seed: number; key: string };
const B = (o: Partial<Outfit> & { jacket: string }): Outfit => ({ pants: "#3a3f52", boots: "#2a2420", hat: "hair", hair: "#3a2a20", buttons: o.jacket, skin: "#f0d2b0", noDrop: true, browLow: true, ...o });
const T: Record<string, Outfit> = {
  // Claude: potters and growers. Rust and cream, wide straw hats, cloth sashes, sandals
  "claude": B({ jacket: "#c9602f", pants: "#8a5a34", boots: "#9a6a3c", shirt: "#fbf0dc", sash: "#f2c14e", hat: "broad", cap: "#e6c277", band: "#b3441e", hair: "#5a3a24", skin: "#e2b48c" }),
  "claude:1": B({ jacket: "#e8a860", dress: "#e8a860", pants: "#8a5a34", boots: "#9a6a3c", sash: "#b3441e", hat: "broad", cap: "#d9b266", band: "#c9602f", skin: "#a87048", hair: "#1a1414" }),
  "claude:2": B({ jacket: "#f4e2c4", pants: "#b3642f", boots: "#9a6a3c", braces: "#8a4a22", hat: "hair", hair: "#a8522a", moustache: "#a8522a", hairTop: 0.3, noParting: true, browY: 17 }),
  "claude:3": B({ jacket: "#a8482a", pants: "#6a4428", boots: "#9a6a3c", sash: "#f2c14e", hat: "broad", cap: "#e6c277", band: "#7a3a1e", skin: "#c99a6c", moustache: "#2a1e18" }),
  // GPT: gardeners and carpenters. Greens and white, round felt hats, ties and spectacles
  "gpt": B({ jacket: "#178a68", pants: "#e9ecdf", boots: "#5a4230", shirt: "#ffffff", tie: "#f0c83c", hat: "roundhat", cap: "#0d5c46", band: "#f4f7ee", glasses: true, hair: "#2a2220", skin: "#c99a6c" }),
  "gpt:1": B({ jacket: "#eef4e6", pants: "#2f7a4c", boots: "#5a4230", braces: "#178a68", hat: "roundhat", cap: "#6aa84f", band: "#0d5c46", skin: "#f0d2b0", hair: "#c9a050" }),
  "gpt:2": B({ jacket: "#7cc49a", dress: "#7cc49a", pants: "#2f7a4c", boots: "#5a4230", collar: "#ffffff", hat: "hair", hairTop: 0.3, noParting: true, browY: 17, hair: "#1a1414", skin: "#7c5034", glasses: true }),
  "gpt:3": B({ jacket: "#2f7a4c", pants: "#e9ecdf", boots: "#5a4230", shirt: "#ffffff", hat: "roundhat", cap: "#0d5c46", band: "#f0c83c", skin: "#e2b48c", goatee: "#5a3a24", moustache: "#5a3a24" }),
  // Grok: smiths and miners. Black, steel and hot orange, lamp helmets, moustaches
  "grok": B({ jacket: "#24242c", pants: "#34343e", boots: "#101014", buttons: "#ff7a2a", collar: "#ff6a1e", hat: "minerhat", cap: "#3a3a46", hatUp: 0.08, hair: "#8a8480", moustache: "#8a8480", skin: "#e8c4a0" }),
  "grok:1": B({ jacket: "#4a4a56", pants: "#24242c", boots: "#101014", braces: "#ff7a2a", hat: "minerhat", cap: "#ff7a2a", hatUp: 0.08, skin: "#a87048", hair: "#1a1414" }),
  "grok:2": B({ jacket: "#2e2e38", pants: "#4a4a56", boots: "#101014", sash: "#c23a1a", hat: "minerhat", cap: "#6c6c7a", hatUp: 0.08, skin: "#f0d2b0", hair: "#a8522a", moustache: "#a8522a" }),
  "grok:3": B({ jacket: "#1c1c22", dress: "#1c1c22", pants: "#1c1c22", boots: "#101014", sash: "#ff7a2a", hat: "hair", hairTop: 0.3, noParting: true, browY: 17, hair: "#d8d4cc", skin: "#c99a6c" }),
  // Gemini: star-watchers. Blue and white robes, gold sashes, pointed caps with a gold ball at the tip
  "gemini": B({ jacket: "#2f5fd0", dress: "#2f5fd0", pants: "#2f5fd0", boots: "#e8e4f4", fallingCollar: "#ffffff", sash: "#f0c83c", hat: "elf", cap: "#23408f", band: "#f0c83c", markCol: "#f0c83c", hair: "#e8e4dc", skin: "#f4d8ba" }),
  "gemini:1": B({ jacket: "#e9effc", dress: "#e9effc", pants: "#7f9fe8", boots: "#7f9fe8", sash: "#7a4fd0", hat: "elf", cap: "#6f8fe0", band: "#ffffff", markCol: "#f0c83c", skin: "#7c5034", hair: "#1a1414" }),
  "gemini:2": B({ jacket: "#7a5fd6", dress: "#7a5fd6", pants: "#7a5fd6", boots: "#e8e4f4", fallingCollar: "#f0c83c", hat: "hair", hairTop: 0.3, noParting: true, browY: 17, hair: "#c9a050", skin: "#f0d2b0" }),
  "gemini:3": B({ jacket: "#5f86e6", dress: "#5f86e6", pants: "#5f86e6", boots: "#e8e4f4", sash: "#ffffff", hat: "elf", cap: "#7a4fd0", band: "#ffffff", markCol: "#f0c83c", skin: "#c99a6c", hair: "#2a2220" }),
  // the police of each city: ":p1" and ":p2"
  "claude:p1": B({ jacket: "#2c3a5e", pants: "#22304e", boots: "#14141a", buttons: "#e08a4c", collar: "#e08a4c", belt: "#14141a", hat: "visor", cap: "#22304e", band: "#e08a4c", hatLevel: true, browUnderBrim: true, skin: "#a87048", hair: "#1a1414" }),
  "claude:p2": B({ jacket: "#2c3a5e", pants: "#22304e", boots: "#14141a", buttons: "#e08a4c", tie: "#e08a4c", shirt: "#dfe6f2", belt: "#14141a", hat: "visor", cap: "#22304e", band: "#e08a4c", hatLevel: true, browUnderBrim: true, skin: "#7c5034", hair: "#1a1414", moustache: "#1a1414" }),
  "gpt:p1": B({ jacket: "#24485a", pants: "#1b3846", boots: "#14141a", buttons: "#35c79a", collar: "#35c79a", belt: "#14141a", hat: "visor", cap: "#1b3846", band: "#35c79a", hatLevel: true, browUnderBrim: true, skin: "#e2b48c", hair: "#5a3a24" }),
  "gpt:p2": B({ jacket: "#24485a", pants: "#1b3846", boots: "#14141a", buttons: "#35c79a", tie: "#35c79a", shirt: "#dfe6f2", belt: "#14141a", hat: "visor", cap: "#1b3846", band: "#35c79a", hatLevel: true, browUnderBrim: true, skin: "#7c5034", hair: "#1a1414", moustache: "#1a1414" }),
  "grok:p1": B({ jacket: "#26262e", pants: "#1b1b22", boots: "#14141a", buttons: "#ff7a2a", collar: "#ff7a2a", belt: "#14141a", hat: "visor", cap: "#1b1b22", band: "#ff7a2a", hatLevel: true, browUnderBrim: true, skin: "#c99a6c", hair: "#1a1414" }),
  "grok:p2": B({ jacket: "#26262e", pants: "#1b1b22", boots: "#14141a", buttons: "#ff7a2a", tie: "#ff7a2a", shirt: "#dfe6f2", belt: "#14141a", hat: "visor", cap: "#1b1b22", band: "#ff7a2a", hatLevel: true, browUnderBrim: true, skin: "#7c5034", hair: "#1a1414", moustache: "#1a1414" }),
  "gemini:p1": B({ jacket: "#2a4aa0", pants: "#20397c", boots: "#14141a", buttons: "#f0c83c", collar: "#f0c83c", belt: "#14141a", hat: "visor", cap: "#20397c", band: "#f0c83c", hatLevel: true, browUnderBrim: true, skin: "#f0d2b0", hair: "#8a5a34" }),
  "gemini:p2": B({ jacket: "#2a4aa0", pants: "#20397c", boots: "#14141a", buttons: "#f0c83c", tie: "#f0c83c", shirt: "#dfe6f2", belt: "#14141a", hat: "visor", cap: "#20397c", band: "#f0c83c", hatLevel: true, browUnderBrim: true, skin: "#7c5034", hair: "#1a1414", moustache: "#1a1414" }),
  // ordinary people with no AI's hat or colours (the movies episode): a clerk, a young person, an officer in plain navy
  "folk:1": B({ jacket: "#8f7bb0", shirt: "#ffffff", tie: "#5a4a78", pants: "#4a4a58", boots: "#2a2420", hat: "hair", hairTop: 0.3, noParting: true, browY: 17, hair: "#6a4a2c", skin: "#f0d2b0" }),
  "folk:2": B({ jacket: "#9a9aa4", pants: "#5a5a66", boots: "#2a2420", hat: "hair", hairTop: 0.3, noParting: true, browY: 17, hair: "#c9a050", skin: "#e2b48c" }),
  "folk:3": B({ jacket: "#3f5a86", pants: "#2c4066", boots: "#1a1a22", buttons: "#d8dce4", tie: "#d8dce4", shirt: "#dfe6f2", belt: "#1a1a22", hat: "visor", cap: "#2c4066", band: "#d8dce4", hatLevel: true, browUnderBrim: true, skin: "#f0d2b0", hair: "#8a5a34" }),
  // the ambulance video's crews (navy with a lime reflective band) and two more people of the city
  "folk:4": B({ jacket: "#27406e", pants: "#1d2f52", boots: "#14141a", buttons: "#dfe6f2", collar: "#dfe6f2", sash: "#d8f04a", hat: "hair", hairTop: 0.3, noParting: true, browY: 17, hair: "#3a2a20", skin: "#a87048" }),
  "folk:5": B({ jacket: "#27406e", pants: "#1d2f52", boots: "#14141a", buttons: "#dfe6f2", collar: "#dfe6f2", sash: "#d8f04a", hat: "hair", hairTop: 0.3, noParting: true, browY: 17, hair: "#b8763a", skin: "#f0d2b0" }),
  "folk:6": B({ jacket: "#b8434a", pants: "#3f4a5e", boots: "#2a2420", collar: "#f4e8d8", hat: "hair", hairTop: 0.3, noParting: true, browY: 17, hair: "#d8d4cc", skin: "#c99a6c" }),
};
const seeds: Record<AI, number> = { claude: 951, gpt: 961, grok: 971, gemini: 981 };
/** "claude" = the mayor; "claude:1".."claude:3" = people of the city; "claude:p1", "claude:p2" = its police */
export const whoIs = (who: string): Who => {
  const [a, n] = who.split(":") as [AI, string | undefined], k = !n ? 0 : n[0] === "p" ? 4 + Number(n[1]) : Number(n);
  return { o: T[who] ?? T[a], seed: (seeds[a] ?? 990) + k, key: who };
};
