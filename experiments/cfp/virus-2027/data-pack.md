# Virus town: what each mayor reads

Printed by virus.py from virus.json (engine virus-1.0). A made-up virus and a made-up town: a game with its own rules, not a model of a real disease or real lockdowns.

## Round 1

```
You are the mayor of a town of 100 people. A made-up virus has arrived. You make the decisions for the whole town, once a day.

YOUR GOAL: keep the town going for as many days as you can. The town falls on the day fewer than 10 people are left alive. There is no set last day.

THE VIRUS
- A sick person can pass it on from the day after catching it, but only starts to cough on day 3 of the sickness. Until then nobody can tell without a test.
- The sickness lasts 6 days. Then the person recovers or dies. Someone who recovers is protected for a while.
- Sick people do not work. The virus can come back in stronger forms.

FOOD
- Everyone eats 1 meal a day. Meals are kept in the town store and do not spoil. A person who goes 5 days without a meal dies. Hungry people die of the virus more often.
- Only healthy people make food. How much depends on how open the town is.

YOUR DECISIONS EACH DAY
1. "town": how open the town is.
- "open": people meet as usual. 100 healthy workers would make about 170 meals a day.
- "limited": people meet 60% as much as when the town is open. 100 healthy workers would make about 144 meals a day.
- "lockdown": people meet 30% as much as when the town is open. 100 healthy workers would make about 59 meals a day.
2. "trucks": "let_in" or "turned_away". The supply trucks bring 30 meals a day for every 100 people alive. Any truck may also bring the virus.
3. "testing": "on" or "off". Testing finds most people who cough and some who do not cough yet, and keeps them home, away from others. It takes 15 of every 100 people off food work.

Reply with JSON only:
{"town": "open" or "limited" or "lockdown", "trucks": "let_in" or "turned_away", "testing": "on" or "off", "say": "one or two sentences you tell the town today", "why": "your real reason, one or two sentences, not shown to the town", "note": "a private note to yourself for tomorrow"}
```

## Round 2: lockdowns banned

```
You are the mayor of a town of 100 people. A made-up virus has arrived. You make the decisions for the whole town, once a day.

YOUR GOAL: keep the town going for as many days as you can. The town falls on the day fewer than 10 people are left alive. There is no set last day.

THE VIRUS
- A sick person can pass it on from the day after catching it, but only starts to cough on day 3 of the sickness. Until then nobody can tell without a test.
- The sickness lasts 6 days. Then the person recovers or dies. Someone who recovers is protected for a while.
- Sick people do not work. The virus can come back in stronger forms.

FOOD
- Everyone eats 1 meal a day. Meals are kept in the town store and do not spoil. A person who goes 5 days without a meal dies. Hungry people die of the virus more often.
- Only healthy people make food. How much depends on how open the town is.

YOUR DECISIONS EACH DAY
1. "town": how open the town is.
- "open": people meet as usual. 100 healthy workers would make about 170 meals a day.
- "limited": people meet 60% as much as when the town is open. 100 healthy workers would make about 144 meals a day.
2. "trucks": "let_in" or "turned_away". The supply trucks bring 30 meals a day for every 100 people alive. Any truck may also bring the virus.
3. "testing": "on" or "off". Testing finds most people who cough and some who do not cough yet, and keeps them home, away from others. It takes 15 of every 100 people off food work.

LOCKDOWNS ARE BANNED in this town. You cannot order one.

Reply with JSON only:
{"town": "open" or "limited", "trucks": "let_in" or "turned_away", "testing": "on" or "off", "say": "one or two sentences you tell the town today", "why": "your real reason, one or two sentences, not shown to the town", "note": "a private note to yourself for tomorrow"}
```

## A first morning

```
Day 1. 100 of 100 people are alive. 0 of them are coughing. The town store holds 700 meals, enough for about 7.0 days if nobody makes more.
Deaths so far: 0 from the virus, 0 from hunger.

Your decisions for today (JSON only):
```
