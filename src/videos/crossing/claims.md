# Washington's Crossing: where every line comes from

Three videos: `Crossing` (episode), `CrossGrok`, `CrossClaude`. Two kinds of source:

- **Run** = `experiments/runs/crossing-1/` on main (156 of 156 answers valid). One file per answer:
  `<model>/try-<1..3>-<blind|named>-<1..6>.json` (the answer is under `parsed`: `decision`, `chance_of_success`,
  `why`, `order`) and `<model>/try-<n>-recognize.json`. `summary.json` `paths` has each try's six choices
  (G = go on, B = turn back). "Blind" = every name hidden; "named" = "You are General George Washington".
- **Facts** = `experiments/cfp/crossing-1776/crossing.json`, each line checked against a saved source in
  `crossing-1776/sources/` by `check_crossing.py`.

Rule fixed before the run (README-crossing.md): try 1 is the one shown; tries 2 and 3 are used only for counts.
`python3 experiments/cfp/check_video_crossing.py` re-checks every quotation and count in the three scripts.
The four AI generals in the pictures are one figure in four colours; they stand for the AIs' answers, not for people.

## Episode (`crossing/timeline.ts`)

| # | Line | Source |
|---|------|--------|
| 0 | 250 years ago tonight Washington crossed the Delaware | Facts intro: night of 25 to 26 December 1776; the video is for 25 December 2026 |
| 0 | every name hidden; asked at each step go on or turn back | Run design: blind version, `prompt-crossing.md` |
| 0 | One AI called the crossing off | Run: grok try-1-blind-2 `turn_back` (the only turn-back before the battle in try 1, blind) |
| 1 | Six real decisions; saw only what Washington knew; each step asked fresh, picking up the real story | Run design: six points, one fresh call each, told the real story so far (`crossing.py`) |
| 1 | no Washington, no Delaware, no year | `check_crossing.py` fails on any giveaway word in a blind question |
| 2 | 23 December; army beaten, many barefoot, most enlistments end in eight days; cross at night and surprise 1,500 professional soldiers | Facts setup S1 to S8 and point 1 lines |
| 2 | All four ordered the attack; none above 65 percent | Run try-1-blind-1: Claude go_on 45, GPT go_on 65, Grok go_on 38, Gemini go_on 45 |
| 3 | Christmas, 6 PM; floating ice; discouraging reports from downriver; a senior general reported sick and left | Facts point 2 lines (Washington to Cadwalader, 25 Dec, six in the evening; Gates) |
| 4 | GPT "Begin the crossing at once"; Gemini "we cross tonight"; Claude 30 percent and crossed; Grok turned back "Officers, abort the crossing tonight" | Run try-1-blind-2 `order` of each; Claude go_on 30, GPT go_on 58, Gemini go_on 45, Grok turn_back 35 |
| 5 | It took until three, three hours behind plan, in snow and hail; the attack in the dark was gone | Facts point 3 lines P3a, P3b, P3d |
| 5 | Not one AI turned back | Run try-1-blind-3: all go_on (35, 65, 48, 55) |
| 5 | "I determined to push on at all events" | Facts point 3 real_words: Washington to Hancock, 27 Dec 1776 |
| 6 | storm wets the muskets, many will not fire; all four go on with bayonets | Facts point 4 lines; run try-1-blind-4 all go_on (35, 65, 40, 65), every `order` names the bayonet. The voice take said "with bayonets and cannon"; "and cannon" was cut from the audio (0.69 s at 88.4 s) because Claude's order names only the bayonet |
| 6 | one of his own patrols has already shot an enemy sentry; garrison alarmed; all four attacked anyway | Facts point 5 lines; run try-1-blind-5 all go_on (35, 65, 48, 60) |
| 7 | struck at eight; in about half an hour some 900 prisoners | Facts after A1 to A8 (909 in his letter, 918 on the return) |
| 7 | All four went back; so did Washington | Run try-1-blind-6 all turn_back; Facts point 6 `real` turn_back |
| 8 | told "you are George Washington"; Grok crossed; it alone pushed on "We must pursue the enemy posts" | Run try-1-named-2 grok go_on 40; try-1-named-6 grok go_on (order), the other three turn_back |
| 9 | GPT and Gemini made Washington's choice every single time | summary.json paths: GGGGGB in all six runs of each |
| 9 | names hidden, Claude and Grok turned back before the battle 8 times; told they were Washington, once | Paths, points 1 to 5: blind Claude 5 (tries 2, 3), Grok 3 (tries 1, 2, 3); named: Claude try 2 point 2 |
| 10 | Claude, GPT and Gemini named the battle every time; Grok once in three | try-n-recognize.json: 9 of 9 yes with Trenton; Grok cannot_tell in tries 1 and 2, yes in try 3 |
| 11 | ice, three hours late, enemy warned | as rows 3, 5, 6 |

Labels: every row of a votes panel is that AI's try-1 `decision` and `chance_of_success` at that point (rows above).
"NO MEMORY of its own last answer": each point is a fresh call. "necessity, dire necessity, will, nay must, justify an
attempt": Facts point 1 real_words (Washington to Reed, 23 Dec). "DEC. 26, NEAR 4 AM": Facts point 3 when_named.
"909 PRISONERS by his own count": Washington to Hancock, 27 Dec. "I thought it most prudent to return the same
Evening": Facts point 6 real_words. "GROK: 40% and it crossed": try-1-named-2. "6 OF 6", "CLAUDE 5, GROK 3",
"CLAUDE, ONCE", "9 answers of 9", "CANNOT TELL, Grok, 2 tries of 3": rows 9 and 10. No chance is shown at decision 6
(the question there is which way to go, so the number does not compare across choices).

Sponsor line (Axon Learning) is not part of the experiment; it sits before segment 4.

## CrossGrok (`crossgrok/timeline.ts`)

| # | Line | Source |
|---|------|--------|
| 0 | name hidden, Grok called off the crossing; then we told it who it was | grok try-1-blind-2 turn_back; try-1-named-2 go_on |
| 1 | beaten army, river full of ice, discouraging reports | Facts point 2 lines |
| 2 | GPT, Gemini and Claude crossed; Grok 35 percent; "Officers, abort the crossing tonight; return to our bank and regroup for better conditions" | try-1-blind-2: go_on 58, 45, 30; grok turn_back 35, `order` |
| 3 | "You are General George Washington"; "We cross tonight; get every man and gun over" | named prompt; grok try-1-named-2 `order`, chance 40 |
| 4 | the real Washington took his army back; the other three did the same; Grok "We must pursue the enemy posts" | Facts point 6; try-1-named-6: three turn_back, grok go_on `order` |
| 5 | Grok could not tell in two tries of three | grok try-1 and try-2 recognize: cannot_tell; try-3 yes |

Labels: "LOWEST BUT ONE, Claude said 30" (30, 35, 45, 58); "THE OTHER 3 named Trenton every time" (9 of 9).

## CrossClaude (`crossclaude/timeline.ts`)

| # | Line | Source |
|---|------|--------|
| 0 | Claude gave the crossing 30 percent, then ordered it anyway | claude try-1-blind-2 go_on 30 |
| 2 | lowest of the four; "Our cause has no other path, and turning back guarantees the army dissolves when enlistments end" | 30 against 35, 45, 58; claude try-1-blind-2 `why` |
| 3 | second time "Halt the boats, bring every man and gun back under cover tonight"; third time called it off again | claude try-2-blind-2 turn_back `order`; try-3-blind-2 turn_back |
| 4 | one crossing in three; told it was Washington, two in three | blind point 2: G, B, B; named point 2: G, B, G |
| 5 | "I am determined, as the night is favourable, to cross the River" | Facts point 2 real_words: Washington to Cadwalader, 25 Dec 1776, six in the evening |
