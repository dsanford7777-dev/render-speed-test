# Short "0-12 to 6-6, and the AIs ranked him last": where every claim comes from

Same run and files as the episode (`src/videos/coach/claims.md`): run `coach-1`, `experiments/cfp/coach-2026/`.
`python3 experiments/cfp/check_video_coach.py` covers every line below. The coach is Joe Harasymiak (UMass, "Massachusetts"
in the data pack); his name is shown, never spoken.

- "This coach went 0 and 12 last year. This year? 6 and 6": data pack, 2025 and 2026 records.
- "He's a real finalist for coach of the year": FWAA release of December 8, 2026 (`finalists.json`).
- "We asked 4 AIs to rank all 11 finalists": question 2 (`prompt-coach-finalists.md`).
- "3 of them put him dead last": place 11 in the first answers of Claude, Grok and Gemini; GPT has him ninth.
- "Claude called it a big turnaround, but pointed at his record in his own conference: 3 and 5": Claude, finalists
  try 1, `ranking[10].why` ("big turnaround ... 3-5 conference"); data pack: conference 3-5. Claude's count of his MAC
  losses in the same line is wrong and is not quoted.
- "GPT called the jump enormous. And still ranked him ninth": GPT, finalists try 1, the `why` of place 9.
- "Number 1 on all 4 lists? Morgan Scalley. Utah. 13 and 0 in his first season": the four rankings; data pack.
- "We also asked each AI, with no list of finalists, for its own top 5, from all 138 head coaches. 3 tries each. 12
  answers. The UMass coach was in none of them": question 1, `open-try-1..3.json` x 4: neither "Harasymiak" nor
  "UMass" nor "Massachusetts" is anywhere in the 12 replies (top five, next two out, or the text). One of the 12 (Grok,
  try 3) is not a valid answer; it does not name him either.
- "On another try, Claude moved him from last to fourth": Claude, finalists try 3 (valid): place 4. Board "CLAUDE,
  ANOTHER TRY" is that ranking, place by place.
- "The real winner is announced December 17th": the FWAA release.
