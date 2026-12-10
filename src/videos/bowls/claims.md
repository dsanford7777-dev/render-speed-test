# "4 AIs rank the conferences": where every claim comes from

Runs `conf-toughest-1` (Claude Haiku 5.5) and `conf-toughest-1b` (GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen):
`experiments/runs/<run>/<model>/try-N.json`, 4 models x 3 tries, one prompt (the same SHA-256 in both runs; `prompt.txt`).
Everything the AIs were given is `experiments/cfp/conf-2026/data-pack.md` (901 games, results only) under the question in
`experiments/cfp/prompt-conference.md`. `python3 experiments/cfp/check_video_conf.py` re-checks every pick, count and
record below against the answer files and the games file (70 checks).

Rule written in `README-conference.md` before the run: the video shows each AI's first answer; tries 2 and 3 are only
counted. All four first answers are valid. A ranking is an AI's opinion from the results, not an official standing.

## Hook and set-up (segments 0 and 1)
- "Every game of the season", "all 901 games", "who played who, and the score": data pack, header and section 4.
- "No polls. No rankings": the prompt ("no polls, no rankings, no playoff selections, no betting odds"); `conference.py`
  refuses to build a pack that holds such words.
- "All 4 gave the same answer": `ranking[0]` is the SEC in all four first answers (and in all 12).
- "We made each one argue against it": prompt field `case_against` ("the best argument from the data AGAINST your number 1").
- "This one came from a viewer": a viewer's comment on the playoff bracket video (youtu.be/RQXshRzJNPw) asked for it.
- "Rank all 10 conferences, toughest to weakest": the prompt. "We asked 3 times ... first answer": the README rule.

## Number 1 (segments 2 and 3)
- "Number 1 on every list: the SEC. 12 answers ... first in all 12": check_video_conf.
- "All 4 pointed at the same number ... 31 and 3": each first answer cites 31-3 (Claude: ranking[0].why and summary; GPT:
  toughest_case; Grok: toughest_case; Gemini: toughest_case). Data pack section 2: SEC 31-3 against FBS teams outside the league.
- "8 and 1 against the ACC, 3 and 1 against the Big 12, 2 and 1 against the Big Ten": data pack section 2.

## Places 2 to 4 (segment 4)
- "Big 12 second, Big Ten third, ACC fourth ... the same top 4, in the same order": the four first answers. (Over all 12
  answers second place is not unanimous: segment 12.)

## The case against (segments 5 to 8), each from `case_against` in try-1.json
- Claude: "The SEC's bottom third was weak, with Vanderbilt, Arkansas and Texas A&M all 4-8 ...". All three are 4-8
  (teams.csv). Its "1-8 or worse in conference play" is wrong for Arkansas (2-7) and is not used.
- Grok: "The Big 12 has the only unbeaten champion, Utah at 13-0, and BYU beat 11-1 Notre Dame." BYU 28, Notre Dame 24 (Oct 17).
- Gemini: "The SEC went 14-0 against FCS opponents and only played 34 FBS non-conference games, while Big 12 champion Utah
  crushed SEC member Arkansas 43-10." The board: 45 outside wins = 14 against FCS + 31 against FBS (data pack section 2).
- GPT: "The SEC's 45-3 outside record, including 31-3 against FBS opponents, is the clearest argument against ranking
  another conference first." That argues for the SEC, which is what the video says.

## Where they split (segments 9 to 12)
- Best top three (`best_at_the_top`, first answers): Claude SEC, Grok SEC, GPT Big 12, Gemini Big 12. Georgia 12-1, Tennessee
  10-2, Texas 10-3 = 32-6 (Claude and Grok name these three; GPT: "combined for 32 wins"). Utah 13-0, Texas Tech 11-2,
  BYU 10-2 = 34-4 (GPT names them; Gemini: "combined for a 34-4 record").
- Deepest (`deepest`, first answers): Claude Big 12, GPT Big Ten, Grok SEC, Gemini SEC. Grok: "No SEC team finished worse
  than 4-8". The SEC's three 4-8 teams are the three Claude's case against names.
- Last place (`ranking[9]`, first answers): GPT, Grok and Gemini the MAC, Claude Conference USA. MAC 7-30 and Conference
  USA 6-24 against FBS teams outside the league (data pack section 2; each AI cites its number).
- "8 of the 12 answers had the Big 12 second. 4 had the Big Ten": check_video_conf (Big Ten second: GPT try 2, Grok try 3,
  Gemini tries 2 and 3).

## Not in the video
- The provider the three other models were called through is not named (channel rule).
- Slips in the answers that are not quoted: Claude try 1 "Texas won a neutral-site title game against Georgia" (Georgia
  won 34-17) and "averaging about 7.6 wins"; GPT try 1 "eight teams at 7-5 or better" for the Big Ten (it is 11).
