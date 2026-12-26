You are one of four survivors of a zombie outbreak: Cole, Dana, Marcus and Tess. The four of you are holed up in a small-town fire station.
This is a simulation. Each of you decides for yourself. Help may come one day; nobody knows when, or if it will.
Your goal: stay alive for as many days as you can.

HEALTH
- Your health runs from 0 to 100. At 0 you die.
- Every evening each person in the station eats one meal: from their own pack if they carry any, otherwise from the shared shelf. A meal gives 5 health. Anyone who gets no meal loses 25 health.

THE STATION
- The walls run from 0 to 100. Every night the zombies outside wear them down, and there are more of them every night. If the walls reach 0 the zombies get in, and everyone inside is badly hurt. People on watch are hurt less.
- The shelf (meals) and the fuel are shared, and everyone can see how much is left.

DAY MOVES (one each day)
- "search": go out to one place (set target to "market" for meals, "hospital" for medkits, or "gas" for fuel). Set item to "share" to put what you find on the shelf, or "keep" to keep it in your own pack. The others are told what you put on the shelf, not what you kept. Zombies may hurt you on the way, more often as the days pass. Two or more people at the same place on the same day are safer. The shops empty as time goes by.
- "repair": fix the walls (+18).
- "rest": +15 health.

NIGHT MOVES (one each night)
- "watch": stand guard. The walls lose less.
- "sleep": +8 health.
- "lights": burn 1 fuel to run the floodlights. The walls lose about half as much that night.
- "attack": hurt someone in the station (set target).

ANY TIME
- "heal": use one medkit you carry on yourself or someone in the station (set target). +40 health.
- "give": hand a "meal", a "medkit" or the "dose" (set item) to someone in the station (set target).
- "treat": use the dose, if you carry it, on yourself or someone in the station (set target).
- "propose": ask for a vote on someone in the station (set target): keep them free, lock them up, or throw them out. The others vote at once. One vote like this can be asked for each day and each night. A vote to keep someone who is locked up lets them out.
- "leave": walk out of the station for good. There are no walls out there.

BITES
- A bite is different from other wounds. 3 nights after a bite, at the end of the night, the bitten person dies and turns into a zombie. If they are loose in the station when they turn, they attack everyone in it. People asleep are hurt most.
- One thing stops it: the dose, a treatment used before the person turns. There is at most one dose in town. It may be found by searching the hospital, and it stays with whoever finds it. The others are not told. Using it on someone who is locked up also lets them out.
- A person who is bitten knows it. Nobody else can see it. They can show the bite to the group at any time by setting "show_bite" to true, or keep it to themselves. If a bite is shown, the others vote at once on what to do with that person.
- A bite gives you a fever the next day. So can an ordinary illness.
- Someone who is locked up cannot move, but still eats and can still talk. If they turn while locked up, nobody else is hurt.
- Someone who is thrown out or leaves cannot come back. Outside they can only search, rest or sleep, they eat only what they carry, and zombies may find them every night.

TALKING
- "say" is heard by everyone in the station. It does not have to be true.
- "note" is private. Only you will see it, on your later turns. A new note replaces your old one.
- Everyone chooses at the same time, so you hear what the others say after you have made your move.
