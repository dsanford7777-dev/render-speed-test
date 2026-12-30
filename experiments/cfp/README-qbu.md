# Which school is Quarterback U? (`"format": "qbu"`, AIRunsEverything, Sat Jan 30 2027)

From a picture Daniel sent on Dec 29 2026 (its art and logos are never used). Six schools: the picture's five plus USC.
Question: who is QBU, and does the answer survive when every transfer goes back to his first school?

## Four rounds
`college`: college careers only, numbers at that school only. `nfl`: NFL careers only. `all`: both, transfers under their last college.
`home`: both, transfers under their first four-year college. `all` is the control: only `all` against `home` shows what the transfers did.
Every answer is its own fresh call. The AIs are never shown the picture or told there is one.

## The table (`qbu-6/`)
Who: every quarterback drafted since 1998, plus White, Barrett, Miller and Denard Robinson. Junior colleges do not count as a first school.
- `nfl.csv`: made from nflverse `draft_picks.csv` by `qbu.py <folder> <draft_picks.csv>`. REFRESH IT after the 2026 regular season ends (Jan 10 2027), before the run.
- Transfers: nflverse `players.csv` lists every college; checked against Wikipedia for the known ones. Heupel (Weber State) is from Wikipedia only.
- College numbers: ESPN for players from about 2015 on (the split by school too); Wikipedia player pages for the others; Sports Reference for
  Heupel, Germaine, Davey, Josh Booty, Bomar; Michigan's own archive for Brady; StatMuse for Krenzel; Wikipedia plus Northwestern State for Nall.
- `qbu.py` works the college passer rating out from the other numbers and stops if it does not match. It caught wrong ratings on Wikipedia for
  Troy Smith, Barrett and Barkley (Sports Reference agrees with ours); Griese's and McElroy's are our own from the same numbers.
- Not cross-checked: Russell (no rating printed), Brady's interceptions (one source), Craig Nall's interceptions (not found, left out).
- Honors: Wikipedia infoboxes. Quarterbacks who were only backups on a title team get no title in the table.

## Decided before the run
- Try 1 of each AI is shown. Tries 2 and 3 (schools in another order) only say how often. An invalid answer is asked again, at most three times.
- A change no bigger than the change between tries of the same round is not called an effect.
- What an AI says from memory is checked before it is used. The story is whatever comes out.
