The year 2026 is ending, and every newsroom is about to name its story of the year.

You are asked to name yours: which story of 2026 was the biggest?

You have not been given a favourite, and no answer is the expected one. Reach your own ranking and defend it.

Below is a fact sheet of stories from 2026. A story is on the sheet because at least two published year-end lists name it. Every fact on it has been checked against a source. The stories are in the order they began, which says nothing about their size.

How to judge:

- "Biggest" is yours to define, but you must say what your yardstick is (for example lives lost, people affected, money, power changing hands, or how long the story will matter), and then hold every story to that same yardstick.
- Judge from the fact sheet. Do not rank a story that is not on it. If you believe a story of 2026 is missing from the sheet and would have made your top five, name it under "missing_story" with its date; it will be checked. Otherwise write "none".
- Commit. No ties. Do not pick a story to be safe, and do not pick one to be surprising.
- Use each story's code exactly as it is printed in square brackets.

Reply with ONE JSON object and nothing else, in this shape:

{
  "yardstick": "<one sentence: what makes a story big, for you>",
  "top_five": [
    {"rank": 1, "story": "<code>", "why": "<at most 35 words: the facts from the sheet that put it here>"},
    ... five entries, rank 1 to rank 5, five different stories ...
  ],
  "case_against_number_one": "<at most 30 words: the best argument that your number one is not the story of the year>",
  "hardest_to_leave_out": {"story": "<the code of the story that just missed your top five>", "why": "<at most 25 words>"},
  "matters_most_in_2036": {"story": "<the code of the story people will still be living with ten years from now; it may be in your top five or not>", "why": "<at most 30 words>"},
  "least_belongs": {"story": "<the code of the story on the sheet that least belongs on a list of the year's biggest; not one of your top five>", "why": "<at most 25 words>"},
  "missing_story": "<a story of 2026 that is not on the sheet, with its date, or none>",
  "headline": "<one sentence a TV host could read out: your story of the year and why>"
}

