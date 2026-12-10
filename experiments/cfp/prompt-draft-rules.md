HOW A GAME IS PLAYED

A computer simulation plays each game drive by drive on a neutral field: two 30-minute halves, then college overtime if the score is tied. Its random numbers come from a seed that was fixed before the draft. Only three things decide a game: the four units of each team, the two coaches' calls, and that randomness.

THE RATINGS
Every rating is on one scale: points per game compared with an average major-college (FBS) team of the unit's own season. 0 is average. The ratings were computed from each team's real season numbers and fixed before the draft.
- Offense rating: points scored per game above its season's average. Its run share is the share of its real plays that were runs: what the offense is built to do.
- Defense rating: points allowed per game below its season's average.
- Special teams rating: points per game from field goal accuracy, punting and punt returns. It moves field goal and extra point chances, how far punts net and where kick returns start. Three points of special teams rating are worth about three points a game.
- Coaching staff: three numbers. Its run share is its playbook. Its plays per game is its pace. Its rating is situational: its real team's third-down conversion rate minus 40. The staff rating is used only on fourth-down tries and two-point tries, where a 10-point advantage over the other staff adds about 10 percentage points.

THE EDGE
On every drive the offense's chances come from one number, its edge, in points per game:
edge = offense rating - the other team's defense rating - fit penalty + guess - hurry penalty
At an edge of 0 a team scores about 28 points a game. Ten points of edge are worth about 9 more points a game to that offense.
- Fit penalty. Before each drive the offense calls an approach: run (70% runs), balanced (56% runs) or pass (42% runs). The penalty is 18 x the average of two gaps: the gap between the approach's run share and the offense's run share, and the gap between the approach's run share and the staff's run share. Example: an offense with run share 0.475 under a staff with run share 0.688, calling pass (0.42): 18 x (0.055 + 0.268) / 2 = 2.9 points. An offense and a staff with different run shares pay something whatever is called.
- Guess. Before each drive the defense keys on run, balanced or pass, without knowing the offense's call. Keyed on what the offense called: 4 points off the edge. Keyed on the opposite (run against pass, pass against run): 4 points on. Defense balanced: nothing either way. Offense balanced against a defense keyed on run or on pass: 1.3 points on.
- Hurry penalty. The offense also calls a tempo. hurry costs 3 points of edge (2 if its staff's pace is at least 70 plays a game, 1 if at least 75) and uses 40% less clock for each set of downs. slow uses 20% more clock and costs nothing. normal does neither.
- Run, balanced or pass: fit and guess aside, none wins more on average. Passing gains more yards and scores from far out more often, but turns the ball over more and leaves longer fourth downs. A set of downs takes about 71 seconds running, 60 balanced, 50 passing.

FOURTH DOWN
The offense's coach chooses go, punt or field_goal.
- go: at an edge of 0 and equal staffs it works about 72% of the time on fourth and 1, 62% on fourth and 2, 55% and 3, 50% and 4, 46% and 5, 39% and 7, 30% and 10, 17% and 15. A higher edge and a better staff rating than the opponent's raise it. A failure gives the other team the ball there.
- field_goal: the kick is the yards to the end zone plus 17. With average special teams: about 98% from 27 yards, 90% from 37, 76% from 43, 62% from 47, 42% from 52, 24% from 57. A miss gives the other team the ball at the spot of the kick (or its 20).
- punt: nets about 38 yards with equal special teams.

AFTER A TOUCHDOWN
The scoring coach chooses kick (one point, about 96.5% with average special teams) or two (two points, about 42% at equal units and staffs).

KICKOFFS
Most kickoffs put the ball near the receiving team's 25. A team that is behind in the last five minutes of the game chooses deep or onside each time it kicks off. An onside kick is recovered by the kicking team 15% of the time; otherwise the other team starts near midfield, 47 yards from the end zone.

THE END OF A HALF
When there is no time for another set of downs the offense gets one last play, decided by the simulation: a field goal try if it is 55 yards or shorter and it is the first half or the kick can tie or win; otherwise a heave to the end zone if the ball is within 65 yards and it is the first half or a touchdown can tie or win.

WHAT A COACH SEES
Every question shows both teams, the score, the clock and every finished drive of the game with both coaches' calls. A fourth-down question also shows the drive being played: the approach called, what the defense keyed on, and the offense's edge on that drive. In the final both coaches also see every drive of both semifinals.

OVERTIME
Each team gets a possession starting 25 yards from the end zone, with no clock. If still tied, another round. From the second overtime a touchdown must be followed by a two-point try. From the third overtime the teams trade single two-point plays.
