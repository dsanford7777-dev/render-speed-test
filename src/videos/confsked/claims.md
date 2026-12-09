# "The hardest schedule" (Short): where every claim comes from

Runs `conf-toughest-1` (Claude Haiku 5.5) and `conf-toughest-1b` (GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen), field
`hardest_schedule` ("the one team in the country that played the hardest schedule") of each `try-N.json`; the file the
AIs were given is `experiments/cfp/conf-2026/data-pack.md`. `python3 experiments/cfp/check_video_conf.py` re-checks
every line below. The video shows each AI's first answer.

- "3 said Texas. One picked a team that went 3 and 9": first answers: Claude, GPT, Grok Texas; Gemini Purdue (3-9, teams.csv).
- "All 901 games ... No polls. No rankings. Just scores": the data pack and the prompt.
- "It played Georgia, Tennessee, Ohio State, Oklahoma, Florida and Ole Miss": the six opponents all three answers name
  (Georgia 12-1, Tennessee 10-2, the other four 8-4). "Still finished 10 and 3": teams.csv.
- Gemini's reason: "Faced five 10-win teams: Wake Forest (12-1), Notre Dame (11-1), Indiana (11-2), UCLA (10-3), and Iowa
  (10-2), plus 8-4 Wisconsin and Washington." "It lost to all 5": games.csv (36-38, 10-49, 14-41, 38-52, 7-28).
- "We asked Gemini 2 more times. Purdue. And Purdue": gemini-4-hydrogen try-2.json and try-3.json.
- "Texas's opponents won 99 games. The most in the country": our count from games.csv and teams.csv: the full-season
  records of a team's FBS opponents, one per game played. Texas: 13 FBS opponents, 99-59; no team has more opponent wins
  (Purdue is next with 93).
- "Purdue's opponents won 69 percent of theirs. The highest rate in the country": the same count: 11 FBS opponents, 93-42
  (.689), first of 138 teams (Texas .627, seventh).
- Not said: across all 12 answers the picks were Texas 6, Purdue 3, Oregon 1, Georgia 1, Miami 1.
