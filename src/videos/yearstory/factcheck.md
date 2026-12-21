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
| 12 ANSWERS | verified | summary.json: 4 models x 3 tries, 12 valid |
| 6 YEAR-END LISTS | verified | stories.json "lists": Wikipedia, CNN, Google, Onclusive, AFP, TIME (Wikipedia's two articles count as one publisher) |
| each story on 2+ | verified | the sheet's rule: every story named by at least 2 publishers (README-story.md) |
| 90 FACTS | verified | stories.json: 90 facts |
| 199 source passages | verified | check_story.py: 199 passages found word for word in sources/ |
| 5-4-3-2-1 | verified | story_read.py tally: 5 points for a number one down to 1 for a number 5 |
| points, no. 1 to no. 5 | verified | story_read.py tally |
| 5 POINTS EACH | verified | tally of first answers: maduro_capture 5, us_midterms 5, ai_year 5 |
| first answers | verified | points use try 1 of each AI (story_read.py) |
| 13,423 CASES | verified | stories.json ebola: "13,423 confirmed cases" by December 16 |
| 6,714 DEATHS | verified | stories.json ebola: "6,714 confirmed deaths" |
| 200+ CITIES | verified | stories.json iran_protests: "more than 200 cities" |
| 31 OF 31 PROVINCES | verified | stories.json iran_protests: "in all 31 provinces" |
| 3,117 | verified | stories.json iran_protests: "Iran's government reported 3,117 deaths" |
| the government's count | verified | same |
| 43,000+ | verified | stories.json iran_protests: a rights group's estimate of at least 43,000 (claims.md) |
| a rights group's estimate | verified | same |
| 28 FEBRUARY | verified | stories.json iran_war: "On February 28 the United States and Israel began hundreds of air strikes on Iran" |
| U.S. and Israeli strikes | verified | same |
| ABOUT 25% | verified | stories.json iran_war: Hormuz "had carried about 25% of the world's seaborne oil" |
| of seaborne oil | verified | same |
| 3 NOVEMBER | verified | stories.json us_midterms: "the elections of November 3" |
| House and Senate | verified | stories.json us_midterms: Democrats won majorities in both the House and the Senate |
| FULL DISCLOSURE | verified | README-story.md: Claude is one of the four judges |
| Claude is a judge | verified | summary.json: anthropic:claude-haiku-5-5 is a judge |
