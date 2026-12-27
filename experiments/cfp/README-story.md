# The story-of-the-year experiment: "Which story of 2026 was the biggest?"

For the AIRunsEverything channel. Not football, but it runs on the same runner as the playoff experiments (`bracket.py`,
`"format": "story"`), with the same four AIs, called the same way.

## What is asked

Each AI gets one message: `prompt-story.md` followed by the fact sheet `story-2026/data-pack.md`, byte for byte the same
for all of them. No favourite is given and the prompt says no answer is the expected one. Each AI gives its own:

- `yardstick`: what makes a story big, in one sentence. It has to hold every story to it;
- `top_five`: five different stories from the sheet, ranked 1 to 5, each with the facts that put it there;
- `case_against_number_one`: the best argument against its own pick;
- `hardest_to_leave_out`: the story that just missed (not one of its five);
- `matters_most_in_2036`: the story people will still be living with in ten years (may be one of its five or not);
- `least_belongs`: the story on the sheet that least belongs on a list of the year's biggest (not one of its five);
- `missing_story`: a story of 2026 that is not on the sheet and would have made its top five, with a date, or "none";
- `headline`: one sentence a host could read out.

## The fact sheet

`story-2026/stories.json` holds 32 stories, each with a code, a title, when and where, and one to five facts.
`story.py` builds `data-pack.md` from it: the stories in the order they began, which the sheet says means nothing.

Which stories are on it was not chosen by taste. The rule: a story is on the sheet only if year-end lists of at least
two different publishers name it. The lists, as they stood on 20 December 2026 (`"lists"` in `stories.json`; first
frozen 10 December, rebuilt 20 December from fresh downloads):

- Wikipedia, article "2026": its lead section and the captions of its lead pictures (and, for US stories, the lead of
  "2026 in the United States"; two Wikipedia articles count as one publisher);
- CNN Editorial Research, "2026 In Review Fast Facts" (updated 18 December);
- Google, "Year in Search 2026", United States: the Overall and News top tens and the number one of every other list;
- Onclusive, "Media Wrapped 2026": the six global stories with the most media mentions, as summarised on its own blog;
- TIME, "Why Dario Amodei Is TIME's 2026 Person of the Year" (10 December);
- AFP, "Ten events that defined 2026" (26 November), as published by Business Recorder (added 20 December; no AP
  or Reuters year-end list was found then).

Nothing on the sheet is from memory. `story-2026/sources/` holds an excerpt of every page the sheet draws on (see its
README for the addresses), and

    python3 experiments/cfp/check_story.py experiments/cfp/story-2026

checks that every source passage behind a fact (199) stands in those files word for word, that every number written in
a fact stands in one of its passages, that every story is named by lists of two publishers (88 list entries), and that
`data-pack.md` is the pack `stories.json` gives.

How it was written: `story-2026/author.py` is the hand-written list (each fact with the first and last words of its
source passages); `story_author.py` copies the passages out of the sources into `stories.json` and runs the check. To
change the sheet, edit `stories.json` by hand, then run `build_pack.py` on the folder and the check again; or, with the
full downloads at hand, edit `author.py` and run `story_author.py`.

### What to know about the sheet

- Most facts are from Wikipedia as it read on 20 December, the rest from CNN's and AFP's lists. Wikipedia can be wrong. Claims of
  rank ("the largest", "the deadliest", "the first") are printed as "Wikipedia calls it" or "Wikipedia says", not as
  settled. Check anything that goes on screen as the channel's own statement against a second source first.
- Where sources disagree the sheet prints both with their source: deaths in the Venezuela earthquakes (Wikipedia at
  least 6,500, CNN at least 3,685), the Nepal-Tibet floods (Wikipedia 5,366 and 43, CNN "more than 1,300", AFP "more than 1,400" killed), the Colombia
  earthquake (358 against 335), the Iran protests (3,117 to at least 43,000), and Wikipedia's two sales figures for
  Grand Theft Auto VI.
- Both SpaceX's and Anthropic's share sales are called the largest ever in their Wikipedia articles. The sheet gives the
  amounts and makes no "largest" claim.
- A few list entries were read broadly, and a stricter reader could drop these stories: `tariffs` (CNN names the court
  ruling; Onclusive names "tariff escalations in the USA" in its market list, not its global six), `uk_starmer`
  (CNN names the resignation; Wikipedia's lead only says right-wing parties gained ground in the United Kingdom),
  `iran_protests` (Wikipedia's lead names the crackdown as what the war answered), `mindanao_quake` and `colombia_quake`
  (Wikipedia's lead names the countries), `nepal_tibet_floods` and the elections in Onclusive (named inside its
  "Natural disasters" and "Elections" entries), `jensen_huang` (AFP names him inside its "AI out of control?"
  entry; AFP calls the woman "an alleged Chinese spy", Wikipedia says the claim is disputed and the sheet follows
  Wikipedia).
- One story is about the judges' own field: `ai_year` (artificial intelligence, on the sheet through Wikipedia's lead and
  TIME's choice of Anthropic's chief executive as Person of the Year). One of the four AIs is Anthropic's Claude, and
  Claude also wrote this sheet. The entry sticks to dated events with their sources and includes the criticism (the
  rogue agents, the open letter, the election backlash). The episode has to say this out loud if `ai_year` is picked.
- Named by one list only on 20 December, so not on the sheet: the Afghanistan-Pakistan war, the offensives in
  Ethiopia, Syria and Yemen, Voyager 1 reaching one light-day, the record El Niño (Wikipedia's lead only); the coal mine
  explosion in China, Lindsey Graham's death, Sarkozy's prison term, the Russia-Ukraine prisoner swap, the plan to
  replace the House of Lords (CNN only); the European heatwaves and wildfires (AFP only); the hantavirus ship, the
  price of silver, the winter storm, and the people and countries of Google's other lists (Google only). Two stories
  on the 10 December sheet dropped off when Wikipedia rewrote its lead: the hantavirus ship and the China coal mine.
  Two came on: Israel's election (Wikipedia, CNN, AFP) and the Nvidia chief executive's resignation (CNN, AFP). `missing_story` is there so an AI can object.
- The sheet is US-heavy where Google's US list is the second source (Nancy Guthrie, the Knicks, the three deaths).
  `least_belongs` is there so an AI can say so.

## Rules fixed before the run

- The sheet is frozen before the run. If it is rebuilt first (more lists come out late in December), the date at the top
  of the sheet and `as_of` change with it, and the run uses that sheet only.
- Each model gets exactly `tries` tries (3), each a fresh call. A reply that is not valid is kept and reported, never asked again.
- Valid means: five different codes from the sheet ranked 1 to 5, each with a reason; `hardest_to_leave_out` and
  `least_belongs` are codes from the sheet outside the top five; `matters_most_in_2036` is a code from the sheet; a
  yardstick is given. A code is read ignoring capitals, spaces, hyphens and square brackets. Nothing else is corrected.
- The video shows try 1. Tries 2 and 3 are used only for lines of the kind "in 3 of 3 answers". If a model's try 1 is not
  valid, the video says so and shows its first valid try.
- Every reason an AI gives is checked against the sheet before it goes on screen, and every `missing_story` against a
  source. A slip is shown as a slip.
- No video says which company's servers a model was called through.

## Running it

Free, no model call:

    python3 experiments/cfp/bracket.py --dry-run --format story --season story-2026 --out /tmp/x --models anthropic:claude-haiku-5-5

Paid (Daniel's OK first): push `bracket.json` to main, for example

    {"name": "story-2026-1", "format": "story", "season": "story-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

Results land in `experiments/runs/<name>/`: `prompt.txt`, `<model>/try-N.json` (the reply as it came, the parsed answer,
valid or not, tokens, cost), `summary.json` (every try's ballot).

## Reading it

    python3 experiments/cfp/story_read.py experiments/runs/story-2026-1 > /tmp/results.md

gives each AI's shown ballot (try 1, or its first valid try with a note), the tally of the shown ballots (5 points for a
number one down to 1 for a number five), the "every valid try" counts for lines like "in 3 of 3 answers", and a list of
what to check before quoting: numbers in a reason that are not on the sheet for that story, any `missing_story`, and the
disclosure line if `ai_year` is picked.

`story-2026/labels.json` is for the videos only and never part of the prompt: each story's label on screen and how the
narration names it (hard names are shown, not spoken).
