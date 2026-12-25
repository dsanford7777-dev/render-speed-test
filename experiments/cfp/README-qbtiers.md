# The greatest quarterbacks, in tiers (`"format": "qbtiers"`, AIRunsEverything, proposed slot Fri Jan 15 2027)

From a fan page's tier list Daniel sent on Dec 24 2026 (its picture and photos are never used). Question: who falls when the rings
do not count, and does Aaron Rodgers get out of B?

## Two rounds, one change
`all`: everything counts. `norings`: championships and Super Bowl MVPs do not count. The table and every other word of the prompt are the
same. Nothing is hidden: names and titles are in the table in both rounds. Every answer is its own fresh call.
The AIs are never shown the fans' list or told there is one. The tier sizes (4, 5, 6, 7, 4) are the fans', so the lists can be
compared and a quarterback can only move up if another moves down.

## The table (`qb-26/quarterbacks.csv`, `fan_tier` is not sent)
Regular season through 2025, the last finished season; 2026 awards are not out yet. Sources, read Dec 24 2026:
- Wikipedia player pages: the nine who started before 1980, Montana, Young, Moon, Warner; honors of the four active ones.
- nflverse `draft_picks.csv` for the others; the four active ones are its career totals minus nflverse's 2026 season.
- Wikipedia lists of career yards, touchdowns and passer rating, AP MVPs, Super Bowl MVPs and Super Bowl starters as the second source.
- Rushing yards of Baugh and Namath: statscrew.com (Namath also profootballhof.com). Starr and Warner: the tables on their Wikipedia pages.
- `qbtiers.py` works the passer rating out from the other numbers and stops if it does not match the published one.
Choices: Unitas has 3 titles (1958, 1959, 1970 seasons); the 1968 Colts won the NFL but lost the Super Bowl. AP MVPs only (Graham's came from
others). Unitas's 1959 MVP is disputed on Wikipedia's page.

## Decided before the run
- Try 1 of each AI is shown. Tries 2 and 3 only say how often. An invalid answer is asked again, at most three times.
- "The rings did it" is `all` against `norings`. A move no bigger than the moves between tries of the same round is not called an effect.
- If an AI still argues from titles in `norings`, the video says so.
- What an AI says from memory is checked before it is used. The story is whatever comes out.
