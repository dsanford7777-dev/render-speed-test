# The Heisman re-vote: where each line comes from

Run `heisrob-1` (Dec 28, 2026; 24 of 24 answers valid). Four models, three ballots as of vote day ("before"), three with the
bowl games counting ("after"). Each race is the real winner v one player who lost; every ballot could keep or change it.
Counts are over the 12 ballots of a round; quotes are from ballot 1. Sheet, sources and source conflicts:
`experiments/cfp/README-heisrob.md`, `heisman-robbed/races.json`.

| Race | Winner v other | Other got the trophy: before | after |
|---|---|---|---|
| 1992 | Torretta v Faulk | 7 | 8 |
| 1995 | George v Frazier | 8 | 12 |
| 1997 | Woodson v Manning | 2 | 2 |
| 2001 | Crouch v Grossman | 8 | 8 |
| 2003 | White v Fitzgerald | 3 | 10 |
| 2005 | Bush v Young | 5 | 12 |
| 2009 | Ingram v Suh (4th) | 10 | 7 |
| 2015 | Henry v McCaffrey | 10 | 4 |

0. "Robbed the most": before, Suh 7, Frazier 2, Young, McCaffrey, Faulk 1 each. After, Young 9, Suh 2, Frazier 1. Manning 0 of 24.
1. Ballots are due before the bowls (README). Four AIs, 3 ballots a round.
2. Bush 7 of 12 before, 0 after. Rose Bowl: Texas 41-38; Young 267 passing + 200 rushing = 467 yards, 3 rushing touchdowns. Grok, after, ballot 1: "He met the Heisman winner on the biggest stage and outplayed him, rushing for 200 yards and three scores to win the national title."
3. 2009 vote: Ingram 1,304, Gerhart 1,276, McCoy 1,145, Suh 815. Suh before the bowl: 23 tackles for loss, 12 sacks. Gemini, before, ballot 1: "Finishing fourth behind a running back with a solid but unspectacular 1,542-yard season was a glaring oversight." Ingram: 2 touchdowns in the title game. The re-vote is Suh v Ingram only.
4. Manning before the bowl: 36 touchdowns. Woodson 10 of 12 in both rounds. Ballot 1, both rounds: Claude Manning; GPT, Grok, Gemini Woodson.
5. McCaffrey: 3,496 all-purpose yards before the bowl, a major-college record; Rose Bowl 368. Henry: 2 touchdowns in the semifinal, 3 in the title game.
6. Fitzgerald: lost the Continental Tire Bowl to Virginia 23-16. White in the Sugar Bowl (title game): 13 of 37, 0 touchdowns, 2 interceptions.
7. After, most of the 12 ballots: Faulk, Frazier, Grossman, Fitzgerald, Young, Suh change; Woodson and Henry stay.

Jersey numbers on the characters: Young 10, Bush 5, Suh 93, Ingram 22, Manning 16, Woodson 2, McCaffrey 5, Henry 2, Fitzgerald 1, White 18, Frazier 15, Faulk 28, Grossman 8.

Not used: GPT's "28 regular-season touchdowns" for Henry (23 before the playoff) and "undefeated regular season" for Crouch (11-1).
