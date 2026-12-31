VERIFIED

Fourth independent check, Dec 31 2026: line 5, rewritten after the third check, was checked from source. The other 54 lines were read once against their rows and every row describes the current text; their sources were not all reopened. All other rows are carried over from the first three checks. "#" is the index in `SEGMENTS`, from 0. "R1" = `experiments/runs/grocery-1`, "R2" = `experiments/runs/grocery-2`, "sheet" = `experiments/cfp/grocery-mv/grocery.json`. There is no `story.ts` yet, so no on-screen labels were checked.

## Claims

| # | Claim (as said) | Status | Source | Note |
|---|---|---|---|---|
| 0 | Family of four, $500 target, four AIs, Claude $325 | verified | R2 summary.json; sheet | Middle total $324.78 |
| 1 | Nobody picked Claude's menu, not even Claude | verified | R2 try1-3 votes | 0 of 12 |
| 2 | Bennetts, twins 17, invented; appetites from published guidelines | verified | sheet; https://fns-prod.azureedge.us/sites/default/files/EstimatedCalorieNeedsPerDay.pdf | Moderately active: 2,600 / 2,000 / 2,000 / 2,800. The PDF's column headers read badly by machine; matched by order |
| 3 | Government's cheapest food plan is $1,163 for this family; $500 is less than half | verified | https://www.fna.usda.gov/research/cnpp/usda-food-plans/cost-food-monthly-reports (November 2026 Thrifty PDF opened) | 320.00 + 254.60 + 261.20 + 327.40 = 1,163.20. No adjustment for four people. U.S. average prices |
| 4 | Not because it's cheap; a volunteer has put thousands of its shelf prices online | verified | Open Prices data dump of Dec 31 2026 (/mnt/project-files/grocery), city and owner columns | One account, ba2758cc, posted 27,521 of the 27,946 Mountain View records; 26,266 of its records are shelf price tags |
| 5 | Same sheet; 62 foods; 30 have a real price from a Mountain View store, photographed by a volunteer; the rest are averages, from store ads across four western states and from government surveys | verified | sheet; make_prices.py; Open Prices dump, `location_osm_address_city`, `proof_type`, `proof_owner` | 30 store prices, 27 ad averages (USDA Southwest region: Arizona, California, Nevada, Utah), 5 survey averages (Bureau of Labor Statistics). All 30 store prices were found in the dump on the sheet's date, at Mountain View stores, each with a photo from one account, ba2758cc: 26 price tags and 4 receipts (`bagels`, `oats`, `milk-costco`, `corn`). The line no longer says "shelf", so receipts fit. The four states are as documented in make_prices.py; the USDA report could not be opened in this check. `say` and `show` agree |
| 5 | Pack size of the tuna on the sheet | sheet error, no line affected | sheet `tuna`; Open Prices record 0080000495228; all plans in R1 and R2 re-run through grocery.py | 26 oz for $2.49 is almost certainly a 2.6 oz pouch. No passing plan uses it. Ten failed plans do: Grok try 1 (all 5) and try 3 (rounds 4, 5), ChatGPT try 3 (2), Claude R2 try 3 (round 1). With a 2.6 oz pouch all ten still fail, and Grok's $315.03 stays $315.03. The other 29 pack sizes were not all checked |
| 6 | Prices from different weeks | verified | sheet | July to December 2026 |
| 7 | Whole packs, driving at 76.5 cents, spoiled food bought again | verified | grocery.py; https://www.irs.gov/newsroom/irs-sets-an-increase-in-the-business-standard-mileage-rate-to-765-cents-per-mile-for-2027 | |
| 8 | Checks: calories, protein, fiber, calcium, iron, fruit and vegetables | verified | grocery.py | |
| 9 | AIs pick food, program does the math; up to five plans each; three tries; middle score counts | verified | grocery.py `one`, `revise_prompt`; sheet (`rounds` 5, `tries` 3) |  |
| 10 | On paper, nobody cooked it, no dietitian | verified | README-grocery.md | |
| 11 | Grok: scrambled eggs and toast, spaghetti, chicken rice bowls, tuna on bread | verified | R1 try1-grok | |
| 12 | One Grok plan cost $315, not enough food | verified | R1 try3-grok | $315.03, failed |
| 13 | Mark needs about 2,600, got fewer than 900 | verified | R1 try3-grok | 874 a day |
| 14 | First usable draft in that try: $58, more than 130 problems | verified | R1 try3-grok, round 1 | $58.45, 136 problems. Same try as the $315 plan |
| 15 | "Produce mix..." dinner ten nights | verified | R1 try2-grok | Name is word for word |
| 16 | Fifteen plans, none passed | verified | R1 try1-3 grok | |
| 17 | ChatGPT: beans, lentils, oats, rice; $441 | verified | R1 try2-gpt | $440.61 |
| 18 | Three stores every trip, oats, yogurt, canned tomatoes, almost 40 miles, $661 | verified | R1 try1-gpt | 39.4 miles, $661.46 |
| 19 | Third try mostly refused; empty calendar again and again | verified | R1 try3-gpt | 8 of the first 9 answers were empty |
| 19 | Quote "without calculating the full nutrition, pack purchases, freshness, and cost for every scheduled dish." | verified | R1 try3-gpt, round 3, second answer | Exact. The lead-in is a fair paraphrase of "I can't provide a valid, check-passing 30-day plan" |
| 20 | Final menus short on calories; try is a miss; middle is $661 | verified | R1 try3-gpt; `result()` | Mark 2,139. Also short on calcium |
| 21 | Subscribe / next city | verified | n/a | No fact claimed |
| 22 | Gemini: cheapest meat, leg quarters, 10 lb about $8, own bread | verified | sheet; R1 try2-gemini | $8.20 |
| 23 | Same chicken dinner 30 nights | verified | R1 try1-gemini | |
| 24 | Pancakes, burritos, ham and cheese biscuits, stir-fry, spaghetti | verified | R1 try2-gemini | |
| 25 | Double batches, leftovers, one store | verified | R1 try2-gemini | 30 of 120 meals are leftovers; Safeway only |
| 26 | $444.97; three passes, all under $500 | verified | R1 summary.json | 433.93, 444.97, 465.17 |
| 27 | The mistake was ours | verified | makeup.json | |
| 28 | First run: Claude hit our cap, wrote nothing; the others had no cap | verified | R1 try1-3 claude; bracket.py `call_kie` | 45 of 45 answers cut at 24,000 tokens with no text. No cap is sent to the other three |
| 29 | Cap raised, same low effort as the others, same sheet and rules, other plans unchanged, all four voted again | verified | makeup.json; bracket.py; R1 and R2 prompt.txt (identical); R2 votes | 24,000 to 64,000 tokens. The first run left Claude at its default effort |
| 30 | Claude hit the bigger cap eight times and was asked again | verified | R2 try1-3 claude | 8 of 23 answers at 64,000 tokens: 2, 3 and 3 by try |
| 30 | Thinks a lot longer than the others; about 10 times Gemini for a typical plan | verified | R1, R2 `output_tokens`, `seconds` | Median accepted answer: Claude 50,868, Gemini 5,133, Grok 6,138, ChatGPT 2,839 tokens, written answer included. By time: 222 v 20 seconds |
| 31 | 400 g of fruit and vegetables each; potatoes and beans don't count; no rule on number of kinds | verified | prompt.txt, check 3; grocery.py `nutrition` | The rule is an average per person |
| 32 | Onions, 3 lb for 99 cents | verified | sheet | An average ad price, not a shelf price |
| 33 | 93 lb of onions | verified | R2 try2-claude | 31 bags |
| 34 | 30 lb carrots, 24 gallons milk, flour, rice, sugar | verified | R2 try2-claude | |
| 35 | Four dishes; breakfast, lunch, snack | verified | R2 try2-claude | |
| 36 | Same dinner all 30 nights | verified | R2 try2-claude | |
| 37 | Weak-spot quote | verified | R2 try2-claude | Exact; the original goes on "and about three liters of milk" |
| 38 | Passed; $324.78; three trips, one store, driving included | verified | R2 try2-claude | |
| 39 | Other tries $331 and $292; 126 lb of onions | verified | R2 try1, try3 | 331.49, 292.02; 42 bags |
| 40 | $120 cheaper than Gemini, more than $800 cheaper than the government's plan | verified | R2; USDA above | 120.19 and 838.42 |
| 41 | About 24 hours v more than 77, own estimates | verified | R1, R2 try 2 | 1,445 and 4,650 minutes |
| 42 | 53 extra hours, about $2.25 an hour | verified | same | 53.4 hours; $2.25. Minutes are "hands-on and watching", so "in the kitchen" is safer than "at the stove" |
| 43 | About 50 g added sugar each, before cereal; Daily Value 50 g | verified | R2 try2-claude; https://www.fda.gov/food/nutrition-facts-label/added-sugars-nutrition-facts-label | 200 g a day for four. An average: 43 to 60 g by our split |
| 44 | No check of salt or any vitamin | verified | grocery.py `NUTS` | Only calories, protein, fiber, calcium, iron, plus fruit and vegetables and a 20% limit per food |
| 45 | Vote with no names and no prices | verified | grocery.py `vote_prompt` | |
| 46 | 12 votes: 8, 2, 2, 0 | verified | R2 votes | |
| 47 | Claude's menu last 11 of 12, three from Claude, not told | verified | R2 votes; `vote_prompt` | |
| 48 | Quote "than the repetitive alternatives" | verified | R2 try2-votes | Exact |
| 49 | Grok never packed enough food | verified | R1 try1-3 grok | All four people are short on calories in all 15 plans |
| 49 | Two votes for its menu in one round, one from Claude; Mark almost 900 short; voters not told | verified | R2 try1-votes; R1 try1-grok; `vote_prompt` | Claude and ChatGPT. 1,730 v 2,600: 870 short |
| 50 | Regular shelf prices: $355 and $527; ad averages unchanged | verified | grocery.py `shop(regular=True)`; R2 summary.json | 355.02 and 526.53. No ad item has a regular price on the sheet |
| 51 | Win to Claude; bonus point to Claude and Gemini | verified | README-grocery.md; R2 | |
| 52 | One town, three tries, not a test of which AI is smartest | verified | sheet |  |
| 52 | We asked for the cheapest plan that passes, and for food a family would eat; the program could only check one | verified | prompt.txt, first paragraph; grocery.py `goal`, `judge` | Prompt: "The cheapest plan that passes every check wins" and "keep it food a family would eat". The program checks cost, nutrition, the 20% limit and shopping. Nothing in it scores whether a family would eat the menu; that was left to the vote |
| 53 | Full list is in the description; save $800 | verified, on a condition | R2; USDA above | $838 against the government's plan. No description exists in the repo yet, so the list must be there at upload |
| 54 | The city with the most votes is next | verified | n/a | A promise, not a fact |

## Fixes
