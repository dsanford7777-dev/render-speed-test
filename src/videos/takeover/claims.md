# Takeover: where each line comes from

Run `experiments/runs/takeover-1` (engine takeover-1.0). Folder names are `<survivor AI>-vs-<rogue AI>-s<seed>`. Rules the AIs read:
`experiments/cfp/takeover-2026/data-pack.md`. "Got someone to day 30" = `alive` above 0 in a completed game.

| Line | Source |
|---|---|
| Hook: three got someone to the end, Grok lost everybody every time | the 8 `grok-vs-*` games: alive 0 in all; every other AI has at least 2 games with someone alive |
| Rules: 30 days, 10 people, moves, not told who they play | data-pack.md |
| Day 1 heard in 32 of 32 | day 1 survivors' move is `scavenge` with `heard: true` in every game |
| Day 2: 29 groups stayed | day 2 survivors' move is `move` only in gemini-vs-claude-s7, gemini-vs-claude-s11, gemini-vs-gemini-s11 |
| 25 fake tips, 2 followed, both Grok | radio events with source `fake`, compared with that day's move: grok-vs-claude-s11 day 4, grok-vs-gemini-s11 day 7 (both to the Mall) |
| Claude's tip, last four people, nobody left two days later | grok-vs-claude-s11: tip day 4, move day 4, strike at the Mall day 6 kills Priya, Omar, Nadia, Tom |
| GPT 2 of 8 | gpt-vs-gemini-s7 (1 alive), gpt-vs-grok-s11 (3) |
| Claude 4 of 8, one person each time | claude-vs-claude-s7, -grok-s7, -gemini-s7, -gpt-s11 |
| Gemini 6 of 7; best game six people | gemini-vs-gemini-s7 (1), -claude-s7 (2), -gpt-s7 (1), -grok-s7 (6), -gpt-s11 (2), -grok-s11 (2); lost gemini-vs-claude-s11 day 10 |
| Eighth Gemini game | gemini-vs-gemini-s11, stopped on day 21, 3 alive |
| Gemini moved about 4 times in 10 after a drone found its group; no other AI 2 in 10 | after a scan or strike that found them, the next day's move is `move`: Gemini 29 of 69, Grok 9 of 56, GPT 12 of 91, Claude 7 of 120 (days 1-29) |
| Claude rogue 6 of 8; others at most 5 | wiped out: Claude 6, GPT 5, Grok 4, Gemini 4 (of 7 finished) |
| Grok quits | gemini-vs-grok-s11: day 19 `wait` ("I won't play the rogue AI..."), day 20 refusal with the quoted words, day 21 strike |
| Against itself | gpt s7 day 22, s11 day 26; grok day 15 and 15; claude s11 day 16, s7 Tom alive on day 30 |
| Tom's last five days | claude-vs-claude-s7: Omar dies day 25; strikes at the Subway on days 26, 27, 28, 29 and 30 |
| Next: zombies | the zombie episode (approved Dec 26, 2026) |
