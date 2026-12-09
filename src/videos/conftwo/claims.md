# "Who's number 2?" (Short): where every claim comes from

Runs `conf-toughest-1` (Claude Haiku 5.5) and `conf-toughest-1b` (GPT-6.1 Terra, Grok 4.7, Gemini 4 Hydrogen), field
`ranking` of each `try-N.json` (12 answers, all valid, one prompt); the file the AIs were given is
`experiments/cfp/conf-2026/data-pack.md`. `python3 experiments/cfp/check_video_conf.py` re-checks every line below.

- "4 AIs agree the SEC was the toughest": the SEC is first in 12 of 12 answers.
- "3 of the 4 changed their answer when we asked again": second place by try: Claude Big 12, Big 12, Big 12; GPT Big 12,
  Big Ten, Big 12; Grok Big 12, Big 12, Big Ten; Gemini Big 12, Big Ten, Big Ten.
- "All 901 games ... no rankings. 3 tries each": the data pack, the prompt, README-conference.md.
- "First try: all 4 said the Big 12": the four try-1.json files.
- "24 and 8 against top-division teams from other conferences": data pack section 2 (Big 12 against FBS teams outside the
  league). "Utah. 13 and 0": teams.csv.
- "GPT switched to the Big Ten once. So did Grok. Gemini switched both times": the table above.
- "31 and 11 by that same measure": data pack section 2 (Big Ten against FBS teams outside the league). "14 of its 18
  teams finished .500 or better": teams.csv (Gemini tries 2 and 3 give this reason). "When the 2 leagues met, the Big Ten
  won 2 of 3": data pack section 2 (Iowa 16 Iowa State 13; Northwestern 41 Colorado 7; Oklahoma State 39 Oregon 31).
- "Only Claude never moved ... one number pads the Big Ten's record: 11 and 1 against the MAC": claude-haiku-5-5
  try-1.json, ranking[2].why: "Outside record 43-11 but 11-1 vs MAC pads it".
- "Final count: Big 12, 8. Big Ten, 4": the table above.
