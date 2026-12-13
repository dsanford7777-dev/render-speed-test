# Claims: fullgpt (run cfp-fulldata-1)

Every line is checked by experiments/cfp/check_video_full.py (all pass).

1. "With just the season's results, GPT built a working playoff bracket 3 times out of 3. Then we gave it everything."
   Source: experiments/runs/cfp-norank-1/gpt-6-1-terra: 3 of 3 valid.

2. "Every game, quarter by quarter. Every team's stats. 10 past seasons. The award winners."
   Source: experiments/cfp/season-2026-full/data-pack.md contents (games with quarters, team stats, 10 seasons, awards).

3. "0 for 3."
   Source: experiments/runs/cfp-fulldata-1/summary.json: GPT 0 valid of 3.

4. "Every try put a team in its playoff, then listed that same team as left out. Try 1 did it twice: Texas Tech, and Iowa."
   Source: experiments/runs/cfp-fulldata-1/gpt-6-1-terra/try-1..3.json; try 1 has Texas Tech and Iowa both in bracket and first_four_out.

5. "It said Texas Tech had 9 wins. It had 11. It said Texas Tech lost to Utah, and to Texas Tech."
   Source: try-1.json first_four_out Texas Tech: 'Nine wins ... losses to Utah and Texas Tech'; pack: 11-2, lost to Cincinnati and Utah.

6. "It called Oregon State's season an "excellent 11-2." Oregon State went 7 and 5."
   Source: try-1.json first_four_out Oregon State: 'Excellent 11-2 season'; pack 7-5.

7. "More data. Worse answers. Which AI would you trust with your bracket?"
   Source: Opinion line built on the lines above.
