// The houses of run house-1, try 1, exactly as the designers sent them (experiments/runs/house-1/summary.json): feet, x from
// west to east, y from south to north. Written by hand from the run's summary.json (check_claims.py checks the spoken numbers, not these drawings).
export type Room = [name: string, x: number, y: number, w: number, d: number, kind: "living" | "bedroom" | "kitchen" | "bath" | "hall" | "laundry"];
export type HouseId = "con" | "claude" | "gpt" | "grok" | "gemini" | "all" | "claude2";
export type HouseSpec = { l: number; w: number; /** the side the door and the camera are on */ front: "s" | "n"; raised: boolean; roof: "shingle" | "light" | "steel"; siding: "vinyl" | "modular" | "cement"; col: string; trim: string; over: number; n: number; e: number; s: number; wst: number; rooms: Room[] };
const T24: Room[] = [["BEDROOM", 0, 0, 10, 12, "bedroom"], ["BATH", 10, 0, 5, 8, "bath"], ["HALL", 10, 8, 5, 4, "hall"], ["LAUNDRY", 15, 0, 9, 12, "laundry"], ["LIVING", 0, 12, 12, 8, "living"], ["KITCHEN", 12, 12, 12, 8, "kitchen"]];
export const HOUSES: Record<HouseId, HouseSpec> = {
  con: { l: 25, w: 16, front: "s", raised: false, roof: "shingle", siding: "vinyl", col: "#d9d2bf", trim: "#8a6a4a", over: 0.2, n: 1, e: 1, s: 2, wst: 1, rooms: [["BEDROOM", 0, 0, 10, 9, "bedroom"], ["BATH", 0, 9, 10, 7, "bath"], ["KITCHEN", 10, 7, 15, 9, "kitchen"], ["LIVING", 10, 0, 15, 7, "living"]] },
  claude: { l: 24, w: 20, front: "n", raised: false, roof: "light", siding: "modular", col: "#f3dcc0", trim: "#d97745", over: 1, n: 2, e: 1, s: 2, wst: 1, rooms: T24 },
  gpt: { l: 20, w: 20, front: "s", raised: false, roof: "light", siding: "modular", col: "#d4ebe0", trim: "#12a37f", over: 1, n: 2, e: 1, s: 2, wst: 1, rooms: [["LIVING", 0, 0, 12, 20, "living"], ["BEDROOM", 12, 0, 8, 8, "bedroom"], ["BATH", 12, 8, 8, 4, "bath"], ["KITCHEN", 12, 12, 8, 8, "kitchen"]] },
  grok: { l: 20, w: 20, front: "s", raised: true, roof: "light", siding: "modular", col: "#c9c9d2", trim: "#22222a", over: 1, n: 1, e: 0, s: 3, wst: 0, rooms: [["KITCHEN", 0, 0, 12, 10, "kitchen"], ["BATH", 12, 0, 8, 10, "bath"], ["BEDROOM", 0, 10, 12, 10, "bedroom"], ["LIVING", 12, 10, 8, 10, "living"]] },
  gemini: { l: 24, w: 24, front: "s", raised: false, roof: "steel", siding: "cement", col: "#cfdcf4", trim: "#3f7fe8", over: 1, n: 1, e: 1, s: 2, wst: 0, rooms: [["KITCHEN", 0, 0, 10, 10, "kitchen"], ["LIVING", 10, 0, 14, 10, "living"], ["BEDROOM", 0, 10, 14, 14, "bedroom"], ["BATH", 14, 10, 10, 14, "bath"]] },
  // the house Claude put up for the vote: 20 x 20 with a stove and a storm shelter, the same rooms as Grok's final
  claude2: { l: 20, w: 20, front: "s", raised: true, roof: "light", siding: "modular", col: "#f3dcc0", trim: "#d97745", over: 1, n: 1, e: 0, s: 3, wst: 0, rooms: [["KITCHEN", 0, 0, 12, 10, "kitchen"], ["BATH", 12, 0, 8, 10, "bath"], ["BEDROOM", 0, 10, 12, 10, "bedroom"], ["LIVING", 12, 10, 8, 10, "living"]] },
  all: { l: 24, w: 20, front: "n", raised: true, roof: "light", siding: "modular", col: "#f6f1e2", trim: "#7a4fa8", over: 1, n: 2, e: 1, s: 2, wst: 1, rooms: T24 },
};
/** Grok's first floor plan of the second run: the kitchen and the bath land on the same floor */
export const BAD_PLAN: { l: number; w: number; rooms: Room[] } = { l: 22, w: 20, rooms: [["LIVING", 0, 0, 20, 12, "living"], ["BEDROOM", 0, 12, 10, 7, "bedroom"], ["KITCHEN", 10, 12, 10, 7, "kitchen"], ["BATH", 14, 12, 6, 7, "bath"]] };
