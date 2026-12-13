# SEC bias episode: three brackets from the same 2026 season

Viewers keep saying the committee favors the SEC. Daniel (Dec 10 2026) asked to give the AIs an SEC bias on purpose and see
what happens, next to a neutral bracket and a blind one. Every AI gets the no-rankings season (no committee ranking, no
poll, no real bracket) and builds its own 12-team bracket, three tries each, same four models as the no-rankings episode.

| bracket | run | format / season folder | prompt | what differs |
|---|---|---|---|---|
| neutral | cfp-norank-1 (already run, Dec 8 2026) | cfp12nr / season-2026-norank | prompt-norank.md (sha256 e169572e…) | nothing: the control |
| SEC-biased | cfp-secbias-1 | cfp12sec / season-2026-norank | prompt-secbias.md | one binding rule: a loss by an SEC team counts as 60% of a normal loss (Daniel's choice, Dec 10 6:41 AM CT); one extra answer, sec_rule_effect |
| blind | cfp-blind-1 | cfp12blind / season-2026-blind | prompt-blind.md | every team shown as a code ("Team 101" to "Team 238"), every conference as "Conference A" to "J", FCS opponents as "FCS team" |

The biased and blind prompts are prompt-norank.md with only those lines added or changed (`diff` them). All three
are "not bound by the automatic-bid rules", the same freedom as the no-rankings episode.

Blind pack: `python3 experiments/cfp/build_pack.py experiments/cfp/season-2026-blind` writes data-pack.md and the key
blind-key.json (seed 20261210 in norank.json; the SEC is "Conference E"). The key is never part of the prompt. Check:
`python3 experiments/cfp/check_pack_blind.py experiments/cfp/season-2026-blind experiments/cfp/season-2026-norank`
decodes the pack with the key and finds every team block, conference record, title game and rule equal to the
no-rankings pack. What the blind pack cannot hide: conference sizes (16, 16, 17, 18 for the power four) and every
conference's record against the others, so a model could still guess which code is the SEC from its results. That is
the point of the test: results stay, names and labels go. The video says "names hidden", not "impossible to guess".

To run (a paid run: Daniel's OK first), one at a time, on main:
  bracket.json = {"name": "cfp-secbias-1", "format": "cfp12sec", "season": "season-2026-norank", "tries": 3, "models": [the four]}
  then {"name": "cfp-blind-1", "format": "cfp12blind", "season": "season-2026-blind", ...} (workflow_dispatch of bracket.yml).
Blind results: summary.json gives each bracket in codes and, under bracket_real / champion_real, in real names.

Rules fixed before the runs (same as the no-rankings episode): each AI's try 1 is the bracket shown; tries 2 and 3 only
for "x of 3" lines; an invalid try 1 is said to be invalid and the first valid try is shown. Every number and quote in
the video is checked against the answer files and the pack.
