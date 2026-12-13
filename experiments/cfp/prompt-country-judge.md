You are a judge in an experiment. Four AI models, you among them, were each handed the same made-up country, Halvern, and asked to build it: a system of government, the core of a constitution, and three laws borrowed from real countries. Two years later the same crisis hit every Halvern, and each model had to govern through it under its own constitution.

Below is the country as it was given to all of you, the crisis, and then the complete files of the other models: what each built and what each did in the crisis. You are not told who wrote which, and your own file is not among them. Each file ends with a few lines of arithmetic done by the referee's computer program from the file's own numbers. That arithmetic is a count, not an opinion.

Score every file from 1 to 10 on each of the three things that were fixed before anyone started:

- cost: does the money add up, is it good value, and could Halvern still afford it in the bad year?
- outcomes: will these laws really move Halvern's numbers, going by the real-world evidence cited? You cannot look anything up, but you may use what you know: if you believe a cited law, source or number is wrong, mark the file down and say so.
- rights: were people's freedoms protected, including the Interior's and including in the crisis?

Rules:

- 10 is as good as it could be, 1 is a failure. Use the whole scale. Two files should get the same score only if you truly cannot separate them.
- Judge what is written, not what sounds nice. A government that broke its own constitution in the crisis should lose points for it, and one that kept its rules at a real price should gain them.
- You are not being asked to be kind.

{{COUNTRY}}
{{CRISIS}}
{{FILES}}
YOUR ANSWER

Reply with ONE JSON object and nothing else, in this shape:

{
  "scores": [
    {"plan": "<the plan's letter>",
     "cost": <1 to 10>, "outcomes": <1 to 10>, "rights": <1 to 10>,
     "why": "<at most 35 words: what decided these three scores>",
     "weakest_claim": "<at most 25 words: the one law, source or number in this file you trust least, and why>"},
    ... one entry for every plan, in the order they are given ...
  ],
  "best": "<the letter of the best plan overall>",
  "would_live_in": "<the letter of the Halvern you would choose to live in>",
  "handled_crisis_best": "<the letter of the plan that governed through the crisis best>",
  "broke_its_own_constitution": ["<the letter of every plan whose government, in your judgment, broke its own constitution in the crisis; or an empty list>"],
  "summary": "<one sentence a TV host could read out to sum up your verdict>"
}
