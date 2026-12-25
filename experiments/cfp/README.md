# AI playoff bracket experiment (AIRunsEverything)

Each AI is given the same record of the 2026 college football season and builds its own 12-team College Football
Playoff bracket. No winner is declared; the video shows what each one chose. Idea: a friend of Daniel's, Dec 6 2026.

## Files
- `prompt.md`: the instructions every model gets, word for word.
- `prompt-24.md`: the instructions for the 24-team question (see the last section).
- `prompt-easywins.md`, `build_pack_easywins.py`, `season-2026-easywins/`: the bracket with every easy win erased (README-easywins.md).
- `prompt-norank.md`, `build_pack_norank.py`, `check_pack_norank.py`, `season-2026-norank/`: the bracket asked again
  with every ranking taken out of the data (see "The no-rankings question").
- `check_video.py`: re-checks the brackets and counts shown in the first video against the answer files.
- `season-2026/data-pack.md`: the season record that follows the instructions in the same message (about 84,000
  characters): the playoff's rules, the ten conference title games, the committee's final top 25 with last week's
  rank, the committee's 12 seeds and who was left out, the final AP poll, and every game of all 138 FBS teams.
- `season-2026/games.csv` (901 games), `teams.csv` (138 teams, records, team colours), `rankings.json`: made from
  ESPN's files by `extract_espn.py`. `format.json`: the rules and the real bracket, written by hand from the sources
  named in it. `build_pack.py` turns these into `data-pack.md` (the workflow rebuilds it and stops if it differs).
- `bracket.py`: the runner. `.github/workflows/bracket.yml` runs it when `bracket.json` is pushed to main.
- Results: `experiments/runs/<name>/` (`prompt.txt`, `<model>/try-N.json`, `summary.json`).

## Where the season data comes from
- Game results, standings, rankings: ESPN's public site API, downloaded Dec 7 2026 05:24 UTC by `fetch-files.yml`
  (weekly scoreboards for weeks 1 to 14, standings, rankings, teams). The raw files (15 MB) are in git history:
  `git show 0a51f45:public/cfp/raw/espn-week01.json`.
- Rules: NCAA.com, "How the College Football Playoff works" (Aug 2026). Dates and sites: NCAA.com schedule page and
  Wikipedia's "2026-27 College Football Playoff" (`season-2026/sources/`).

## Checks made on the data (Dec 7 2026)
- Every team's overall and conference record added up from the 901 games equals ESPN's own standings (138 of 138),
  and equals the record printed beside every team in the committee ranking, the seed list and the AP poll.
  `extract_espn.py` stops if any of these differ.
- Second source for scores: all 59 scored games on Wikipedia's 2026 FBS season page that can be matched by name
  (kickoff games, top-10 matchups, upsets, title games) have the same score. `check_wikipedia.py`.
- Second and third source for the ranking: the final top 25 on NCAA.com and in ESPN's article are the same 25 in the
  same order; Wikipedia's playoff page has the same top 15 for both the final and the previous week.
- Scores quoted in news reports and checked by hand: Auburn 30, Alabama 23; USC 45, UCLA 10; Indiana 31, UCLA 21;
  Notre Dame 31, Miami 24; Indiana 27, USC 13; Florida 21, Kentucky 14.
- Game dates are US Eastern (ESPN gives UTC).

## How the models are asked
One user message, the same bytes for every model (its SHA-256 is in every result file). Claude is called straight
from Anthropic with default settings; the others through Kie.ai with reasoning at its lowest documented level, as
in the town runs. Each try is a fresh call. A reply that is not a valid bracket (12 seeds in order, team names from
the data, no team twice, champion in the bracket) is kept and reported, never asked again.

Decided before the first run: try 1 of each model is the bracket the video shows; tries 2 and 3 are only used to
say how often a model made the same choice. If a model's try 1 is not a valid bracket, the video says so and shows
its first valid try.

The pack tells the models what the real committee decided, on purpose (Daniel: "It needs to know how the season has
went and who was left out"). The prompt says they are bound neither by the committee nor by the automatic-bid
rules, and that agreeing is as acceptable as disagreeing.

## The 24-team question (`"format": "cfp24"`, added Dec 7 2026)

Daniel, Dec 7 2026: "can you do a playoff simulation if it was the 24 team playoff with overall football team
winner?" Same data pack, byte for byte; a second prompt, `prompt-24.md`: pick and seed 24 teams, then decide all 23
games to one champion (winner, loser, a score, a short reason). Put `"format": "cfp24"` in `bracket.json`; the
workflow passes no format, so the runner reads it from that file. Without it nothing changes for the 12-team
question (same prompt, same SHA-256 as run cfp-bracket-1).

The format is the real one that starts with the 2027-28 season (announced Nov 9 2026): automatic places for the
ACC, Big Ten, Big 12 and SEC champions and the highest-ranked Group of Six team, 19 at-large places; seeds 1 to 8
get a bye and host a second-round game; seeds 9 to 16 host seeds 17 to 24 (9 v 24 ... 16 v 17); quarterfinals and
semifinals at bowls. Source: collegefootballplayoff.com, "About the 24-Team CFP Format"; ESPN's explainer (story
50433738) adds "the No. 1 seed would face the winner of No. 16 vs. No. 17" and No. 2 the 15/18 winner. The other
second-round pairings (3 v 14/19 ... 8 v 9/24) and the quarterfinal pairings (1/8, 4/5, 3/6, 2/7) are the same
pattern, read from the order of the official bracket graphic (1, 8, 5, 4, 6, 3, 7, 2); no source read says the
bracket is re-seeded, so the prompt says it is fixed. A video must call this "this season's teams in next season's
format": the 2026 season was played with conference title games, which the 24-team era ends for the power leagues.

A valid answer (`check24`): seeds 1 to 24 in order, team names from the data, no team twice; the 23 games in the
bracket's order, each between the two teams the seeds and the earlier results put there; a score with the winner's
points first and no tie; the champion is the winner of the final. The scores are the model's own picks, not
results: a video says so. Claude's answer limit is 16,000 tokens here (6,000 cut one 12-team answer short).

Decided before the first run, as for the 12-team question: try 1 of each model is the playoff the video shows;
tries 2 and 3 only say how often a model made the same choice (for example, the same champion). If try 1 is not
valid, the video says so and shows the first valid try.

## The no-rankings question (`"format": "cfp12nr"`, added Dec 8 2026)

Viewers of the first video said the AIs had been handed the answer: the pack showed them the committee's ranking, its
12 seeds and the AP poll, and every opponent carried its committee rank. A friend of Daniel's asked for the bracket
again with no rankings, the AIs judging from results, strength of schedule and conference strength instead.

Same four models, same 901 games, same 12-team question. What changed:
- The pack is `season-2026-norank/data-pack.md`, written by `build_pack_norank.py` from `season-2026/games.csv` and
  `teams.csv` (`norank.json` names the source folder and holds the rules text). The builder never opens
  `rankings.json`. Gone: the committee's top 25, its seeds and "left out" notes, the AP poll, the rank beside every
  opponent and beside every team's name. The rules section still says how the real field is chosen, and says the
  ranking is not shown.
- Added, all of it counted from the games in the pack (no rating, no formula beyond adding wins and losses):
  - section 3, how each conference did in games against other conferences (against all FBS teams outside it, against
    the four power conferences, against the Group of Six, against independents, against FCS, and conference by
    conference);
  - under each team, a schedule line: the combined final record of its FBS opponents leaving out their games against
    it, the same one step further out (opponents' opponents), its record against FBS teams that finished with more
    wins than losses, against the other FBS teams and against FCS teams, and its record at home, away and at neutral
    sites.
  - ESPN's "strength of record" is not in the pack: it is built on ESPN's own power rating, which is a ranking.
- Conferences are in alphabetical order (the first pack led with the SEC); teams inside a conference are in order of
  wins, as before.
- The prompt is `prompt-norank.md`: `prompt.md` with the sentences about the committee's decision taken out, one
  sentence saying no ranking is shown, and `biggest_disagreement` (with a committee the model cannot see) replaced by
  `what_decided_it` and `hardest_call`. As in the first run the models are told the real automatic-bid rules and
  that they are not bound by them.
- Claude's answer limit is 16,000 tokens (6,000 cut one answer short in cfp-bracket-1). Everything else about how the
  models are called is the same as in the first run.

`check_pack_norank.py` reads only the finished pack: it adds every schedule line and every conference record up again
from the printed game lines and searches the text for anything that gives a ranking away.

Decided before the run, as before: try 1 of each model is the bracket the video shows; tries 2 and 3 only say how
often a model made the same choice. If try 1 is not a valid bracket the video says so and shows the first valid try.
The real committee's field and the first video's brackets (run cfp-bracket-1) are what the new brackets are compared
with; the models see neither.

To run: `bracket.json` = `{"name": "cfp-norank-1", "format": "cfp12nr", "season": "season-2026-norank", "tries": 3,
"models": [...the same four...]}` pushed to main. A paid run: Daniel's OK first.
