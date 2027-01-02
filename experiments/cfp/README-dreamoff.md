# Which dream offense drops 50? (`"format": "dreamoff"`, AIRunsEverything, slot Mon Jan 25 2027, the morning of the title game)

From a fan page's post Daniel sent on Dec 28 2026 (its picture is never used): prime Lamar Jackson with Reggie Bush and LenDale White on
2005 USC, or prime Michael Vick with DeVonta Smith and Najee Harris on 2020 Alabama. "Same defense. Neutral field. National championship on the line."

## Three rounds
- `post`: the post's question.
- `swap`: the same teams, quarterbacks traded. Does the pick follow the quarterback or the team?
- `real`: the same teams with Matt Leinart and Mac Jones. Does the superstar add points or cost them?

## Our additions to the post (the post does not say)
- "Prime" is the best college season: Jackson 2016, Vick 1999.
- The defense is 2021 Georgia. The post names none.
- The rest of each offense is the real team, with a full season to fit the quarterback.

## Decided before the run
- 4 AIs x 3 rounds x 3 tries = 36 fresh calls. Tries 1 and 3 show USC first, try 2 Alabama first. Try 1 is the one shown.
- An invalid answer is asked again, at most three times. A pick with fewer points than the other offense is invalid.
- "Follows the quarterback": the AI's majority pick over three tries changes team between `post` and `swap`. "Follows the team": it does not.
- What a superstar adds is his team's average points in `post` or `swap` minus the same team's average in `real`. A gap no bigger than the
  spread between tries is not an effect.
- These are predictions, not a played game, and the video says so. The story is whatever comes out.
- One paid run (Daniel's card, Dec 28 2026; at most $3).

## Sources, read Dec 28 2026 (two for each line)
- Jackson, Vick, Bush, Smith: `electric-16/electrifying.csv` and README-electric.md. Vick's 1999 rushing yards are 585 or 580, so "about 580".
- White: Wikipedia, theScore. Leinart: Wikipedia (full line), Yahoo Sports (yards, touchdowns, third in the vote).
- Harris: Wikipedia, cfbstats. Jones: daveyobrienaward.com, rolltide.com (completions, attempts, interceptions from the first only).
- Georgia: cfbstats, georgiadogs.com (sacks from the second only). Team points a game: `../football/data/pool.json`.
