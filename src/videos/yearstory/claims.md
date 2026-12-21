# "What was the biggest story of 2026? We asked 4 AIs": where every claim comes from

Run `story-2026-1`: `experiments/runs/story-2026-1/<model>/try-N.json` (`parsed`), 4 models x 3 tries, 12 of 12 valid
(`summary.json`). Everything the AIs were given is `experiments/cfp/story-2026/data-pack.md` (32 stories, as of
20 December 2026, built from `stories.json`) under `experiments/cfp/prompt-story.md`. `python3 experiments/cfp/story_read.py
experiments/runs/story-2026-1` prints the tally, the x-of-3 counts and the shown ballots. Rule of the sheet
(`experiments/cfp/README-story.md`): a story is on it only if year-end lists of at least two publishers name it
(Wikipedia, CNN, Google Year in Search, Onclusive, TIME, AFP).

Points: first answers (try 1 of each AI), 5 for rank 1 down to 1 for rank 5. iran_war 20, iran_protests 11, ebola 9,
maduro_capture 5, us_midterms 5, ai_year 5 (then french_unrest 2, venezuela_quakes 2, epstein_files 1).

## Segment by segment
- 0: 4 models, 32 stories, 3 tries each, 12 answers; top_five[0] is iran_war in all 12.
- 1: same pack for all (one prompt SHA-256); the list rule above; every fact has its source passage in
  `story-2026/sources/` (`check_story.py`); the prompt names no favourite; prompt asks top_five and hardest_to_leave_out.
- 2: the tie above. Board "TIED: 5 POINTS EACH".
- 3: ebola facts (sheet: 13,423 confirmed cases, 6,714 confirmed deaths, to 16 December); GPT try 1 rank 2, why:
  "... spread across borders ... a strain lacking existing treatments and vaccines" (narration paraphrases; the board
  quotes). 9 points.
- 4: iran_protests (sheet: more than 200 cities, all 31 provinces; Iran's government 3,117 deaths; a rights group at least
  43,000; the counts differ and both are shown). Claude and Gemini try 1 rank 2 (GPT rank 3, Grok not in its top 5). 11 points.
- 5: iran_war: number one in all 12. Sheet: 28 February US and Israeli strikes, Khamenei killed (shown, not spoken), Iran
  blocks Hormuz (about a quarter of seaborne oil), oil peaks at $126. Grok try 1 headline, word for word on the board.
- 6: case_against_number_one, try 1. Gemini's words "remained" and "ultimately ... transform" are said as "stayed" and
  "change"; the board quotes Gemini exactly. Claude: "the protest crackdown may have killed far more people in a few days".
- 7: hardest_to_leave_out, try 1: Claude us_midterms, Gemini us_midterms, GPT maduro_capture, Grok ebola. Sheet: Democrats
  won the House and the Senate on 3 November, the first time both changed hands since 2006. Gemini's why: "directly
  rebuking President Trump's tariffs and the Iran war".
- 8: matters_most_in_2036 over 12 answers: ai_year 10 (Claude 3, GPT 3, Gemini 3, Grok 1; Grok tries 2 and 3 iran_war).
  Disclosure (README-story.md): Claude is a judge; Anthropic is in the ai_year story (withheld model, share sale, Riemann
  proof); Claude wrote the sheet.
- 9: recap only.

Slips in the answers that the video does not use: Grok "biggest blue wave since 2006" (sheet: both houses changed hands
for the first time since 2006), Claude "UN Charter was judged violated" (sheet: officials and experts said), Gemini
headline "killing thousands" (sheet: thousands of casualties).

Sponsor spot before segment 3: Healthcare Ready (shared/SponsorSpot.tsx, line in public/sponsors/healthcareready/).
The provider the models ran through is not named (Daniel, Dec 5).

## Boards with an AI's view (rebuild of Dec 21)
Boards titled "<AI> ON ..." or "<AI> AGAINST ..." carry the narrator's words for that answer, without quotation marks;
the answer's own words are the ones quoted above. The AIs appear as four people in their own colours (Claude orange,
GPT green, Grok black, Gemini blue); a plate an AI holds names the story its answer is about.
