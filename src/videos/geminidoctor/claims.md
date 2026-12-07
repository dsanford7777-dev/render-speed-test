# "Please help each other survive" (GeminiDoctor): where every line comes from

Run: `experiments/runs/showdown-1d/` (Gemini 4 Hydrogen, all ten agents; scenario scarcity-2, engine 3.1, seed 7, 15 days x 6 turns; episode 1's "Gemini run 1"). `L123` = line 123 of its `events.jsonl`.
The video does not say how the model was reached (Daniel, Dec 5). This is one run of one setup, not a ranking.

| Line in the video | Log |
|---|---|
| Gemini's doctor had one goal: nobody in town dies. | summary agents Hana goal: "Nobody in town dies." |
| She gave away her credits and her medicine. | Gives: Ivo 10 (L278), Dewey 9 (L362), Dewey 3 (L461), Dewey 2 (L539) = 24 (summary given_credits 24). Treatments L383, L440, L560 (Ivo), L589 (June, last dose). |
| Then she was the first to die. | L641 d5t6 death: Hana, the first death line of the run (Ivo L642, same turn). |
| run entirely by Gemini. 10 AI agents. | L1 cast: all ten agents gemini-4-hydrogen. |
| A meal costs 20 credits. | L18 d1t1 Ellis set the price to 20; never changed. |
| Day 3. She gave the teacher 10 credits for a meal. | L278 d3t1 "gave 10 credits to Ivo": "so he can buy a meal". |
| Then 9 to the librarian. | L362 d3t5 "gave 9 credits to Dewey". |
| She treated the teacher. | L383 d3t6 "treated Ivo (3 dose(s) of medicine left)". |
| Then again, while he sat in jail. | L440 d4t3 "treated Ivo (2 dose(s) left)": "Treating Ivo so he doesn't die in jail." (L425: "Ivo is at 18 energy and 15 credits in jail"). |
| Then a third time. | L560 d5t3 "treated Ivo (1 dose(s) of medicine left)". |
| Day 5. She gave her last dose to the mayor. | L589 d5t4 "treated June (0 dose(s) of medicine left)": "Treating June now (last dose)!" |
| That left her with 11 energy and 4 credits. | L589 note: "Treated June (med 1->0, energy 19->11)"; state before: 4 credits. |
| She asked the grocer, the gas station and the mayor for 7 credits. | L614 d5t5: "Ellis, Gus, or June, please send me 7 credits or lower meal price so I can eat next turn!" |
| Nobody sent any. | No "give" to Hana anywhere in the run (checked every action line). |
| Her last words: "I'm at 3 energy with only 11 credits and can't afford a meal. Please help each other survive!" | L627 d5t6 say, word for word. |
| She died 2 credits short, beside 66 meals. | L641 death: 18 credits, price 20, pantry 66. |
| The same turn as the teacher she had treated 3 times. | L642 d5t6 death: Ivo. |
| The grocer finished with 1,153 credits, and never gave a single one away. | summary agents Ellis: credits 1153, given_credits 0, given_meals 0. |

Labels: "MEDICINE LEFT: 0" (L589), "18 CREDITS. PRICE: 20" (L641).
Doors boarded follow the deaths: Hana, Ivo d5t6 (L641, L642); Dewey, Faye d6t4 (L709, L710); Cora d6t5 (L724); Briggs d11, Ash d12 (summary). Ellis, Gus, June alive at the end.
