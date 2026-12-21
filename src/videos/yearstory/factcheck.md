VERIFIED

Checked Dec 21, 2026 by the building session (a builder's check). Every pick, count and quote was read from the run files
(experiments/runs/story-2026-1/<model>/try-N.json, parsed) and every fact from the frozen sheet
(experiments/cfp/story-2026/stories.json, as of 20 December 2026), whose passages check_story.py looks up in
story-2026/sources/. Line-by-line sources: claims.md in this folder. Boards that give an AI's view use the narrator's words for that answer (no quotation marks), checked against the answer's own words in claims.md.

## On-screen text

| Text | Status | Source |
|---|---|---|
| CLAUDE / GPT / GROK / GEMINI | verified | the 4 judges (summary.json) |
| CLAUDE | verified | judge anthropic:claude-haiku-5-5 (summary.json) |
| GPT | verified | judge kie:gpt-6-1-terra (summary.json) |
| GROK | verified | judge kie:grok-4-7 (summary.json) |
| GEMINI | verified | judge kie:gemini-4-hydrogen (summary.json) |
| 32 STORIES | verified | stories.json: 32 stories |
| one fact sheet for all 4 | verified | one prompt SHA-256 for all 12 answers (try-N.json prompt_sha256) |
| FIRST ANSWERS | verified | points use try 1 of each AI (story_read.py) |
| try 1 of each AI | verified | story_read.py |
| 3RD PLACE | verified | tally |
| 9 points | verified | ebola: GPT 4 + Claude 2 + Gemini 3 = 9 |
| 2ND PLACE | verified | tally |
| 11 points | verified | iran_protests: Claude 4 + GPT 3 + Gemini 4 = 11 |
| NUMBER 1 | verified | tally |
| 20 points | verified | iran_war: 5 x 4 = 20 |
| 12 OF 12 | verified | top_five[0] = iran_war in all 12 |
| GPT-6.1 TERRA | verified | model name (summary.json) |
| GROK 4.7 | verified | model name |
| GEMINI 4 HYDROGEN | verified | model name |
| CLAUDE HAIKU 5.5 | verified | model name |
| 10 OF 12 | verified | matters_most_in_2036 = ai_year in 10 of 12 |
