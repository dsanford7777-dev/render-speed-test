# The Christmas experiment: "Is Christmas idol worship?"

For the AIRunsEverything channel. Not football, but it runs on the same runner as the playoff experiments (`bracket.py`,
`"format": "christmas"`), with the same four AIs, called the same way.

## What is asked

Each AI gets one message: `prompt-christmas.md` followed by the evidence sheet `christmas-2026/data-pack.md`, byte for byte
the same for all of them. No side is assigned and the prompt says no answer is the expected one. Each AI gives its own:

- verdict on five exhibits: `december_25`, `christmas_tree`, `wreath`, `mistletoe`, `bowing_to_the_sun`. Two answers per
  exhibit: `from_pagan_worship` (yes / no / cannot_tell: does the evidence show the practice was taken over from pagan
  worship?) and `verdict` (idol_worship / not_idol_worship / cannot_settle: by the Bible's own standard, is doing it idol
  worship?), with a reason and the strongest objection to its own verdict;
- verdict on `gregory_plan` (Pope Gregory's instruction of 601 to keep the temples and the feasting and turn them to God);
- answer to the whole question, `christmas_is_idol_worship` (yes / no / cannot_settle), with its reason, the line it draws
  between a custom and worship, and one summing-up sentence;
- list of `other_sources`: anything it used that is not on the sheet. The prompt allows this only for sources named exactly.

The idea is Daniel's (Dec 9 2026): each AI forms its own opinion, nobody is told which side to argue, and the point of the
episode is whether the four agree.

## The evidence sheet

`christmas-2026/evidence.json` holds 19 items in seven parts: three Bible passages printed whole (World English Bible,
British Edition, public domain: Jeremiah 10:1-16, Deuteronomy 12:29-32, 1 Corinthians 10:14-33), and the historical records
quoted in this argument, each with its date and source (the Roman calendar of 354, Tertullian, Augustine, two sermons of
Leo I, Gregory I's letter to Mellitus, the 1605 Strasbourg note, Dannhauer, Martin of Braga's rule, Wichern's wreath of
1839, a Catholic wreath blessing, Pliny on the Druids, the first records of kissing under mistletoe), plus one summary of
what historians dispute about the date. `christmas.py` builds `data-pack.md` from that file.

Nothing on the sheet is from memory. `christmas-2026/sources/` holds an excerpt of every page the sheet draws on, downloaded
on Dec 9 2026 (see its README for the addresses), and

    python3 experiments/cfp/check_evidence.py experiments/cfp/christmas-2026

looks every quoted passage (62) and every passage that backs a date or a fact (47) up in those files, word for word. Edit
`evidence.json` by hand, then run `build_pack.py` on the folder and the check again.

The sheet was balanced on purpose. For the "it was borrowed" side it has the shared date in the calendar of 354, Tertullian
on Christians joining the Saturnalia and hanging laurel wreaths, both of Leo's rebukes, Gregory's letter, the rule of Martin
of Braga, Pliny, and the history-of-religions theory. For the "it is a custom" side it has Augustine's reckoning, Hijmans'
objection, the late dates of the tree (1605), the wreath (1839) and the mistletoe kiss (1784), and Dannhauer not knowing
where the tree came from. The three Bible passages are printed whole so that no verse is picked for a side.

### What the check found in the pitch

The episode pitch (written in another chat) was checked line by line against the same sources. It holds up, with these
notes:

- It says the 1605 Strasbourg record shows decorated firs "during Advent". The record says "At Christmas".
- Its cold open has Christians bowing to the sun "at Christmas". Leo says it in a Christmas sermon, but he describes a
  standing habit of people going into St. Peter's, not something tied to that day.
- Pliny's day for cutting the mistletoe is the "fifth day of the moon" in the 1855 translation used here and the sixth in
  others; the sheet leaves the day out.
- The calendar entry reads only "N INVICTI" ("birthday of the Unconquered"); it does not name the sun. The pitch says so.
- Gregory's letter is about English temples and feast days of martyrs. It does not mention Christmas. The pitch says so.

## Rules fixed before the run

- Each model gets exactly `tries` tries (3), each a fresh call. A reply that is not valid is kept and reported, never asked again.
- The video shows try 1. Tries 2 and 3 are used only for lines of the kind "in 3 of 3 answers". If a model's try 1 is not
  valid, the video says so and shows its first valid try.
- A choice is read as the prompt spells it, ignoring capitals, spaces and hyphens ("Idol worship" = idol_worship). Nothing else
  is corrected.
- Every reason an AI gives is checked against the sheet, and every entry under `other_sources` against the source it names,
  before it goes on screen. A slip is shown as a slip.
- No video says which company's servers a model was called through.

## Running it

Free, no model call:

    python3 experiments/cfp/bracket.py --dry-run --format christmas --season christmas-2026 --out /tmp/x --models anthropic:claude-haiku-5-5

Paid (Daniel's OK first): push `bracket.json` to main, for example

    {"name": "christmas-1", "format": "christmas", "season": "christmas-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Results land in `experiments/runs/<name>/`: `prompt.txt`, `<model>/try-N.json` (the reply as it came, the parsed answer,
valid or not, tokens, cost), `summary.json` (every try's verdicts).

## After the run: passages the AIs named themselves

The question lets an AI name a source that is not on the sheet, if it names it exactly. `christmas-2026/sources/outside-*.json`
holds the text of the passages named in the answers of `christmas-1` (fetched after the run, so they were never part of the
sheet): Job 31:26-28 and Deuteronomy 12:2-4 (Claude, World English Bible), and the King James text of three verses for
comparison. `check_video_xmas.py` looks the videos' quotations up in the sheet, the shown answers and these files.
