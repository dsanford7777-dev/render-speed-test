# Hires (episode): where every line comes from

Run: `experiments/runs/hires-1` (Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen; 3 tries each, 12 of 12 valid;
the video shows each AI's FIRST answer, `<model>/try-1.json`). Sheet: `experiments/cfp/hires-2026/data-pack.md` (14 FBS
head-coach hires announced by December 10, 2026; `experiments/cfp/check_hires.py hires-2026` finds every one of its 72 lines
word for word in a saved source under `hires-2026/sources/`). Question: `experiments/cfp/prompt-hires.md`.
Machine check of everything below: `python3 experiments/cfp/check_video_hires.py` (115 checks).

A grade is an AI's opinion on the sheet, not the channel's. Coaches appear as a last name on a plain coloured plate: no
photos, likenesses or logos. Glenn Schumann's and Tim Tyrrell's names are shown, never spoken.

| # | Narration (as shown in captions) | Source |
|---|---|---|
| 0 | Philip Rivers is a college head coach now. So is Ron Rivera. And Bobby Petrino is back. We gave 4 AIs every new head coach at college football's top level and asked for a letter grade. Those 3 names all landed in the bottom 4. | Hires: sheet [nc_state], [california], [utep]. Bottom 4 = the four lowest averages of the four first-answer grades (A+ 4.3 ... F 0, as in summary.json): UTEP 1.25, NC State 1.6, Akron 1.75, California 2.175. "Top level" = FBS. |
| 1 | Same sheet for every AI. 14 hires, all announced by December 10th. Each coach's record, last job and ties to the school. Every line checked against a source. No outside grades. No contracts. One instruction: grade the fit, not the name. | Sheet's opening lines (14 hires, announced by December 10, 2026; contract terms not on it). check_hires.py: 72 lines, each found in a source. Prompt: "You have not been told what anyone else thinks of these hires"; "Grade the fit, not the name." |
| 2 | Start at the bottom. UTEP hired Bobby Petrino. 137 wins as a college head coach. But he is 65. Arkansas fired him in 2012. Last year, as Arkansas's interim coach, he lost all 7 games. Claude: D-. GPT: D+. Grok: D+. Gemini: C-. 3 of the 4 AIs called it the worst hire on the list. | Sheet [utep]: record 137-78, age 65, "Arkansas fired him in 2012.", "As Arkansas's interim head coach in 2025 he lost all seven games." Grades: try-1 files. worst_hire = utep for Claude, GPT, Grok. |
| 3 | The 4th AI had a different pick. Philip Rivers. NC State's old quarterback. Nearly 64,000 passing yards in the NFL. His entire coaching record: 6 seasons at a high school in Alabama. Claude: C-. GPT: C-. Grok: C+. Gemini: D-, and the worst hire on its list. Gemini said the hire relies entirely on nostalgia. | Gemini try 1: worst_hire nc_state, worst_why "... relies entirely on nostalgia." Sheet [nc_state]: NC State quarterback 2000 to 2003; 63,984 NFL passing yards; high school head coach 2021 to 2026, "49-20 in six seasons", his only coaching job. |
| 4 | 3 of the 4 also called Rivers the biggest gamble. GPT said he could become a magnetic program-builder at his alma mater, or his complete lack of college coaching experience could prove overwhelming. Then there's Ron Rivera at Cal. Twice the NFL's coach of the year. He has never coached college football. No AI went higher than a B-. | biggest_gamble = nc_state for GPT, Grok, Gemini. GPT try 1 gamble_why, word for word. Sheet [california]: "NFL Coach of the Year in 2013 and 2015"; "He has never coached college football". Rivera's grades: C-, C, B-, C+. |
| 5 | So who got the top grades? Coaches who had already won as head coaches. Baylor hired Jeff Traylor. 7 winning seasons in 7 years at UTSA. 2 A's, an A+ and a B+. TCU hired Jason Eck. He took over a New Mexico team with 8 straight losing seasons and won the conference in year 2. Only 2 A+ grades were handed out: Gemini's to Traylor, GPT's to Eck. | Sheet [baylor]: UTSA 2020 to 2026, "A winning record in all seven seasons; 64-28 in all." Traylor's grades: A, A, B+, A+. Sheet [tcu]: "New Mexico had eight straight losing seasons before he arrived"; 9-4, then 11-2 and the Mountain West title. The only A+ grades in the four first answers: Gemini on Baylor, GPT on TCU. |
| 6 | But they didn't agree on the best hire. Claude and Gemini: Baylor. GPT: TCU. Grok went somewhere else. Florida State. Its new coach is 36. He runs the defense at No. 1 Georgia. And he has never been a head coach. Grok: A-, best hire on the list. Claude called that same hire the biggest gamble. It could surge, or stall badly. | best_hire: Claude baylor, Gemini baylor, GPT tcu, Grok florida_state. Sheet [florida_state]: age 36; defensive coordinator at Georgia; "In 2026 Georgia is ranked No. 1"; "He has never been a head coach." Grok's grade A-. Claude try 1: biggest_gamble florida_state, gamble_why "... A 36-year-old at a fallen blue-blood could surge or stall badly." (the narration paraphrases; the board shows it word for word). |
| 7 | See the pattern? GPT put it this way: several schools made enormous bets that football pedigree can substitute for college head-coaching experience. | GPT try 1, summary, word for word from "several schools". |
| 8 | One note. We asked each AI 3 times, and you're seeing first answers. In all 12, the worst hire was one of 2 men. Petrino, 7 times. Rivers, 5. Nobody gave an F. | worst_hire over the 12 answers: utep 7, nc_state 5. 168 grades (12 x 14), no F. Note: in Grok's try 3 the named worst hire (nc_state) is not its lowest grade (Akron); the count uses the hire each answer NAMED. |
| 9 | This sheet stops at December 10th. 7 jobs were still open, Michigan included. So. Rivers at NC State. C-, C-, C+, D-. Too harsh? Too kind? What grade would you give him? | Sheet's opening lines: seven FBS jobs open when the sheet was made, Michigan first. Rivers's four first-answer grades. |

## On screen only
- School pills ("5-7 this season" and the like): the sheet's "2026 record" line of that school.
- Model tags (CLAUDE HAIKU 5.5, GPT-6.1 TERRA, GROK 4.7, GEMINI 4 HYDROGEN): the run's model names.
- Board pages: each page's source is in the comment above it in `story.ts`.

## Kept out on purpose
- Grok's gamble_why says Rivers has "No prior coaching experience" (the sheet: six seasons as a high school head coach). Not shown or quoted.
- Claude's try 3 lists one fact from beyond the sheet (Florida State's 1993 title under Bobby Bowden). Not shown.
- Petrino's 2012 firing is stated as on the sheet ("Arkansas fired him in 2012"); the circumstances are not told.
- Nothing about which service delivered the models' answers.
