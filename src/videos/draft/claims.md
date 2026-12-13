# Football draft videos: where every line comes from

Videos: **Draft** (the episode), **DraftGrok** (Short 1), **DraftPunt** (Short 2). Run: `experiments/runs/draft-2`
(bracket.yml run 48593438469, Dec 10 2026; completed, replays exactly with `python3 experiments/cfp/draft.py --check
experiments/runs/draft-2`, 0 unusable answers, 0 auto picks, 0 chart-coach decisions). Rules fixed before the run:
`experiments/cfp/README-draft.md`. Pool and ratings: `experiments/football/data/pool.json` (44 teams, 2004-2025 title
games; ratings from that season's real scoring, not schedule-adjusted).

Machine check of everything below: `python3 experiments/cfp/check_video_draft.py` (398 checks, all pass). It ties each
fact to the caption line that states it, and it reads back everything the screen shows: every board page, tally, label
(pill or stamp) and score-board note in the three `story.ts` files has to be a fact it recomputes from the run's files
or the pool, and the team table in `games.ts` has to match draft.json and the three game files. A new or changed
on-screen string fails the check until it is added there with its source.

Models: Grok 4.7 (Team 1), Gemini 4 Hydrogen (Team 2), Claude Haiku 5.5 (Team 3), GPT-6.1 Terra (Team 4). Three of the
four were called through a third-party provider; per the channel rule that is recorded here and in the run files only,
never in a video, a caption or a description.

## The episode (Draft)

| # | Line | Source |
|---|---|---|
| 0 | 4 AIs, 22 years of title games; the AI with the last first-round pick won | pool.json: seasons 2004-2025 (22). draft.json: pick 4 (round 1, last) is gpt-6-1-terra; summary.json champion Team 4 = gpt-6-1-terra |
| 1 | both teams of every title game since 2004, 44 teams, 4 units, real numbers; a simulation plays every drive, the AIs call | pool.json (44 teams x offense, defense, special, staff); README-draft.md; prompt-game.txt |
| 2 | we ran it twice; a limit we set cut off Claude's answers; thrown out, fixed, rerun, same rules | README-draft.md ("Run draft-1 and the answer-length limit", "Amendment: draft-1 is not used"); summary.json of both runs: same seed, engine sha and prompt sha |
| 3 | the 4 top-rated offenses went first: Grok 2008 Oklahoma, Gemini 2005 Texas, Claude 2005 USC, GPT 2013 Florida State | draft.json picks 1-4; pool.json offense ratings +24.0, +23.4, +22.3, +22.1 are the top four in that order |
| 3 | nobody took 2019 LSU | pool.json: 2019 LSU offense +19.5, fifth; no pick names 2019 LSU for any unit |
| 3 | then GPT took the best defense in the pool, 2011 Alabama | draft.json pick 5; pool.json defense +20.1, the highest |
| 4 | Grok the only team without a defense; it waited | picks 5, 6, 7 are defenses (GPT, Claude, Gemini); Grok's picks 8 and 9 are staff and special teams |
| 4 | Nick Saban's 2020 staff, then special teams | pick 8: 2020 Alabama staff (pool.json head_coach Nick Saban); pick 9: 2016 Alabama special teams |
| 4 | "will still be there at pick 16" | pick 9 `why`: "... so an elite defense will still be there at pick 16." |
| 4 | it was: 2013 Florida State, the last pick | pick 16: Grok, 2013 Florida State defense (+17.4, tied with 2023 Michigan for the best left) |
| 5 | Grok led GPT 14-0, then 21-7; GPT 3 for 3 on fourth down; tied at 21; GPT 34-24 | semifinal-1.json drives 5, 9, 10, 14 (scores) and GPT's three `go` calls (Q2 4:03, Q3 11:47, Q3 9:35), all good, all between 21-7 and 21-21; final score [24, 34] |
| 6 | Claude's first drive reached the 1; fourth and goal; went; "the expected value favors going"; stopped | semifinal-2.json drive 1 (fourth down from 1, to go 1, go, not good); decision Q1 8:45 `why` |
| 6 | Gemini's Texas offense then went 99 yards for a touchdown; won 31-14 | drive 2: start 99, touchdown; Team 2's offense is 2005 Texas; score [31, 14] |
| 7 | 10 minutes left, GPT up 14-13; Gemini fourth and 6 near midfield, punted to pin GPT deep | final.json drive 17 (decision Q4 10:12, fourth and 6 at GPT's 48, punt; `why`: "punting pins them deep around their own 10-yard line") |
| 7 | GPT started at its own 4; next drive a 96-yard touchdown | drive 18: start 96, "long touchdown" 96 yards, 21-13 |
| 8 | down 8, under 4 minutes, at the 15, fourth and 7; "still leaves us needing a touchdown"; stopped; 21-13 | drive 21 (decision Q4 3:47, fourth and 7 at the 15, go, not good; `why`); final score [21, 13] |
| 8 | the 2005 Texas offense against the 2011 Alabama defense | draft.json teams: Team 2 offense, Team 4 defense |
| 9 | champion GPT: 2013 Florida State offense and staff, 2011 Alabama defense, 2008 Florida special teams | draft.json Team 4; summary.json champion |

## Short 1 (DraftGrok)

| # | Line | Source |
|---|---|---|
| 0 | Grok got the top-rated offense, staff and special teams; lost its first game | pool.json: 2008 Oklahoma offense, 2020 Alabama staff, 2016 Alabama special teams each rank first in their unit; semifinal-1.json [24, 34] |
| 1 | Grok picked first, 2008 Oklahoma's offense | draft.json pick 1 |
| 2 | by its next pick the other 3 had defenses; it passed twice; the quote; the two picks | picks 5-9, as above |
| 3 | 2013 Florida State's defense, tied for the best one left, at the last pick | pick 16; pool.json: 2013 Florida State and 2023 Michigan both +17.4, best undrafted |
| 4 | 14-0, 21-7; GPT 3 for 3 on fourth down; Grok turned it over 3 times | semifinal-1.json: Grok drives 11, 17, 21 end in "turnover" |
| 5 | GPT won 34-24 and took the title | semifinal-1.json, final.json |

## Short 2 (DraftPunt)

| # | Line | Source |
|---|---|---|
| 0 | in the final Gemini called a punt that worked as planned; then 96 yards | final.json drives 17, 18 |
| 1 | GPT: 2013 Florida State offense, 2011 Alabama defense; Gemini: 2005 Texas offense, 2021 Georgia defense | draft.json teams 4 and 2 |
| 2 | 10 minutes left, GPT 14-13, fourth and 6 at GPT's 48, punt; plan: around their own 10 | decision Q4 10:12 and its `why` |
| 3 | GPT at its own 4; a 96-yard touchdown; the drive took 57 seconds | drive 18: start 96; clock Q4 10:04 to Q4 9:07 |
| 4 | down 8, fourth and 1 from its own 34, "roughly an 80% chance", stopped | drive 19 (from 66, to go 1, go, not good); decision Q4 8:06 `why` |
| 5 | one more drive to GPT's 15; fourth and 7 under 4 minutes; went; Alabama's defense stopped it; 21-13 | drive 21; drive 22 is GPT's and ends the game |

## What the pictures are and are not

Players, coaches and a run on the field illustrate a drive the files record; nobody's movement is a claim. A unit's
players wear that school's colours with a plain block letter (no logos). In a play (a line of players, a run) the
defense wears a white road jersey with its school's colour on the number and pants, because several of these schools
wear crimson; standing alone, a unit wears its home colours. The end zones carry the two offenses' schools, and each
offense attacks the other AI's end zone. The AIs are the four hosts in their colours.
Brand boards in the background are never narrated. Not said anywhere: that these are the best teams of all time (the
pool starts in 2004 and holds title-game teams only); that the 2019 LSU v 2011 Alabama fourth down of the original pitch
happened (2019 LSU was not drafted).

Known slips in the AIs' own reasons, not quoted: Claude, pick 11, says 78.8 plays a game makes hurry cost 2 points (the
rule gives 1) and calls the 2005 USC staff (+12.7) the best still available (2010 Auburn, +13.1, was).

## Timing notes

Voice tempo from align run 48607928560: Draft 1.0753, DraftGrok 1.1505, DraftPunt 1.1883. In `draft/timeline.ts` the end
of segment 4 and the start of segment 5 were corrected by hand (70.52 and 70.84 s, from ffmpeg silencedetect on
voice.mp3; align had both at 70.44), because the sponsor spot is cut into that pause. Sponsor: Axon Learning before
segment 5 (semifinal 1), 238 frames, `python3 scripts/sponsor_mix.py Draft axon 5 1.075348678082192` wrote
`public/draft/mix.m4a`. The Shorts carry no sponsor line.
