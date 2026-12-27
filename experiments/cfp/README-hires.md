# The coaching hires experiment: four AIs grade this cycle's head-coach hires

For the AIRunsEverything channel. It runs on the same runner as the playoff experiments (`bracket.py`,
`"format": "hires"`), with the same four AIs, called the same way. Idea approved by Daniel on Dec 9 2026.

## What is asked

Each AI gets one message: `prompt-hires.md` followed by the hires sheet `hires-2026/data-pack.md`, byte for byte the same
for all of them. It is told to grade the fit of each hire (how likely this coach, at this school, taking over this team,
is to leave the program better than he found it), not the name. Each AI gives its own:

- letter grade for every hire on the sheet (A+ down to F, 13 steps), with a reason and the biggest risk;
- `best_hire`, `worst_hire` and `biggest_gamble` (the hire with the widest gap between how well and how badly it could go);
- list `beyond_the_sheet`: every fact it relied on that is not on the sheet. The prompt allows its own knowledge only on
  that condition, and tells it that where its knowledge and the sheet differ, the sheet is right;
- one summing-up sentence.

Nobody is told what anyone else thinks of a hire, and the prompt says no grade is the expected one.

## The hires sheet

`hires-2026/hires.json` (written by hand) holds the 14 head-coach hires by FBS programs in the 2026-27 cycle that had
been announced by Dec 10 2026: Akron (Tim Tyrrell), Arkansas State (Colby Carthel), Baylor (Jeff Traylor), California
(Ron Rivera), Cincinnati (Jay Hill), Eastern Michigan (Donte Williams), Florida State (Glenn Schumann), Maryland (Lance
Taylor), NC State (Philip Rivers), New Mexico State (Philip Vigil), Northern Illinois (Pete Rossomando), TCU (Jason
Eck), UTEP (Bobby Petrino) and UTSA (Zach Kittley). Seven more jobs were open that day and are not graded: Michigan,
Colorado State, New Mexico, Western Michigan, Florida Atlantic, Sam Houston, Louisiana-Monroe.

For each hire the sheet gives the school's conference and 2026 record (from `season-2026/teams.csv`, the season data of
the playoff experiments), how the job came open, and the new coach's age, last job, record and background. `hires.py`
builds `data-pack.md` from that file; the hires are listed in alphabetical order by school so that the order says
nothing. There are no grades, rankings, odds, quotes of praise or contract terms on the sheet.

Nothing on the sheet is from memory. `hires-2026/sources/` holds an excerpt of every page the sheet draws on, downloaded
on Dec 10 2026 (see its README for the addresses), and

    python3 experiments/cfp/check_hires.py experiments/cfp/hires-2026

looks every line of the sheet up in those files, word for word (236 passages), checks every win-loss record quoted
against its passage, the birth date behind every age, and the team records against the season data. Edit `hires.json`
by hand, then run `build_pack.py` on the folder and the check again.

### What the check found between the sources

- Jeff Traylor's UTSA record: the Sporting News tracker says 62-28 with the 2026 team at 10-2; CollegeFootballPoll.com
  says 63-28 at 10-2; Wikipedia says 64-28 after the conference title game (11-2). The sheet uses 64-28 (two of three agree).
- Mike Locksley at Maryland is 39-54 in the Sporting News tracker (which counts his 1-5 as interim in 2015) and 38-49
  elsewhere, and Dave Doeren at NC State is 98-73 or 98-74. The sheet gives neither record.
- Philip Rivers turned 45 on Dec 8 2026; stories written when he was hired say 44.
- CollegeFootballPoll.com calls 2024 Jason Eck's first year at New Mexico; it was 2025 (Wikipedia, and the Sporting
  News' 19-6 before the title game). The sheet gives the two records, 9-4 and 11-2, without the year.
- Ball Exclusives calls Zach Kittley's 8-4 "his one season" at Florida Atlantic; he coached two (12-12).
- Sources differ on whether Chris Creighton coached Eastern Michigan for 12 or 13 seasons. The sheet gives his record only.
- ESPN's pages could not be downloaded by the runner, so nothing on the sheet rests on ESPN.

## Rules fixed before the run

- Each model gets exactly `tries` tries (3), each a fresh call. A reply that is not valid is kept and reported, never asked again.
- The video shows try 1. Tries 2 and 3 are used only for lines of the kind "in 3 of 3 answers". If a model's try 1 is not
  valid, the video says so and shows its first valid try.
- A grade is read as the prompt spells it, ignoring capitals and spaces; a school code ignoring capitals, spaces, hyphens
  and square brackets. Nothing else is corrected.
- A best hire that does not hold (or share) that answer's top grade, or a worst hire that does not hold its lowest, is
  recorded in `summary.json` and, if the hire is shown, the video says so.
- An average of grades uses the usual grade points (A 4.0, A- 3.7, B+ 3.3 and so on, A+ 4.3, F 0), written in `summary.json`.
- Every reason an AI gives is checked against the sheet, and every entry under `beyond_the_sheet` against a source,
  before it goes on screen. A slip is shown as a slip.
- The video says which day the sheet was made, and that jobs filled after that day are not in it.
- No video says which company's servers a model was called through.

## Running it

Free, no model call:

    python3 experiments/cfp/bracket.py --dry-run --format hires --season hires-2026 --out /tmp/x --models anthropic:claude-haiku-5-5

Paid (Daniel's OK first): push `bracket.json` to main, for example

    {"name": "hires-1", "format": "hires", "season": "hires-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Results land in `experiments/runs/<name>/`: `prompt.txt`, `<model>/try-N.json` (the reply as it came, the parsed answer,
valid or not, tokens, cost), `summary.json` (every try's grades and picks).
