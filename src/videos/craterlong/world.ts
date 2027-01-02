// The Crater of Diamonds long-form world: the Short's farm and office (../crater/csets.ts) plus the long-form's own sets
// (clsets.ts: city, pipe cutaway, the Big Hole, a factory hall, a ballroom), only the one in shot switched on. Copied from the
// Short's world (../crater/world.ts) and extended: more people, props built on demand, signs, rain, a mule and horses with riders.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light).
// Posed per frame: people (standing, kneeling, walking in profile, pointing), the diamonds (cut-glass octahedra with a
// sparkle), the tools (shovels, a sieve, a bucket), paper cards (the ledger, the report, a ticket), the fire (flame cards,
// smoke, orange lights, glowing windows), the plants' state (whole, burnt, closed).
import * as THREE from "three";
import { V, Kit, lam } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, sideSitUp, rideUp, RIDE_DX } from "../bridge/toon";
import { Horse, COATS } from "../hayes/horse";
import { Wagon } from "../unclesam/vehicles";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, AFTERINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Grass } from "../bridge/grass";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { M } from "../frozen/fsets";
import { V3, FPS, SET, SUN, groundY, BUILDINGS } from "../crater/place";
import { SET as SETL, SetKey, HOLE, CITY } from "./clplace";
import { buildCity, buildPipe, buildHole, buildFactory, buildBall, PROP, PropKind, signMesh, CitySet, HallSet, BallSet } from "./clsets";
import { memoTex, folderTex, letterTex, checkTex, offerTex, notebookTex, planTex, rainTex } from "./clpaint";
import { buildFarm, buildRoom, FarmSet, RoomSet, RoomKind, BLOCKS, PLANT_SIGNS } from "../crater/csets";
import { flameTex, smokeTex, sparkTex, ledgerTex, reportTex, ticketTex, billTex, deedTex, deed06Tex, glowTex, cashTex, signTex } from "../crater/cpaint";
import type { St3, CardKind, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // Arkansas, a clear day (the shade kept near neutral, never blue)
  day: { ...D, fogNear: 220, fogFar: 1900, lit: [1.38, 1.3, 1.12], shade: [0.48, 0.47, 0.52], lift: [0.06, 0.06, 0.075], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.94], hemiI: 0.68, sunI: 2.3, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#7a8a58", fog: "#dcdccc" },
  // today: the same field, a touch cooler and brighter
  today: { ...D, fogNear: 240, fogFar: 2000, lit: [1.36, 1.32, 1.2], shade: [0.48, 0.48, 0.54], lift: [0.06, 0.065, 0.08], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.7, sunI: 2.4, sunCol: "#fff4e0", sky: "#aaccea", ground: "#7a8a58", fog: "#dde2d8" },
  // a January night lit by the fire: a dim blue moon, the flames' orange light (point lights) on everything near
  // (Crater review 2: a bluer moon turned plant 1's brown planks lilac; the moonlight is nearer neutral so wood stays brown)
  night: { ...D, fogNear: 120, fogFar: 1300, lit: [0.84, 0.82, 0.92], shade: [0.44, 0.43, 0.52], lift: [0.035, 0.035, 0.05], charTint: [1.04, 0.92, 0.82], sideTint: [0.82, 0.84, 0.96], hemiI: 0.72, sunI: 0.75, sunCol: "#b8bcd0", sky: "#5e6480", ground: "#4a4458", fog: "#2e3656" },
  office: { ...D, fogNear: 30, fogFar: 200, lit: [1.1, 1.06, 0.98], shade: [0.36, 0.35, 0.37], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.7, sunI: 0, sunCol: "#ffffff", sky: "#d0c8b8", ground: "#6a5a48", fog: "#2a2420" },
  board: { ...D, fogNear: 30, fogFar: 200, lit: [1.1, 1.06, 0.98], shade: [0.36, 0.35, 0.37], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.72, sunI: 0, sunCol: "#ffffff", sky: "#d0c8b8", ground: "#6a5a48", fog: "#2a2420" },
  // a wet grey day on the field (heavy rain): no sun, soft even light, close grey haze
  rain: { ...D, fogNear: 60, fogFar: 700, lit: [1.06, 1.06, 1.08], shade: [0.6, 0.61, 0.66], lift: [0.06, 0.065, 0.075], charTint: [1.0, 0.98, 0.96], sideTint: [0.94, 0.94, 0.98], hemiI: 0.95, sunI: 0.5, sunCol: "#dfe4ea", sky: "#b4bcc4", ground: "#6a6a5a", fog: "#a4aab0" },
  city: { ...D, fogNear: 200, fogFar: 1600, lit: [1.34, 1.28, 1.14], shade: [0.48, 0.47, 0.52], lift: [0.06, 0.06, 0.075], charTint: [1.03, 0.98, 0.93], sideTint: [0.9, 0.9, 0.94], hemiI: 0.7, sunI: 2.2, sunCol: "#fff0d8", sky: "#a6c8e4", ground: "#7a7a6a", fog: "#d8dcd8" },
  pipe: { ...D, fogNear: 300, fogFar: 2200, lit: [1.3, 1.26, 1.14], shade: [0.55, 0.53, 0.56], lift: [0.06, 0.06, 0.07], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.94], hemiI: 0.8, sunI: 2.0, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#7a8a58", fog: "#dcdccc" },
  hole: { ...D, fogNear: 260, fogFar: 2200, lit: [1.4, 1.3, 1.1], shade: [0.5, 0.47, 0.48], lift: [0.06, 0.06, 0.07], charTint: [1.04, 0.98, 0.9], sideTint: [0.9, 0.9, 0.94], hemiI: 0.7, sunI: 2.4, sunCol: "#ffecc8", sky: "#a8c4dc", ground: "#9a8060", fog: "#e2d8c4" },
  factory: { ...D, fogNear: 40, fogFar: 260, lit: [1.12, 1.08, 1.0], shade: [0.42, 0.41, 0.43], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.85, sunI: 0, sunCol: "#ffffff", sky: "#d8d4c8", ground: "#6a6458", fog: "#4a4640" },
  ball: { ...D, fogNear: 40, fogFar: 220, lit: [1.16, 1.06, 0.9], shade: [0.42, 0.38, 0.36], lift: [0.06, 0.05, 0.04], charTint: [1.04, 0.98, 0.9], sideTint: [0.94, 0.9, 0.86], hemiI: 0.8, sunI: 0, sunCol: "#ffffff", sky: "#e8d4b0", ground: "#6a4a30", fog: "#3a2a20" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { day: "#dcdccc", today: "#dde2d8", night: "#2e3656", office: "#2a2420", board: "#2a2420", rain: "#a4aab0", city: "#d8dcd8", pipe: "#dcdccc", hole: "#e2d8c4", factory: "#4a4640", ball: "#3a2a20" };
/** the moon: behind the camera's shoulder, so the plants' fronts take its light and their shadows fall behind them (Crater review 2:
 *  a moon behind the plants threw huge shadows at the lens and left the walls lilac) */
const MOON: V3 = [-0.32, 0.62, -0.72];
const SUNOF: Record<Light, V3> = { day: SUN, today: SUN, night: MOON, office: [0, 1, 0], board: [0, 1, 0], rain: [-0.2, 0.9, -0.3], city: SUN, pipe: [-0.5, 0.7, -0.5], hole: SUN, factory: [0, 1, 0], ball: [0, 1, 0] };
const SETOF: Record<Light, SetKey> = { day: "farm", today: "farm", night: "farm", office: "room", board: "room", rain: "farm", city: "city", pipe: "pipe", hole: "hole", factory: "factory", ball: "ball" };
const ROOMOF: Partial<Record<Light, RoomKind>> = { office: "office", board: "board" };
/** lamp-lit: characters take light from the point lights, their shadows fall from the key lamp (the fire at night) */
const LAMPLIT = new Set<Light>(["office", "board", "night", "factory", "ball"]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
/** a man in a suit and tie */
const SUIT = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: jacket, boots: "#2a1e18", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#3a2a20", buttons: jacket, skin: "#f0d2b0", shirt: "#f6f2e8", tie: "#3a2a4a", ...extra } as Outfit);
/** a working man: shirt sleeves, braces */
const HAND = (shirt: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket: shirt, pants: "#4a4a5a", boots: "#3a2a1e", hat: "cap", cap: "#5a4a3a", buttons: shirt, skin: "#eec6a2", hair: "#5a4030", braces: "#3a2a1e", ...extra });
export const OUT: Record<string, Who> = {
  // John Wesley Huddleston, 44 in 1906: a farmer in a faded blue work shirt and brown trousers with braces, a straw hat, a
  // dark moustache; a friendly face (he is the end card's figure too)
  hud: who({ jacket: "#6f8fb4", pants: "#6a5034", boots: "#3a2a1e", hat: "cowboy", cap: "#d8c088", hatLevel: true, levelBrim: true, browUnderBrim: true, buttons: "#6f8fb4", skin: "#eec6a2", hair: "#4a3424", moustache: "#4a3424", braces: "#3a2a1e" } as Outfit, 901, "hud"),
  // the experts: a jeweller in a grey suit and glasses; a geologist in brown tweed
  // (Crater review 2: grey hair read as a cap and the ink brows on it as smug black V's: dark brown hair, mid-tone level brows)
  exp1: who(SUIT("#5a5a62", { glasses: true, hair: "#4a3628", tie: "#2a3a5a", browLevel: true }), 911, "exp1"),
  exp2: who(SUIT("#7a6046", { hair: "#3a2a1e", tie: "#5a2a2a", moustache: "#3a2a1e" }), 912, "exp2"),
  // the banker who calls in the debt: a dark green suit, a bowler-like hat, grey hair and moustache
  banker: who(SUIT("#2f4a3e", { hat: "fedora", cap: "#1e2a24", hatLevel: true, browUnderBrim: true, hair: "#9a948c", tie: "#2a2a2a", moustache: "#9a948c" }), 913, "banker"),
  // the mining men's buyer: a black suit and a bowler-like dark hat
  buyer: who(SUIT("#2e2c34", { hat: "fedora", cap: "#2a2630", hatLevel: true, browUnderBrim: true, hair: "#2a1e18", tie: "#7a2a24" }), 921, "buyer"),
  // fortune seekers on the road
  fs1: who(HAND("#b8a27a", { cap: "#4a3a2a" }), 931, "fs1"),
  fs2: who(HAND("#8a9aa8", { hat: "fedora", cap: "#6a5a44", hatLevel: true, browUnderBrim: true, skin: "#d8a880", hair: "#2a1e18" }), 932, "fs2"),
  fs3: who(HAND("#c08a5a", { cap: "#3a3a44", moustache: "#5a4030" }), 933, "fs3"),
  // the town promoter: a cream summer suit and a boater-like light hat
  promo: who(SUIT("#d8ccb0", { hat: "fedora", cap: "#efe2b8", hatLevel: true, browUnderBrim: true, tie: "#2a4a7a", hair: "#5a4030" }), 941, "promo"),
  // a plant worker at the sorting table; the company manager with the ledger
  sorter: who(HAND("#e2d6b8", { hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#3a2a1e" }), 951, "sorter"),
  manager: who(SUIT("#4a4a40", { hair: "#5a4434", tie: "#3a2a1e", moustache: "#5a4434" }), 952, "manager"),
  // the owners watching their plant burn (winter coats)
  own1: who(SUIT("#5a6278", { hat: "fedora", cap: "#2a2630", hatLevel: true, browUnderBrim: true, hair: "#3a2a20", tie: "#2a2a2a" }), 961, "own1"),
  own2: who(SUIT("#5a4232", { hair: "#7a5a3a", tie: "#2a2a2a" }), 962, "own2"),
  // the 1924 worker who dug up the big stone: work shirt, a flat cap
  basham: who(HAND("#a83a2e", { cap: "#3a3430", pants: "#3e4a5e", hair: "#3a2a1e" }), 971, "basham"),
  // the federal investigator (1940s): a grey suit, fedora off indoors
  inv: who(SUIT("#55606a", { hair: "#2a1e18", tie: "#7a2a24", glasses: false }), 981, "inv"),
  // the park ranger, 1972: a forest-green shirt, dark trousers, a flat-brimmed hat (Crater review 4: a khaki shirt stood
  // against the tan dirt)
  ranger: who({ jacket: "#2f5a3e", pants: "#4a4034", boots: "#2a1e16", hat: "cowboy", cap: "#6a5034", hatLevel: true, levelBrim: true, browUnderBrim: true, buttons: "#e8d8a0", skin: "#e8c09a", hair: "#3a2a1e" } as Outfit, 991, "ranger"),
  // visitors today: a father in an orange shirt and straw hat, a girl in purple, a mother in teal
  dad: who({ jacket: "#ee8526", pants: "#c8b48a", boots: "#7a5a3a", hat: "fedora", cap: "#e4cc8c", buttons: "#ee8526", skin: "#f0d2b0", shirt: "#fff4d8", hatLevel: true, browUnderBrim: true, hair: "#5a4030" } as Outfit, 1001, "dad"),
  kid: who({ jacket: "#8a4ab0", pants: "#3a4a6a", boots: "#e8e0d0", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#6a4428", buttons: "#8a4ab0", skin: "#f2d2b0", build: "kid" } as Outfit, 1002, "kid"),
  // (Crater review 4: a long one-colour dress read as a robe: a teal jacket and grey trousers)
  // (Crater review 2: her brows sat on the fringe: the short hair style with the brows set low, clear of the hairline)
  mom: who({ jacket: "#2a9a8a", pants: "#4a4a5a", boots: "#5a4a3a", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#6a3a22", buttons: "#2a9a8a", skin: "#d8a880" } as Outfit, 1003, "mom"),
  vis2: who({ jacket: "#d8c040", pants: "#5a5a6a", boots: "#4a3a2a", hat: "cap", cap: "#2a5a3a", buttons: "#d8c040", skin: "#c89068", hair: "#2a1e18" } as Outfit, 1004, "vis2"),
  man: who(SUIT("#5a5a5a"), 999, "man"),
  // the manager's partner in the company (Crater review 3: "every company" is shown as a company and its men)
  partner: who(SUIT("#3e4a5e", { hat: "fedora", cap: "#2a2a30", hatLevel: true, browUnderBrim: true, hair: "#3a2a20", tie: "#8a6a2a" }), 953, "partner"),
  // the second of the mining men who buy the farm (Crater review 3: "mining men" is more than one man)
  buyer2: who(SUIT("#4a3a2e", { hat: "fedora", cap: "#3a2a20", hatLevel: true, browUnderBrim: true, hair: "#2a1e18", tie: "#2a4a3a", moustache: "#2a1e18" }), 922, "buyer2"),
  // two more of Kimberley's promoters (a town is built by more than one man): a tan suit and a light grey one, boaters
  promo2: who(SUIT("#b89a6a", { hat: "fedora", cap: "#e8d8a8", hatLevel: true, browUnderBrim: true, tie: "#7a2a24", hair: "#3a2a1e", moustache: "#3a2a1e" }), 942, "promo2"),
  promo3: who(SUIT("#9a9a8e", { hat: "fedora", cap: "#d8c898", hatLevel: true, browUnderBrim: true, tie: "#2a5a3a", hair: "#6a4a30" }), 943, "promo3"),
  // the London diamond syndicate: black frock coats and top hats, each his own tie
  synd1: who(SUIT("#24222a", { hat: "tophat", cap: "#18161c", hatLevel: true, browUnderBrim: true, hair: "#4a3a2e", tie: "#8a1e2a", moustache: "#4a3a2e" }), 1021, "synd1"),
  synd2: who(SUIT("#2e3440", { hat: "tophat", cap: "#1c2028", hatLevel: true, browUnderBrim: true, hair: "#2a1e18", tie: "#c0a040" }), 1022, "synd2"),
  // the state official who signs for the land, 1972: a tan suit, dark hair
  official: who(SUIT("#8a7456", { hair: "#3a2a1e", tie: "#2a3a6a", skin: "#e8c4a0" }), 1011, "official"),
  // more fortune seekers on the road (each in his own look), and the wagon's driver
  fs4: who(HAND("#7a8a5a", { cap: "#3a3028" }), 934, "fs4"),
  fs5: who(HAND("#b8706a", { hat: "fedora", cap: "#4a3a2a", hatLevel: true, browUnderBrim: true, hair: "#2a1e18" }), 935, "fs5"),
  fs6: who(HAND("#d8c49a", { cap: "#2a3a4a", moustache: "#4a3020" }), 936, "fs6"),
  fs7: who(HAND("#6a7a9a", { hat: "fedora", cap: "#8a7a5a", hatLevel: true, browUnderBrim: true, hair: "#5a4030" }), 937, "fs7"),
  fs8: who(HAND("#a8946a", { cap: "#5a2a2a" }), 938, "fs8"),
  driver: who(HAND("#8a6a8a", { hat: "fedora", cap: "#3a3028", hatLevel: true, browUnderBrim: true, hair: "#3a2a1e", moustache: "#3a2a1e" }), 939, "driver"),
  // more visitors today
  // ---- the long-form's people ----
  // Huddleston older (the 1910s-1930s): the same blue shirt, his moustache greyed
  hudold: who({ jacket: "#6f8fb4", pants: "#6a5034", boots: "#3a2a1e", hat: "cowboy", cap: "#c8b080", hatLevel: true, levelBrim: true, browUnderBrim: true, buttons: "#6f8fb4", skin: "#eec6a2", hair: "#8a8278", moustache: "#9a948a", braces: "#3a2a1e" } as Outfit, 902, "hudold"),
  // Huddleston in town clothes (the 1920s, the bigger town and the car): a brown suit, the hat
  hudsuit: who(SUIT("#6a5240", { hat: "cowboy", cap: "#c8b080", hatLevel: true, levelBrim: true, browUnderBrim: true, hair: "#6a5a48", moustache: "#7a6a58", tie: "#2a3a5a" }), 903, "hudsuit"),
  // his wife (1920s): a plum jacket and dark skirt-length trousers, hair up
  wife: who({ jacket: "#7a4a6a", pants: "#3a3040", boots: "#3a2a1e", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#5a3a26", buttons: "#7a4a6a", skin: "#eec6a2" } as Outfit, 904, "wife"),
  // the local lawyer, 1906: a brown three-piece suit, a moustache
  lawyer: who(SUIT("#6a4a32", { hair: "#3a2a1e", tie: "#2a2a2a", moustache: "#3a2a1e" }), 1101, "lawyer"),
  // Millard Mauney, the local landowner: shirt, waistcoat-brown, a wide hat
  mauney: who(HAND("#d8c8a0", { hat: "fedora", hatLevel: true, browUnderBrim: true, cap: "#5a4632", pants: "#5a4a3a", braces: "#5a3a22", moustache: "#5a4030", hair: "#5a4030" }), 1102, "mauney"),
  // John Fuller, the engineer from South Africa: a light khaki suit, a pale hat, a moustache
  fuller: who(SUIT("#9a8a62", { hat: "fedora", hatLevel: true, browUnderBrim: true, cap: "#e0d4b0", hair: "#7a5a3a", moustache: "#7a5a3a", tie: "#5a2a24" }), 1103, "fuller"),
  // Austin Millar (the father): a grey suit, grey hair and moustache; Howard (the son): a brown suit, dark hair
  austin: who(SUIT("#6a6a70", { hair: "#b8b2a8", moustache: "#b8b2a8", tie: "#2a2a2a" }), 1104, "austin"),
  howard: who(SUIT("#7a5a40", { hair: "#3a2a1e", tie: "#2a4a6a" }), 1105, "howard"),
  // Stanley Zimmerman: a dark suit, glasses
  zimm: who(SUIT("#3e3a46", { glasses: true, hair: "#3a2a20", tie: "#6a2a2a", browLevel: true }), 1106, "zimm"),
  // Henry Ford (a loose likeness): a lean man in a pale grey suit, grey hair, a grey fedora
  ford: who(SUIT("#8a8a8e", { hat: "fedora", hatLevel: true, browUnderBrim: true, cap: "#6a6a70", hair: "#c8c4bc", tie: "#2a2a3a", skin: "#f0d4b4" }), 1107, "ford"),
  // Ford's man who carries the offer: a dark suit
  fordman: who(SUIT("#2e3440", { hat: "fedora", hatLevel: true, browUnderBrim: true, cap: "#22262e", hair: "#2a1e18", tie: "#7a2a24" }), 1108, "fordman"),
  // the Bureau of Mines men, 1943: khaki work shirts, one in a hard hat, one in a fedora
  bm1: who(HAND("#b8a474", { hat: "hardhat", cap: "#c8b080", pants: "#6a5a40" }), 1109, "bm1"),
  bm2: who(HAND("#a8946a", { hat: "fedora", hatLevel: true, browUnderBrim: true, cap: "#5a4a34", pants: "#5a4a3a", moustache: "#3a2a1e" }), 1110, "bm2"),
  bm3: who(HAND("#c8b88a", { hat: "hardhat", cap: "#d8c890", pants: "#4a4a5a" }), 1111, "bm3"),
  // George Vitt, engineer (1942): a brown suit, glasses, a moustache
  vitt: who(SUIT("#5a4a3a", { glasses: true, hair: "#4a3a2a", moustache: "#4a3a2a", tie: "#2a3a2a", browLevel: true }), 1112, "vitt"),
  // Thomas Daly, the Justice Department lawyer (1940s): a navy suit
  daly: who(SUIT("#2e3a4e", { hair: "#2a1e18", tie: "#8a6a2a" }), 1113, "daly"),
  // the writer who went through the files (today): a teal jacket, glasses, shoulder hair
  writer: who({ jacket: "#3a6a7a", pants: "#3a3a4a", boots: "#2a2420", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#7a4a2a", buttons: "#3a6a7a", skin: "#f0d2b0", glasses: true } as Outfit, 1114, "writer"),
  // a worker at the mine (1912-1930s): a grey work shirt, a cap
  worker: who(HAND("#8a8a80", { cap: "#3a3430" }), 1115, "worker"),
  worker2: who(HAND("#a87a5a", { cap: "#4a3a2a", moustache: "#4a3020" }), 1116, "worker2"),
  // Ernest Oppenheimer (London, a loose likeness): a black suit, balding, glasses
  oppen: who(SUIT("#24222a", { hat: "balding", hair: "#6a6058", glasses: true, tie: "#5a1e2a", browLevel: true }), 1117, "oppen"),
  dealer: who(SUIT("#3a3440", { hair: "#3a2a20", tie: "#2a4a3a", moustache: "#3a2a20" }), 1118, "dealer"),
  // 1950s tourists: a father in a short-sleeved check shirt, a mother in a yellow blouse, a boy
  t1: who({ jacket: "#c84a3a", pants: "#4a5a6a", boots: "#4a3a2a", hat: "fedora", cap: "#d8c890", hatLevel: true, browUnderBrim: true, buttons: "#c84a3a", skin: "#f0d2b0", hair: "#4a3424" } as Outfit, 1119, "t1"),
  t2: who({ jacket: "#e8c84a", pants: "#5a4a6a", boots: "#e8e0d0", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#8a5a2a", buttons: "#e8c84a", skin: "#f2d4b4" } as Outfit, 1120, "t2"),
  t3: who({ jacket: "#4a7ab0", pants: "#6a5a40", boots: "#5a4a3a", hat: "cap", cap: "#c83a2a", buttons: "#4a7ab0", skin: "#f2d2b0", hair: "#7a5030", build: "kid" } as Outfit, 1121, "t3"),
  // the 1977 visitor (a man in a green work shirt), Shirley Strawn (1990), Bobbie Oskarson (2015, a blue rain jacket)
  v77: who({ jacket: "#5a7a4a", pants: "#4a4a5a", boots: "#4a3a2a", hat: "cap", cap: "#c8a040", buttons: "#5a7a4a", skin: "#e8c4a0", hair: "#5a3a26", moustache: "#5a3a26" } as Outfit, 1122, "v77"),
  strawn: who({ jacket: "#c84a6a", pants: "#4a4a6a", boots: "#e8e0d0", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#6a4a30", buttons: "#c84a6a", skin: "#f0d0b0" } as Outfit, 1123, "strawn"),
  oskar: who({ jacket: "#2e7ab8", pants: "#3a3a44", boots: "#5a4a3a", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#d8b070", buttons: "#2e7ab8", skin: "#f2d4b8" } as Outfit, 1124, "oskar"),
  // a woman at the inaugural ball in a violet gown (Hillary Clinton, a loose likeness: short fair hair); guests
  clinton: who({ jacket: "#7a6ab8", pants: "#7a6ab8", dress: "#7a6ab8", boots: "#4a3a5a", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#d8b870", buttons: "#7a6ab8", skin: "#f2d4b8", sleeve: "#7a6ab8" } as Outfit, 1125, "clinton"),
  guest1: who(SUIT("#1e1c22", { hair: "#3a2a20", tie: "#1e1c22", shirt: "#ffffff" }), 1126, "guest1"),
  guest2: who({ jacket: "#a82a3a", pants: "#a82a3a", dress: "#a82a3a", boots: "#3a1a1a", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#3a2418", buttons: "#a82a3a", skin: "#d8a880", sleeve: "#a82a3a" } as Outfit, 1127, "guest2"),
  guest3: who(SUIT("#22202a", { hair: "#8a8278", tie: "#22202a", shirt: "#ffffff" }), 1128, "guest3"),
  // the 1990s drill crews: hard hats, orange and blue shirts
  crew1: who(HAND("#e07a2a", { hat: "hardhat", cap: "#f0f0e8", pants: "#3a4a6a" }), 1129, "crew1"),
  crew2: who(HAND("#3a5a8a", { hat: "hardhat", cap: "#e8c830", pants: "#4a4a4a" }), 1130, "crew2"),
  geo90: who({ jacket: "#8a9a6a", pants: "#5a4a3a", boots: "#4a3a2a", hat: "hardhat", cap: "#f0f0e8", buttons: "#8a9a6a", skin: "#e8c4a0", hair: "#3a2a1e", glasses: true } as Outfit, 1131, "geo90"),
  // lawmakers and a park commission member (1990s-2000s): suits
  law1: who(SUIT("#2e3a4e", { hair: "#8a7a6a", tie: "#8a2a2a" }), 1132, "law1"),
  law2: who({ jacket: "#5a2a3a", pants: "#3a3040", boots: "#2a2024", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#c8a870", buttons: "#5a2a3a", skin: "#f0d0b0" } as Outfit, 1133, "law2"),
  law3: who(SUIT("#4a4a40", { hair: "#3a2a1e", tie: "#2a4a6a", glasses: true, browLevel: true }), 1134, "law3"),
  // a historian at the county records (today): a green cardigan, glasses
  hist: who({ jacket: "#4a6a4a", pants: "#4a4a5a", boots: "#3a2a20", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#9a8a7a", buttons: "#4a6a4a", skin: "#e8c4a0", glasses: true } as Outfit, 1135, "hist"),
  clerk: who(SUIT("#6a6a5a", { hair: "#5a4a3a", tie: "#3a2a2a" }), 1136, "clerk"),
  vis3: who({ jacket: "#b8503a", pants: "#4a4a5a", boots: "#4a3a2a", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#c89a4a", buttons: "#b8503a", skin: "#f0d2b0" } as Outfit, 1005, "vis3"),
};
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.noseOut = true; if (w.o.hat === "cap") { w.o.browLow = true; w.o.browUnderBrim = true; } }
/** how far below a standing figure a kneeling one carries its head (metres) */
export const KNEEL_DROP = 0.4;

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number, layer: number) {
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: false, alphaTest: 0.4, side: THREE.DoubleSide });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(layer); m.renderOrder = 2; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.setScalar(s); }
}

/** a cut diamond as found: an octahedron (rough diamonds grow as octahedra), pale, with a sparkle star in front of it */
class Gem { g = new THREE.Group(); body: THREE.Mesh; spark: THREE.Sprite;
  constructor(mat: THREE.Material, sp: THREE.SpriteMaterial) { this.body = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), mat); this.body.layers.set(NOINK); this.g.add(this.body);
    this.spark = new THREE.Sprite(sp); this.spark.layers.set(AFTERINK); this.g.add(this.spark); this.g.visible = false; } }

/** a shovel: a wooden handle with a D-grip and a steel blade, laid from grip (a) to blade tip (b) */
class Shovel { g = new THREE.Group();
  constructor() { const wood = M("crShHandle", "#a07a4a"), steel = M("crShBlade", "#6e7078");
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 1, 8), wood); h.position.y = 0.5; h.name = "handle"; this.g.add(h);
    // a T grip, not a D ring (Crater review 2: the ring read as an open ring on a stick, not a spade)
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.13, 8), wood); grip.rotation.z = Math.PI / 2; grip.position.y = 0.01; this.g.add(grip);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.02), steel); bl.name = "blade"; this.g.add(bl);
    // a load of soil on the blade (shown while he lifts it out)
    const ld = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 1), M("crSoilLoad", "#7a6a54")); ld.scale.set(1.1, 0.55, 0.9); ld.name = "load"; ld.visible = false; this.g.add(ld);
    this.g.traverse((o) => { o.castShadow = true; });
    this.g.visible = false; }
  pose(a: V3, b: V3, roll = 0, load = false, cam?: THREE.Vector3) { const A = V(...a), Bv = V(...b), d = Bv.clone().sub(A), L = d.length(); this.g.visible = true; this.g.position.copy(A);
    this.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    // the blade's face turned to the camera, so it reads as a spade at phone size (never edge-on)
    if (cam) { const lc = cam.clone().sub(A).applyQuaternion(this.g.quaternion.clone().invert()); this.g.rotateY(Math.atan2(lc.x, lc.z)); }
    this.g.rotateY(roll);
    const h = this.g.children[0], bl = this.g.children[2], ld = this.g.children[3]; h.scale.y = Math.max(0.1, L - 0.26); h.position.y = (L - 0.26) / 2; bl.position.y = L - 0.13;
    ld.visible = load; ld.position.set(0, L - 0.12, 0.05); } }
/** a round sieve: a wooden rim, a wire screen (dark), held level */
class Sieve { g = new THREE.Group();
  constructor() { const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 28, 1, true), M("crSvRim", "#b08a5a", { side: THREE.DoubleSide })); this.g.add(rim);
    const sc = new THREE.Mesh(new THREE.CircleGeometry(0.27, 28), M("crSvMesh", "#5a5a5e", { side: THREE.DoubleSide })); sc.rotation.x = -Math.PI / 2; sc.position.y = -0.02; this.g.add(sc);
    // a few stones in it
    for (let i = 0; i < 18; i++) { const a = i * 2.39, r = 0.2 * Math.sqrt((i + 0.5) / 18), s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.018 + 0.01 * ((i * 7) % 3), 0), M("crPeb" + (1 + (i % 3)), ["#7a6e60", "#a89e8a", "#5e564c"][i % 3])); s.position.set(Math.cos(a) * r, -0.005, Math.sin(a) * r); this.g.add(s); }
    this.g.visible = false; } }
/** a bucket */
class Bucket { g = new THREE.Group();
  constructor() { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.3, 18), M("crBucket", "#3a7ac0")); b.position.y = 0.15; this.g.add(b); this.g.visible = false; } }

/** the caption band Captions.tsx draws on the 1920 x 1080 frame, in NDC: lines start 858 px down, 74 px type at line height
 *  1.08 with a 10 px outline, a 7 px drop shadow and a 1.1x pop-in (about 850-950 px down, 79-88 %); the widest group (18
 *  characters) measured 700 px across on a still (f420, "Its plants burned"), 770 px at the pop, so 440 px either side of the middle
 *  keeps a margin. */
const CAP = { y0: 1 - 2 * (955 / 1080), y1: 1 - 2 * (846 / 1080), x: 440 / 960, label: "the captions sit 78-88 % down, the middle 46 % across" };

export class CrWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fireL: THREE.PointLight[] = [];
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private farm: FarmSet; private room: RoomSet;
  private city: CitySet; private pipe: THREE.Group; private hole: THREE.Group; private fac: HallSet; private ball: BallSet;
  private props = new Map<PropKind, THREE.Group[]>(); private signs: THREE.Mesh[] = []; private rain: THREE.Mesh; private steeds: Horse[] = [];
  private gemMat!: THREE.Material; private yellowMat!: THREE.Material; private roomExtra = new THREE.Group();
  private grass: Grass;
  private cards: Record<CardKind, CardPool>;
  private gems: Gem[] = []; private shovels: Shovel[] = []; private sieve = new Sieve(); private bucket = new Bucket();
  private flames: THREE.Sprite[] = []; private smoke: THREE.Sprite[] = []; private glows: THREE.Sprite[] = []; private grips: THREE.Mesh[] = []; private heaps: THREE.Mesh[] = []; private holes: THREE.Mesh[] = [];
  private gemShadow: THREE.Mesh; private roomSign: THREE.Mesh; private pools: THREE.Mesh[] = [];
  private sunDisc!: THREE.Sprite; private sunHalo!: THREE.Sprite; private haze!: THREE.Mesh;
  private wagon = new Wagon(); private horses: Horse[] = []; private feet: V3[] = [];
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; v: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    for (let i = 0; i < 3; i++) { const l = new THREE.PointLight("#ff8a3a", 0, 60, 1.4); R.add(l); this.fireL.push(l); }
    this.farm = buildFarm(); this.room = buildRoom();
    R.add(this.farm.group, this.room.group);
    this.city = buildCity(); this.pipe = buildPipe(); this.hole = buildHole(); this.fac = buildFactory(); this.ball = buildBall();
    R.add(this.city.group, this.pipe, this.hole, this.fac.group, this.ball.group, this.roomExtra);
    // rain: a sheet of falling streaks hung just in front of the camera each frame
    { const tx = rainTex(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 2);
      this.rain = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, opacity: 0.8 })); this.rain.layers.set(AFTERINK); this.rain.renderOrder = 5; this.rain.visible = false; R.add(this.rain); }
    // the mule (index 0: a mouse-brown coat, long ears) and three saddle horses
    for (const [k, c] of [[0, { body: "#6e5444", dark: "#3a2a20", legs: "#4a3a2e" }], [1, COATS.bay], [2, COATS.grey], [3, COATS.chestnut]] as [number, typeof COATS.bay][]) {
      const h = new Horse(c, 0, "clst" + k, "#5a4a32"); h.western(); h.g.visible = false;
      if (k === 0) h.g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry instanceof THREE.ConeGeometry && (m.geometry.parameters.height ?? 0) < 0.2) m.scale.set(1.5, 2.3, 1.5); });
      R.add(h.g); this.steeds.push(h); }
    // steed 4: the mule for #23 (contact review 4, fault 3: steed 0, a re-coated horse, still read as a horse: short ears, a long
    // flowing mane, a full tail). Long upright ears (about twice the head's depth above the poll), a short upright brush mane, a
    // thin tail with a dark tuft at its end, a heavier head with a pale (mealy) muzzle
    { const h = new Horse({ body: "#6e5444", dark: "#2e2018", legs: "#4a3a2e" }, 0, "clst4", "#5a4a32"); h.western(); h.g.visible = false;
      const body = lam("hsBody_clst4", () => ({})), dark = lam("hsDark_clst4", () => ({})), pale = lam("clMuleMuzzle", () => ({ color: "#c8b49a" }));
      const mk = (g: THREE.BufferGeometry, m: THREE.Material, p: V3, r: V3 = [0, 0, 0]) => { const ms = new THREE.Mesh(g, m); ms.position.set(...p); ms.rotation.set(...r); ms.castShadow = ms.receiveShadow = true; return ms; };
      // the horse's ears, mane boxes and tail go
      h.head.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry instanceof THREE.ConeGeometry) m.visible = false; });
      h.neck.children.forEach((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry instanceof THREE.BoxGeometry) m.visible = false; });
      h.tail.children.forEach((o) => (o.visible = false));
      // ears: long, upright, a little apart and back
      for (const sd of [-1, 1]) { const e = new THREE.ConeGeometry(0.07, 0.6, 8); e.translate(0, 0.3, 0); e.scale(1, 1, 0.6); h.head.add(mk(e, body, [-0.03, 0.08, sd * 0.065], [sd * 0.16, 0, 0.05]));
        const ein = new THREE.ConeGeometry(0.04, 0.44, 6); ein.translate(0, 0.25, 0); ein.scale(1, 1, 0.4); h.head.add(mk(ein, dark, [0.012, 0.1, sd * 0.07], [sd * 0.16, 0, 0.05])); }
      // a heavier head, a pale muzzle
      h.head.scale.setScalar(1.14);
      h.head.add(mk(new THREE.SphereGeometry(0.1, 12, 8), pale, [Math.sin(0.75) * 0.6, -Math.cos(0.75) * 0.6, 0]));
      // the mane: a short dark brush standing straight up along the crest
      { const n = 7; for (let k = 0; k < n; k++) { const u = k / (n - 1), cx = Math.sin(0.62) * 0.8 * u - 0.12, cy = Math.cos(0.62) * 0.8 * u + 0.12;
          h.neck.add(mk(new THREE.BoxGeometry(0.045, 0.13, 0.05), dark, [cx - 0.03, cy + 0.03, 0], [0, 0, 0.35])); } }
      // the tail: a thin rope ending in a dark tuft
      { const r = new THREE.CylinderGeometry(0.022, 0.03, 0.55, 8); r.translate(0, -0.275, 0); h.tail.add(mk(r, body, [0, 0, 0]));
        const tf = new THREE.SphereGeometry(0.07, 10, 8); tf.scale(0.8, 1.9, 0.8); h.tail.add(mk(tf, dark, [0, -0.62, 0])); }
      R.add(h.g); this.steeds.push(h); }
    // a hot day: a blazing sun disc and its halo, and a pale wash over the sky (a sheet far out that only the sky lies behind)
    { const sc = document.createElement("canvas"); sc.width = sc.height = 256; const g = sc.getContext("2d")!;
      let gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,200,1)"); gr.addColorStop(0.3, "rgba(255,240,140,1)"); gr.addColorStop(0.42, "rgba(255,214,60,1)"); gr.addColorStop(0.47, "rgba(255,190,50,0.85)"); gr.addColorStop(0.7, "rgba(255,170,60,0.3)"); gr.addColorStop(1, "rgba(255,210,120,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, fog: false })); this.sunDisc.layers.set(NOINK); this.sunDisc.renderOrder = -3; this.sunDisc.visible = false; R.add(this.sunDisc);
      const hc = document.createElement("canvas"); hc.width = hc.height = 256; const h2 = hc.getContext("2d")!;
      gr = h2.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,220,0.95)"); gr.addColorStop(0.25, "rgba(255,238,170,0.55)"); gr.addColorStop(1, "rgba(255,226,170,0)"); h2.fillStyle = gr; h2.fillRect(0, 0, 256, 256);
      this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), transparent: true, depthWrite: false, fog: false })); this.sunHalo.layers.set(NOINK); this.sunHalo.renderOrder = -4; this.sunHalo.visible = false; R.add(this.sunHalo);
      const zc = document.createElement("canvas"); zc.width = 8; zc.height = 256; const z2 = zc.getContext("2d")!;
      gr = z2.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,226,150,0.8)"); gr.addColorStop(0.55, "rgba(255,214,120,0.86)"); gr.addColorStop(1, "rgba(255,200,104,0.92)"); z2.fillStyle = gr; z2.fillRect(0, 0, 8, 256);
      this.haze = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(zc), transparent: true, depthWrite: false, depthTest: true, fog: false }));
      this.haze.layers.set(NOINK); this.haze.renderOrder = -5; this.haze.visible = false; R.add(this.haze); }
    // grass is cut low round everyone's feet (Sixth Sinks review; Crater review 1: blades in front of a standing figure cut his legs)
    const turf = this.farm.turf;
    // (Crater review 2: a 1.2 m circle cut round the feet drew a straight cut edge across the tall grass; now a small ragged clearing)
    this.grass = new Grass(this.farm.group, (x, z) => { const r = 0.45 + 0.35 * Math.abs(Math.sin(x * 37.1 + z * 53.7) * Math.sin(x * 11.3 - z * 7.7)); for (const q of this.feet) if ((x - q[0]) * (x - q[0]) + (z - q[2]) * (z - q[2]) < r * r) return null; return turf(x, z); }, 0.8);
    for (const m of this.wagon.us) m.visible = false; this.wagon.g.visible = false; R.add(this.wagon.g);
    for (const c of [COATS.bay, COATS.chestnut]) { const h = new Horse(c, 0, "cr" + this.horses.length, "#5a3a26"); h.rider(false, false); h.g.visible = false; R.add(h.g); this.horses.push(h); }
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); } }
    { const sm2 = lam("crHeap", () => ({ color: "#7e6e58" })); for (let i = 0; i < 6; i++) { const g = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); const m = new THREE.Mesh(g, sm2); m.castShadow = m.receiveShadow = true; m.visible = false; m.layers.set(NOINK); R.add(m); this.heaps.push(m); } }
    // (Crater review 4: the blade stood on the ground with no hole): a dug hole, a dark irregular patch with a lighter turned rim
    { const hm = new THREE.MeshLambertMaterial({ color: "#2e2118", polygonOffset: true, polygonOffsetFactor: -4 }), rm = new THREE.MeshLambertMaterial({ color: "#5a4632", polygonOffset: true, polygonOffsetFactor: -3 });
      for (let i = 0; i < 4; i++) { const g = new THREE.Group(); for (const [k, m, y] of [[1.0, rm, 0.006], [0.72, hm, 0.01]] as [number, THREE.Material, number][]) { const N = 18, pts: THREE.Vector2[] = [];
          for (let q = 0; q < N; q++) { const a = (q / N) * Math.PI * 2, rr2 = k * (0.82 + 0.18 * Math.sin(q * 2.7 + i) * Math.cos(q * 1.3)); pts.push(new THREE.Vector2(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.7)); }
          const sh = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)), m); sh.rotation.x = -Math.PI / 2; sh.position.y = y; g.add(sh); }
        g.visible = false; g.traverse((o) => o.layers.set(NOINK)); R.add(g); this.holes.push(g as unknown as THREE.Mesh); } }
    this.cards = { ledger: new CardPool(R, ledgerTex(), 1, 0.3, 0.385, NOINK), report: new CardPool(R, reportTex(), 1, 0.3, 0.385, NOINK), ticket: new CardPool(R, ticketTex(), 2, 0.12, 0.06, NOINK), bill: new CardPool(R, billTex(), 1, 0.3, 0.385, NOINK), deed: new CardPool(R, deedTex(), 1, 0.3, 0.385, NOINK), deed06: new CardPool(R, deed06Tex(), 1, 0.3, 0.385, NOINK), cash: new CardPool(R, cashTex(), 2, 0.2, 0.1, NOINK),
      memo: new CardPool(R, memoTex(), 2, 0.3, 0.385, NOINK), folder: new CardPool(R, folderTex(), 2, 0.3, 0.385, NOINK), letter: new CardPool(R, letterTex(), 2, 0.3, 0.385, NOINK),
      check: new CardPool(R, checkTex(), 1, 0.36, 0.16, NOINK), offer: new CardPool(R, offerTex(), 1, 0.3, 0.385, NOINK), notebook: new CardPool(R, notebookTex(), 1, 0.3, 0.385, NOINK), plan: new CardPool(R, planTex(), 1, 0.5, 0.36, NOINK) };
    const gm = new THREE.MeshLambertMaterial({ color: "#dff2ff", emissive: new THREE.Color("#8ab0c8"), flatShading: true }), sp = new THREE.SpriteMaterial({ map: sparkTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false });
    // a stone lying on the soil casts a soft shadow (Crater review 2: the gems sit on the NOINK layer, which the sun's shadow map
    // does not draw, so the hook's diamond had none): a soft dark ellipse on the ground, off to the shadow side
    { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      gr.addColorStop(0, "rgba(40,30,20,0.85)"); gr.addColorStop(0.45, "rgba(40,30,20,0.55)"); gr.addColorStop(1, "rgba(40,30,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      this.gemShadow = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }));
      this.gemShadow.rotation.x = -Math.PI / 2; this.gemShadow.layers.set(NOINK); this.gemShadow.renderOrder = 1; this.gemShadow.visible = false; R.add(this.gemShadow); }
    // the fire's light on the ground: soft orange pools, flat on the soil, no edges (Crater review 2: the yard in front of the
    // burning plants was a dark empty band; the world's two-tone shading takes no point light)
    { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 2, 64, 64, 63);
      gr.addColorStop(0, "rgba(255,150,60,0.75)"); gr.addColorStop(0.4, "rgba(240,110,40,0.4)"); gr.addColorStop(1, "rgba(200,80,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      const pm = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), pm); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); m.renderOrder = 1; m.visible = false; R.add(m); this.pools.push(m); } }
    // a sign on the room's back wall that says where the room is, set per shot (Crater review 2: an interior says where it is)
    this.roomSign = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" })); this.roomSign.rotation.y = Math.PI; this.roomSign.layers.set(NOINK); this.roomSign.visible = false; R.add(this.roomSign);
    this.gemMat = gm; this.yellowMat = new THREE.MeshLambertMaterial({ color: "#ffd84a", emissive: new THREE.Color("#b08a18"), flatShading: true });
    for (let i = 0; i < 40; i++) { const g = new Gem(gm, sp); g.body.castShadow = true; R.add(g.g); this.gems.push(g); }
    for (let i = 0; i < 4; i++) { const s = new Shovel(); R.add(s.g); this.shovels.push(s); }
    R.add(this.sieve.g, this.bucket.g);
    const ft = flameTex(), st = smokeTex();
    for (let i = 0; i < 110; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, transparent: true, depthWrite: false, fog: false })); s.center.set(0.5, 0); s.visible = false; s.layers.set(AFTERINK); R.add(s); this.flames.push(s); }
    for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, fog: false })); s.visible = false; s.layers.set(AFTERINK); s.renderOrder = 3; R.add(s); this.smoke.push(s); }
    const gt = glowTex(); for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.visible = false; s.layers.set(AFTERINK); s.renderOrder = 1; R.add(s); this.glows.push(s); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set === "room" || st.closeup ? 0.02 : 0.08; cam.far = 3600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...SUNOF[light]).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; this.sun.castShadow = L.sunI > 0;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 10, st.shadowR ?? 70);
    this.sun.position.copy(focus).addScaledVector(sunDir, 200); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 420; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    if (st.haze) TONE.uLitCol.value.set(L.lit[0] * 1.06, L.lit[1] * 1.0, L.lit[2] * 0.88);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = LAMPLIT.has(light) ? 1 : 0;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);
    // fire light (orange point lights at the flames), flickering
    this.fireL.forEach((l, i) => { const q = st.fireLight?.[i]; l.intensity = q ? q[1] * (0.85 + 0.15 * Math.sin(f * 0.9 + i * 2.1) * Math.sin(f * 0.37 + i)) : 0; if (q) l.position.set(...q[0]); });

    // ---------------- the sets ----------------
    this.farm.group.visible = set === "farm"; this.room.group.visible = set === "room";
    this.city.group.visible = set === "city"; this.pipe.visible = set === "pipe"; this.hole.visible = set === "hole"; this.fac.group.visible = set === "factory"; this.ball.group.visible = set === "ball";
    this.roomExtra.visible = set === "room";
    for (const k of ["ford", "war"] as const) this.fac.dress[k].visible = (st.hall ?? "war") === k;
    this.fac.lamps.forEach((l) => (l.intensity = set === "factory" ? 6 : 0)); this.ball.lamps.forEach((l) => (l.intensity = set === "ball" ? 7 : 0));
    this.feet = (st.people ?? []).map((q) => q.p);
    if (set === "farm") { this.grass.update(cam); const F = this.farm;
      // at night the grass and the ground take the moonlight (their vertex colours are day colours)
      for (const k of ["grassBlade", "crGround"]) lam(k, () => ({ vertexColors: true })).color.set(light === "night" ? "#8a98bc" : "#ffffff");
      // the plants' planks: warmer at night, so the moonlight does not wash plant 1 lilac (Crater review 2)
      lam("crPlank", () => ({})).color.set(light === "night" ? "#b07a3e" : "#8a6a4a"); lam("crPlank2", () => ({})).color.set(light === "night" ? "#c04a32" : "#a8483a");
      // trees darker at night (Crater review 2: pale, ghost-white trees behind the plants)
      lam("crPine", () => ({})).color.set(light === "night" ? "#14241a" : "#3a5a3a"); lam("crHard", () => ({})).color.set(light === "night" ? "#1a2a14" : "#4e7034");
      F.skies.day.visible = light !== "night" && light !== "rain"; F.skies.night.visible = light === "night";
      F.park.visible = (light === "today" || light === "rain") && !st.noPark; F.old.visible = light !== "today" && light !== "rain"; F.table.visible = !!st.table; { const hot = (st.fire?.length ?? 0) > 0;
        // (Crater review 4: unreadable sign lettering in the fire, and a pale roof under the flames): in a fire the signs' lettering is
        // left off (the rival plant is named in a pill) and the burning roofs are dark
        for (const m of PLANT_SIGNS) { m.visible = !hot && !st.noSigns && m !== PLANT_SIGNS[1]; m.emissive.set("#686868"); m.color.set("#ffffff"); }
        M("crTin", "#6e6a6a").color.set(hot ? "#2e2a28" : "#6e6a6a"); M("crTin2", "#3e5a44").color.set(hot ? "#262826" : "#3e5a44"); } F.engine.visible = !st.noEngine; F.house.visible = !st.noHouse; for (const [k, gg] of Object.entries(F.goods)) gg.visible = !!st.goods?.includes(k);
      F.plants.forEach((P, i) => { const s = st.plants?.[i] ?? "whole"; P.g.visible = s !== "none"; P.whole.visible = s === "whole"; P.burnt.visible = s === "burnt"; P.win.color.set(st.glow ? new THREE.Color(0.5 + 1.6 * st.glow, 0.42 + 0.5 * st.glow, 0.5 - 0.4 * st.glow) : light === "night" ? new THREE.Color("#5a6488") : new THREE.Color("#ffffff")); if (P.closed) P.closed.visible = !!st.closed; }); }
    if (set === "room") { const Rm = this.room, kind = ROOMOF[light]!;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind; Rm.desk.visible = st.desk !== false;
      Rm.win.intensity = 7; Rm.lamp.intensity = kind === "office" ? 5 : 3;
      // the long-form's dressings repaint the office walls (each room its own colour)
      M("crOfWall", "#b4bca2").color.set(st.wall ?? "#b4bca2"); M("crBdWall", "#d8d0bc").color.set(st.wall ?? "#d8d0bc"); }
    { const rs = st.roomSign; this.roomSign.visible = !!rs && set === "room"; if (rs) { const m = this.roomSign.material as THREE.MeshLambertMaterial; const tx = signTex(rs.text, rs.sub ?? "", rs.bg ?? "#2a3a2e", rs.fg ?? "#f2e6c4", 1536, rs.sub ? 420 : 320);
        if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } this.roomSign.position.set(...rs.p); this.roomSign.scale.set(rs.w, rs.w * (rs.sub ? 420 : 320) / 1536, 1); } }
    // ---------------- props ----------------
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat); }
    this.gems.forEach((g, i) => { const q = st.gems?.[i]; g.g.visible = !!q; if (!q) return; g.body.material = q.yellow ? this.yellowMat : this.gemMat; g.g.position.set(...q.p); g.body.scale.set(q.s * 0.5, q.s * 0.62, q.s * 0.5); g.body.rotation.set(0.3, f * 0.0 + i * 0.9, 0.2);
      const tw = q.spark ?? 1, k = 0.65 + 0.35 * Math.sin(f * 0.35 + i * 2.3); g.spark.visible = tw > 0; g.spark.scale.setScalar(q.s * 5.5 * tw * k); g.spark.position.set(0, q.s * 0.25, 0);
      (g.spark.material as THREE.SpriteMaterial).rotation = 0.2 * Math.sin(f * 0.05 + i); });
    this.pools.forEach((m, i) => { const q = st.pools?.[i]; m.visible = !!q; if (q) { m.position.set(q.p[0], q.p[1] + 0.02, q.p[2]); m.scale.set(q.r, q.r * (q.k ?? 1), 1); } });
    { const q = st.gemShadow; this.gemShadow.visible = !!q; if (q) { this.gemShadow.position.set(q.p[0] - SUNOF[light][0] * q.s * 0.9, q.p[1] + 0.004, q.p[2] - SUNOF[light][2] * q.s * 0.9); this.gemShadow.scale.set(q.s * 1.5, q.s * 1.0, 1); } }
    this.shovels.forEach((s, i) => { const q = st.shovels?.[i]; if (!q) { s.g.visible = false; return; } s.pose(q.a, q.b, q.roll ?? 0, !!q.load, cam.position); });
    this.sieve.g.visible = !!st.sieve; if (st.sieve) { this.sieve.g.position.set(...st.sieve.p); this.sieve.g.rotation.set(st.sieve.tilt ?? 0, 0, st.sieve.tiltZ ?? 0); }
    this.bucket.g.visible = !!st.bucket; if (st.bucket) this.bucket.g.position.set(...st.bucket);
    // ---------------- fire and smoke ----------------
    this.flames.forEach((s, i) => { const q = st.fire?.[i]; s.visible = !!q; if (!q) return; const ph = f * 0.45 + i * 1.7, k = 0.82 + 0.18 * Math.sin(ph) * Math.sin(ph * 0.63 + 1);
      s.position.set(...q.p); if (q.toCam) { const dx = cam.position.x - q.p[0], dy = cam.position.y - q.p[1], dz = cam.position.z - q.p[2], dl = Math.hypot(dx, dy, dz) || 1; s.position.x += (dx / dl) * q.toCam; s.position.y += (dy / dl) * q.toCam; s.position.z += (dz / dl) * q.toCam; }
      s.scale.set(q.s * 0.62 * (0.9 + 0.1 * Math.sin(ph * 1.3)), q.s * 1.25 * k, 1); (s.material as THREE.SpriteMaterial).rotation = 0.08 * Math.sin(ph * 0.7); (s.material as THREE.SpriteMaterial).opacity = 0.95; });
    this.smoke.forEach((s, i) => { const q = st.smoke?.[i]; s.visible = !!q; if (!q) return; s.position.set(...q.p); s.scale.setScalar(q.s); (s.material as THREE.SpriteMaterial).opacity = q.a; (s.material as THREE.SpriteMaterial).rotation = i * 1.3; (s.material as THREE.SpriteMaterial).color.set(light === "night" ? "#5a4a46" : "#8a8288"); });

    // the hot day's sun and haze
    { const hz = st.haze ?? 0; this.haze.visible = hz > 0 && !!st.sun; this.sunDisc.visible = this.sunHalo.visible = !!st.sun;
      if (st.sun) { const d = cam.position.distanceTo(V(...st.sun)), ang = 2 * d * Math.tan((cam.fov * Math.PI) / 360);
        this.sunDisc.position.set(...st.sun); this.sunDisc.scale.setScalar(ang * 0.36); this.sunHalo.position.set(...st.sun); this.sunHalo.scale.setScalar(ang * (1.0 + 0.04 * Math.sin(f * 0.21)));
        if (hz > 0) { const fw = V(0, 0, 0); cam.getWorldDirection(fw); const dd = 1200; this.haze.position.copy(cam.position).addScaledVector(fw, dd); this.haze.quaternion.copy(cam.quaternion);
          const hh = 2 * dd * Math.tan((cam.fov * Math.PI) / 360); this.haze.scale.set(hh * cam.aspect * 1.3, hh * 1.3, 1); (this.haze.material as THREE.MeshBasicMaterial).opacity = hz; } } }
    this.glows.forEach((s, i) => { const q = st.glows?.[i]; s.visible = !!q; if (!q) return; s.position.set(...q.p); s.scale.setScalar(q.s * (0.92 + 0.08 * Math.sin(f * 0.7 + i))); });
    // hands on a held card: ink dots on its two side edges, in front of it (the figure's arms end at the same points)
    this.grips.forEach((m, i) => { const q = st.grips?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q); m.quaternion.copy(cam.quaternion); m.translateZ(0.012); m.scale.setScalar(0.026); });
    this.holes.forEach((m, i) => { const q = st.holes?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q.p); m.scale.set(q.r, 1, q.r); });
    this.heaps.forEach((m, i) => { const q = st.heaps?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q.p); m.scale.set(q.r, q.r * 0.45, q.r * 0.85); });
    // the wagon and its team
    { const w = st.wagon; this.wagon.g.visible = !!w; this.horses.forEach((h) => (h.g.visible = !!w));
      if (w) { this.wagon.g.position.set(...w.p); this.wagon.g.rotation.set(0, w.yaw, 0);
        const fx = Math.cos(w.yaw), fz = -Math.sin(w.yaw);
        this.horses.forEach((h, k) => { const side = k ? 0.55 : -0.55, x = w.p[0] + fx * 5.9 + fz * side * -1, z = w.p[2] + fz * 5.9 + fx * side;
          h.g.position.set(x, groundY(x - SET.farm[0], z - SET.farm[2]) + SET.farm[1], z); h.g.rotation.set(0, w.yaw, 0); h.pose({ gait: "walk", phase: w.phase + k * 0.5 }); }); } }
    // ---------------- the long-form's props, signs, rain ----------------
    { const used = new Map<PropKind, number>();
      for (const q of st.props ?? []) { const n = used.get(q.k) ?? 0; used.set(q.k, n + 1); let L2 = this.props.get(q.k); if (!L2) { L2 = []; this.props.set(q.k, L2); }
        while (L2.length <= n) { const g = PROP[q.k](); g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); this.root.add(g); L2.push(g); }
        const g = L2[n]; g.visible = true;
        // no prop shadows on the city fronts (contact review 1, fault 16: a see-through ghost of the sign post on the wall)
        g.traverse((o) => { o.castShadow = set !== "city"; }); g.position.set(...q.p); g.rotation.set(q.tilt ?? 0, q.yaw ?? 0, 0); g.scale.setScalar(q.s ?? 1); }
      for (const [k, L2] of this.props) L2.forEach((g, i) => { if (i >= (used.get(k) ?? 0)) g.visible = false; }); }
    { const list = st.signs ?? []; while (this.signs.length < list.length) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" })); m.layers.set(NOINK); this.root.add(m); this.signs.push(m); }
      this.signs.forEach((m, i) => { const q = list[i]; m.visible = !!q; if (!q) return; const h = q.sub ? 0.27 : 0.21, mat = m.material as THREE.MeshLambertMaterial, tx = signTex(q.text, q.sub ?? "", q.bg ?? "#efe2c2", q.fg ?? "#2a1f16", 1536, Math.round(1536 * h));
        if (mat.map !== tx) { mat.map = tx; mat.emissiveMap = tx; mat.emissive = new THREE.Color("#303030"); mat.needsUpdate = true; }
        m.position.set(...q.p); m.rotation.set(0, Math.PI + (q.yaw ?? 0), 0); m.scale.set(q.w, q.w * h, 1); }); }
    { this.rain.visible = !!st.rain; if (st.rain) { const fw = V(0, 0, 0); cam.getWorldDirection(fw); this.rain.position.copy(cam.position).addScaledVector(fw, 2.2); this.rain.quaternion.copy(cam.quaternion);
        const hh = 2 * 2.2 * Math.tan((cam.fov * Math.PI) / 360); this.rain.scale.set(hh * cam.aspect * 1.1, hh * 1.1, 1); const mp = (this.rain.material as THREE.MeshBasicMaterial).map!; mp.offset.set(f * 0.004, f * 0.09); } }
    void signMesh;
    // ---- horses and the mule: each is posed on the ground; its rider is a side-view card on the saddle (upright stock seat) ----
    const riders: Person3[] = [];
    { const right0 = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), v2 = new THREE.Vector3();
      this.steeds.forEach((h, i) => { const q = st.horses?.find((x) => x.k === i); h.g.visible = !!q; if (!q) return;
        h.g.position.set(...q.p); h.g.rotation.set(0, q.yaw, 0); h.rider(!!q.rider, true); h.pose({ gait: q.gait, phase: q.phase, head: q.head });
        if (!q.rider) return; h.g.updateMatrixWorld(true);
        const fwd = V(Math.cos(q.yaw), 0, -Math.sin(q.yaw)), lz = V(Math.sin(q.yaw), 0, Math.cos(q.yaw)), toCam = cam.position.clone().sub(h.g.position).setY(0).normalize();
        const side = Math.sign(lz.dot(toCam)) || 1, screenR = fwd.dot(right0) >= 0;
        const seat = h.saddle.getWorldPosition(v2).clone(), ow = OUT[q.rider.who] ?? OUT.man, up = rideUp(ow.o, "upright") * SUc;
        const base = seat.clone().addScaledVector(lz, side * 0.4).addScaledVector(fwd, RIDE_DX * SUc); base.y -= up;
        riders.push({ who: q.rider.who, p: [base.x, base.y, base.z], expr: q.rider.expr, ride: { pose: q.rider.pose ?? 0, mirror: !screenR } }); }); }
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    // no blinks: a frame that lands on a blink reads as shut, bored eyes
    const people = [...(st.people ?? []), ...riders].map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: w.o.moustache && q0.expr === "shock" ? { ...q0, expr: "nervous" as const } : q0, w }; });
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - sideSitUp((OUT[q.who] ?? OUT.man).o) * SUc, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.8, q.p[2]] : q.side?.crawl ? [q.p[0], q.p[1] - 1.05, q.p[2]] : q.side?.kneel ? [q.p[0], q.p[1] - KNEEL_DROP, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? KNEEL_DROP + 0.08 : KNEEL_DROP), q.p[2]] : q.p) as V3, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1),
      // heights for the checks: the kid build is drawn with a shorter torso and legs than an adult, so a kid's head sits at
      // about 0.72 of an adult's (measured on the park booth still, #113) on top of the 0.72 actor scale
      v: (q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1)) * (OUT[q.who]?.o.build === "kid" ? 0.72 : 1), mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    const key = st.key ?? [focus.x, focus.y + 2.2, focus.z - 1.5] as V3;
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = 0, ks = q.s ?? (w.o.build === "kid" ? 0.72 : 1);
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const back = backTo(q, cam);
      const mirror = q.ride ? q.ride.mirror : !!q.side && (q.side.mirror !== (right.x < 0));
      const lt = mirror ? Math.PI - lightA : lightA;
      if (q.ride) {
        const pose = Math.round((q.ride.pose ?? 0) * 8) / 8, kkey = `RU|${w.key}|${q.expr}|${pose}|${lt.toFixed(2)}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: "ride", seat: "upright", pose, expr: q.expr, blink: 0, light: lt, seed: w.seed }));
      } else if (q.side) {
        const ph = Math.round(q.side.phase * 16) / 16, cw3 = q.side.carry, cy = cw3 ? onCard(V(...cw3)) : null, carry = cy ? [300 + (mirror ? -cy[0] : cy[0]) / SUc, 975 - cy[1] / SUc] as [number, number] : undefined;
        const c23 = q.side.carry2, cy2 = c23 ? onCard(V(...c23)) : null, carry2 = cy2 ? [300 + (mirror ? -cy2[0] : cy2[0]) / SUc, 975 - cy2[1] / SUc] as [number, number] : undefined;
        const pt3 = q.side.point, py = pt3 ? onCard(V(...pt3)) : null, point = py ? [300 + (mirror ? -py[0] : py[0]) / SUc, 975 - py[1] / SUc] as [number, number] : undefined;
        const mode = q.side.crawl ? "crawl" : q.side.sit ? "sit" : q.side.kneel ? "kneel" : q.side.stand ? "stand" : "march";
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${point ? point.map((x) => Math.round(x / 12)).join(",") : ""}|${carry2 ? carry2.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.stride ?? 0.8}|${mode}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode, phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, carry2, point }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        const give = (hc: [number, number]) => { if ((hc[0] >= 0 && !hr) || hl) hr = hc; else hl = hc; };
        for (const hwp of q.hw ?? []) give(onCard(V(...hwp)));
        const hk = hr || hl ? [hr, hl].flat().map((x) => (x ?? 9).toFixed(2)).join(",") : "";
        const eb = q.eyes ?? bl, kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${(q.lean ?? 0).toFixed(1)}|${q.lift ?? ""}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, lift: q.lift, light: lt, seed: w.seed, back, tilt: q.lean ?? 0 }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      // seated in profile: p is the seat, the card's foot line hangs below it
      if (q.side?.sit) act.mesh.position.y -= sideSitUp(w.o) * SUc * ks;
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      // no card shadows in a room, at night or in a close shot (Crater review 3: grey slabs behind the experts, edge-on bars beside
      // a close torso, huge pale shadows thrown at the lens at night): only standing figures by day in a wide or medium shot cast
      // (Crater review 4: a grey card shadow on a floor, a wall and rubble behind people by day too): no card shadows anywhere;
      // the soft contact shadow under the feet stays
      act.caster.visible = false; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = set === "room" ? "#2a2420" : light === "night" ? "#1a1828" : "#4a4436";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.ride) continue;
      const pos: V3 = [q.p[0], q.p[1] + 0.03, q.p[2]];
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(...pos), 0.6))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|${cc}`, 128, 128, 1, (p) => fxContact(p, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(...pos); e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(q.mode === "kneel" || q.mode === "kneel2" ? 0.7 : 0.55, 0.42, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a2 of this.actors) if (a2.mesh.visible) a2.bind();
    for (const e3 of this.fxs) if (e3.mesh.visible) e3.bind();
    return focus;
  }
  /** framing checks for this frame (call right after update). Pure measurement, no drawing. */
  qa(st: St3, cam: THREE.PerspectiveCamera, f = -1): string[] {
    const out: string[] = [], right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), p = new THREE.Vector3();
    const box = (c: V3, x0: number, x1: number, y0: number, y1: number) => {
      let a = 9, b = -9, cc = 9, d = -9;
      for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
        p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx);
        if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return { frac: -1, h: 9, vcut: true, inX: true };
        p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y);
      }
      const ix = Math.max(0, Math.min(b, 1) - Math.max(a, -1)), iy = Math.max(0, Math.min(d, 1) - Math.max(cc, -1));
      return { frac: (ix * iy) / Math.max(1e-6, (b - a) * (d - cc)), h: d - cc, vcut: cc < -1 || d > 1, inX: b > -1 && a < 1 };
    };
    for (const q of this.lastPeople) {
      const k = q.s, kv = q.v, head = box(q.p, -0.27 * k, 0.27 * k, 1.16 * kv, 1.84 * kv), body = box(q.p, -0.3 * k, 0.3 * k, (q.low ? 1.0 : 0.05) * kv, 1.16 * kv);
      if (head.frac < 0 && body.frac !== 0) out.push(`${q.name}: too close to the camera`);
      else if (head.frac > 0.02 && head.frac < 0.97) out.push(`${q.name}: head cut off by the frame edge (${Math.round(head.frac * 100)}% in shot)`);
      else if (head.frac <= 0.02 && body.frac > 0.12) out.push(`${q.name}: body in shot without the head`);
      if (head.frac > 0.02 && head.h > 1.6 && !st.closeup) out.push(`${q.name}: face fills the screen`);
      if (!q.extra && head.frac >= 0 && head.frac <= 0.02 && body.frac <= 0.12) out.push(`${q.name}: not in shot at all`);
      // the whole figure (feet too) in frame, unless the shot is a deliberate close one
      if (!st.closeup && !q.low && body.frac > 0.02 && body.frac < 0.9) out.push(`${q.name}: body cut by the frame edge (${Math.round(body.frac * 100)}% in shot)`);
      if (q.back && !q.extra && head.frac > 0.02) out.push(`${q.name}: seen from behind`);
    }
    { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.v, 1.68 * q.v), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.v, 1.12 * q.v), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
      // an extra seen as a speck (head under 6 px of the 1080) has no face a label could cover: left out of the label check
      // (the long-form's pipe cutaways show the farmer as a dot on the field 260 m off, under the VOLCANIC PIPE pill)
      for (const q of ppl) if (q.extra && q.head && q.head[3] - q.head[1] < 0.011) q.head = null;
      // a 16:9 long-form: no YouTube buttons over the picture, labels measured on the 1920 x 1080 frame
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, wide: true, frame: [1920, 1080] }));
      // heads clear of the captions: a head that reaches into the caption band (CAP, the box Captions.tsx draws)
      for (const q of ppl) if (!q.extra && q.head && q.head[0] < CAP.x && q.head[2] > -CAP.x && q.head[1] < CAP.y1 && q.head[3] > CAP.y0) out.push(`${q.name}: head in the caption band (${CAP.label})`);
    }
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "farm" ? groundY(x - SET.farm[0], z) : -1e9;
    /** the floor levels a person may stand on in each long-form set (null: no floor there to measure against) */
    const floors = (x: number, z: number): number[] | null => {
      if (set === "farm") return [groundY(x - SET.farm[0], z)];
      if (set === "city") { const lx = x - SETL.city[0], lz = z - SETL.city[2];
        // the Justice Department's and the Capitol's six marble steps (clsets.ts buildCity), top step 1.8 m
        for (const cx of [CITY.dc, CITY.capitol]) for (let k = 5; k >= 0; k--) if (Math.abs(lx - cx) < 22 - k * 0.6 && lz > -8.5 + k * 0.5 && lz < 2) return [0.3 + 0.3 * k];
        return [0, 0.15, 0.16]; }                                     // the street, the pavement and the kerb
      if (set === "factory" || set === "ball") return [0];
      if (set === "pipe") return z - SETL.pipe[2] >= 0 ? [0, 0.04] : null;   // the field on top of the cut (nothing in front of it)
      if (set === "hole") { const r = Math.hypot(x - SETL.hole[0], z - SETL.hole[2]), { r: R, water, steps } = HOLE;
        if (r >= R) return [0];
        for (let k = steps; k >= 1; k--) { const rad = R * (0.35 + 0.65 * k / steps); if (r >= rad - 3.5 && r <= rad) return [water + -water * (k / steps) + 0.06]; }
        return null; }
      return null; };
    if (set === "farm") for (const q of st.people ?? []) { if (q.air) continue;
      if (BLOCKS.some(([x0, x1, z0, z1]) => q.p[0] > x0 && q.p[0] < x1 && q.p[2] > z0 && q.p[2] < z1)) out.push(`${q.who}: standing inside a building`); }
    if (set !== "room") for (const q of st.people ?? []) { if (q.air || q.onBoard) continue; const fl = floors(q.p[0], q.p[2]);
      if (!fl) { out.push(`${q.who}: standing where the set has no floor`); continue; }
      const g = fl.reduce((b, y) => (Math.abs(q.p[1] - y) < Math.abs(q.p[1] - b) ? y : b)); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = ground(c.x, c.z); if (c.y < g + 0.08) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
    // a building or sign is whole in frame or fully out of it, never cut by a side edge (Crater review 3)
    if (set === "farm") for (const b of BUILDINGS) {
      if (b.era === "park" ? st.light !== "today" : b.era === "old" ? st.light === "today" : false) continue;
      if (b.plant !== undefined && (st.plants?.[b.plant] ?? "whole") === "none") continue;
      if (b.engine && st.noEngine) continue;
      if (b.house && st.noHouse) continue;
      if (b.goods && !st.goods?.includes(b.goods)) continue;
      const g0 = ground((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) + SET.farm[1]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = 0, front = 0;
      for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) for (const z of [b.z0, b.z1]) { p.set(SET.farm[0] + x, g0 + y, SET.farm[2] + z);
        if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) { behind++; continue; } front++; p.project(cam); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      if (!front || x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) continue;
      // a wall that runs past both side edges is the backdrop of a close shot (the sorting table at plant 1): no corner shows
      if (x0 < -1 && x1 > 1) continue;
      // in 16:9 a near building is the backdrop of a group shot and runs off the frame on purpose: one that rises past the top
      // edge, or is wider than half the frame, is too big to frame whole. The rule is for the ones small enough to fit.
      if (y1 > 1 || x1 - x0 > 1) continue;
      if (behind || (x0 < -1 && x1 > -0.995) || (x1 > 1 && x0 < 0.995)) out.push(`${b.name}: cut by the frame edge (a building or sign is whole or fully out)`); }
    this.root.updateMatrixWorld(true);
    for (const [name, at, r] of st.subjects ?? []) {
      const v3 = V(...at);
      p.copy(v3).project(cam);
      if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.9) { out.push(`${name}: not in shot`); continue; }
      if (p.y < CAP.y1 && p.y > CAP.y0 && Math.abs(p.x) < CAP.x) out.push(`${name}: under the captions (${CAP.label})`);
      // (a 16:9 long-form has no top bar of YouTube's: the band is only off limits while a label is up in it)
      if (p.y > 1 - 2 * 0.2 && this.labels.some((i) => f >= i.f0 && f < i.f1)) out.push(`${name}: under the top label band (above 20 %)`);
      const dir = v3.clone().sub(cam.position), dist = dir.length();
      this.ray.set(cam.position, dir.normalize()); this.ray.far = dist; this.ray.camera = cam; this.ray.layers.set(0); this.ray.layers.enable(NOINK);
      const hit = this.ray.intersectObject(this.root, true).find((h) => {
        const m = h.object as THREE.Mesh, mat = m.material as THREE.Material;
        if (!m.isMesh) return false;
        let o: THREE.Object3D | null = m; while (o) { if (!o.visible) return false; o = o.parent; }
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false);
      });
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it at ${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)}`);
    }
    return out;
  }
}
