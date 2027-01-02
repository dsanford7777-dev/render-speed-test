# The AI that made the cheapest menu voted it worst, three times: where each line comes from

Source run: experiments/runs/grocery-2, try 2 (the middle try, the official one) unless said. The closing line must stay true on the calendar: next comes virus town (Jan 15, 10 AM).

0. 4 AI models planned a month of food for the same family. Claude's plan was the cheapest. Then we hid the names and asked which menu they'd serve last. Claude picked its own. 3 times out of 3. **Source:** summary.json result: middle 324.78 v 444.97 v 661.46 v none; votes: Claude's `least` is Claude in tries 1, 2, 3
1. The family is made up. Mom, dad, and twins, 17. The goal is to spend as little as possible and still meet published nutrition targets. It's only on paper. No dietitian checked it. **Source:** README-grocery.md
2. Claude found a loophole. Our rules ask for plenty of fruit and vegetables. They don't ask for different ones. And onions were 3 pounds for 99¢. **Source:** rules; price sheet onions-3 $0.99
3. So it bought 93 pounds of onions. 30 pounds of carrots. And 24 gallons of milk. **Source:** try 2 receipt: 31 bags of 3 lb, 6 bags of 5 lb, 24 gallons
4. Dinner is pinto beans and pasta, with cheese sauce, onions and carrots. On the 1st. All 30 nights. The whole month costs $325. **Source:** try 2 calendar: dinner d4 on 30 days; total 324.78
5. Gemini spent $120 more. Its month had pancakes, burritos, stir-fry and spaghetti. **Source:** 444.97 - 324.78 = 120.19; Gemini try 2 dishes
6. Then the vote. No names, no prices. Which menu would you really serve? And which one last? **Source:** vote_prompt in grocery.py
7. We ran it 3 times. 12 votes. Gemini's food got 8. Claude's got 0. And Claude's was picked for last place 11 times. **Source:** summary.json votes, all three tries
8. 3 of those 11 came from Claude. Once, it said Gemini's was better "than the repetitive alternatives." One of those was its own. **Source:** Claude's vote, try 2
9. And it kind of knew. Asked for the plan's weak spot, it wrote, "The family eats the same 4 dishes every day, with a lot of onion and sugar..." **Source:** try 2 weak_spot, cut before "and about three liters of milk"
10. And it's slow. By their own estimates, Gemini's month is about 24 hours of cooking. Claude's is more than 77. You'd save about $2 an hour. **Source:** try 2 dish minutes x times cooked; $120.19 / 53 h
11. So would you eat the same dinner, 30 nights in a row, to save $120? **Source:** question
12. Next we're testing lockdowns against a deadly virus. Subscribe so you see whose town lasts. **Source:** calendar: virus Short, Jan 15 10 AM CT
