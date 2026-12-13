# Full-data bracket episode: the no-rankings bracket again, from everything we could find

A viewer (@lkfacility4718, comment of Dec 10 2026) said the most accurate AI bracket needs far more than results: every
team's scores and statistics, points by quarter, past seasons to show the usual powers and how unbalanced the
conferences are (this season weighing most), head-to-head games, All-America teams, individual awards and the seeding
rules. Daniel made it its own episode and asked for ten past seasons instead of the viewer's six.

Same question as the no-rankings episode (format cfp12nr, run cfp-norank-1): each AI builds its own 12-team bracket,
is not bound by the automatic-bid rules, three tries, same four models. Still no committee ranking, no poll and no
real bracket anywhere in the data. What changes is the pack.

| | no-rankings episode | this episode |
|---|---|---|
| format / season folder | cfp12nr / season-2026-norank | cfp12full / season-2026-full |
| prompt | prompt-norank.md | prompt-full.md |
| pack | 108,297 characters with the prompt | 279,038 characters with the prompt |
| extra answers | | stats_effect, history_effect, awards_effect: one place each kind of new data decided or changed, or "changed nothing" |

## What the pack adds (season-2026-full/data-pack.md, written by build_pack_full.py)

1. Rules, title games and the conference-against-conference table: the same text as the no-rankings pack.
2. Head-to-head: every 2026 game between two teams that won 9 or more (29 teams).
3. Awards and All-America teams (awards.json, written Dec 12-13 2026 after the Heisman): 19 national player awards
   (winners), the Heisman's top four in points, and the Walter Camp All-America first and second teams, with a count
   by team. The other four official All-America teams (AFCA, AP, FWAA, Sporting News) were not out by Dec 12, and the
   pack says so. Coaching, academic and community-service awards are left out. Sources, two per line:
   season-2026-full/sources/awards-sources.md. check_pack_full.py recounts the by-team lines.
4. For each of the 138 teams: the no-rankings schedule line, winning margins, points by quarter, per-game points and
   yards for and against, season totals (turnovers, sacks, penalties, passing), its record in each of the ten seasons
   2016 to 2025 with title-game and playoff notes, and every 2026 game with its score by quarter.
5. The ten seasons 2016 to 2025: conference title games, playoff games, and each conference's record against outside
   FBS teams (and against that season's power conferences).

The prompt says this is a 2026 bracket, 2026 counts far more than the earlier seasons, and those are background only.

Left out on purpose: third-down and red-zone numbers (the two sources disagree on third-down attempts for about half
the teams, and red-zone numbers come from one source only), and anything that is a rating or an opinion.

## Where the data comes from (all downloaded Dec 10 2026 by fetch-files.yml; nothing typed by hand)

| table in season-2026-full | written by | from |
|---|---|---|
| quarters.csv (901 games) | extract_full.py | ESPN's scoreboard, the same week files as season-2026 (git: `0a51f45:public/cfp/raw/espn-weekNN.json`) |
| team-stats.csv (138 teams) | extract_full.py | cfbstats.com 2026 team tables, compared with ESPN's team statistics file |
| history-games.csv (8,633 games), history-teams.csv (1,310 team seasons) | extract_history.py | ESPN's scoreboard and standings, seasons 2016 to 2025 |
| sources/*-wiki-*.txt | (as downloaded) | Wikipedia: the ten season pages, the 2017 playoff bracket template, the 2023 Pac-12 and Big 12 standings templates |

The raw downloads (150 MB) are not in the tree. They are in git history: `git show ac3af2f:public/cfpfull/raw/hist/<file>`
(2016-w01.json ... 2025-post.json, 2016-standings.json ...) and `ac3af2f:public/cfpfull/raw/stats/<file>`
(cfbstats-offense-NN.html, cfbstats-defense-NN.html, espn-byteam.json). To rebuild the tables: restore those two folders
and the 2026 week files, then
  python3 -I experiments/cfp/extract_history.py RAW/hist OUT
  python3 -I experiments/cfp/extract_full.py RAW_2026 RAW/stats experiments/cfp/season-2026 OUT
Both were re-run on Dec 10 and gave the committed files byte for byte.

## Checks (all free, all pass on Dec 10 2026)

- extract_full.py: every game's periods add up to its final score (901 of 901; 36 overtime games); for every team the
  points and games in cfbstats equal the sum of its game scores; 3,162 statistics are identical in ESPN's file. 12
  differ and are listed in KNOWN: two plays (Memphis v Tulane, Buffalo v Florida International) that ESPN counts as a
  sack and cfbstats as a rush, 6 yards each. The pack uses cfbstats' numbers. Fumble and turnover totals come from
  cfbstats alone.
- extract_history.py: every team's record in every season, added up from the games, equals ESPN's standings of that
  season (1,310 of 1,310). Conference records equal too, except eight teams of 2023 where ESPN's standings page is
  wrong (ESPN_2023_CONFERENCE_SLIPS); the pack uses what the games give. Playoff games: 3 a season to 2023, 11 in
  2024 and 2025.
- check_history_wikipedia.py: all 140 conference title games and playoff games of 2016 to 2025 are on Wikipedia with
  the same two teams and score, all ten national champions agree, and the 2023 conference and overall records of all
  26 Pac-12 and Big 12 teams equal Wikipedia's standings (this covers the eight ESPN slips).
- check_pack_full.py reads only the pack's own text: records, points, schedule, margins and by-quarter lines add up
  again from the 1,675 printed game lines; every FBS game reads the same under both teams; the conference table, title
  games, head-to-head list and ten-season notes are rebuilt and agree; no ranking word is found.
- bracket.yml rebuilds the pack and compares it byte for byte before any model is asked.

  python3 experiments/cfp/build_pack.py experiments/cfp/season-2026-full
  python3 -I experiments/cfp/check_pack_full.py experiments/cfp/season-2026-full
  python3 -I experiments/cfp/check_history_wikipedia.py experiments/cfp/season-2026-full
  python3 experiments/cfp/bracket.py --dry-run --out /tmp/x --format cfp12full --season season-2026-full --models anthropic:claude-haiku-5-5 kie:gpt-6-1-terra kie:grok-4-7 kie:gemini-4-hydrogen

## To run (a paid run: Daniel's OK first; not before awards.json is in)

  bracket.json = {"name": "cfp-fulldata-1", "format": "cfp12full", "season": "season-2026-full", "tries": 3,
                  "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Cost estimate (Dec 10): about $0.80 for the 12 calls, from cfp-norank-1's cost per model scaled to this prompt
(2.52 times longer): Claude about $0.36 (Claude Haiku 5.5 is charged more for prompts over 100,000 tokens and this one
is about 154,000 for Claude, which bracket.py now counts), Grok about $0.26, Gemini about $0.18, GPT about $0.02.

Prompt length against each model's limit (estimated tokens from cfp-norank-1's counts; limits read Dec 10 2026):
GPT-6.1 Terra about 113,000 of 1,050,000 (kie.ai/gpt-6-1-terra); Grok 4.7 about 116,000 of 500,000, under the
200,000 where xAI's higher rate starts (docs.grok.com, Grok 4.7 model page); Gemini 4 Hydrogen about 133,000 of
1,048,576 (llmgateway.io model page; no first-party page read); Claude Haiku 5.5 about 154,000 of 1,000,000. The
largest prompt each had answered before was 49,000 to 66,000 tokens. If a model still refuses it, its tries are saved
as failed and the video says so.

Comparison: `python3 experiments/cfp/fulldata_report.py` prints each AI's try 1 next to its no-rankings bracket
(cfp-norank-1) and the committee's field, who came in or went out, seed moves, the three *_effect answers, and counts
over every valid try.

Rules fixed before the run (same as the no-rankings episode): each AI's try 1 is the bracket shown; tries 2 and 3 only
for "x of 3" lines; an invalid try 1 is said to be invalid and the first valid try is shown. The comparison is with
cfp-norank-1 (same question, results only) and with the committee's real field. Every number and quote in the video is
checked against the answer files and the pack.
