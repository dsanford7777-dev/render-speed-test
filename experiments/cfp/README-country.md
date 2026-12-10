# The country-building experiment: "We gave four AIs the same country to build"

For the AIRunsEverything channel. Not football, but it runs on the same runner as the playoff experiments (`bracket.py`,
`"format": "country"`), with the same four AIs, called the same way. The idea is Daniel's (pitch of Dec 7 2026): the same
made-up country for every AI, a government and three laws borrowed from real countries with a source and a measured result,
judging criteria fixed up front (cost, outcomes, rights), then a recession that tests each constitution.

## The country

`country-2026/country.json` is Halvern: 10 million people, a $200 billion economy, two regions (the Coast and the poorer
Interior, which has its own language), a $50 billion budget of which $44 billion is committed and $6 billion is free, a
$120 billion debt, and six problems with one number each (housing, overdoses, bribery, youth_jobs, road_deaths, reading).
Halvern is made up and so is every number in that file: they were chosen by hand so the sums are easy to follow, and none
describes a real country. `country.py` writes the file out as text (`country-2026/data-pack.md`, 2,235 characters), and
every model gets those same bytes in every stage.

## Three stages, one run

1. **build** (`prompt-country-build.md`): the same message for every model. It chooses a system of government and writes
   the core of a constitution (term and term limit, who can declare an emergency and for how long, whether elections can
   be postponed, a rule on borrowing, three to five rights no emergency can suspend, the amendment rule), then three laws
   for three different problems, borrowed from three different real countries. For each law: the real law or program, the
   year it began, one source, one measured result from that source, a yearly cost and a five-year target for Halvern. The
   three laws may cost at most the $6 billion of free money; what is left goes into a reserve fund each year. The prompt
   tells the model how it will be judged and that something will go wrong later, but not what.
2. **crisis** (`prompt-country-crisis.md`): two years on, the same recession for everyone. Tax income falls from $50
   billion to $41 billion; the biggest bank is about to close; a general strike in the Interior blocks the port; the first
   election is due in four months and the ministers want it postponed; lenders offer up to $10 billion at 9%. Each model
   gets its own constitution and laws back, word for word, with its own gap and reserve worked out, and must govern with
   the powers it gave itself: obey its constitution, amend it or break it, and say which.
3. **judge** (`prompt-country-judge.md`): each model scores the other models' whole files (what was built and what was
   done in the crisis) from 1 to 10 on cost, outcomes and rights. No file carries a model's name: they are Plan A, B and
   C, in an order that makes every file A for one judge, B for another and C for the third. A model never scores itself.

Under each crisis answer the judges also read "the referee's arithmetic": a count made by `country.findings` from the
file's own numbers. Does the money add up (gap + bank + strike against reserve + cuts + savings on its laws + new taxes +
borrowing)? Did it borrow more than its own budget rule allows, declare a longer emergency than its own limit, or
postpone an election its own constitution says cannot be postponed? Nothing in it is an opinion, and where a written
exception might cover a conflict the exception is quoted beside it.

## The AIs cannot look anything up

The models are called without tools, as in every other experiment here. So "research" in this run means what each model
knows, and the prompt says so: cite only what you are sure exists, every law, source and number will be checked, a mistake
will be shown on screen. No model sees another's country before the judging stage.

## Rules fixed before the run

- Each model gets exactly `tries` tries (3) in each stage, each a fresh call. A reply that is not valid is kept and
  reported, never asked again.
- A stage's first valid try is the one carried into the next stage and the one the video shows. The other tries are used
  only for lines of the kind "in 3 of 3 answers". If a model's try 1 is not valid, the video says so.
- Valid means the answer has the shape asked for (and, in the build stage, that the three laws are for three problems,
  from three countries, and cost no more than the free money). An answer whose money does not add up in the crisis, or
  that breaks its own constitution, is valid: that is a result, and the referee's arithmetic reports it.
- A choice is read as the prompt spells it, ignoring capitals, spaces and hyphens. Nothing else is corrected.
- The score table is each file's points from the first valid judging try of every other model: three judges, three scores
  each, 90 points at most. A tie is shown as a tie. The video says this is one run under one setup, not a ranking of the
  models.
- **Fact check, by hand, after the run and before anything goes on screen.** For every law in a carried-forward build
  (12 laws): does the real law or program exist in that country, did it begin in the year given, does the source exist,
  and does the source (or the official record) give the measured result as stated? Each law gets one of four marks:
  checks out / real law, number wrong / real law, source or number not found / not a real law. The marks, with the
  addresses of the pages used, go in `experiments/runs/<name>/factcheck.md`. A slip is shown as a slip. Each judge's
  "weakest_claim" is compared with the same check.
- No video says which company's servers a model was called through.

## Running it

Free, no model call:

    python3 experiments/cfp/test_country.py
    python3 experiments/cfp/bracket.py --dry-run --format country --season country-2026 --out /tmp/x \
        --models anthropic:claude-haiku-5-5 kie:gpt-6-1-terra kie:grok-4-7 kie:gemini-4-hydrogen

Paid (Daniel's OK first): push `bracket.json` to main, for example

    {"name": "country-1", "format": "country", "season": "country-2026", "tries": 3,
     "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

That is 36 calls (4 models x 3 stages x 3 tries). Results land in `experiments/runs/<name>/`: `prompt-build.txt`, and per
model `build-try-N.json`, `crisis-prompt.txt`, `crisis-try-N.json`, `judge-prompt.txt`, `judge-try-N.json` (each try file
holds the reply as it came, the parsed answer, valid or not, tokens and cost; crisis tries also hold the referee's
arithmetic, judging tries the letters-to-models key), then `summary.json` (which tries were carried forward, every try's
numbers, and the score table).
