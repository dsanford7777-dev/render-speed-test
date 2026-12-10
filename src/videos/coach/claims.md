# "4 AIs pick the coach of the year": where every claim comes from

Run `coach-1` (Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen): `experiments/runs/coach-1/<model>/open-try-N.json`
and `finalists-try-N.json`, 4 models x 2 questions x 3 tries, each a fresh call. What the AIs were given:
`experiments/cfp/coach-2026/data-pack.md` (question 1: 138 head coaches, 2026 / 2025 / 2024 records, 901 games) and
`finalists-pack.md` (question 2: the 11 finalists), under `prompt-coach-open.md` and `prompt-coach-finalists.md`.
The finalists are the Football Writers Association of America's release of December 8, 2026 (`coach-2026/finalists.json`,
copy of the release in `coach-2026/sources/`). `python3 experiments/cfp/check_video_coach.py` re-checks every pick,
place, record and quote below against the answer files and the pack (77 checks).

Rule written in `README-coach.md` before the run: the video shows each AI's first answer; tries 2 and 3 are only counted.
All eight first answers are valid. Two of the other 16 are not (Claude, finalists, try 2: a broken reply full of the word
"placeholder"; Grok, blind, try 3: one coach listed twice); neither is shown or quoted. A ranking is an AI's opinion from
the records, not the award.

## Hook and set-up (segments 0 and 1)
- "We asked 4 AIs. Twice. First, with no names to pick from. Then, with the 11 real finalists": the two prompts.
- "All 4 landed on the same coach": `winner` is Morgan Scalley in all four first answers to question 2.
- "3 of them found the same problem with him": `case_against` of Claude, GPT and Gemini (segment 7).
- "The same file: all 138 head coaches in the top division. This season's record, the 2 seasons before it, and every
  game": data pack, header and sections 1 and 2 (138 FBS teams, 901 games).
- "No polls. No rankings": prompt ("no polls, no rankings, no preseason predictions, no award lists, no betting odds");
  `coach.py` refuses to build a pack that holds such words. Board "NOT IN THE FILE" lists four of those five.
- "Name your top 5": prompt field `top_five`. "We asked 3 times ... first answer": the README rule.

## Question 1, the blind top fives (segments 2 to 4)
- "Claude, Grok, and Gemini all put the same name first. Morgan Scalley": `top_five[0]` of their first answers.
- "Utah. His first season in charge. 13 and 0. The only unbeaten team in the file": data pack section 1 (New in 2026 =
  yes; 13-0; no other team has 0 losses).
- "GPT went another way. Jake Dickert. Wake Forest": GPT's `top_five[0]`. "4 and 8 two years ago. 12 and 1 this year":
  data pack (2024: 4-8; 2026: 12-1; 2025 was 9-4, not said). "Champions of the ACC": Wake Forest's last game, the
  conference title game, a 34-31 win over Miami.
- "5 coaches who are not real finalists": the 20 places in the four first top fives hold 5 names outside the 11
  (Chadwell, Morris, Jacobs, Polasek, Cignetti). "Chadwell, Liberty: 4 and 8 to 11 and 2", "Morris, Oklahoma State:
  1 and 11 to 8 and 4": data pack, 2025 and 2026 records.
- "6 of the 11 real finalists made no AI's top 5": Danielson, Eck, Ferentz, Harasymiak, Heupel, McGuire.
- Top-five boards: FINALIST / NOT A FINALIST marks compare each name with `finalists.json`.

## Question 2, the 11 finalists (segments 5 to 9)
- "A fresh start": every call is a new conversation (`coach.py`). "The 11 finalists for the Eddie Robinson Coach of the
  Year award": the FWAA release. "Rank all 11. Pick a winner. Then argue against your own pick": prompt fields
  `ranking`, `winner`, `case_against`.
- "All 4 put Morgan Scalley first. All 4 put Jake Dickert second": `ranking` of the four first answers. The ranking
  boards are those four rankings, place by place.
- "Its reason: perfection and a conference championship carried the most weight": GPT, finalists try 1, `summary`
  (its exact words).
- "Claude, GPT, and Gemini all said the same thing. Scalley took over a team that had just gone 11 and 2": each
  `case_against` cites Utah's 11-2 in 2025 (data pack: 11-2).
- "Grok said that even at 13 and 0, he needed a one-point win in the title game. 34, 33, over Texas Tech": Grok's
  `case_against`; data pack: Utah's last game, 34-33 over Texas Tech at a neutral site.
- "Third place? 3 AIs said Kirby Smart. Georgia. 12 and 1, and champions of the SEC": place 3 for Claude, Grok,
  Gemini; data pack (12-1; last game a neutral-site win over an SEC team in the title game).
- "GPT said Bob Chesney. UCLA. 3 and 9 last year. 10 and 3 in his first season": GPT's place 3; data pack.
- "Last of the 11? 3 AIs said the coach at UMass. 0 and 12 last year. 6 and 6 this year": place 11 for Claude, Grok,
  Gemini is Joe Harasymiak (shown on the plate, not spoken); data pack row "Massachusetts".
- "GPT put Boise State's Spencer Danielson last. Grok had Danielson fourth": their rankings.

## Close (segment 10)
- "4 AIs, 8 answers, and only 2 names ever came first": the eight first answers: Scalley 7, Dickert 1. (It also holds
  in all 22 valid answers: Scalley 18, Dickert 4.)
- "The real winner is announced December 17th": the FWAA release.

## Sponsor spot
- Healthcare Ready, in the narrator's own voice before segment 6, with no cut-away: "Before we reveal the results, this
  video is brought to you by Healthcare Ready, an AI tutor for nursing, NP, PA and pharmacy exams." The sponsor's flyer
  (logo, tagline, QR code, address) is pinned over the question-2 board while the line plays. Nothing in the video,
  description or comments says who owns it. YouTube's "Includes paid promotion" box is ticked.

## Pictures (new look, Dec 10 2026)
- Drawn on the football set (shared/footballSet.ts), not in the town. The four AIs are hosts at the analyst desk, each
  holding a plate with its own name. Each coach stands on the far sideline in his team's colours with a loose look
  (shared/people.ts: hair, skin tone, build, cap or visor; never a close likeness) and holds a plate with his last name,
  team and record; the stadium (end zones, banners, crowd) wears his team. No school logo is copied: a block letter or
  initials only. The pictures are illustrations: no game, stadium or meeting shown is a real event.
- Brand spots in the background (a Healthcare Ready wall board behind midfield, a Four Pines Digital van by the lot), never narrated, captioned or named in the title or description; nothing
  says who owns them. YouTube's "Includes paid promotion" box is ticked (the sponsor spot needs it as well).

## Not said, on purpose
- Nothing about polls, the playoff or the betting market; no model's provider.
- Three slips in the answers are not quoted: Claude's "four losses to MAC teams" (the pack shows five), GPT's "five
  wins against teams with losing records" (four, plus two FCS teams), and Claude's try-3 "biggest jump in the field".
