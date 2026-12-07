# "Four AIs pick the playoff": where every claim comes from

Run `cfp-bracket-1` (`experiments/runs/cfp-bracket-1/<model>/try-N.json`, 4 models x 3 tries, one prompt, `prompt.txt`).
Models: `gpt-6-1-terra`, `grok-4-7`, `gemini-4-hydrogen`, `claude-haiku-5-5`. Real-season facts come from the file every
AI was given, `experiments/cfp/season-2026/data-pack.md` (`DP L123` = line 123), built from ESPN's scoreboard and checked
against ESPN standings, both polls and Wikipedia (see `experiments/cfp/README.md`). `python3 experiments/cfp/check_video.py`
re-checks every bracket and count below against the answer files.

Rule written in the README before the run: the video shows each AI's first try; if that try is not a complete answer, it
says so and shows the first complete one. That happened once (Claude, below).

## Hook and set-up (segments 0 to 3)
- "The entire season", "901 games": DP section 4 lists every FBS team's every game; 901 games, 138 teams (README, `games.csv`).
- "The final rankings and the committee's real bracket": DP section 3 (L29 to L73).
- "None of them picked Alabama": Alabama is in 0 of the 12 brackets (check_video). The 12 include Claude's cut-off first
  answer, which had already listed its 12 seeds.
- "One threw out a team the rules say has to be in": GPT try 1 leaves out Boise State; `followed_automatic_bid_rules` false;
  `rules_note`: "omits the highest-ranked Group of Six team because USC has the stronger résumé".
- "Build your own 12-team bracket. Agree with the committee or break its rules": `prompt.txt` L7 ("You are not bound by
  the real committee's choices, and you are not bound by the automatic-bid rules. Agreeing with the committee is as
  acceptable as disagreeing with it."); the answer must say which rules it keeps or breaks (L23, L24). Board "THE REAL
  RULES": DP L7 to L9.
- "Same question, three times each. You'll see each AI's first complete answer": the 12 try files; the rule above.

## The real bracket (segments 4 and 5)
- Seeds 1 to 4 Georgia, Utah, Notre Dame, Wake Forest, first-round byes: DP L58 to L61, rule DP L11.
- "Texas, with three losses, is the five seed": DP L62 (Texas 10-3).
- "Indiana won the Big Ten and still has to play on the road, at BYU": Big Ten Championship Indiana 31, UCLA 21 (DP L24);
  seed 9 (DP L66); first round Indiana at BYU, December 18 (DP L71).
- "The first two teams left out: USC and Alabama": DP L73. Pill "BOTH 9-3": DP L355, L127.

## GPT-6.1 Terra, try 1 (segments 6 to 8)
- "One spot is reserved for the highest-ranked team from the six smaller conferences. This year, that's Boise State":
  DP L8, L69. Pill "11-2, PAC-12 CHAMPION": DP L69, L19.
- "GPT cut them, and gave the last spot to USC": seed 12 USC; Boise State not in the 12.
- "Its reason: USC beat UCLA, Ohio State and Washington. Boise State lost at home to San Diego State": try 1
  `biggest_disagreement`. Scores on the board: USC 45, UCLA 10 (DP L367); USC 30, Ohio State 18 (DP L364); USC 25,
  Washington 21 (DP L361); San Diego State 22, Boise State 20, in Boise, Nov 21 (DP L1276).
- "Moved Indiana from ninth, up to fifth": seed 5 Indiana; committee seed 9.
- "Made that Boise State swap in two of its three tries": tries 1 and 2 have USC at 12 and no Boise State; try 3 keeps Boise State.

## Grok 4.7, try 1 (segments 9 to 11)
- "Kept the committee's 12 teams": same 12 teams as DP L58 to L69.
- "Texas, the committee's five seed, fell to twelfth": seed 12 Texas.
- "Its whole explanation: 10-3, solid but lost conference title": the `why` of seed 12, word for word. Pill "GEORGIA 34,
  TEXAS 17": SEC Championship, DP L26.
- "Tennessee fell from sixth to eleventh. Texas Tech jumped from tenth to fifth": seeds 11 and 5.
- "Round one is Texas at Texas Tech": seed 12 at seed 5 (first-round pairing rule, DP L12), not a line Grok wrote.
- "On its next two tries, Grok dropped Boise State for USC, too": tries 2 and 3 are the same bracket, USC at 12.
- Not said in the video: Grok's try 1 `rules_note` claims it broke a rule although its 12 teams are the committee's.

## Gemini 4 Hydrogen, try 1 (segments 12 to 14)
- "Called its own bracket chalky": `summary`: "a chalky 12-team field".
- "Same 12 teams. Same top four": the bracket.
- "Dropped Texas from fifth to tenth": seed 10 Texas.
- The quote: `biggest_disagreement`, second sentence, word for word. "By seventeen": Georgia 34, Texas 17 (DP L26).
- "That champion is Indiana. Gemini moved it up to sixth, with a home game": seed 6 Indiana; seeds 5 to 8 host (DP L12).

## Claude Haiku 5.5, try 2 (segments 15 to 17)
- "Claude's first answer hit its length limit and stopped mid-sentence": try 1 `output_tokens` 6000 (the limit), `valid`
  false; the reply ends `"champion_why": "Only one-loss-free? No: Georg`. The board shows those last lines.
- "Same 12 teams. Utah at number one, ahead of Georgia": try 2 seeds 1 and 2. "Unbeaten": Utah 13-0 (DP L59).
- "It flipped one game: Indiana hosts BYU": Indiana 8, BYU 9 (committee: BYU 8, Indiana 9); the other ten seeds
  besides Utah/Georgia are the committee's.
- "In that answer, Claude picked Utah to win it all. The other three picked Georgia": `champion` in claude try 2, and in
  try 1 of GPT, Grok and Gemini.

## What all four agreed on (segments 18 and 19)
- "Twelve answers. Alabama made the playoff in zero of them": see the hook.
- "All four gave Indiana a home game": seeds 5, 6, 6, 8 in the four shown brackets.
- "None seeded Texas higher than the committee did": seeds 7, 12, 10, 5 in the four shown brackets (Claude kept it at 5).
- "Not one answer matched the committee's order": none of the 12 brackets equals DP L58 to L69.
- Board "ALL 12 ANSWERS": Alabama in the field 0; Indiana seeded 1 to 8: 11 (the exception is Gemini try 2, seed 9);
  Texas above 5th: 0; same order as the committee: 0.

## Ending (segment 20)
- "The real games start December eighteenth": DP L71. Board "ROUND 1, FOR REAL": DP L71.
- No winner is declared. The video does not say which bracket is right.

## Not in the video
- The provider the models ran through (Daniel's rule, Dec 5 2026). Internal record: `provider` in each try file.
- Team colours on the plates are decoration, chosen by hand; they are not data.
