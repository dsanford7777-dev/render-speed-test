# The $500 grocery month (16:9): where every line comes from

Runs: `experiments/runs/grocery-1` ($1.39) and `grocery-2` (Claude's make-up run and the vote, $0.65). Check every number: `python3 src/videos/grocery/check_claims.py`.

| Seg | Line | Source |
|---|---|---|
| 0 | Can AI feed a family of 4 on $500 a month? 4 of them tried. Claude did it for $325. | grocery-2 summary: Claude middle 324.78 |
| 1 | Then we asked all 4 which menu they'd actually serve. Nobody picked Claude's. Not even Claude. | votes: Claude 0 of 12 |
| 2 | Here's the family. Mark and Dana Bennett, and their twins, Maya and Luke, who are 17. We made them up, but their appetites come from published guidelines. | grocery.json family; Dietary Guidelines calorie levels |
| 3 | For a family like this, the government's cheapest food plan comes to $1,163 a month. We asked for less than half. | USDA Thrifty Food Plan Nov 2026: 320.00+254.60+327.40+261.20 = 1,163.20 |
| 4 | The town is Mountain View, California. Not because it's cheap. Because a volunteer has put thousands of its shelf prices online. | Open Prices US counts by city (grocery-challenge notes): 7,233 in Mountain View since July 2026 |
| 5 | Every AI got the same sheet. 62 foods. 30 have a real price from a Mountain View store, photographed by a volunteer. The rest are averages, from store ads across 4 western states and from government surveys. | grocery.json: 30 shelf, 27 ad (AZ, CA, NV, UT), 5 avg (BLS) |
| 6 | Those prices are from different weeks. So nobody could walk in and buy this exact cart on one day. | README-grocery.md |
| 7 | You pay for the whole bag, even if you use half. You pay for the drive, at 76.5¢ a mile. And if food spoils, you buy it again. | README-grocery.md; IRS 2027 business mileage rate |
| 8 | And you can't just buy rice. Everybody has to get enough calories, protein, fiber, calcium and iron. And enough fruit and vegetables. | README-grocery.md checks |
| 9 | The AI models pick the food. They don't do the math. Our program writes the receipt. Each one could send up to 5 plans, fixing problems as it went, and the whole contest ran 3 times. The middle score counts. | README-grocery.md rules |
| 10 | One warning. This is a contest on paper. Nobody cooked it, and no dietitian checked it. Please don't put your family on any of these. | README-grocery.md |
| 11 | Let's start with Grok. Its plans looked like real food. Scrambled eggs and toast. Spaghetti. Chicken rice bowls. Tuna on bread. | Grok try 1 dishes |
| 12 | One of them only cost $315. There was just one problem. There wasn't enough food in it. | Grok try 3 round 5: 315.03, not passing |
| 13 | Mark, the dad, needs about 2,600 calories a day. That plan gave him fewer than 900. | Grok try 3: Mark 874; target 2,600 |
| 14 | Its first usable draft in that try fed 4 people for a month on $58. Our program found more than 130 problems with it. | Grok try 3 round 1: 58.45, 136 problems |
| 15 | In another try, this was dinner 10 nights in a month. "Produce mix with carrots cabbage onions bananas apples oranges." That's not a recipe. That's the shopping list. | Grok try 2 most repeated dinner, 10 nights |
| 16 | 15 plans, and not one passed. Grok is out. | Grok 0 of 15 rounds |
| 17 | Next, ChatGPT. Its idea was simple. Beans, lentils, oats and rice, over and over. In one try, it worked beautifully. $441. | GPT try 2: 440.61 |
| 18 | In another try, it shopped at 3 stores on every trip. Oats, yogurt, canned tomatoes, almost 40 miles of driving. $661. | GPT try 1: 661.46, 39.4 miles, Safeway + Smart & Final + Walmart x5 |
| 19 | And in the third try, it mostly refused. Again and again, it sent back an empty calendar. It wrote that it couldn't give a valid plan "without calculating the full nutrition, pack purchases, freshness, and cost for every scheduled dish." | GPT try 3 rounds 1-3: 8 of 9 answers with no menu; round 3 quote |
| 20 | When it finally did send a menu, it was short on calories. So that try counts as a miss, and the middle score is the expensive one. $661. | GPT try 3 rounds 4-5 fail; middle 661.46 |
| 21 | Real quick. If you're enjoying this, a subscribe really helps. We're going to do this in another city, and you get to pick it at the end. | Daniel's subscribe line; the city vote |
| 22 | Now Gemini. It found the cheapest meat on the sheet. Chicken leg quarters, 10 pounds for about $8. Then it baked its own bread. | Gemini tries 1-3 use leg quarters, 10 lb 8.20; try 2 Homemade Bread |
| 23 | Its first try went a little far. Roast chicken, mashed potatoes and vegetables. For dinner. 30 nights in a row. | Gemini try 1: 433.93, dinner x30 |
| 24 | But its middle try looks like a real month. Pancakes with bananas. Bean and cheese burritos. Ham and cheese biscuits. Chicken stir-fry. Spaghetti. | Gemini try 2 dishes |
| 25 | It cooked double batches, so a lot of meals are leftovers. And everything comes from one store. | Gemini try 2: leftover_meals 30 of 120; Safeway only |
| 26 | The bill. $444.97. 3 tries, 3 passes, and all 3 under $500. | Gemini 433.93, 444.97, 465.17 |
| 27 | Which brings us to Claude. And first, a mistake. Ours. | transition |
| 28 | In the first run, Claude never turned in a single plan. We had capped how long its answers could be. It used up the whole cap thinking, and never got to write anything down. The other 3 didn't have that cap. | grocery-1: 45 of 45 Claude answers cut at 24,000 tokens; no max_tokens sent for the other three |
| 29 | That's not losing. That's us pulling the paper away. So we raised the cap, set it to the same low effort as the others, and ran Claude again. Same sheet, same rules, same 3 tries. The other plans stayed exactly as they were, and all 4 voted again. | grocery-2 makeup; prompt_sha256 equal |
| 30 | 2 things you should know. Claude still hit the bigger cap 8 times, and had to be asked again. And it thinks a lot longer than the others. For a typical plan, about 10 times as much as Gemini. That may be part of why it won. | median output tokens of the final answer per round: 50,868 v 5,133 |
| 31 | Because here's what it figured out. The rules say each person needs 400 grams of fruit and vegetables a day. Potatoes and beans don't count. But nothing says you need more than one or two kinds. | README-grocery.md; WHO figure |
| 32 | So Claude went down the price sheet, and found onions. 3 pounds for 99¢. | grocery.json onions-3 0.99 |
| 33 | 93 pounds of onions. For one family. In one month. | Claude try 2: 31 bags x 3 lb |
| 34 | Add 30 pounds of carrots, and the vegetables are done. For calcium, milk. 24 gallons of it. For calories, flour, rice, and sugar. | Claude try 2: carrots 6 x 5 lb, milk 24 gal |
| 35 | The menu is 4 dishes. Breakfast is raisin bran. Lunch is a flatbread wrap with onion and carrot slaw. The snack is rice pudding. | Claude try 2 calendar |
| 36 | And dinner is pinto beans and pasta, with cheese sauce, onions and carrots. On the 1st. On the 2nd. On the 15th. All 30 nights. | Claude try 2 most repeated dinner x30 |
| 37 | Claude knew. We asked every AI to name its plan's weak spot. It wrote, "The family eats the same 4 dishes every day, with a lot of onion and sugar..." | Claude try 2 weak_spot |
| 38 | But the program checked every person, every week. And it passed. $324.78. 3 shopping trips, one store, and that includes the driving. | Claude try 2 receipt: 324.78, 3 trips, 7.5 miles, 5.74 |
| 39 | Its other 2 tries were $331 and $292. That last one has 126 pounds of onions. | Claude 331.49, 292.02; 42 bags x 3 lb |
| 40 | So on paper, Claude wins, and it isn't close. $120 cheaper than Gemini. More than $800 cheaper than the government's plan. | 444.97-324.78 = 120.19; 1,163.20-324.78 = 838.42 |
| 41 | Now, what did that $120 cost? Time. By their own estimates, Gemini's month takes about 24 hours of cooking. Claude's takes more than 77. | minutes 1,445 = 24.1 h; 4,650 = 77.5 h |
| 42 | That's 53 extra hours at the stove, to save $120. It works out to about $2.25 an hour. | 120.19 / 53.42 = 2.25 |
| 43 | And our checks had a blind spot. We never checked sugar. Claude's plan has about 50 grams of added sugar a day for each person, before you count the cereal. The daily value on food labels is 50. | 6,000 g / 120 person-days = 50; FDA Daily Value added sugars 50 g |
| 44 | We didn't check salt or any vitamins, either. So passing our test isn't the same as eating well. It means it passed our test. | README-grocery.md checks list |
| 45 | Then came the vote. We gave all 4 AI models the finished menus. No names, no prices. We just asked, which one would you serve this family? And which one would you serve last? | vote_prompt |
| 46 | 3 rounds, 12 votes. Gemini got 8. ChatGPT got 2. Grok got 2. Claude got 0. | summary result votes |
| 47 | And for last place? Claude's menu, 11 times out of 12. 3 of those votes came from Claude. It wasn't told the menu was its own. | votes: least = Claude 11 of 12, incl. all 3 of Claude's |
| 48 | In one round, it voted for Gemini's food. It said that menu was better "than the repetitive alternatives." One of those alternatives was Claude's. | Claude vote, try 2 |
| 49 | And remember Grok, the one that never packed enough food? In one round, 2 AI models voted for its menu, and one of them was Claude. Nobody was told that on that menu, Mark would come up almost 900 calories short. | try 1 votes: Claude and GPT for Grok; Mark 1,730 v 2,600 |
| 50 | One last test. Some of those shelf prices were sale prices. At the regular price, Claude's month goes up to $355. Gemini's goes to $527, over the target. The averages from store ads stay the same, because we don't have regular prices for those. | without_sales 355.02, 526.53 |
| 51 | So here's the season scoreboard. The win goes to Claude. Claude and Gemini both get a bonus point for coming in under $500. | Daniel's bonus rule; README-grocery.md |
| 52 | It's one town, 3 tries each, so it doesn't tell you which AI is smartest. But it does tell you this. We asked for the cheapest plan that passes. We also asked for food a family would eat. Our program could only check one of those. | limits |
| 53 | Claude's full shopping list is in the description, onions and all. Would you eat it for a month, to save $800? | description |
| 54 | Now it's your turn. Comment your city. The one with the most votes is the next city AI shops. | Daniel's ending |
