// The Sacagawea long-form's 2D boards: the house factories (say / num / checks). Every number on a board is in the
// narration at that moment; what is legend or one account is labelled so.
// Board rules (checklist): nothing cut by the frame edge (80 px margin), rows under ~30 characters at size 76-84,
// content above the captions (y < 800); boards that follow a subscribe ask keep left of x ~1400.
import React from "react";
import { C, G, Paper, At, T, pop } from "../pigwarlong/kit";
import { Mv } from "../hertzlong/boards";
import { say, num, checks } from "../frozenlong/boards";

const RED = C.red, INK = C.ink, GREEN = "#2f9a57", GOLD = "#c98a20";
type Cue = number | [number, string];
const at = (cue: Cue | undefined, c: G["c"], lead = 2) => cue === undefined ? 0 : typeof cue === "number" ? cue : Math.max(0, c(cue[0], cue[1]) - lead);

const BLUE = "#1f5a9a";
export const BOARDS: Record<string, React.FC<G>> = {
  // ---------------- cold open ----------------
  n440: num("400+ miles", "from the headstone", { col: RED, m: 4, size: 230, sub: "and 72 years before its date", subCue: [1, "wrote"] }),
  bothwrong: say([{ s: "THE HIDATSA", size: 150, col: GREEN }, { s: "\"Both are wrong\"", cue: [2, "wrong"], size: 130, col: RED }], { dark: true, m: 2 }),
  // ---------------- 1 the interpreter's wife ----------------
  charb: say([{ s: "Toussaint Charbonneau", size: 100 }, { s: "INTERPRETER", cue: [4, "interpreter"], size: 150, col: GOLD }], { m: 2 }),
  baby: say([{ s: "A baby boy", size: 150 }, { s: "born that winter", cue: [5, "born"], size: 90, col: GREEN }], { m: 2 }),
  journey: say([{ s: "More than 30 men", size: 110 }, { s: "to the Pacific", cue: [6, "pacific"], size: 150, col: BLUE }, { s: "and back", cue: [6, "back"], size: 150, col: RED }], { m: 2 }),
  pay: num("$500.33", "Charbonneau's pay", { col: GREEN, m: 4, size: 260, sub: "Sacagawea: nothing", subCue: [6, "nothing"] }),
  horses: checks([{ s: "Horses from the Shoshone" }, { s: "She helped do the talking", cue: [7, "talking"] }], { m: 3, top: "Not the guide of legend", topCol: INK, size: 80 }),
  peace: say([{ s: "\"A woman with a party of men", cue: [8, "woman"], size: 76 }, { s: "is a token of peace\"", cue: [8, "token"], size: 120, col: GREEN }, { s: "William Clark's journal", cue: [8, "peace"], size: 60 }], { m: 0 }),
  pomp: say([{ s: "\"POMP\"", size: 230, col: GOLD }, { s: "Clark offered to raise him", cue: [9, "offered"], size: 76 }], { m: 4 }),
  // ---------------- 2 Fort Manuel ----------------
  stl: say([{ s: "1809", size: 230, col: RED }, { s: "St. Louis", cue: [10, "louis"], size: 130 }], { m: 2 }),
  sickly: say([{ s: "\"SICKLY\"", size: 190, col: RED }, { s: "and longing for home", cue: [10, "longed"], size: 96 }, { s: "a riverboat traveler", cue: 8, size: 60 }], { m: 2 }),
  girl: say([{ s: "\"a fine infant girl\"", size: 130 }, { s: "Fort Manuel journal", cue: 8, size: 64 }], { m: 0 }),
  nograve: say([{ s: "NO GRAVE", size: 230, col: RED }, { s: "was ever marked", cue: [14, "marked"], size: 110 }], { dark: true, m: 4 }),
  // ---------------- 3 one word ----------------
  guardian: say([{ s: "A court in St. Louis", size: 96 }, { s: "a guardian for the children", cue: [15, "guardian"], size: 76 }, { s: "WILLIAM CLARK", cue: [15, "william"], size: 130, col: GREEN }], { m: 2 }),
  settles: checks([{ s: "A journal written that night" }, { s: "The man who knew her", cue: [17, "man"] }], { m: 2, top: "The case for 1812", topCol: RED, size: 80 }),
  // ---------------- 4 no name ----------------
  n1920: num("1920", "the journal is finally printed", { col: RED, m: 2, size: 300 }),
  heroine: say([{ s: "A national heroine", size: 130 }, { s: "Statues going up", cue: [20, "statues"], size: 110, col: GOLD }], { m: 2 }),
  // ---------------- 5 Porivo ----------------
  chief: say([{ s: "PORIVO", size: 230, col: GREEN }, { s: "\"Chief Woman\"", cue: 40, size: 130 }], { m: 4 }),
  life: checks([{ s: "Left Charbonneau" }, { s: "Years with the Comanche", cue: [22, "comanche"] }, { s: "Home at Fort Bridger", cue: [22, "home"] }], { m: 3, top: "Her story, as they told it", topCol: INK, size: 80 }),
  // ---------------- 6 the headstone ----------------
  hebard: say([{ s: "Grace Hebard", size: 140 }, { s: "University of Wyoming", cue: 6, size: 76 }, { s: "\"THAT GRAVE\"", cue: [25, "pointed"], size: 150, col: RED }], { m: 2 }),
  grave: checks([{ s: "1907: the priest points" }, { s: "2 years later: a marker", cue: [26, "marker"] }, { s: "1925: Dr. Eastman's report", cue: [26, "1925"] }], { m: 2, top: "The Wyoming grave", topCol: INK, size: 76 }),
  critics: say([{ s: "SECOND OR THIRD HAND", cue: [27, "second"], size: 110, col: RED }, { s: "say the critics", size: 76 }], { m: 0 }),
  baptiste: checks([{ s: "Wind River: son Baptiste" }, { s: "lived and died there", cue: [28, "lived"] }, { s: "Records: Oregon, 1866", cue: [28, "records"] }], { m: 3, top: "A problem", topCol: RED, size: 80 }),
  // ---------------- 7 a third answer ----------------
  n1923: num("1923", "Fort Berthold, North Dakota", { col: GREEN, m: 2, size: 300 }),
  hidatsa: say([{ s: "\"She was Hidatsa\"", size: 130, col: GREEN }, { s: "not Shoshone", cue: [30, "not"], size: 110 }, { s: "and she did not die young", cue: [30, "young"], size: 76 }], { m: 2 }),
  thebook: say([{ s: "2021", size: 150 }, { s: "Our Story of Eagle Woman", cue: [33, "book"], size: 80 }, { s: "\"THEY GOT IT WRONG\"", cue: [33, "they"], size: 130, col: RED }], { dark: true, m: 2 }),
  // ---------------- 8 three endings ----------------
  endings: say([{ s: "THREE ENDINGS", size: 96 }, { s: "1812 · the Missouri", cue: [34, "1812"], size: 110, col: RED }, { s: "1869 · Montana", cue: [34, "1869"], size: 110, col: GREEN }, { s: "1884 · Wyoming", cue: [34, "1884"], size: 110, col: BLUE }], { m: 0 }),
  mobridge: say([{ s: "Mobridge, South Dakota", size: 90 }, { s: "a monument from schoolchildren", cue: [35, "monument"], size: 64 }, { s: "\"somewhere near", cue: [35, "somewhere"], size: 110, col: RED }, { s: "old Fort Manuel\"", cue: [35, "old"], size: 110, col: RED }], { m: 0 }),
  remains: say([{ s: "Her remains:", size: 110, col: "#fff" }, { s: "NEVER IDENTIFIED", cue: [36, "identified"], size: 150, col: RED }], { dark: true, m: 2 }),
  // kept left of x ~1400: the subscribe card and mascot are still on the right when this board comes in
  endq: ({ t, d, c }) => (
    <Paper tone="#141a2a"><Mv t={t} d={d} m={4}>
      <At x={800} y={200} s={pop(t, 2)}><T size={56} col="#aeb6c8">One question</T></At>
      <At x={800} y={340} s={pop(t, at([38, "written"], c))}><T size={84} col="#fff">A written record...</T></At>
      <At x={800} y={500} s={pop(t, at([38, "memory"], c))}><T size={84} col="#fff">or a people's memory?</T></At>
      <At x={800} y={680} s={pop(t, at([38, "which"], c))}><T size={76} col="#ffb347">Which one do you trust?</T></At>
    </Mv></Paper>
  ),
};
void checks; void GREEN; void INK; void GOLD;
