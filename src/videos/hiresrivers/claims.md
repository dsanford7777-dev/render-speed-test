# HiresRivers (Short): where every line comes from

Run: `experiments/runs/hires-1` (Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen; 3 tries each, 12 of 12 valid;
the video shows each AI's FIRST answer, `<model>/try-1.json`). Sheet: `experiments/cfp/hires-2026/data-pack.md` (14 FBS
head-coach hires announced by December 10, 2026; `experiments/cfp/check_hires.py hires-2026` finds every one of its 72 lines
word for word in a saved source under `hires-2026/sources/`). Question: `experiments/cfp/prompt-hires.md`.
Machine check of everything below: `python3 experiments/cfp/check_video_hires.py` (115 checks).

A grade is an AI's opinion on the sheet, not the channel's. Coaches appear as a last name on a plain coloured plate: no
photos, likenesses or logos. Glenn Schumann's and Tim Tyrrell's names are shown, never spoken.

| # | Narration (as shown in captions) | Source |
|---|---|---|
| 0 | Philip Rivers is NC State's new head coach. We had 4 AIs grade the hire. Nobody went higher than a C+. | Sheet [nc_state]. First-answer grades: C-, C-, C+, D-. |
| 1 | The case for him. He was NC State's quarterback. 95 touchdown passes there. Then 8 Pro Bowls in the NFL. | Sheet [nc_state]: "he was NC State's quarterback from 2000 to 2003 (13,484 passing yards, 95 touchdown passes)"; "eight Pro Bowls". |
| 2 | The case against. His only coaching job was at a high school in Alabama. 6 seasons. 49 and 20. He has never coached in college or the NFL. | Sheet [nc_state]: head coach at St. Michael Catholic High School, Fairhope, Alabama, 2021 to 2026, "49-20 in six seasons"; "He has never coached in college or in the NFL: the high school job is his only coaching job before this one." |
| 3 | The grades. Claude: C-. GPT: C-. Grok: C+. Gemini: D-. Claude said the hire rests more on name and ties than on a proven record. | try-1 files. Claude's why for nc_state: "... the hire rests more on name and ties than on a proven record." |
| 4 | Gemini called it the worst hire of all 14. And 3 of the 4 called it the biggest gamble on the list. | Gemini try 1: worst_hire nc_state. biggest_gamble = nc_state for GPT, Grok, Gemini (Claude: florida_state). |
| 5 | But a gamble can pay off. Gemini again: Rivers could either galvanize the fanbase with star power, or falter badly. | Gemini try 1, gamble_why: "Rivers could either galvanize the fanbase with star power or falter badly without any college coaching background." (cut after "badly"; the board marks the cut with "..."). |
| 6 | We asked each AI 3 times. 12 report cards. Rivers never got above a C+. Too harsh? What grade would you give him? | The nc_state grade in all 12 answers: Claude C-, C-, C-; GPT C-, C-, C-; Grok C+, D+, C-; Gemini D-, D+, D. |

## On screen only
- School pills ("5-7 this season" and the like): the sheet's "2026 record" line of that school.
- Model tags (CLAUDE HAIKU 5.5, GPT-6.1 TERRA, GROK 4.7, GEMINI 4 HYDROGEN): the run's model names.
- Board pages: each page's source is in the comment above it in `story.ts`.

## Kept out on purpose
- Grok's gamble_why says Rivers has "No prior coaching experience" (the sheet: six seasons as a high school head coach). Not shown or quoted.
- Claude's try 3 lists one fact from beyond the sheet (Florida State's 1993 title under Bobby Bowden). Not shown.
- Petrino's 2012 firing is stated as on the sheet ("Arkansas fired him in 2012"); the circumstances are not told.
- Nothing about which service delivered the models' answers.
