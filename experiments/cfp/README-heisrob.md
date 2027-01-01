# Who was robbed of a Heisman (`"format": "heisrob"`, AIRunsEverything, slot Mon Jan 18 2027)

From a fan page's poll Daniel sent on Dec 28 2026 (its picture and photos are never used): Manning 1997, Young 2005, Suh 2009,
McCaffrey 2015. Four more come from the snub lists of Fox Sports (Faulk 1992, Frazier 1995, Fitzgerald 2003) and OutKick
(Grossman 2001, Fitzgerald).

## Two rounds, one change
`before`: what the voters had. The trophy is voted on before the bowl games. `after`: the same sheet plus the bowl games, and they
count. Every other word of the prompt is the same. Nothing is hidden: names, the real result and the points are on the sheet.
Each race is the real winner against one player. Others who finished higher are not on the sheet (2009: Toby Gerhart 2nd and Colt
McCoy 3rd, Suh was 4th), so an answer means "Suh over Ingram", not "Suh over everybody". The video or its description says so.

## The sheet (`heisman-robbed/races.json`), read Dec 28 2026
- Votes: sports-reference.com's voting pages, heisman.com, stiffarmtrophy.com, Stanford Daily, huskers.com.
- Season numbers are before the bowls. Through 2001 the published season totals leave bowls out. For 2003, 2005, 2009 and 2015 they
  are the full season (Wikipedia, sports-reference) minus the bowls; White, Fitzgerald, Bush, Ingram, Henry and McCaffrey also match
  reports from the day of the vote.
- Bowls: Wikipedia's game and player pages, allstatesugarbowl.org (Torretta), spokesman.com (George), huskermax.com (Crouch, Manning),
  ESPN's game log (McCaffrey, Watson), huskers.com (Suh), ESPN (Grossman's curfew).
- Where sources differ: Suh's tackles for loss are Nebraska's count (24 with the bowl; the NCAA count is 20.5). Manning's bowl yards are
  134 in the box score, 131 on Wikipedia. George's page lists his season with the bowl (1,927 yards, 24 touchdowns).
- Bush gave the trophy up in 2010 over improper benefits and got it back in April 2024. The AIs are told to leave off-field things out.

## Decided before the run
- Try 1 of each AI is shown. Tries 2 and 3 only say how often. An invalid answer is asked again, at most three times.
- "The bowls did it" is `before` against `after`. A change no bigger than the change between tries of the same round is not an effect.
- If an AI argues from a bowl game in `before`, the video says so.
- What an AI says from memory is checked before it is used. The story is whatever comes out.
- One paid run (Daniel's card, Dec 28 2026; about $0.25, at most $3).
