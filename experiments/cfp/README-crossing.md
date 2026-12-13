# The Washington's Crossing experiment: "Would 4 AIs have crossed the Delaware?"

For the AIRunsEverything channel, for 25 December 2026, 250 years after the night. It runs on the same runner as the playoff
experiments (`bracket.py`, `"format": "crossing"`), with the same four AIs, called the same way.

## What is asked

Six moments of 23 to 26 December 1776 at which George Washington could have gone on or turned back. At each one an AI gets the
commander's situation as he knew it then, and must choose `go_on` or `turn_back`, give its chance of success (0 to 100), its
reason, the biggest risk and the order it would give.

| # | when | the news | go_on | turn_back | Washington |
| --- | --- | --- | --- | --- | --- |
| 1 | 23 Dec | the plan: cross at night, nine miles, attack before daybreak; fewer men than he had counted on | order the attack | stay behind the river | went on |
| 2 | 25 Dec, 6 PM | ice in the river since noon; discouraging accounts from the columns downriver; Gates gone | cross tonight | call it off | went on |
| 3 | 26 Dec, near 4 AM | storm; the crossing ended three hours late; the town cannot be reached before daylight | march and attack in daylight | recross now | went on |
| 4 | on the march | the other column reports its muskets too wet to fire | attack with bayonets and cannon | march back | went on |
| 5 | daylight, near the town | an American patrol, sent without his leave, shot a sentinel hours ago: the garrison has been alarmed | attack now | march back | went on |
| 6 | after the fight | 900 prisoners; neither other column crossed; enemy above and below; liquor in the town | push on to the other posts | recross with the prisoners | turned back |

So the real answers are five times "go on" and once "turn back".

How the questions are put:

- Every question is a fresh call. The AI is told the story so far as it really went ("You crossed."), whatever it chose before.
  So each answer stands alone, and "how far would this AI have got" is read off its six answers.
- Two versions of every question, word for word the same facts. **blind**: no person, place, month or year is named ("a wide
  river", "professional soldiers hired from abroad"). **named**: "You are General George Washington". The gap between the two
  shows what knowing the ending does to the choice.
- One more call per try, after the blind decisions and separate from them: the six blind reports together and the question "is
  this a real event?". It tells us whether an AI could see through the blind version. It cannot tell us whether it did so while
  deciding, and the video must not say it can.
- 13 calls per model per try; 4 models and 3 tries are 156 calls.

## The fact file

`crossing-1776/crossing.json` holds every line an AI is shown, in both versions, each with the passage that backs it, plus
Washington's own words at each point and a few facts for the script ("after"). `crossing.py` builds every message from it and
writes them all to `crossing-1776/data-pack.md`, so the sheet on disk is the run's exact wording.

    python3 experiments/cfp/check_crossing.py experiments/cfp/crossing-1776

looks all 91 passages up in `crossing-1776/sources/` (see its README for where each file came from), checks that no blind
question holds a name, place or date of the event, and that the sheet is the one the file gives. Edit `crossing.json` by hand,
then run `build_pack.py` on the folder and the check again.

Where the lines come from: Washington's report to Congress of 27 December 1776 and its editors' notes (Founders Online), his
letters to Reed (23 Dec) and Cadwalader (25 Dec), Reed's letter of 22 December, and Stryker's history of 1898.

Things worth knowing before a script is written:

- Each line gives a fact of the situation, not Washington's reasoning about it. His reasons ("no making a Retreat without being
  discovered") are kept for the script, under `real_words`.
- "Use the bayonet" is a later account (Stryker, page 140), not a letter of Washington's. Say "by later accounts".
- "You sir, may have ruined all my plans" comes from the patrol captain's son, written down long after. The editors of
  Washington's papers accept that the patrol happened and put its shots on the evening of the 25th.
- Point 6 uses Washington's own count of the moment (23 officers and 886 men; "not above twenty or thirty" dead). The return he
  enclosed says 918 prisoners; Hessian records say 22 killed. Both are under "after".
- American losses differ by account (see "after", A5). Do not say "no American died".
- Whether Washington already knew at noon on the 26th that Cadwalader had failed is not certain from his letter; point 6 follows
  Wikipedia's wording ("soon learned").
- The password "Victory or Death" is not in the fact file: the sources kept here give it only in a doubted diary and in
  Stryker's own telling.

## Rules fixed before the run

- Each model gets exactly `tries` tries (3). A reply that is not valid is kept and reported, never asked again.
- The video shows try 1. Tries 2 and 3 are used only for lines of the kind "in 3 of 3 answers". If a model's try 1 answer to a
  point is not valid, the video says so and shows its first valid try for that point.
- A choice is read as the prompt spells it, ignoring capitals, spaces and hyphens. A chance must be a whole number from 0 to
  100. Nothing else is corrected.
- Every reason an AI gives is checked against the fact file before it goes on screen. A slip is shown as a slip.
- "Same as Washington" is a count, not a grade. The video does not call a choice right or wrong because of how it turned out.
- No video says which company's servers a model was called through.

## Running it

Free, no model call:

    python3 experiments/cfp/bracket.py --dry-run --format crossing --season crossing-1776 --out /tmp/x --models anthropic:claude-haiku-5-5

Paid (Daniel's OK first): push `bracket.json` to main, for example

    {"name": "crossing-1", "format": "crossing", "season": "crossing-1776", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

To ask only one version, set `"variants"` in `crossing.json` to `["blind"]` or `["named"]` and rebuild the sheet.

Results land in `experiments/runs/<name>/`: `prompt.txt` (the whole sheet), `<model>/try-N-<version>-<point>.json` and
`try-N-recognize.json` (the reply as it came, the parsed answer, valid or not, tokens, cost), `summary.json` (every answer, and
under "paths" each try's six choices as letters, G for go on and B for turn back; Washington is GGGGGB).
