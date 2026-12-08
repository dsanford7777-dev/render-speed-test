# "4 AIs pick the Heisman": where every claim comes from

Run `heisman-1` (`experiments/runs/heisman-1/<model>/open-try-N.json` and `finalists-try-N.json`, 4 models x 2 questions
x 3 tries = 24 answers, cost $0.17). Models: `claude-haiku-5-5`, `gpt-6-1-terra`, `grok-4-7`, `gemini-4-hydrogen`.
Which answers count: `experiments/runs/heisman-1/recheck.json` (22 of 24 valid; see "Correction" in
`experiments/cfp/README-heisman.md`). Question 1: `experiments/cfp/prompt-heisman-open.md` with
`experiments/cfp/heisman-2026/data-pack.md`. Question 2: `experiments/cfp/prompt-heisman-finalists.md` with
`experiments/cfp/heisman-2026/finalists-pack.md`. Season numbers: `heisman-2026/players.csv` and `gamelogs.csv`
(ESPN, checked against cfbstats.com; README-heisman.md). `python3 experiments/cfp/check_video_heisman.py` re-checks
every name, count and number below against those files (71 checks).

Rule written in the README before the run: the video shows each AI's first answer; the other two only feed the
"x of y" lines. All eight first answers are valid. Nothing in the video is a real result: the narration's last segment
says the real winner is announced Saturday.

## Hook (segment 0)
- "The Heisman Trophy is handed out Saturday night": Saturday Dec 12 2026, 7 p.m. Eastern, ABC
  (`heisman-2026/finalists.json`, from NCAA.com's Dec 7 2026 finalists article and ESPN story 50717795).
- "The betting favorite is Ohio State receiver Jeremiah Smith": a real-world fact, not from the run. ESPN story
  50717795 (Dec 7 2026: Smith -1800 at DraftKings); Sports Illustrated betting, "2026 Heisman Trophy odds: Jeremiah
  Smith set as unquestioned favorite, Devon Dampier, Darian Mensah in top 3" (seen Dec 8 2026). The AIs were never
  given odds. Check again before upload.
- "We gave 4 AIs nothing but the stats": player statistics and each team's conference and record; both prompts say
  "no polls, no rankings, no betting odds".
- "Not one of them picked him": Smith is first in none of the 24 answers (12 blind top fours, 12 rankings), the two
  thrown-out answers included.

## Set-up (segments 1 to 3)
- "Question 1 is blind ... the season stats of 262 players, and each team's record": `data-pack.md` (262 players in
  `players.csv`; each row's Team cell gives conference and record). "No polls. No rankings. No betting odds. No list of
  finalists": `prompt-heisman-open.md` and README-heisman.md ("What the AIs are given").
- "Name your own top 4": the prompt's `top_four`.
- "Question 2, in a fresh chat: the 4 real finalists, and every game they played": a separate API call that never sees
  question 1 or its answer; `finalists-pack.md` holds the four season lines and 50 games with each opponent's record.
- "We asked each question 3 times. You'll see each AI's first answer": `tries: 3`; the README rule above.
- "The real finalists: Jeremiah Smith, Devon Dampier (Utah QB), Darian Mensah (Miami QB), Gio Lopez (Wake Forest QB)":
  `finalists.json`.

## Question 1, first answers (segments 4 to 7)
- GPT (`gpt-6-1-terra/open-try-1.json`): Dampier, Mensah, Smith, Sheppard. "The only AI to put Smith on its ballot":
  the only first answer with Smith in the top four. Nate Sheppard, Duke running back, 25 touchdowns (`players.csv`:
  21 rushing + 4 receiving); GPT's own line: "25 touchdowns on a 7-5 team".
- Claude (`claude-haiku-5-5/open-try-1.json`): Dampier, Mensah, Stockton, Lopez. Its reason for Dampier: "13-0 record
  ... Forty-five total TDs" (33 passing + 12 rushing in `players.csv`). Gunner Stockton is Georgia's quarterback and
  not a finalist.
- Gemini (`gemini-4-hydrogen/open-try-1.json`): Mensah, Dampier, Lopez, Stockton. Its reason: "his 12 turnovers (nine
  interceptions, three lost fumbles) were three times as many as Mensah's". `players.csv`: Dampier 9 interceptions + 3
  fumbles lost; Mensah 4 + 0.
- Grok (`grok-4-7/open-try-1.json`): Mensah, Fifita (Arizona), Dampier, Stockton, all quarterbacks.
- On the boards, FINALIST / NOT A FINALIST marks compare each name with `finalists.json`.

## Every blind answer (segment 8)
- "2 of Grok's were thrown out for naming the same player twice": `grok-4-7` open tries 2 and 3 name a top-four player
  again under "next two out" (try 2 Mensah, try 3 Fifita); invalid under the check written before the run.
- "That leaves 10 ballots. Stockton is on 7 of them": Claude 3, Gemini 3, Grok 1.
- "Smith, the favorite, is on 3. All 3 are GPT's": GPT tries 1, 2, 3. (Grok's thrown-out try 2 also had him fourth;
  it is not counted.) The page's "GROK: 0 OF 1" is Grok's one valid ballot.

## Question 2 (segments 9 to 11)
- "3 of the 4 picked Devon Dampier": first answers of GPT, Grok, Gemini (`finalists-try-1.json`, `winner`).
- "All 3 named the same game as his best": `best_game` in all three is Dec 4 against Texas Tech. `gamelogs.csv`:
  Big 12 Championship, Utah 34, Texas Tech 33; Dampier 23 of 40 for 401 yards, 4 touchdown passes.
- "Claude picked Darian Mensah. Its case: 36 touchdown passes, and only 4 interceptions":
  `claude-haiku-5-5/finalists-try-1.json`, `winner_case` ("3970 yards, 36 TDs, 4 INTs"); `players.csv` agrees.
  ("only" is the narration's word.) Other sentences of that answer are not quoted.
- "We asked Claude 2 more times. Both times, it said Dampier": `finalists-try-2.json`, `finalists-try-3.json`.
- "Blind, Gemini and Grok had Mensah first. Once they saw the games, both switched to Dampier. Claude went the other
  way": first answers to question 1 against first answers to question 2. (Over all valid answers Dampier is first on 8
  of 10 blind ballots and wins 10 of 12 rankings; the video states the second count in segment 13.)

## Smith (segment 12)
- "94 catches. 1,572 yards. 20 touchdowns": `players.csv`.
- "3 AIs still ranked him last of the 4. All 3 gave the same reason: Ohio State went 8 and 4": first answers of Claude
  ("8-4 team lost four games"), Grok ("8-4 record"), Gemini ("Ohio State's 8-4 record limits his case").
- "Only GPT had him higher. Third": `gpt-6-1-terra/finalists-try-1.json`.

## All 12 answers to question 2 (segment 13)
- "Dampier won 10. Mensah, 2. Smith, 0": Mensah wins in Claude try 1 and Grok try 2.
- "He finished last in 11 of the 12": third once (GPT try 1).

## Close (segment 14)
- "The real winner is announced Saturday night": as in the hook. The two closing questions are questions.

## Not said, on purpose
- No provider is named anywhere (Daniel's rule, Dec 5 2026). Model names appear on the tags.
- No Heisman logo, trophy likeness, team logo, player photo or likeness: a plain gold cup, last names in plain type on
  team colours.
