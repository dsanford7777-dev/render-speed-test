# "Is Christmas idol worship? We asked 4 AIs": where every claim comes from

Run `christmas-1`: `experiments/runs/christmas-1/<model>/try-N.json`, 4 models x 3 tries, one prompt (one SHA-256;
`prompt.txt`). Everything the AIs were given is `experiments/cfp/christmas-2026/data-pack.md` (19 records, built from
`evidence.json`; codes like D1, S1 below are its item codes) under the question in `experiments/cfp/prompt-christmas.md`.
`python3 experiments/cfp/check_evidence.py experiments/cfp/christmas-2026` looks every record up in `sources/`;
`python3 experiments/cfp/check_video_xmas.py` re-checks every count, verdict and quotation below (and every quoted board).

Rule written in `README-christmas.md` before the run: the video shows each AI's first answer; tries 2 and 3 are only
counted; a first answer that breaks the format is said to be broken and the first valid one is shown. 12 answers, 9 valid.
Claude's tries 1 and 3 broke the format (they list Gregory's plan as a sixth exhibit), so Claude's shown answer is try 2;
GPT, Grok and Gemini show try 1. Gemini's try 2 was cut off. A verdict is an AI's opinion from the sheet, asked "by the
Bible's own standard"; nobody here rules on whether Christianity is true, and the video gives no verdict of its own.

Names that are shown on boards but never spoken: Tertullian (W1, D3), Pliny (M1), Wichern (W2), Mellitus (G1),
Strasbourg (T1), Dannhauer (T2).

## Hook and set-up (segments 0 and 1)
- "The Bible passages and the historical records": B1-B3 printed whole (World English Bible, British Edition) and 16 records.
- "Nobody was given a side": the prompt assigns no position; each AI gives its own verdict and reasons.
- "All 4 reached the same verdict": `christmas_is_idol_worship` is "no" in all four shown answers (9 of 9 valid).
- "All 4 found one thing guilty": `bowing_to_the_sun.verdict` is `idol_worship` in all four shown answers (9 of 9 valid).
- "19 records, each checked against its source": evidence.json, check_evidence. "5 exhibits. 2 questions for each":
  the prompt (`from_pagan_worship`, `verdict` for december_25, christmas_tree, wreath, mistletoe, bowing_to_the_sun).

## Exhibit 1, 25 December (segment 2)
- "A Roman calendar from the year 354 ... birthday of the Unconquered": D1, entry `N·INVICTI·CM·XXX` (the entry names no god).
- "The same book holds the earliest surviving record of Christ's birth on that day": D2 (the list inside it is dated AD 336;
  the video does not say "the same year").
- "All 4 AIs: can't tell": `december_25.from_pagan_worship` = `cannot_tell` x 4. "All 4: not idol worship": verdict x 4.
- Claude: "A date is not an image or an object of homage": Claude try 2, `december_25.why`.

## Exhibit 2, the tree (segment 3)
- "One cuts a tree out of the forest. They deck it with silver and with gold": B1, Jeremiah 10:3-4.
- "All 4 AIs called that the strongest objection": `christmas_tree.strongest_objection` names Jeremiah 10 in all four.
- "The first record of a Christmas tree is from 1605": T1 (some historians date the notes to 1604; the board says 1605, as the sheet does).
- GPT: "Jeremiah's tree is made into an idol, ... not a household decoration": GPT try 1, `christmas_tree.why`.

## Exhibit 3, the wreath (segment 4)
- "Around the year 200, a Christian writer called laurel wreaths on the door an honor to idols": W1 (Tertullian, On Idolatry 15).
- "The first Advent wreath? A Lutheran pastor made it in 1839, to count the days to Christmas": W2.
- "All 4: not idol worship": `wreath.verdict` x 4. (On whether it came from pagan worship they differ: Claude and Gemini no,
  GPT and Grok cannot tell. The video does not claim agreement on that.)

## Exhibit 4, mistletoe (segment 5)
- "A Roman writer says the Druids held nothing more sacred": M1 (Pliny, about AD 77).
- "The first record of kissing under it? 1784. About 1,700 years later": M2.
- "All 4: not idol worship": `mistletoe.verdict` x 4 shown (Grok's try 3 says cannot settle: counted, not shown).
- Gemini: "festive kissing is not worship": Gemini try 1, `mistletoe.why`.

## Exhibit 5, bowing to the sun (segment 6)
- "Rome, the 400s. Pope Leo the First ... climb the steps of Saint Peter's, turn around, and bow to the rising sun": S1
  (Sermon 27, between AD 440 and 461; Leo says "even some Christians").
- "All 4 AIs: pagan in origin, and idol worship": `bowing_to_the_sun` = yes / `idol_worship` x 4 (9 of 9 valid).
- "Leo admits some may have meant to worship the Creator": S1, "some of them do perhaps worship the Creator of that fair light".

## The line (segment 7)
- GPT's sentence, word for word: GPT try 1, `the_line`. (Claude's line adds a clause about keeping "the sites and rites of
  the nations' worship", so the video does not say all four drew the same line.)

## The split (segments 8 and 9)
- "The year 601. Pope Gregory ... don't destroy the pagan temples. Destroy the idols, and turn the temples into churches": G1
  (the letter does not mention Christmas; the video does not say it does).
- "GPT, Grok and Gemini: not idol worship. Claude: idol worship": `gregory_plan.verdict` in the shown answers.
- "A passage that wasn't on our sheet. Deuteronomy 12: destroy the places where the nations served their gods": Claude try 2,
  `other_sources` ("Deuteronomy 12:2-4 (World English Bible)"); text fetched to `christmas-2026/sources/outside-deuteronomy-12-2-4-webbe.json`.
  The sheet's own Deuteronomy passage is 12:29-32 (B2).
- "2 of Claude's 3 answers broke our format ... those other 2? They cleared Gregory": Claude tries 1 and 3 (`valid: false`;
  their text gives `not_idol_worship` for Gregory's plan).

## Close (segment 10)
- "9 valid answers ... All 9 said no. And all 9 said bowing to the sun is": check_video_xmas.
