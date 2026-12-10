# HiresFsu (Short): where every line comes from

Run: `experiments/runs/hires-1` (Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen; 3 tries each, 12 of 12 valid;
the video shows each AI's FIRST answer, `<model>/try-1.json`). Sheet: `experiments/cfp/hires-2026/data-pack.md` (14 FBS
head-coach hires announced by December 10, 2026; `experiments/cfp/check_hires.py hires-2026` finds every one of its 72 lines
word for word in a saved source under `hires-2026/sources/`). Question: `experiments/cfp/prompt-hires.md`.
Machine check of everything below: `python3 experiments/cfp/check_video_hires.py` (115 checks).

A grade is an AI's opinion on the sheet, not the channel's. Coaches appear as a last name on a plain coloured plate: no
photos, likenesses or logos. Glenn Schumann's and Tim Tyrrell's names are shown, never spoken.

| # | Narration (as shown in captions) | Source |
|---|---|---|
| 0 | Florida State's new head coach is 36, and he has never been a head coach. We had 4 AIs grade 14 new coaches. One called him the best hire on the list. Another called him the biggest gamble. | Sheet [florida_state]: age 36; "He has never been a head coach." Grok try 1: best_hire florida_state. Claude try 1: biggest_gamble florida_state. |
| 1 | The job he walks into. Florida State went 13 and 1 in 2023. Then 10 and 22. The coach was fired in November. | Sheet [florida_state]: "Mike Norvell was fired on November 1 with the team at 3-5 ... the team went 13-1 in 2023 and 10-22 from the start of 2024 until he was fired." |
| 2 | The new coach runs the defense at Georgia. No. 1 in the country. 2 national titles with him on staff. Before that, 8 seasons at Alabama under Nick Saban. | Sheet [florida_state]: defensive coordinator at Georgia; "Georgia won national championships in 2021 and 2022 with him on staff. In 2026 Georgia is ranked No. 1"; "at Alabama under Nick Saban from 2008 to 2015" (8 seasons, in support roles: the narration says "at Alabama", not "coaching"). |
| 3 | And a family tie. His grandfather coached on Florida State's first team, in 1947. | Sheet [florida_state]: "his grandfather was an assistant coach on Florida State's first football team in 1947". |
| 4 | The grades. Claude: B. GPT: B+. Grok: A-. Gemini: A-. Grok named it the best hire of all 14. | try-1 files: B, B+, A-, A-. Grok best_hire florida_state; best_why on the board word for word. |
| 5 | Claude named it the biggest gamble. A 36-year-old at a fallen blue blood could surge, or stall badly. | Claude try 1, gamble_why: "... A 36-year-old at a fallen blue-blood could surge or stall badly." |
| 6 | Same coach. Same facts. Best hire, or biggest gamble? You make the call. | A question to the viewer; no claim. |

## On screen only
- School pills ("5-7 this season" and the like): the sheet's "2026 record" line of that school.
- Model tags (CLAUDE HAIKU 5.5, GPT-6.1 TERRA, GROK 4.7, GEMINI 4 HYDROGEN): the run's model names.
- Board pages: each page's source is in the comment above it in `story.ts`.

## Kept out on purpose
- Grok's gamble_why says Rivers has "No prior coaching experience" (the sheet: six seasons as a high school head coach). Not shown or quoted.
- Claude's try 3 lists one fact from beyond the sheet (Florida State's 1993 title under Bobby Bowden). Not shown.
- Petrino's 2012 firing is stated as on the sheet ("Arkansas fired him in 2012"); the circumstances are not told.
- Nothing about which service delivered the models' answers.
