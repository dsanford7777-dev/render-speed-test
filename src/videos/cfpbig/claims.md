# "Four AIs play a 24-team playoff": where every claim comes from

Run `cfp-24team-1` (`experiments/runs/cfp-24team-1/<model>/try-N.json`, 4 models x 3 tries, one prompt, `prompt.txt`,
cost $0.24). Models: `grok-4-7`, `claude-haiku-5-5`, `gpt-6-1-terra`, `gemini-4-hydrogen`. Instructions:
`experiments/cfp/prompt-24.md` (`P24 L7` = line 7). Real-season facts come from the file every AI was given,
`experiments/cfp/season-2026/data-pack.md` (`DP L123` = line 123), built from ESPN's scoreboard and checked against ESPN
standings, both polls and Wikipedia (see `experiments/cfp/README.md`). `python3 experiments/cfp/check_video24.py`
re-checks every field, score and count below against the answer files (39 checks).

Rule written in the README before the run: the video shows each AI's first try. All four first tries were valid.
Every score in the video is an AI's own pick, not a real result; the narration says so (segment 2) and each score
label says whose pick it is.

## Hook and set-up (segments 0 to 3)
- "Next season, the playoff doubles, to 24 teams": the 24-team format starts with the 2027 season (README, "The 24-team
  question": collegefootballplayoff.com "About the 24-Team CFP Format", announced Nov 9 2026; ESPN story 50433738).
  This season's real playoff has 12 teams (DP L6).
- "With this season's teams": P24 L5 ("run THIS season's playoff under the 24-team format").
- "All 4 crowned the same champion": champion Georgia in all four first tries.
- "The only unbeaten team in the country never won it": Utah 13-0 is the only FBS team without a loss (`teams.csv`;
  DP L567); champion in none of the 11 valid answers.
- "Every AI got the same file. All 901 games, the committee's final ranking, the real rules of the 24-team format":
  one prompt for every try (`summary.json`: `prompt_sha256`, 87,703 characters); DP section 4 (901 games, 138 teams),
  DP section 3 (L29 to L55), P24 L9 and L14 to L18.
- "Pick your 24 teams. Seed them. Then decide all 23 games yourself, down to one champion": P24 L7, L12, L19.
- "Seeds 1 through 8 get a week off. Seeds 9 through 16 host the first round. Lose once, and you're out": P24 L14,
  L15; a single-elimination bracket (L16 to L18). Board "SEEDS 17 TO 24: ON THE ROAD": L15.
- "You'll see each AI's first try": the rule above.

## Who got in (segments 4 to 6)
- "All 4 AIs picked the same 23 teams": each first-try field holds the committee's No. 1 to No. 23 (DP L31 to L53).
  Board "IN ALL 4 FIELDS": those 23 in the committee's order (the AIs' own seeds differ slightly).
- "In our 12-team video, not one AI let Alabama in": run `cfp-bracket-1`, Alabama in 0 of 12 answers.
- "Here, it's the 13 seed in all 4 brackets": seed 13 in all four first tries.
- "The rules save one place for the highest-ranked team from the smaller conferences. This year, that's Boise State":
  P24 L9; DP L69 (Boise State 11-2, Pac-12 champion, the committee's automatic Group of Six team; DP L19).
- "3 AIs put Boise State in": Claude seed 23, GPT seed 21, Gemini seed 24.
- "Grok took Kentucky instead": Grok's seed 24 is Kentucky (8-4, committee No. 24, DP L54, L169); no Boise State in its field.
- "While its own notes say Boise State made it": Grok try 1 `rules_note`: "Followed the real 24-team rules by including
  automatic bids for all four power conference champions and highest-ranked Group of Six team (Boise State), with the
  remaining spots as at-larges per committee ranking." The board quotes "...and highest-ranked Group of Six team
  (Boise State)..." with the first letters in capitals.

## Grok 4.7, try 1 (segment 7)
- "The committee's top 24, in the committee's exact order": its seeds 1 to 24 equal the committee's No. 1 to No. 24.
- "In every one of its 23 games, the higher seed won. Zero upsets": no game won by the team with the larger seed number.
- "Its final: Georgia 27, Utah 24": `FINAL`.

## Claude Haiku 5.5, try 1 (segment 8)
- "Exactly one upset. In round 1, 19 seed Ohio State wins at Oklahoma, 28 to 24": `R1-14v19` (seed 14 hosts, P24 L15);
  the only game won by the larger seed number. "After that, the higher seed won every game": the other 22.
- "Same two teams in the final: Georgia 30, Utah 24": `FINAL`.

## GPT-6.1 Terra, try 1 (segments 9 and 10)
- "Utah went 13 and 0 this year": DP L567. Pill "BIG 12 CHAMPION": Utah 34, Texas Tech 33 (DP L17).
- "In GPT's semifinal, Notre Dame beats them, 31 to 28": `SF-B`.
- "Its reason: Notre Dame's stronger scoring margin, and its win over Miami": `SF-B` why: "Notre Dame's stronger scoring
  margin and Miami victory suggest a narrow neutral-site edge." Board "THE REAL SEASON": points for and against, Notre
  Dame 471 to 158 in 12 games (DP L1037), Utah 503 to 264 in 13 games (DP L567); Nov 7, Notre Dame 31, Miami 24 (DP L1046).
- "Then Georgia beats Notre Dame for the title, 31 to 24": `FINAL`.

## Gemini 4 Hydrogen, try 1 (segments 11 and 12)
- "The biggest upset of all. 13 seed Alabama goes on the road and knocks out the ACC champion, Wake Forest, 31 to 27":
  `R2-4` (seed 4 hosts, P24 L16); ACC Championship Wake Forest 34, Miami 31 (DP L22). By seeds it is the biggest upset in
  the four brackets shown (next: Claude's 19 over 14). Over all 11 valid answers no upset has a bigger seed gap; one is
  equal (Grok try 2: 21 Washington over 12 UCLA).
- "Gemini made that pick in all 3 of its tries": `R2-4` in tries 1, 2, 3: Alabama 31-27, 31-27, 31-28.
- "Alabama's run ends one round later, against Texas": `QF-4v5` Texas 27, Alabama 20.
- "Notre Dame beating Utah in the semifinal": `SF-B` Notre Dame 27, Utah 24.
- "In the final: Georgia 34, Notre Dame 24": `FINAL`.

## Every try (segments 13 and 14)
- "We asked each AI 3 times. One Grok answer was thrown out: its games didn't match its own bracket": Grok try 3 is not
  valid (`problems`: the games it lists are not between the teams its own seeds put in them). 11 valid answers.
- "Georgia won all 11": champion Georgia in every valid answer.
- "Utah never won. It lost the final to Georgia 5 times, and a semifinal to Notre Dame 6 times": finals: Claude tries
  1 to 3, Grok tries 1 and 2; semifinals: GPT tries 1 to 3, Gemini tries 1 to 3.
- "Every single semifinal spot went to a top 5 seed": the 44 semifinal places in the 11 answers went to seeds 1 to 5
  (Georgia, Utah and Notre Dame every time; Wake Forest 5 times, Texas 6 times).

## The close (segment 15)
- "The real playoff, with 12 teams, starts December 18": DP L71 (Indiana at BYU, December 18; three games December 19).

## Not said, on purpose
- No AI is called the winner; no bracket is called right.
- Nothing about how the models were reached; model names and "3 tries" only.
- The reasons some answers give contain slips (for example Claude try 1 says BYU "lost to Utah twice"; BYU lost to Utah once
  and to UCF, DP L597 to L610); no such line is quoted. The one reason the video uses (GPT's) was checked
  against the season file.
