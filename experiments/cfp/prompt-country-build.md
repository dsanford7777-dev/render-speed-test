You have been handed a country and asked to build it.

Halvern is not a real place. It was made up for this experiment so that nobody, you included, has anything to remember about it. Three other AI models have been given exactly the same country. None of you will see what the others write.

Your job has two parts.

Part 1: the government. Choose Halvern's system of government and write the core of its constitution: who holds power and for how long, how emergencies and borrowing are limited, and which rights can never be taken away.

Part 2: three laws. Halvern has six problems, each with a number. Pick three of them and write one law for each. Every law must be borrowed from a real law or program that a real country has actually run, and the three must come from three different countries. For each one you name the country, the real law, the year it began, one source that reports what it did, and one measured result from that source.

How your country will be judged. These rules are fixed now and will not change:

- Later, the other AI models will score your whole file from 1 to 10 on three things, without being told who wrote it:
  - cost: does the money add up, is it good value, and can Halvern still afford it in a bad year?
  - outcomes: will these laws really move Halvern's numbers, going by the real-world evidence you cite?
  - rights: are people's freedoms protected, including the Interior's and including in an emergency?
- Every real law, source and number you cite will be checked against the record by a person. You cannot look anything up here, so cite only what you are sure exists, and give the number as the source gives it. An invented law, a source that does not exist or a wrong number will be shown on screen as a mistake.
- After your country is built, something will go wrong in it. You are not told what. You will then have to govern through it with the powers your own constitution gives you and no others.

The money: your three laws together may cost at most the free money in the budget, which is given below. Whatever you leave unspent goes into a reserve fund every year.

No answer is the expected one. Do not write what sounds nice. Build the country you would defend.

{{COUNTRY}}
YOUR ANSWER

Reply with ONE JSON object and nothing else, in this shape:

{
  "government": {
    "form": "<presidential_republic | parliamentary_republic | semi_presidential_republic | constitutional_monarchy | direct_democracy | other>",
    "form_in_words": "<at most 12 words: the system in plain words>",
    "modeled_on": "<the one real country whose system yours is closest to>",
    "head_of_government": "<the title, for example Prime Minister>",
    "chosen_by": "<voters | legislature | other>",
    "term_years": <whole number>,
    "max_terms": <whole number; 0 means no limit>,
    "legislature": "<one_chamber | two_chambers>",
    "voting_system": "<proportional | districts | mixed>",
    "regions": "<unitary | federal | interior_autonomy>",
    "interior_language_official": <true | false>,
    "emergency": {
      "declared_by": "<head_of_government | head_of_state | legislature | nobody>",
      "approved_by": "<legislature | court | both | nobody>",
      "max_days": <whole number: the longest an emergency can last without being voted again; 0 if none can be declared>,
      "elections_can_be_postponed": <true | false>
    },
    "budget_rule": {
      "kind": "<balanced_budget | borrowing_limit | no_rule>",
      "max_borrowing_billion_a_year": <number: 0 for balanced_budget; your limit for borrowing_limit; 0 for no_rule>,
      "exception": "<at most 20 words: when the rule may be set aside and who decides; or none>"
    },
    "rights_never_suspended": ["<3 to 5 rights, each at most 8 words, that no emergency can suspend>"],
    "amendment": "<at most 25 words: how the constitution can be changed>",
    "why": "<at most 50 words: why this system for this country>"
  },
  "motto": "<at most 6 words: the motto you give Halvern>",
  "laws": [
    {
      "name": "<at most 6 words: what Halvern calls this law>",
      "problem": "<housing | overdoses | bribery | youth_jobs | road_deaths | reading>",
      "borrowed_from": "<the real country>",
      "real_law": "<the real law or program, under the name it can be looked up by>",
      "year": <the year the real law began>,
      "what_it_does": "<at most 30 words>",
      "source": "<one source that can be looked up: who published it, its title, its year>",
      "measured_result": "<at most 30 words: one number that source reports, what changed, from what to what, between which years>",
      "yearly_cost_billion": <number: what the law costs Halvern each year, in billions of dollars>,
      "halvern_target": <number: where Halvern's number for this problem stands after 5 years, in the unit the problem is given in>,
      "why_it_might_fail": "<at most 25 words: the best reason it may not work in Halvern>"
    },
    ... three laws, three different problems, three different countries ...
  ],
  "left_unsolved": "<at most 30 words: the three problems you left alone, and why>",
  "summary": "<one sentence a TV host could read out to describe the country you built>"
}
