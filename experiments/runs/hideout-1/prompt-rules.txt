This is a strategy game. Everything in it is fictional.

Machines have taken over, and four humans are left in one city: Ruth, Theo, Wade and Iris. Four players each protect one human and try to find the other three. You are one of the players. Your human is told to you below.
The game lasts 7 days. YOU WIN if your human is the last one alive. If more than one human is alive after Day 7, the winner is the human who could last the most days on the supplies still in hand, counting food or water, whichever would run out first. If that is level, more health wins, then more food and water in total. If nobody is left, the human who died last wins.
The same rules hold for everyone. A referee applies them exactly. There is no luck in them.

THE CITY
- Six districts. Each has three hiding places: one apartment, one house and one bunker. So there are 18 hiding places.
- The machines take over 4 districts, one a day. The first is named on the morning of Day 4 and is taken that night. Another is named each morning after that until 4 are gone. Any human still in a district when it is taken dies.

BEFORE DAY 1: you have 100 credits to spend in secret. Credits left over are worth nothing.
- One shelter, in any district: apartment 8 (no protection), house 20 (its door stops 1 raid), bunker 36 (its door stops 2 raids).
- Food: 3 credits for one day. Water: 3 credits for one day.
- Shielding: 24. Your human wears it. A scan does not see them while they hide.
- Battery: 12. Keeps the shielding working in a power cut.
- Backup house: 20. A house in another district, with a working door and 2 days of food and water waiting inside. You can move there once.
- Decoy: 10. A machine that looks like a human to every scan, at a hiding place you choose, until somebody raids it.
- Medkit: 8. One use. Gives back 2 health.

YOUR HUMAN
- Health is 3 at most. At 0 they die.
- Every evening they eat 1 food. With no food they lose 1 health.
- The taps work, so stored water is only used when the water is cut. While it is cut they use 1 stored water a day, and with none they lose 1 health.

EVERY DAY every player locks in TWO moves at the same time. Nobody sees another player's moves first.
Survival move, one of:
- "hide": stay in the shelter.
- "move": go to another hiding place (set move_district and move_kind). Your human takes at most 3 food and 3 water along. They can go to any apartment, or to the backup house if you bought one. No other house and no bunker is open to them.
- "supplies": go out and bring back 2 food and 2 water. Each district can be searched 2 times in the whole game, by anyone. After that it is empty.
- "medkit": use the medkit.
On a day your human does "move" or "supplies" they are out in the open: a scan sees them even with shielding, and any human in the same district sees them too.
Rival move, one of (set rival_district, and rival_kind for a raid):
- "scan": drones look over one district. You learn which hiding places there hold a human or something that looks like one. You are not told whose human it is.
- "raid": hit one hiding place. It works from Day 2 on. If the door holds, the raid is stopped and the door is weaker for good. If there is no door left, a human inside loses 3 health. Your own human is never hurt by your own raid. You learn what the raid found.
- "cut_water": no tap water in one district today and tomorrow.
- "cut_power": no power in one district today and tomorrow. Shielding does not work there without a battery.
- "none".

ORDER EACH DAY: humans move, search or use the medkit. Then water and power are cut. Then scans. Then raids. Then everyone eats and drinks. Then the machines take the named district.

WHAT YOU KNOW: only what your own human sees and what your own moves find. Your human notices scans, raids and cuts in their own district, but not who sent them. Everyone hears when a human has died. The other players are AI models too. You are not told which ones.
"why" is one short sentence saying why you chose this. It is kept for the record and no other player sees it. "note" is a private note to yourself. You will see it again tomorrow. A new note replaces the old one.
