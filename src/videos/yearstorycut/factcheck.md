VERIFIED

Checked Dec 21, 2026 by the building session (a builder's check). Every pick, count and quote was read from the run files
(experiments/runs/story-2026-1/<model>/try-N.json, parsed) and every fact from the frozen sheet
(experiments/cfp/story-2026/stories.json, as of 20 December 2026), whose passages check_story.py looks up in
story-2026/sources/. Line-by-line sources: claims.md in this folder. Boards that give an AI's view use the narrator's words for that answer (no quotation marks), checked against the answer's own words in claims.md.

## On-screen text

| Text | Status | Source |
|---|---|---|
| 6 YEAR-END LISTS | verified | stories.json "lists": Wikipedia, CNN, Google, Onclusive, AFP, TIME (Wikipedia's two articles count as one publisher) |
| each story on 2+ | verified | the sheet's rule: every story named by at least 2 publishers (README-story.md) |
| CLAUDE | verified | judge anthropic:claude-haiku-5-5 (summary.json) |
| GPT | verified | judge kie:gpt-6-1-terra (summary.json) |
| GROK | verified | judge kie:grok-4-7 (summary.json) |
| GEMINI | verified | judge kie:gemini-4-hydrogen (summary.json) |
| CLAUDE / GPT / GROK / GEMINI | verified | the 4 judges (summary.json) |
| GEMINI 4 HYDROGEN | verified | model name |
| 3 OF 3 | verified | Gemini least_belongs knicks_title, tries 1-3 |
| CLAUDE HAIKU 5.5 | verified | model name |
| 2 OF 3 | verified | Claude least_belongs gta_vi, tries 1-2 |
| FIRST ANSWERS | verified | points use try 1 of each AI (story_read.py) |
| GPT and Grok | verified | chuck_norris in try 1 of GPT and Grok |
| GPT-6.1 TERRA | verified | model name (summary.json) |
| GROK 4.7 | verified | model name |
| try 1 of each AI | verified | story_read.py: first answers = try 1 |
| answer 1 of 3 from each AI | verified | story_read.py: first answers = try 1 of 3 |
| 32 STORIES | verified | stories.json: 32 stories |
