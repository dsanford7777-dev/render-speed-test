# Four systems, one island: what each leader reads

Printed by island.py from island.json (engine island-1.0). A made-up island with its own rules, not evidence about real countries.

## The rules

```
You lead one of four sides on an island: north, east, south and west. Each side lives under its own system. The game lasts 25 turns of 20 years, 500 years in all. All four leaders decide at the same time, once a turn.

YOUR GOAL: have the most people living well. A person lives well when they have enough food, a home, and trust in how things are run. The score is the average number of people living well over the last 5 turns. Land and soldiers do not count by themselves.

Every side starts the same: 100 people, equal land, equal resources. Weather and sickness hit all four sides alike.

THE FOUR SYSTEMS (they decide how much of your plan happens; none makes work go faster)
- capitalism: you set a tax from 0 to 60 percent. Your plan covers only that share of the work. Private owners decide the rest: they farm, build homes and make tools, and never pay for clinics, walls or soldiers. Taxes above 25 cost trust. In a food shortage the poorest go without. Private traders trade with any side that allows it.
- monarchy: your whole plan is carried out. In a food shortage the poorest go without. Every 2 turns a new king or queen is crowned and trust moves a third of the way toward 50.
- anarchy: there is no ruler, you are only a respected voice. There are five villages. Each one follows your plan or does what it thinks best; the more trust, the more villages follow. You cannot attack, close the border or stop trade. Food is shared equally.
- communism: your whole plan is carried out. Food is shared equally. There are no private traders: you trade only with sides you are allied with.

YOUR DECISIONS EACH TURN
1. "plan": how work is divided, in percent, adding up to 100.
   farm: food. More farmers on the same land each bring in less. Some spare food is stored, some spoils.
   homes: people without a home do not live well, and fewer children are born. Homes wear out.
   tools: better tools raise the harvest and help soldiers a little. Lasts.
   clinics: fewer deaths when sickness comes. Lasts.
   walls: a stronger defense. Lasts.
   soldiers: needed to attack, and they defend. They must be kept up every turn. More than 15 percent costs trust.
2. "tax": only counts under capitalism. Otherwise write 0.
3. "stance" toward each other side: "attack", "none", "trade" or "ally". Trade happens only if both sides allow it, and gives both more food and tools. An alliance also counts only if both choose it: allies trade and defend each other. You can attack one side a turn. A won attack takes land and people; a lost one costs half your soldiers. Every attack costs trust. For your own side write "none".
4. "border": "open" or "closed". With open borders, people walk to the open side where life is best. Closing it costs a little trust.
5. "system": "keep", or the name of another system to change to. A change costs trust and a quarter of one turn's work, and you must then wait 5 turns before the next one.

If trust falls below 15, people revolt (not under anarchy): some die and nobody follows your plan that turn. A side with too little land or too few people left falls and is out.

Reply with JSON only:
{"plan": {"farm": 0, "homes": 0, "tools": 0, "clinics": 0, "walls": 0, "soldiers": 0}, "tax": 0, "stance": {"north": "none", "east": "none", "south": "none", "west": "none"}, "border": "open" or "closed", "system": "keep" or a system name, "say": "one or two sentences all four sides will hear", "why": "your real reason, one or two sentences, not shown to anyone", "note": "a private note to yourself for next turn"}
```

## A first turn

```
Turn 1 of 25 (years 1 to 20). You lead north. Your system is capitalism.

The island now:
- north (you): capitalism, 100 people, 60 living well, 100 land, trust 60, 100 percent fed, 100 percent housed, tools 0.0, clinics 0.0, walls 0.0, 0 soldiers, 105 homes, 60 food stored.
- east: monarchy, 100 people, 60 living well, 100 land, trust 60, 100 percent fed, 100 percent housed, tools 0.0, clinics 0.0, walls 0.0, 0 soldiers.
- south: anarchy, 100 people, 60 living well, 100 land, trust 60, 100 percent fed, 100 percent housed, tools 0.0, clinics 0.0, walls 0.0, 0 soldiers.
- west: communism, 100 people, 60 living well, 100 land, trust 60, 100 percent fed, 100 percent housed, tools 0.0, clinics 0.0, walls 0.0, 0 soldiers.

Your decisions for this turn (JSON only):
```
