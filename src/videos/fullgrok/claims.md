# Claims: fullgrok (run cfp-fulldata-1)

Every line is checked by experiments/cfp/check_video_full.py (all pass).

1. "We gave Grok 10 years of college football history, then asked it for this year's playoff. Its first bracket didn't add up. This is its second."
   Source: experiments/runs/cfp-fulldata-1/grok-4-7/try-1.json invalid; try-2.json shown; pack has 2016-2025 history.

2. "In went Ohio State and Clemson. Both 8 and 4. Grok's reason: their "historical success.""
   Source: try-2.json bracket + history_effect 'historical success'; pack: Ohio State 8-4, Clemson 8-4.

3. "Then Army. 6 and 5."
   Source: try-2.json: Army; pack 6-5.

4. "It called Texas Tech a Big 12 champ. Texas Tech lost that title game to Utah, 34 to 33."
   Source: try-2.json: Texas Tech 'Big 12 champ'; pack: Big 12 title game Utah 34, Texas Tech 33.

5. "It called Miami an ACC champ. Wake Forest beat Miami for that title."
   Source: try-2.json: Miami 'ACC champ'; pack: ACC title game won by Wake Forest over Miami.

6. "And it said the awards lifted Texas to a higher seed. Texas isn't in its bracket."
   Source: try-2.json awards_effect names Texas; Texas not in its 12.

7. "Grok's own note: it did not follow the real rules for automatic bids. Who did it leave out that you'd put in?"
   Source: try-2.json rules_note: 'I did not follow the real automatic-bid rules'.
