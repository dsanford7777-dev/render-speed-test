# Which portal quarterback would you take? (`"format": "portal"`, AIRunsEverything, Thu Jan 7 2027)

Question: does Bryce Underwood, the No. 1 recruit of 2025 who lost his job at Michigan, climb when a coach has three years, not one?

## Two rounds, one change
`now`: win next season or be fired. `build`: three seasons, judged on the third. The table and every other word are the same. Every answer
is its own fresh call: 4 AIs x 2 rounds x 3 tries.

## The board (`portal-2027/board.csv`)
On3's top 11 portal quarterbacks on the evening of Jan 4 2027, plus Underwood if he is not among them, each confirmed in the portal by two
outlets. The AIs are not shown On3's order. The rows in the file before that evening are On3's Dec 24 list, a draft. A paid run stops if
any cell is empty; a dry run does not. Every number needs a second source.
Known conflict: CJ Bailey's years left (ESPN Dec 21 and SI say two, a later ESPN list says one).

## Decided before the run
- Try 1 of each AI is shown. Tries 2 and 3 only say how often. An invalid answer is asked again, at most three times.
- "The clock did it" is `now` against `build`. A move no bigger than the moves between tries of the same round is not called an effect.
- What an AI says from memory is checked before it is used. The story is whatever comes out.

## Filling the board
`portal_stats.py` writes the FBS numbers from ESPN (free; needs site.web.api.espn.com). "Games" counts the games he threw or ran in.
By hand: Montana's Ah Yat (NBC Montana for his numbers; ESPN's game log gives the same and 14 games), school records from season-2026/teams.csv, years left, recruiting.
Still empty on Dec 28: every "recruit" cell (use one service for all, 247Sports or ESPN), Bailey's years left and Montana's record.
The second-source check of the ESPN numbers is still to do.

## Window and transfer law (checked Dec 28 2026)
- The NCAA extended this January's window: Jan 4 to Feb 8, not Jan 13 (Yahoo Sports, On3). It does not change the board rule or the slot.
- Protect College Sports Act: passed by Congress Dec 20, not yet signed on Dec 28 (Yahoo Sports, ESPN, Jenner & Block). Earlier transfers do
  not count, a move this January is the one free transfer, a second costs a season. Exceptions: graduated, head coach left, sport dropped,
  sexual assault or harassment by someone tied to the school.
- The same line about it is in the notes of BOTH rounds, so the clock stays the only change. Before the paid run, confirm that the act is
  signed and the NCAA still applies it this way; if not, take the line out or reword it.
- The act also sets a five-year limit that starts at first enrollment or the academic year after turning 19. Recheck every "years left" cell
  against a source written after Dec 22 that takes it into account.
