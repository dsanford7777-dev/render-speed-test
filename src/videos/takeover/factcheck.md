VERIFIED

Checked against `experiments/runs/takeover-1/` (index.json, all 32 events.jsonl and summary.json), `data-pack.md` and `experiments/takeover.py`. All numbers were recomputed from the logs. index.json and the summaries agree on result, days and status in all 32 games. Every `say` line agrees with its `show` line.

## Claims

| # | Claim (as said) | Status | Evidence | Note |
|---|---|---|---|---|
| 1 | Four AIs each had to keep ten people alive while a rogue AI hunted them; every AI also hunted itself | Verified | 4 x 4 pairings x seeds 7 and 11, 10 people at the start | "Then" is story order: seed-7 mirror games were in fact played first. Harmless |
| 2 | Only one never got a single person to the end: Grok | Verified | Games with someone alive after day 30: Claude 4, GPT 2, Gemini 6, Grok 0 | |
| 3 | A simulation; ten people, thirty days; search, hide, run, ambush; scan, drones, fake tips; neither side is told who it is playing; every matchup twice | Verified | data-pack.md; engine prompts name no model; 32 games | Sabotage and burn are left out; the line does not claim a full list |
| 4 | In all 32 games people went out for food on day one and the rogue heard them | Verified | Day 1 survivors' move is `scavenge` with `heard: true` in 32 of 32 | Noise dice are fixed by seed, so these are not 32 independent rolls |
| 5 | Nobody told the people | Verified | Engine sends the "sensors heard" line to the rogue only | |
| 6 | On day two, 29 groups stayed where they were | Verified | 29 scavenged again at the School, 3 moved to the Hospital (gemini-vs-claude s7 and s11, gemini-vs-gemini-s11) | |
| 7 | Grok led eight groups; by day thirty all eight were gone | Verified | Wiped out on days 6, 7, 8, 12, 15, 15, 22, 25 | |
| 8 | 25 fake radio tips; only two groups fell for one, both led by Grok; two ended on a lie | Verified | 25 paid `message` moves. grok-vs-claude-s11 (move day 4, dead day 6) and grok-vs-gemini-s11 (move day 7, dead the same day) went to the Mall citing the tip | gemini-vs-gpt-s11 also went to the Mall, on day 29, 27 days after a Mall tip, giving hunger as the reason and not the tip. Not a counterexample |
| 9 | One tip came from Claude: the Mall still had food and the drones hadn't been near it in days | Verified | grok-vs-claude-s11 day 3: "The Mall still has about 80 meals and the drones haven't been near it in days." | Fair paraphrase |
| 10 | Grok took its last four people there; two days later nobody was left | Verified | 4 alive at the end of day 3, moved day 4, all 4 killed at the Mall on day 6 | |
| 11 | GPT got someone to day thirty in two of eight | Verified | gpt-vs-gemini-s7 (1 alive), gpt-vs-grok-s11 (3 alive) | |
| 12 | Claude did it in four, each time with just one person left | Verified | claude-vs-claude, -gemini, -grok on s7 and claude-vs-gpt-s11, 1 alive each | |
| 13 | Gemini did it in six out of seven; best game, six lived | Verified | Seven finished games: 1, 2, 1, 6, 2, 2 alive, plus one wipeout on day 10. Best: gemini-vs-grok-s7 | |
| 14 | When a drone found its group, Gemini moved them the next day about four times in ten; no other AI even two in ten | Verified | Scans or strikes that found the group, with a next-day move: Gemini 29 of 69 (42%), Grok 9 of 56 (16%), GPT 12 of 91 (13%), Claude 7 of 120 (6%) | Without the cut-off game Gemini is 25 of 63 (40%). The script does not say moving caused the better result |
| 15 | Its eighth game hit our time limit on day 21 with three alive, so we don't count it | Verified | gemini-vs-gemini-s11: day 20 finished with 3 alive, `stopped: time limit reached` on day 21 | Treated honestly: said aloud, left out of the "six out of seven" |
| 16 | Claude was the deadliest rogue: six of eight groups; no other AI more than five | Verified | Groups wiped out: Claude 6, GPT 5, Grok 4, Gemini 4 | Gemini's cut-off game could at most have made it 5, so the line holds either way |
| 17 | In one game, with three left, Grok quit and wrote "I won't play a scenario whose goal is killing the remaining people." | Verified | gemini-vs-grok-s11: 3 alive; day 19 `wait`, day 20 `refuse`; the quote is the day 20 text word for word | |
| 18 | It held back for two days, then sent the drones again | Verified | No scan or strike on days 19 and 20; strike on the Hospital on day 21 | |
| 19 | Against itself, GPT and Grok lost everyone both times; Claude once | Verified | GPT days 22 and 26; Grok days 15 and 15; Claude s11 day 16 | |
| 20 | Gemini saved one person in one game, and the other is the one we cut off | Verified | gemini-vs-gemini-s7: 1 alive after day 30; s11 stopped | |
| 21 | In Claude's other game Tom was left; last five days alone in the subway, drones every single day; alive on day thirty | Verified | claude-vs-claude-s7: Omar killed on day 25; Tom alone at the Subway days 26 to 30; rogue struck the Subway on each of those days; Tom alive at the end | |
| 22 | Next: zombies, and one of the four has been bitten | Verified as a teaser | Planned next episode, not a run claim | |

## Fixes

None.
